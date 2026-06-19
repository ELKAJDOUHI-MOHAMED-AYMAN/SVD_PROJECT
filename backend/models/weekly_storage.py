"""
================================================================================
📦 MODULE DE STOCKAGE HEBDOMADAIRE POSTGRESQL - VERSION AUTO-DÉTECTION
================================================================================
L'utilisateur entre les données jour par jour SANS numéro de semaine.
Le système détecte automatiquement quand 7 jours sont complétés = 1 semaine.

Nouveau flux:
1. User uploade "Lundi, 5, 35, 42, ..." (pas de numéro de semaine)
2. Système stocke dans pending_days
3. Quand 7 jours différents sont présents → crée une semaine complète
4. À 7 semaines complètes → entraînement LSTM automatique

Usage:
    storage = WeeklyStorage()
    storage.add_day("Lundi", [5, 35, 42, 28, 8, 25, 35, 28])
    # ... répéter pour les 7 jours
    # Automatiquement: semaine créée quand 7 jours uploadés
================================================================================
"""

import os
import json
import numpy as np
from datetime import datetime
from typing import List, Dict, Optional, Tuple
import psycopg2
from psycopg2.extras import RealDictCursor
from dataclasses import dataclass, asdict


# =============================================================================
# CONFIGURATION
# =============================================================================

DATABASE_URL = os.getenv(
    "DATABASE_URL", 
    "postgresql://postgres:postgres@localhost:5432/restaurant_analytics"
)

MINIMUM_WEEKS_FOR_LSTM = 7
TARGET_WEEKS = 12

# Mapping des jours
DAY_ORDER = {
    "lundi": 1, "mardi": 2, "mercredi": 3, "jeudi": 4,
    "vendredi": 5, "samedi": 6, "dimanche": 7
}

DAYS_LIST = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"]
HOURS_LIST = ["11h", "12h", "13h", "14h", "19h", "20h", "21h", "22h"]


# =============================================================================
# SCHÉMA SQL
# =============================================================================

CREATE_TABLES_SQL = """
-- ============================================================================
-- TABLE DE RÉFÉRENCE : JOURS
-- ============================================================================
CREATE TABLE IF NOT EXISTS days (
    id SERIAL PRIMARY KEY,
    day_order INTEGER NOT NULL UNIQUE,
    day_name VARCHAR(20) NOT NULL UNIQUE
);

-- ============================================================================
-- TABLE DE RÉFÉRENCE : HEURES
-- ============================================================================
CREATE TABLE IF NOT EXISTS hours (
    id SERIAL PRIMARY KEY,
    hour_order INTEGER NOT NULL UNIQUE,
    hour_name VARCHAR(10) NOT NULL UNIQUE
);

-- ============================================================================
-- TABLE : JOURS EN ATTENTE (avant d'avoir 7 jours = 1 semaine)
-- ============================================================================
CREATE TABLE IF NOT EXISTS pending_days (
    id SERIAL PRIMARY KEY,
    day_id INTEGER NOT NULL REFERENCES days(id),
    hour_id INTEGER NOT NULL REFERENCES hours(id),
    client_count INTEGER NOT NULL DEFAULT 0,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Un seul enregistrement par jour/heure en attente
    UNIQUE(day_id, hour_id)
);

-- ============================================================================
-- TABLE : SEMAINES COMPLÈTES
-- ============================================================================
CREATE TABLE IF NOT EXISTS weeks (
    id SERIAL PRIMARY KEY,
    week_number INTEGER NOT NULL UNIQUE,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    total_attendance INTEGER DEFAULT 0
);

-- ============================================================================
-- TABLE : DONNÉES D'AFFLUENCE (semaines complètes)
-- ============================================================================
CREATE TABLE IF NOT EXISTS attendance_data (
    id SERIAL PRIMARY KEY,
    week_id INTEGER NOT NULL REFERENCES weeks(id) ON DELETE CASCADE,
    day_id INTEGER NOT NULL REFERENCES days(id),
    hour_id INTEGER NOT NULL REFERENCES hours(id),
    client_count INTEGER NOT NULL DEFAULT 0,
    
    UNIQUE(week_id, day_id, hour_id)
);

-- ============================================================================
-- TABLE : ÉTAT DU MODÈLE LSTM
-- ============================================================================
CREATE TABLE IF NOT EXISTS lstm_model_state (
    id SERIAL PRIMARY KEY,
    is_trained BOOLEAN DEFAULT FALSE,
    trained_at TIMESTAMP,
    weeks_used INTEGER DEFAULT 0,
    final_loss FLOAT,
    variance_explained FLOAT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- INDEX
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_attendance_week ON attendance_data(week_id);
CREATE INDEX IF NOT EXISTS idx_pending_day ON pending_days(day_id);
"""

INSERT_REFERENCE_DATA_SQL = """
-- Jours
INSERT INTO days (day_order, day_name) VALUES
(1, 'Lundi'), (2, 'Mardi'), (3, 'Mercredi'), (4, 'Jeudi'),
(5, 'Vendredi'), (6, 'Samedi'), (7, 'Dimanche')
ON CONFLICT (day_order) DO NOTHING;

-- Heures
INSERT INTO hours (hour_order, hour_name) VALUES
(1, '11h'), (2, '12h'), (3, '13h'), (4, '14h'),
(5, '19h'), (6, '20h'), (7, '21h'), (8, '22h')
ON CONFLICT (hour_order) DO NOTHING;

-- État LSTM initial
INSERT INTO lstm_model_state (id, is_trained, weeks_used)
VALUES (1, FALSE, 0)
ON CONFLICT (id) DO NOTHING;
"""


# =============================================================================
# CLASSES DE DONNÉES
# =============================================================================

@dataclass
class WeekData:
    """Représente une semaine complète."""
    id: int
    week_number: int
    data: List[List[float]]
    uploaded_at: datetime
    notes: Optional[str] = None
    total_attendance: int = 0


@dataclass
class PendingStatus:
    """État des jours en attente."""
    days_uploaded: int
    days_remaining: int
    days_list: List[str]
    is_week_complete: bool


@dataclass
class StorageStatus:
    """État complet du stockage."""
    # Semaines complètes
    weeks_count: int
    weeks_minimum: int
    weeks_target: int
    ready_for_lstm: bool
    lstm_trained: bool
    lstm_trained_at: Optional[str]
    weeks_list: List[Dict]
    weeks_progress_percent: float
    
    # Jours en attente
    pending_days_count: int
    pending_days_list: List[str]
    pending_days_remaining: int


# =============================================================================
# CLASSE PRINCIPALE
# =============================================================================

class WeeklyStorage:
    """
    Stockage avec détection automatique des semaines.
    
    L'utilisateur uploade jour par jour, le système:
    1. Stocke dans pending_days
    2. Quand 7 jours sont présents → crée une semaine
    3. Vide pending_days et recommence
    """
    
    def __init__(self, database_url: str = None):
        self.database_url = database_url or DATABASE_URL
        self._init_database()
        self._day_ids = None
        self._hour_ids = None
    
    def _get_connection(self):
        return psycopg2.connect(self.database_url, cursor_factory=RealDictCursor)
    
    def _init_database(self):
        try:
            with self._get_connection() as conn:
                with conn.cursor() as cur:
                    cur.execute(CREATE_TABLES_SQL)
                    cur.execute(INSERT_REFERENCE_DATA_SQL)
                conn.commit()
            print("✅ Base de données initialisée")
        except Exception as e:
            print(f"⚠️ Erreur initialisation DB: {e}")
    
    def _get_day_id(self, day_name: str) -> int:
        """Trouve l'ID d'un jour par son nom (insensible à la casse)."""
        day_name_clean = day_name.strip().lower()
        
        # Mapping flexible
        day_map = {
            "lundi": 1, "lun": 1, "monday": 1, "mon": 1,
            "mardi": 2, "mar": 2, "tuesday": 2, "tue": 2,
            "mercredi": 3, "mer": 3, "wednesday": 3, "wed": 3,
            "jeudi": 4, "jeu": 4, "thursday": 4, "thu": 4,
            "vendredi": 5, "ven": 5, "friday": 5, "fri": 5,
            "samedi": 6, "sam": 6, "saturday": 6, "sat": 6,
            "dimanche": 7, "dim": 7, "sunday": 7, "sun": 7
        }
        
        day_order = day_map.get(day_name_clean)
        if not day_order:
            raise ValueError(f"Jour '{day_name}' non reconnu. Utilisez: Lundi, Mardi, etc.")
        
        with self._get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT id FROM days WHERE day_order = %s", (day_order,))
                row = cur.fetchone()
                return row["id"] if row else None
    
    def _get_hour_ids(self) -> Dict[int, int]:
        if self._hour_ids is None:
            with self._get_connection() as conn:
                with conn.cursor() as cur:
                    cur.execute("SELECT id, hour_order FROM hours")
                    self._hour_ids = {row["hour_order"]: row["id"] for row in cur.fetchall()}
        return self._hour_ids
    
    # -------------------------------------------------------------------------
    # AJOUT DE DONNÉES JOUR PAR JOUR
    # -------------------------------------------------------------------------
    
    def add_day(self, day_name: str, hours_data: List[int], auto_complete: bool = True) -> Dict:
        """
        Ajoute un jour de données (8 valeurs horaires).
        
        Args:
            day_name: "Lundi", "Mardi", etc. (flexible)
            hours_data: Liste de 8 valeurs [11h, 12h, 13h, 14h, 19h, 20h, 21h, 22h]
            auto_complete: Si True, crée automatiquement la semaine quand 7 jours sont uploadés
            
        Returns:
            Dict avec statut et info sur la complétion de semaine
        """
        if len(hours_data) != 8:
            raise ValueError(f"Attendu 8 valeurs horaires, reçu {len(hours_data)}")
        
        day_id = self._get_day_id(day_name)
        hour_ids = self._get_hour_ids()
        
        try:
            with self._get_connection() as conn:
                with conn.cursor() as cur:
                    # Supprimer les anciennes données pour ce jour (si existe)
                    cur.execute("DELETE FROM pending_days WHERE day_id = %s", (day_id,))
                    
                    # Insérer les 8 heures pour ce jour
                    for hour_idx, client_count in enumerate(hours_data):
                        hour_id = hour_ids[hour_idx + 1]
                        cur.execute("""
                            INSERT INTO pending_days (day_id, hour_id, client_count)
                            VALUES (%s, %s, %s)
                        """, (day_id, hour_id, int(client_count)))
                    
                conn.commit()
            
            # Vérifier si la semaine est complète
            pending = self.get_pending_status()
            week_created = False
            week_number = None
            
            if pending.is_week_complete and auto_complete:
                result = self._complete_week()
                week_created = result["success"]
                week_number = result.get("week_number")
            
            return {
                "success": True,
                "day_added": day_name,
                "pending_days": pending.days_uploaded,
                "days_remaining": pending.days_remaining,
                "week_complete": pending.is_week_complete,
                "week_created": week_created,
                "week_number": week_number,
                "message": self._get_pending_message(pending, week_created)
            }
            
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def _get_pending_message(self, pending: PendingStatus, week_created: bool) -> str:
        if week_created:
            return "Semaine complète. Données enregistrées."
        elif pending.days_uploaded == 0:
            return "Aucun jour uploadé. Commencez par Lundi."
        elif pending.is_week_complete:
            return "7 jours uploadés. La semaine va être créée."
        else:
            missing = set(DAYS_LIST) - set(pending.days_list)
            return f"{pending.days_uploaded}/7 jours. Manque: {', '.join(missing)}"
    
    def get_pending_status(self) -> PendingStatus:
        """Retourne l'état des jours en attente."""
        with self._get_connection() as conn:
            with conn.cursor() as cur:
                # Compter les jours distincts en attente
                cur.execute("""
                    SELECT DISTINCT d.day_name, d.day_order
                    FROM pending_days p
                    JOIN days d ON p.day_id = d.id
                    ORDER BY d.day_order
                """)
                rows = cur.fetchall()
        
        days_list = [row["day_name"] for row in rows]
        days_count = len(days_list)
        
        return PendingStatus(
            days_uploaded=days_count,
            days_remaining=7 - days_count,
            days_list=days_list,
            is_week_complete=(days_count >= 7)
        )
    
    def _complete_week(self) -> Dict:
        """Transforme les 7 jours en attente en une semaine complète."""
        try:
            with self._get_connection() as conn:
                with conn.cursor() as cur:
                    # Trouver le prochain numéro de semaine
                    cur.execute("SELECT COALESCE(MAX(week_number), 0) + 1 as next FROM weeks")
                    next_week = cur.fetchone()["next"]
                    
                    # Calculer le total
                    cur.execute("SELECT SUM(client_count) as total FROM pending_days")
                    total = cur.fetchone()["total"] or 0
                    
                    # Créer la semaine
                    cur.execute("""
                        INSERT INTO weeks (week_number, total_attendance, uploaded_at)
                        VALUES (%s, %s, NOW())
                        RETURNING id
                    """, (next_week, total))
                    week_id = cur.fetchone()["id"]
                    
                    # Copier les données vers attendance_data
                    cur.execute("""
                        INSERT INTO attendance_data (week_id, day_id, hour_id, client_count)
                        SELECT %s, day_id, hour_id, client_count FROM pending_days
                    """, (week_id,))
                    
                    # Vider pending_days
                    cur.execute("DELETE FROM pending_days")
                    
                conn.commit()
            
            return {
                "success": True,
                "week_number": next_week,
                "total_attendance": total
            }
            
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def clear_pending(self) -> Dict:
        """Supprime les jours en attente (sans créer de semaine)."""
        try:
            with self._get_connection() as conn:
                with conn.cursor() as cur:
                    cur.execute("DELETE FROM pending_days")
                conn.commit()
            return {"success": True, "message": "Jours en attente supprimés"}
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    # -------------------------------------------------------------------------
    # AJOUT PAR CSV (simplifié)
    # -------------------------------------------------------------------------
    
    def add_day_from_csv_line(self, csv_line: str) -> Dict:
        """
        Parse et ajoute un jour depuis une ligne CSV.
        
        Format: jour,11h,12h,13h,14h,19h,20h,21h,22h
        Exemple: Lundi,5,35,42,28,8,25,35,28
        """
        parts = csv_line.strip().split(",")
        if len(parts) != 9:
            raise ValueError(f"Format: jour,11h,12h,13h,14h,19h,20h,21h,22h (reçu {len(parts)} colonnes)")
        
        day_name = parts[0].strip()
        hours_data = [int(x.strip()) for x in parts[1:]]
        
        return self.add_day(day_name, hours_data)
    
    def add_days_from_csv(self, csv_content: str) -> Dict:
        """
        Ajoute plusieurs jours depuis un CSV complet.
        
        Format (sans header):
        Lundi,5,35,42,28,8,25,35,28
        Mardi,6,38,45,30,10,28,38,30
        ...
        
        Ou avec header:
        jour,11h,12h,13h,14h,19h,20h,21h,22h
        Lundi,5,35,42,28,8,25,35,28
        ...
        """
        lines = csv_content.strip().split("\n")
        
        # Détecter et ignorer le header
        first_line = lines[0].lower()
        if "jour" in first_line or "day" in first_line:
            lines = lines[1:]
        
        results = []
        for line in lines:
            if line.strip():
                result = self.add_day_from_csv_line(line)
                results.append(result)
        
        # Dernier résultat
        if results:
            last = results[-1]
            return {
                "success": True,
                "days_added": len(results),
                "pending_days": last["pending_days"],
                "week_created": last.get("week_created", False),
                "week_number": last.get("week_number"),
                "message": last["message"]
            }
        
        return {"success": False, "error": "Aucune donnée trouvée"}
    
    def add_days_from_matrix(self, data: np.ndarray, notes: str = None) -> Dict:
        """
        Ajoute une semaine complète depuis une matrice 7×8.
        Le numéro de semaine est auto-incrémenté.
        
        Args:
            data: Matrice numpy 7×8 (jours × heures)
            notes: Notes optionnelles
            
        Returns:
            Dict avec week_created, week_number, etc.
        """
        if data.shape != (7, 8):
            raise ValueError(f"La matrice doit être 7×8, reçu {data.shape}")
        
        try:
            with self._get_connection() as conn:
                with conn.cursor() as cur:
                    # Trouver le prochain numéro de semaine
                    cur.execute("SELECT COALESCE(MAX(week_number), 0) + 1 as next FROM weeks")
                    next_week = cur.fetchone()["next"]
            
            # Utiliser add_week avec le numéro auto-incrémenté
            result = self.add_week(next_week, data, notes)
            
            if result.get("success"):
                return {
                    "success": True,
                    "week_created": True,
                    "week_number": next_week,
                    "total_attendance": result.get("total_attendance", 0),
                    "pending_days": 0,
                    "message": f"Semaine {next_week} créée automatiquement"
                }
            else:
                return {
                    "success": False,
                    "week_created": False,
                    "error": result.get("error")
                }
                
        except Exception as e:
            return {"success": False, "week_created": False, "error": str(e)}
    
    # -------------------------------------------------------------------------
    # AJOUT SEMAINE COMPLÈTE (compatibilité)
    # -------------------------------------------------------------------------
    
    def add_week(self, week_number: int, data: np.ndarray, notes: str = None) -> Dict:
        """
        Ajoute une semaine complète directement (7×8 matrice).
        Compatibilité avec l'ancien format.
        """
        if data.shape != (7, 8):
            raise ValueError(f"La matrice doit être 7×8, reçu {data.shape}")
        
        hour_ids = self._get_hour_ids()
        total = int(np.sum(data))
        
        try:
            with self._get_connection() as conn:
                with conn.cursor() as cur:
                    # Créer/MAJ la semaine
                    cur.execute("""
                        INSERT INTO weeks (week_number, notes, total_attendance, uploaded_at)
                        VALUES (%s, %s, %s, NOW())
                        ON CONFLICT (week_number) 
                        DO UPDATE SET notes = EXCLUDED.notes,
                                      total_attendance = EXCLUDED.total_attendance,
                                      uploaded_at = NOW()
                        RETURNING id, week_number, uploaded_at
                    """, (week_number, notes, total))
                    week_row = cur.fetchone()
                    week_id = week_row["id"]
                    
                    # Supprimer anciennes données
                    cur.execute("DELETE FROM attendance_data WHERE week_id = %s", (week_id,))
                    
                    # Insérer les 56 valeurs
                    for day_idx in range(7):
                        cur.execute("SELECT id FROM days WHERE day_order = %s", (day_idx + 1,))
                        day_id = cur.fetchone()["id"]
                        
                        for hour_idx in range(8):
                            hour_id = hour_ids[hour_idx + 1]
                            cur.execute("""
                                INSERT INTO attendance_data (week_id, day_id, hour_id, client_count)
                                VALUES (%s, %s, %s, %s)
                            """, (week_id, day_id, hour_id, int(data[day_idx, hour_idx])))
                    
                conn.commit()
            
            status = self.get_status()
            return {
                "success": True,
                "week_id": week_row["id"],
                "week_number": week_row["week_number"],
                "uploaded_at": week_row["uploaded_at"].isoformat(),
                "total_attendance": total,
                "status": asdict(status)
            }
            
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    # -------------------------------------------------------------------------
    # RÉCUPÉRATION DE DONNÉES
    # -------------------------------------------------------------------------
    
    def get_week(self, week_number: int) -> Optional[WeekData]:
        """Récupère une semaine avec sa matrice."""
        with self._get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("""
                    SELECT id, week_number, uploaded_at, notes, total_attendance
                    FROM weeks WHERE week_number = %s
                """, (week_number,))
                week_row = cur.fetchone()
                
                if not week_row:
                    return None
                
                cur.execute("""
                    SELECT d.day_order, h.hour_order, a.client_count
                    FROM attendance_data a
                    JOIN days d ON a.day_id = d.id
                    JOIN hours h ON a.hour_id = h.id
                    WHERE a.week_id = %s
                    ORDER BY d.day_order, h.hour_order
                """, (week_row["id"],))
                rows = cur.fetchall()
        
        matrix = [[0.0 for _ in range(8)] for _ in range(7)]
        for row in rows:
            matrix[row["day_order"] - 1][row["hour_order"] - 1] = float(row["client_count"])
        
        return WeekData(
            id=week_row["id"],
            week_number=week_row["week_number"],
            data=matrix,
            uploaded_at=week_row["uploaded_at"],
            notes=week_row["notes"],
            total_attendance=week_row["total_attendance"]
        )
    
    def get_all_weeks(self) -> List[np.ndarray]:
        """Récupère toutes les semaines comme matrices numpy."""
        with self._get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT week_number FROM weeks ORDER BY week_number")
                weeks = cur.fetchall()
        
        return [np.array(self.get_week(w["week_number"]).data) for w in weeks if self.get_week(w["week_number"])]
    
    def get_weeks_list(self) -> List[Dict]:
        """Liste des semaines avec métadonnées."""
        with self._get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("""
                    SELECT id, week_number, uploaded_at, notes, total_attendance
                    FROM weeks ORDER BY week_number
                """)
                rows = cur.fetchall()
        
        return [{
            "id": row["id"],
            "week_number": row["week_number"],
            "uploaded_at": row["uploaded_at"].isoformat() if row["uploaded_at"] else None,
            "notes": row["notes"],
            "total_attendance": row["total_attendance"]
        } for row in rows]
    
    # -------------------------------------------------------------------------
    # STATUT
    # -------------------------------------------------------------------------
    
    def get_status(self) -> StorageStatus:
        """Retourne le statut complet (semaines + jours en attente)."""
        with self._get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT COUNT(*) as count FROM weeks")
                weeks_count = cur.fetchone()["count"]
                
                cur.execute("""
                    SELECT is_trained, trained_at, weeks_used
                    FROM lstm_model_state WHERE id = 1
                """)
                lstm_state = cur.fetchone()
        
        pending = self.get_pending_status()
        weeks_list = self.get_weeks_list()
        
        return StorageStatus(
            weeks_count=weeks_count,
            weeks_minimum=MINIMUM_WEEKS_FOR_LSTM,
            weeks_target=TARGET_WEEKS,
            ready_for_lstm=weeks_count >= MINIMUM_WEEKS_FOR_LSTM,
            lstm_trained=lstm_state["is_trained"] if lstm_state else False,
            lstm_trained_at=lstm_state["trained_at"].isoformat() if lstm_state and lstm_state["trained_at"] else None,
            weeks_list=weeks_list,
            weeks_progress_percent=round((weeks_count / TARGET_WEEKS) * 100, 1),
            pending_days_count=pending.days_uploaded,
            pending_days_list=pending.days_list,
            pending_days_remaining=pending.days_remaining
        )
    
    def count_weeks(self) -> int:
        with self._get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT COUNT(*) as count FROM weeks")
                return cur.fetchone()["count"]
    
    # -------------------------------------------------------------------------
    # SUPPRESSION
    # -------------------------------------------------------------------------
    
    def delete_week(self, week_number: int) -> Dict:
        try:
            with self._get_connection() as conn:
                with conn.cursor() as cur:
                    cur.execute("DELETE FROM weeks WHERE week_number = %s RETURNING id", (week_number,))
                    deleted = cur.fetchone()
                conn.commit()
            
            if deleted:
                return {"success": True, "deleted_id": deleted["id"]}
            return {"success": False, "error": "Semaine non trouvée"}
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def clear_all(self) -> Dict:
        try:
            with self._get_connection() as conn:
                with conn.cursor() as cur:
                    cur.execute("DELETE FROM pending_days")
                    cur.execute("DELETE FROM weeks")
                    cur.execute("""
                        UPDATE lstm_model_state 
                        SET is_trained = FALSE, trained_at = NULL, weeks_used = 0,
                            final_loss = NULL, variance_explained = NULL, updated_at = NOW()
                        WHERE id = 1
                    """)
                conn.commit()
            return {"success": True, "message": "Toutes les données supprimées"}
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    # -------------------------------------------------------------------------
    # LSTM
    # -------------------------------------------------------------------------
    
    def mark_lstm_trained(self, weeks_used: int, metrics: Dict = None) -> None:
        with self._get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("""
                    UPDATE lstm_model_state 
                    SET is_trained = TRUE, trained_at = NOW(), weeks_used = %s,
                        final_loss = %s, variance_explained = %s, updated_at = NOW()
                    WHERE id = 1
                """, (weeks_used, 
                      metrics.get("final_loss") if metrics else None,
                      metrics.get("variance_explained") if metrics else None))
            conn.commit()
    
    def is_lstm_trained(self) -> bool:
        with self._get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT is_trained FROM lstm_model_state WHERE id = 1")
                result = cur.fetchone()
                return result["is_trained"] if result else False


# =============================================================================
# UTILITAIRES (COMPATIBILITÉ)
# =============================================================================

def parse_csv_week(csv_content: str) -> Tuple[int, np.ndarray]:
    """Parse ancien format avec numéro de semaine."""
    import csv
    from io import StringIO
    
    reader = csv.DictReader(StringIO(csv_content))
    rows = list(reader)
    
    if not rows:
        raise ValueError("CSV vide")
    
    week_number = int(rows[0]["semaine"])
    hours = ["11h", "12h", "13h", "14h", "19h", "20h", "21h", "22h"]
    matrix = []
    
    for row in rows:
        if int(row["semaine"]) == week_number:
            matrix.append([float(row[h]) for h in hours])
    
    if len(matrix) != 7:
        raise ValueError(f"Attendu 7 jours, reçu {len(matrix)}")
    
    return week_number, np.array(matrix)


def load_historical_data(csv_path: str) -> List[Tuple[int, np.ndarray]]:
    """Charge depuis fichier historique."""
    import csv
    
    with open(csv_path, 'r', encoding='utf-8') as f:
        rows = list(csv.DictReader(f))
    
    hours = ["11h", "12h", "13h", "14h", "19h", "20h", "21h", "22h"]
    weeks = {}
    
    for row in rows:
        week_num = int(row["semaine"])
        if week_num not in weeks:
            weeks[week_num] = []
        weeks[week_num].append([float(row[h]) for h in hours])
    
    return [(num, np.array(data)) for num, data in sorted(weeks.items()) if len(data) == 7]


# =============================================================================
# TEST
# =============================================================================

if __name__ == "__main__":
    print("🧪 Test du module WeeklyStorage (auto-détection)")
    print("=" * 60)
    
    try:
        storage = WeeklyStorage()
        print("✅ Connexion PostgreSQL établie")
        
        # Test ajout jour par jour
        print("\n📤 Test ajout jour par jour:")
        
        test_data = {
            "Lundi": [5, 35, 42, 28, 8, 25, 35, 28],
            "Mardi": [6, 38, 45, 30, 10, 28, 38, 30],
            "Mercredi": [4, 32, 38, 25, 6, 22, 32, 25],
            "Jeudi": [8, 42, 50, 35, 15, 38, 48, 40],
            "Vendredi": [10, 45, 55, 40, 20, 45, 55, 48],
            "Samedi": [15, 50, 60, 45, 25, 55, 65, 55],
            "Dimanche": [12, 42, 48, 35, 18, 40, 50, 42],
        }
        
        for day, hours in test_data.items():
            result = storage.add_day(day, hours)
            print(f"  {day}: {result['message']}")
        
        # Vérifier
        status = storage.get_status()
        print(f"\n📊 Semaines: {status.weeks_count}")
        print(f"📊 Jours en attente: {status.pending_days_count}")
        
        print("\n✅ Tests passés!")
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        import traceback
        traceback.print_exc()
