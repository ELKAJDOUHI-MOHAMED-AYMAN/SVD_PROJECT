"""
================================================================================
🍽️ SVD RESTAURANT ANALYTICS - BACKEND COMPLET
================================================================================
Ce backend fait les VRAIS calculs SVD avec NumPy/SciPy.
PAS de données mockées - tout est calculé mathématiquement.

Lancer avec : uvicorn api:app --reload --port 8000
Documentation : http://localhost:8000/docs
================================================================================
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Any
import numpy as np
from scipy.linalg import svd
from dataclasses import dataclass, asdict

# =============================================================================
# CONFIGURATION FASTAPI
# =============================================================================

app = FastAPI(
    title="🍽️ SVD Restaurant Analytics API",
    description="""
    API pour l'analyse de fréquentation d'un restaurant par SVD.
    
    ## 📊 Les 3 Options
    - **Option 1** : Clients × Jours → Segmentation clients
    - **Option 2** : Jours × Heures → Planning personnel  
    - **Option 3** : Plats × Clients → Recommandations
    
    ## 🧮 Calculs réels
    Tous les calculs SVD sont faits avec NumPy/SciPy.
    Aucune donnée mockée !
    """,
    version="2.0.0"
)

# CORS - Permettre le frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # En prod: spécifier les domaines
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =============================================================================
# MODÈLES PYDANTIC (Schémas)
# =============================================================================

class MatrixInput(BaseModel):
    """Entrée de matrice générique."""
    data: List[List[float]] = Field(..., description="Matrice 2D")
    row_names: List[str] = Field(..., description="Noms des lignes")
    col_names: List[str] = Field(..., description="Noms des colonnes")

class Option1Request(BaseModel):
    """Requête Option 1: Clients × Jours."""
    data: List[List[float]]
    clients: List[str]
    jours: List[str]
    k: Optional[int] = Field(2, description="Rang d'approximation")
    threshold: Optional[float] = Field(0.2, description="Seuil de détection")

class Option2Request(BaseModel):
    """Requête Option 2: Jours × Heures."""
    data: List[List[float]]
    jours: List[str]
    heures: List[str]
    k: Optional[int] = Field(2, description="Rang d'approximation")

class Option3Request(BaseModel):
    """Requête Option 3: Plats × Clients."""
    data: List[List[float]]
    plats: List[str]
    clients: List[str]
    k: Optional[int] = Field(3, description="Rang d'approximation")

class RecommendRequest(BaseModel):
    """Requête de recommandation."""
    data: List[List[float]]
    plats: List[str]
    clients: List[str]
    client_cible: str
    top_n: Optional[int] = Field(5, description="Nombre de recommandations")


# =============================================================================
# 🧮 MOTEUR SVD - CALCULS MATHÉMATIQUES RÉELS
# =============================================================================

class SVDEngine:
    """
    Moteur de calcul SVD.
    Fait les VRAIS calculs mathématiques avec NumPy/SciPy.
    """
    
    def __init__(self, A: np.ndarray, row_names: List[str], col_names: List[str]):
        self.A = A.astype(float)
        self.row_names = row_names
        self.col_names = col_names
        self.m, self.n = A.shape
        
        # Calculer SVD immédiatement
        self.U, self.sigma, self.Vt = svd(self.A, full_matrices=False)
        
        # Calculer variance expliquée
        total_var = np.sum(self.sigma ** 2)
        self.variance_explained = (self.sigma ** 2) / total_var * 100
        self.cumulative_variance = np.cumsum(self.variance_explained)
    
    def get_analysis(self) -> Dict:
        """Retourne l'analyse complète des valeurs singulières."""
        return {
            "valeurs_singulieres": self.sigma.tolist(),
            "variance_par_composante": self.variance_explained.tolist(),
            "variance_cumulee": self.cumulative_variance.tolist(),
            "rang_optimal_90": int(np.argmax(self.cumulative_variance >= 90) + 1),
            "rang_optimal_95": int(np.argmax(self.cumulative_variance >= 95) + 1),
            "rang_matrice": int(np.sum(self.sigma > 1e-10))
        }
    
    def approximate(self, k: int) -> Dict:
        """
        Calcule l'approximation de rang k.
        
        Formule: Aₖ = U[:,:k] × Σ[:k] × Vᵀ[:k,:]
        """
        k = min(k, len(self.sigma))
        
        # Approximation
        A_approx = self.U[:, :k] @ np.diag(self.sigma[:k]) @ self.Vt[:k, :]
        
        # Erreur de Frobenius: ||A - Aₖ||_F = √(Σᵢⱼ (aᵢⱼ - âᵢⱼ)²)
        diff = self.A - A_approx
        erreur_frobenius = np.sqrt(np.sum(diff ** 2))
        norme_A = np.sqrt(np.sum(self.A ** 2))
        erreur_relative = (erreur_frobenius / norme_A) * 100 if norme_A > 0 else 0
        
        return {
            "k": k,
            "A_original": self.A.tolist(),
            "A_approx": A_approx.tolist(),
            "erreur_frobenius": float(erreur_frobenius),
            "erreur_relative_percent": float(erreur_relative),
            "info_capturee_percent": float(self.cumulative_variance[k-1])
        }
    
    def detect_pattern_members(self, pattern_idx: int, threshold: float = 0.2) -> Dict:
        """
        Détecte les membres d'un pattern.
        
        Règle: Si |score| > threshold → appartient au pattern
        """
        # Scores des lignes (colonne de U)
        row_scores = np.abs(self.U[:, pattern_idx])
        
        # Scores des colonnes (ligne de Vt)
        col_scores = np.abs(self.Vt[pattern_idx, :])
        
        # Membres détectés
        row_members = [self.row_names[i] for i, s in enumerate(row_scores) if s > threshold]
        col_members = [self.col_names[j] for j, s in enumerate(col_scores) if s > threshold]
        
        return {
            "pattern_index": pattern_idx,
            "row_members": row_members,
            "row_scores": {self.row_names[i]: float(s) for i, s in enumerate(row_scores) if s > threshold},
            "col_members": col_members,
            "col_scores": {self.col_names[j]: float(s) for j, s in enumerate(col_scores) if s > threshold},
            "importance_percent": float(self.variance_explained[pattern_idx])
        }
    
    def reconstruct_value(self, row_idx: int, col_idx: int, k: int) -> Dict:
        """
        Reconstruit une valeur avec k patterns.
        
        Formule: â_ij = Σₚ σₚ × U[i,p] × V[j,p]
        """
        k = min(k, len(self.sigma))
        terms = []
        total = 0
        
        for p in range(k):
            term = self.sigma[p] * self.U[row_idx, p] * self.Vt[p, col_idx]
            terms.append({
                "pattern": p + 1,
                "sigma": float(self.sigma[p]),
                "U_value": float(self.U[row_idx, p]),
                "V_value": float(self.Vt[p, col_idx]),
                "contribution": float(term)
            })
            total += term
        
        return {
            "position": f"({self.row_names[row_idx]}, {self.col_names[col_idx]})",
            "valeur_originale": float(self.A[row_idx, col_idx]),
            "valeur_reconstruite": float(total),
            "erreur": float(abs(self.A[row_idx, col_idx] - total)),
            "termes": terms
        }
    
    def get_matrices(self) -> Dict:
        """Retourne toutes les matrices SVD."""
        return {
            "A": {
                "data": self.A.tolist(),
                "rows": self.row_names,
                "cols": self.col_names
            },
            "U": {
                "data": self.U.tolist(),
                "rows": self.row_names,
                "cols": [f"Pattern_{i+1}" for i in range(self.U.shape[1])]
            },
            "sigma": self.sigma.tolist(),
            "Vt": {
                "data": self.Vt.tolist(),
                "rows": [f"Pattern_{i+1}" for i in range(self.Vt.shape[0])],
                "cols": self.col_names
            }
        }


# =============================================================================
# 📊 OPTION 1 : CLIENTS × JOURS
# =============================================================================

# Constantes pour nommer les patterns
JOURS_SEMAINE = ['lun', 'mar', 'mer', 'jeu', 'ven', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi']
JOURS_WEEKEND = ['sam', 'dim', 'samedi', 'dimanche']

def analyze_option1(data: np.ndarray, clients: List[str], jours: List[str], 
                    k: int = 2, threshold: float = 0.2) -> Dict:
    """
    Analyse complète Option 1: Clients × Jours.
    
    Détecte les patterns semaine/weekend et segmente les clients.
    """
    engine = SVDEngine(data, clients, jours)
    
    # Analyser les patterns
    patterns = []
    for p in range(min(k, len(engine.sigma))):
        members = engine.detect_pattern_members(p, threshold)
        
        # Nommer le pattern basé sur les jours
        jours_pattern = members['col_members']
        nb_semaine = sum(1 for j in jours_pattern if any(s in j.lower() for s in JOURS_SEMAINE))
        nb_weekend = sum(1 for j in jours_pattern if any(s in j.lower() for s in JOURS_WEEKEND))
        
        if nb_semaine > nb_weekend:
            nom = "Clients de SEMAINE"
            emoji = "💼"
            suggestion = "Offres 'menu du midi', 'formule express', 'carte fidélité'"
        elif nb_weekend > nb_semaine:
            nom = "Clients du WEEKEND"
            emoji = "🎉"
            suggestion = "Offres 'brunch', 'menu famille', 'happy hour'"
        else:
            nom = f"Pattern {p+1}"
            emoji = "📊"
            suggestion = "Analyser plus en détail"
        
        patterns.append({
            "numero": p + 1,
            "nom": nom,
            "emoji": emoji,
            "importance_percent": members['importance_percent'],
            "clients": members['row_members'],
            "jours": members['col_members'],
            "suggestion": suggestion
        })
    
    # Jours les plus chargés
    totaux_jours = np.sum(data, axis=0)
    jours_charges = sorted(
        [{"jour": jours[i], "total": int(totaux_jours[i])} for i in range(len(jours))],
        key=lambda x: x['total'], reverse=True
    )
    
    # Fidélité clients
    totaux_clients = np.sum(data, axis=1)
    fidelite = []
    for i, client in enumerate(clients):
        total = int(totaux_clients[i])
        if total >= 10:
            cat, emoji = "VIP", "⭐"
        elif total >= 5:
            cat, emoji = "Régulier", "👍"
        elif total >= 2:
            cat, emoji = "Occasionnel", "👋"
        else:
            cat, emoji = "Nouveau", "🆕"
        fidelite.append({"client": client, "visites": total, "categorie": cat, "emoji": emoji})
    fidelite.sort(key=lambda x: x['visites'], reverse=True)
    
    # Prédictions
    approx = engine.approximate(k)
    predictions = {jours[j]: float(np.sum(np.array(approx['A_approx'])[:, j])) for j in range(len(jours))}
    
    return {
        "option": "clients_jours",
        "svd_analysis": engine.get_analysis(),
        "matrices": engine.get_matrices(),
        "patterns": patterns,
        "jours_charges": jours_charges[:5],
        "fidelite_clients": fidelite,
        "predictions": predictions,
        "approximation": approx
    }


# =============================================================================
# 📊 OPTION 2 : JOURS × HEURES
# =============================================================================

HEURES_MIDI = [11, 12, 13, 14, '11h', '12h', '13h', '14h']
HEURES_SOIR = [19, 20, 21, 22, '19h', '20h', '21h', '22h']
HEURES_CREUX = [15, 16, 17, 18, '15h', '16h', '17h', '18h']

def analyze_option2(data: np.ndarray, jours: List[str], heures: List[str], k: int = 2) -> Dict:
    """
    Analyse complète Option 2: Jours × Heures.
    
    Détecte les patterns rush midi/soir et génère le planning personnel.
    """
    engine = SVDEngine(data, jours, heures)
    
    # Analyser les patterns
    patterns = []
    for p in range(min(k, len(engine.sigma))):
        members = engine.detect_pattern_members(p, 0.2)
        
        # Nommer le pattern basé sur les heures
        heures_pattern = members['col_members']
        nb_midi = sum(1 for h in heures_pattern if any(str(m) in str(h) for m in HEURES_MIDI))
        nb_soir = sum(1 for h in heures_pattern if any(str(s) in str(h) for s in HEURES_SOIR))
        nb_creux = sum(1 for h in heures_pattern if any(str(c) in str(h) for c in HEURES_CREUX))
        
        if nb_midi > nb_soir and nb_midi > nb_creux:
            nom = "Rush du MIDI"
            emoji = "☀️"
            suggestion = "Renforcer personnel 11h-14h, préparer plats du jour"
        elif nb_soir > nb_midi and nb_soir > nb_creux:
            nom = "Rush du SOIR"
            emoji = "🌙"
            suggestion = "Renforcer personnel 19h-22h, service à table"
        elif nb_creux > 0:
            nom = "Creux APRÈS-MIDI"
            emoji = "😴"
            suggestion = "Réduire personnel ou proposer happy hour"
        else:
            nom = f"Pattern {p+1}"
            emoji = "🕐"
            suggestion = "Analyser les horaires"
        
        patterns.append({
            "numero": p + 1,
            "nom": nom,
            "emoji": emoji,
            "importance_percent": members['importance_percent'],
            "jours": members['row_members'],
            "heures": members['col_members'],
            "suggestion": suggestion
        })
    
    # Heures de pointe
    totaux_heures = np.sum(data, axis=0)
    heures_pointe = sorted(
        [{"heure": heures[j], "total": int(totaux_heures[j])} for j in range(len(heures))],
        key=lambda x: x['total'], reverse=True
    )
    
    # Heures creuses
    heures_creuses = sorted(
        [{"heure": heures[j], "total": int(totaux_heures[j])} for j in range(len(heures))],
        key=lambda x: x['total']
    )
    
    # Planning personnel
    planning = []
    for i, jour in enumerate(jours):
        for j, heure in enumerate(heures):
            affluence = float(data[i, j])
            if affluence <= 10:
                personnel, niveau = 1, "faible"
            elif affluence <= 25:
                personnel, niveau = 2, "normal"
            elif affluence <= 40:
                personnel, niveau = 3, "fort"
            else:
                personnel, niveau = 4, "rush"
            
            planning.append({
                "jour": jour, "heure": heure, 
                "affluence": affluence, "personnel": personnel, "niveau": niveau
            })
    
    return {
        "option": "jours_heures",
        "svd_analysis": engine.get_analysis(),
        "matrices": engine.get_matrices(),
        "patterns": patterns,
        "heures_pointe": heures_pointe[:5],
        "heures_creuses": heures_creuses[:3],
        "planning": planning,
        "approximation": engine.approximate(k)
    }


# =============================================================================
# 📊 OPTION 3 : PLATS × CLIENTS (RECOMMANDATION)
# =============================================================================

# Classification des plats enrichie
PLATS_HEALTHY = [
    'salade', 'légume', 'poisson', 'saumon', 'soupe', 'quinoa', 'végé', 'végétarien',
    'cabillaud', 'crevettes', 'vapeur', 'fruits', 'niçoise', 'césar'
]
PLATS_VIANDE = [
    'steak', 'burger', 'viande', 'boeuf', 'poulet', 'grillade', 'entrecôte',
    'cordon bleu', 'escalope', 'panée', 'bacon', 'rôti', 'saucisse', 'brochette'
]
PLATS_DESSERT = [
    'tiramisu', 'fondant', 'chocolat', 'tarte', 'gâteau', 'glace', 'dessert',
    'crème brûlée', 'mousse', 'cheesecake', 'vanille', 'pommes'
]
PLATS_PIZZA_PATES = [
    'pizza', 'margherita', 'fromages', 'lasagnes', 'spaghetti', 'penne', 'arrabiata'
]
PLATS_TRADITIONNEL = [
    'couscous', 'riz', 'cantonais', 'royal', 'bruschetta'
]
PLATS_BOISSONS = [
    'café', 'thé', 'soda', 'eau', 'plate', 'gazeuse'
]

def analyze_option3(data: np.ndarray, plats: List[str], clients: List[str], k: int = 3) -> Dict:
    """
    Analyse complète Option 3: Plats × Clients.
    
    Détecte les profils culinaires et fait des recommandations.
    """
    engine = SVDEngine(data, plats, clients)
    
    # Analyser les patterns
    patterns = []
    for p in range(min(k, len(engine.sigma))):
        members = engine.detect_pattern_members(p, 0.2)
        
        # Nommer le pattern basé sur les plats
        plats_pattern = members['row_members']
        nb_healthy = sum(1 for pl in plats_pattern if any(h in pl.lower() for h in PLATS_HEALTHY))
        nb_viande = sum(1 for pl in plats_pattern if any(v in pl.lower() for v in PLATS_VIANDE))
        nb_dessert = sum(1 for pl in plats_pattern if any(d in pl.lower() for d in PLATS_DESSERT))
        nb_pizza = sum(1 for pl in plats_pattern if any(p in pl.lower() for p in PLATS_PIZZA_PATES))
        nb_trad = sum(1 for pl in plats_pattern if any(t in pl.lower() for t in PLATS_TRADITIONNEL))
        
        # Trouver le maximum
        scores = {
            "HEALTHY": (nb_healthy, "🥗", "Proposer salades, bowls, poissons, crevettes"),
            "CARNIVORE": (nb_viande, "🥩", "Proposer grillades, steaks, burgers, poulet"),
            "GOURMAND": (nb_dessert, "🍰", "Proposer desserts, café gourmand, glaces"),
            "PIZZA/PÂTES": (nb_pizza, "🍕", "Proposer pizzas, lasagnes, pâtes"),
            "TRADITIONNEL": (nb_trad, "🍲", "Proposer couscous, riz, plats du terroir")
        }
        
        best = max(scores.items(), key=lambda x: x[1][0])
        if best[1][0] > 0:
            nom = f"Profil {best[0]}"
            emoji = best[1][1]
            suggestion = best[1][2]
        else:
            nom = f"Profil {p+1}"
            emoji = "🍽️"
            suggestion = "Analyser les préférences"
        
        patterns.append({
            "numero": p + 1,
            "nom": nom,
            "emoji": emoji,
            "importance_percent": members['importance_percent'],
            "plats": members['row_members'],
            "clients": members['col_members'],
            "suggestion": suggestion
        })
    
    # Plats populaires
    totaux_plats = np.sum(data, axis=1)
    plats_populaires = sorted(
        [{"plat": plats[i], "commandes": int(totaux_plats[i])} for i in range(len(plats))],
        key=lambda x: x['commandes'], reverse=True
    )
    
    # Profils clients
    profils = []
    for j, client in enumerate(clients):
        commandes = data[:, j]
        plats_client = [(plats[i], int(commandes[i])) for i in range(len(plats)) if commandes[i] > 0]
        plats_client.sort(key=lambda x: x[1], reverse=True)
        
        # Déterminer le profil avec toutes les catégories
        nb_h = sum(1 for p, _ in plats_client if any(h in p.lower() for h in PLATS_HEALTHY))
        nb_v = sum(1 for p, _ in plats_client if any(v in p.lower() for v in PLATS_VIANDE))
        nb_d = sum(1 for p, _ in plats_client if any(d in p.lower() for d in PLATS_DESSERT))
        nb_p = sum(1 for p, _ in plats_client if any(pz in p.lower() for pz in PLATS_PIZZA_PATES))
        nb_t = sum(1 for p, _ in plats_client if any(t in p.lower() for t in PLATS_TRADITIONNEL))
        
        # Trouver le profil dominant
        # Ordre de priorité en cas d'égalité : Healthy > Pizza > Gourmand > Traditionnel > Carnivore
        profil_scores = {
            "Healthy": (nb_h, "🥗"),
            "Pizza Lover": (nb_p, "🍕"),
            "Gourmand": (nb_d, "🍰"),
            "Traditionnel": (nb_t, "🍲"),
            "Carnivore": (nb_v, "🥩")
        }
        
        best_profil = max(profil_scores.items(), key=lambda x: x[1][0])
        if best_profil[1][0] > 0:
            profil, emoji = best_profil[0], best_profil[1][1]
        else:
            profil, emoji = "Classique", "🍽️"
        
        profils.append({
            "client": client,
            "profil": profil,
            "emoji": emoji,
            "plats_preferes": [p for p, _ in plats_client[:3]]
        })
    
    return {
        "option": "plats_clients",
        "svd_analysis": engine.get_analysis(),
        "matrices": engine.get_matrices(),
        "patterns": patterns,
        "plats_populaires": plats_populaires,
        "profils_clients": profils,
        "approximation": engine.approximate(k)
    }


def recommend_dishes(data: np.ndarray, plats: List[str], clients: List[str], 
                    client_cible: str, k: int = 3, top_n: int = 5) -> Dict:
    """
    Recommande des plats à un client en utilisant la SVD.
    
    Algorithme:
    1. Reconstruire la matrice avec k patterns
    2. Trouver les plats avec score prédit élevé
    3. Exclure les plats déjà commandés fréquemment
    """
    try:
        client_idx = clients.index(client_cible)
    except ValueError:
        return {"error": f"Client '{client_cible}' non trouvé"}
    
    engine = SVDEngine(data, plats, clients)
    approx = engine.approximate(k)
    A_approx = np.array(approx['A_approx'])
    
    # Scores prédits pour le client
    scores_predits = A_approx[:, client_idx]
    scores_reels = data[:, client_idx]
    
    # Recommandations : plats peu commandés mais score prédit élevé
    recommendations = []
    for i, plat in enumerate(plats):
        if scores_reels[i] <= 1 and scores_predits[i] > 0.5:
            recommendations.append({
                "plat": plat,
                "score": float(scores_predits[i]),
                "raison": "Correspond à votre profil culinaire"
            })
    
    recommendations.sort(key=lambda x: x['score'], reverse=True)
    
    # Profil du client (logique robuste)
    nb_h = sum(1 for i, p in enumerate(plats) if scores_reels[i] > 0 and any(h in p.lower() for h in PLATS_HEALTHY))
    nb_v = sum(1 for i, p in enumerate(plats) if scores_reels[i] > 0 and any(v in p.lower() for v in PLATS_VIANDE))
    nb_d = sum(1 for i, p in enumerate(plats) if scores_reels[i] > 0 and any(d in p.lower() for d in PLATS_DESSERT))
    nb_p = sum(1 for i, p in enumerate(plats) if scores_reels[i] > 0 and any(pz in p.lower() for pz in PLATS_PIZZA_PATES))
    nb_t = sum(1 for i, p in enumerate(plats) if scores_reels[i] > 0 and any(t in p.lower() for t in PLATS_TRADITIONNEL))
    
    profil_scores = {
        "Healthy": (nb_h, "🥗"),
        "Pizza Lover": (nb_p, "🍕"),
        "Gourmand": (nb_d, "🍰"),
        "Traditionnel": (nb_t, "🍲"),
        "Carnivore": (nb_v, "🥩")
    }
    
    best_profil = max(profil_scores.items(), key=lambda x: x[1][0])
    if best_profil[1][0] > 0:
        profil, emoji = best_profil[0], best_profil[1][1]
    else:
        profil, emoji = "Classique", "🍽️"
    
    return {
        "client": client_cible,
        "profil": {"type": profil, "emoji": emoji},
        "recommendations": recommendations[:top_n],
        "plats_deja_aimes": [plats[i] for i in range(len(plats)) if scores_reels[i] >= 2][:5]
    }


# =============================================================================
# 🌐 ENDPOINTS API
# =============================================================================

@app.get("/")
async def root():
    """Page d'accueil de l'API."""
    return {
        "message": "🍽️ SVD Restaurant Analytics API",
        "version": "2.0.0",
        "status": "✅ Calculs SVD réels avec NumPy/SciPy",
        "documentation": "/docs",
        "endpoints": [
            "POST /api/analyze/option1",
            "POST /api/analyze/option2", 
            "POST /api/analyze/option3",
            "POST /api/recommend",
            "POST /api/svd/compute",
            "POST /api/svd/detailed",
            "POST /api/weeks/upload-history-manual"
        ]
    }



@app.post("/api/analyze/option1")
async def api_analyze_option1(request: Option1Request):
    """Analyse complète Option 1: Clients × Jours."""
    try:
        data = np.array(request.data)
        result = analyze_option1(data, request.clients, request.jours, request.k, request.threshold)
        return {"success": True, **result}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/analyze/option2")
async def api_analyze_option2(request: Option2Request):
    """
    Analyse complète Option 2: Jours × Heures.
    
    NOUVEAU: Les données sont automatiquement stockées dans PostgreSQL
    pour l'accumulation LSTM. Chaque analyse = 1 semaine ajoutée.
    """
    try:
        data = np.array(request.data)
        result = analyze_option2(data, request.jours, request.heures, request.k)
        
        # Stocker automatiquement dans PostgreSQL pour les prédictions LSTM
        storage_info = None
        if STORAGE_AVAILABLE and data.shape == (7, 8):
            try:
                # Ajouter comme nouvelle semaine (numéro auto-incrémenté)
                storage_result = weekly_storage.add_days_from_matrix(data)
                
                if storage_result.get("week_created"):
                    storage_info = {
                        "week_created": True,
                        "week_number": storage_result.get("week_number"),
                        "total_weeks": weekly_storage.count_weeks(),
                        "message": f"Semaine {storage_result.get('week_number')} ajoutée à l'historique"
                    }
                    
                    # Entraîner LSTM automatiquement si seuil atteint
                    if weekly_storage.count_weeks() >= MINIMUM_WEEKS_FOR_LSTM:
                        if LSTM_AVAILABLE and not weekly_storage.is_lstm_trained():
                            matrices = weekly_storage.get_all_weeks()
                            train_result = svd_lstm_predictor.train(matrices, epochs=100, verbose=0)
                            weekly_storage.mark_lstm_trained(len(matrices), train_result)
                            storage_info["lstm_trained"] = True
                            storage_info["message"] += " | LSTM entraîné automatiquement"
                else:
                    storage_info = {
                        "week_created": False,
                        "pending_days": storage_result.get("pending_days", 0),
                        "message": storage_result.get("message", "Données en attente")
                    }
            except Exception as e:
                print(f"⚠️ Erreur stockage: {e}")
                storage_info = {"error": str(e)}
        
        return {
            "success": True, 
            **result,
            "storage": storage_info
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/analyze/option3")
async def api_analyze_option3(request: Option3Request):
    """Analyse complète Option 3: Plats × Clients."""
    try:
        data = np.array(request.data)
        result = analyze_option3(data, request.plats, request.clients, request.k)
        return {"success": True, **result}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/recommend")
async def api_recommend(request: RecommendRequest):
    """Recommande des plats à un client."""
    try:
        data = np.array(request.data)
        result = recommend_dishes(data, request.plats, request.clients, 
                                  request.client_cible, top_n=request.top_n)
        return {"success": True, **result}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/svd/compute")
async def api_svd_compute(request: MatrixInput):
    """Calcule la SVD d'une matrice."""
    try:
        data = np.array(request.data)
        engine = SVDEngine(data, request.row_names, request.col_names)
        
        return {
            "success": True,
            "analysis": engine.get_analysis(),
            "matrices": engine.get_matrices()
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/svd/detailed")
async def api_svd_detailed(request: MatrixInput):
    """Calcul SVD détaillé étape par étape (pédagogique)."""
    try:
        data = np.array(request.data)
        engine = SVDEngine(data, request.row_names, request.col_names)
        
        # Calculs intermédiaires
        A_At = data @ data.T  # Pour trouver U
        At_A = data.T @ data  # Pour trouver V
        
        # Reconstruction exemple
        recon = engine.reconstruct_value(0, 0, 2)
        
        return {
            "success": True,
            "etapes": {
                "1_matrice_originale": {
                    "description": "Matrice A de départ",
                    "A": data.tolist(),
                    "dimensions": f"{data.shape[0]} × {data.shape[1]}"
                },
                "2_A_At": {
                    "description": "A × Aᵀ (pour trouver U via valeurs propres)",
                    "matrice": A_At.tolist()
                },
                "3_At_A": {
                    "description": "Aᵀ × A (pour trouver V via valeurs propres)",
                    "matrice": At_A.tolist()
                },
                "4_valeurs_singulieres": {
                    "description": "σᵢ = √λᵢ (racines des valeurs propres)",
                    "sigma": engine.sigma.tolist(),
                    "sigma_squared": (engine.sigma ** 2).tolist()
                },
                "5_matrice_U": {
                    "description": "Vecteurs propres de A×Aᵀ (profils lignes)",
                    "U": engine.U.tolist()
                },
                "6_matrice_Vt": {
                    "description": "Vecteurs propres de Aᵀ×A (profils colonnes)",
                    "Vt": engine.Vt.tolist()
                },
                "7_variance": {
                    "description": "Importance de chaque pattern",
                    "variance_percent": engine.variance_explained.tolist(),
                    "cumulative_percent": engine.cumulative_variance.tolist()
                },
                "8_reconstruction_exemple": recon
            }
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# Note: Les endpoints /api/weeks/* et le stockage PostgreSQL sont définis plus bas
# Voir section "STOCKAGE HEBDOMADAIRE POSTGRESQL - DÉTECTION AUTOMATIQUE" (ligne ~1165)






# =============================================================================
# 🧠 SVD + LSTM PRÉDICTION (Coefficients Projetés)
# =============================================================================

# Import conditionnel pour éviter erreur si TensorFlow non installé
try:
    from models.svd_lstm_projected import SVDLSTMProjected
    LSTM_AVAILABLE = True
    svd_lstm_predictor = SVDLSTMProjected(k=2, sequence_length=4)
except ImportError:
    LSTM_AVAILABLE = False
    svd_lstm_predictor = None


class LSTMTrainRequest(BaseModel):
    """Requête d'entraînement SVD+LSTM."""
    weeks: List[List[List[float]]] = Field(..., description="Liste de matrices 7×8")
    epochs: Optional[int] = Field(100, description="Époques d'entraînement")


class LSTMPredictRequest(BaseModel):
    """Requête de prédiction SVD+LSTM."""
    last_weeks: List[List[List[float]]] = Field(..., description="4 dernières semaines")


@app.get("/api/lstm/status")
async def lstm_status():
    """Vérifie si le module LSTM est disponible."""
    return {
        "available": LSTM_AVAILABLE,
        "trained": svd_lstm_predictor.is_trained if LSTM_AVAILABLE else False,
        "k": svd_lstm_predictor.k if LSTM_AVAILABLE else None,
        "sequence_length": svd_lstm_predictor.sequence_length if LSTM_AVAILABLE else None
    }


@app.post("/api/lstm/train")
async def train_lstm(request: LSTMTrainRequest):
    """
    Entraîne le modèle SVD+LSTM sur les données historiques.
    
    Pipeline:
    1. SVD globale → U_k, V_k FIXES
    2. C_t = Uₖᵀ × A_t × Vₖ pour chaque semaine
    3. LSTM prédit les coefficients
    """
    if not LSTM_AVAILABLE:
        raise HTTPException(
            status_code=503,
            detail="TensorFlow non installé. Exécutez: pip install tensorflow scikit-learn"
        )
    
    try:
        weeks = [np.array(w) for w in request.weeks]
        result = svd_lstm_predictor.train(weeks, epochs=request.epochs, verbose=0)
        
        return {
            "success": True,
            "message": "Modèle SVD+LSTM entraîné avec succès",
            "result": result
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/lstm/predict-week")
async def predict_week(request: LSTMPredictRequest):
    """
    Prédit la semaine suivante avec le modèle SVD+LSTM.
    
    Pipeline:
    1. Projeter les semaines: C_t = Uₖᵀ × A_t × Vₖ
    2. LSTM prédit Ĉ_{t+1}
    3. Reconstruire: Â = Uₖ × Ĉ × Vₖᵀ
    """
    if not LSTM_AVAILABLE:
        raise HTTPException(status_code=503, detail="TensorFlow non installé")
    
    if not svd_lstm_predictor.is_trained:
        raise HTTPException(status_code=400, detail="Le modèle doit être entraîné d'abord")
    
    try:
        last_weeks = [np.array(w) for w in request.last_weeks]
        prediction = svd_lstm_predictor.predict_week(last_weeks)
        
        return {
            "success": True,
            **prediction
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))





# =============================================================================
# 📦 STOCKAGE HEBDOMADAIRE POSTGRESQL - DÉTECTION AUTOMATIQUE
# =============================================================================

# Import du module de stockage
STORAGE_AVAILABLE = False
weekly_storage = None

try:
    from models.weekly_storage import (
        WeeklyStorage, 
        parse_csv_week, 
        load_historical_data,
        DAYS_LIST,
        HOURS_LIST,
        MINIMUM_WEEKS_FOR_LSTM,
        TARGET_WEEKS
    )
    weekly_storage = WeeklyStorage()
    STORAGE_AVAILABLE = True
    print("✅ Stockage PostgreSQL connecté")
except Exception as e:
    print(f"⚠️ PostgreSQL non disponible: {e}")


# Modèles Pydantic pour le stockage
class DayUploadRequest(BaseModel):
    """Upload d'un seul jour (format simplifié)."""
    jour: str = Field(..., description="Nom du jour: Lundi, Mardi, etc.")
    heures: List[int] = Field(..., description="8 valeurs: [11h, 12h, 13h, 14h, 19h, 20h, 21h, 22h]")

class DayCSVRequest(BaseModel):
    """Upload d'un jour depuis CSV."""
    csv_line: str = Field(..., description="Format: Lundi,5,35,42,28,8,25,35,28")

class MultiDayCSVRequest(BaseModel):
    """Upload de plusieurs jours depuis CSV."""
    csv_content: str = Field(..., description="CSV multi-lignes, 1 jour par ligne")

class WeekUploadRequest(BaseModel):
    """Upload d'une semaine complète (ancien format)."""
    week_number: int
    data: List[List[float]]
    notes: Optional[str] = None


@app.get("/api/weeks/status")
async def get_weeks_status():
    """
    Retourne le statut du stockage hebdomadaire.
    
    Inclut:
    - Nombre de semaines complètes
    - Jours en attente (pending)
    - État du modèle LSTM
    - Progression
    """
    if not STORAGE_AVAILABLE:
        raise HTTPException(status_code=503, detail="PostgreSQL non disponible")
    
    try:
        status = weekly_storage.get_status()
        
        # Message intelligent
        if status.weeks_count >= MINIMUM_WEEKS_FOR_LSTM:
            if status.lstm_trained:
                message = f"{status.weeks_count} semaines. Modèle LSTM prêt pour les prédictions."
            else:
                message = f"{status.weeks_count} semaines. Entraînement LSTM disponible."
        else:
            remaining = MINIMUM_WEEKS_FOR_LSTM - status.weeks_count
            message = f"{status.weeks_count}/{MINIMUM_WEEKS_FOR_LSTM} semaines. Encore {remaining} pour activer LSTM."
        
        # Info sur les jours en attente
        if status.pending_days_count > 0:
            message += f" ({status.pending_days_count}/7 jours en cours)"
        
        return {
            "success": True,
            "count": status.weeks_count,
            "minimum": status.weeks_minimum,
            "target": status.weeks_target,
            "ready_for_lstm": status.ready_for_lstm,
            "lstm_trained": status.lstm_trained,
            "lstm_trained_at": status.lstm_trained_at,
            "progress_percent": status.weeks_progress_percent,
            "weeks_list": status.weeks_list,
            "pending_days": status.pending_days_count,
            "pending_days_list": status.pending_days_list,
            "pending_days_remaining": status.pending_days_remaining,
            "message": message
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/weeks/add-day")
async def add_day(request: DayUploadRequest):
    """
    Ajoute un jour de données (format simplifié).
    
    L'utilisateur n'a pas besoin de spécifier le numéro de semaine.
    Quand 7 jours sont uploadés, une semaine est automatiquement créée.
    
    Exemple:
    - jour: "Lundi"
    - heures: [5, 35, 42, 28, 8, 25, 35, 28]
    """
    if not STORAGE_AVAILABLE:
        raise HTTPException(status_code=503, detail="PostgreSQL non disponible")
    
    if len(request.heures) != 8:
        raise HTTPException(
            status_code=400, 
            detail=f"Attendu 8 valeurs horaires [11h,12h,13h,14h,19h,20h,21h,22h], reçu {len(request.heures)}"
        )
    
    try:
        result = weekly_storage.add_day(request.jour, request.heures)
        
        # Si semaine complète et LSTM prêt, entraîner automatiquement
        if result.get("week_created") and weekly_storage.count_weeks() >= MINIMUM_WEEKS_FOR_LSTM:
            if LSTM_AVAILABLE and not weekly_storage.is_lstm_trained():
                await _auto_train_lstm()
                result["lstm_auto_trained"] = True
        
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/weeks/add-day-csv")
async def add_day_csv(request: DayCSVRequest):
    """
    Ajoute un jour depuis une ligne CSV.
    
    Format: jour,11h,12h,13h,14h,19h,20h,21h,22h
    Exemple: Lundi,5,35,42,28,8,25,35,28
    """
    if not STORAGE_AVAILABLE:
        raise HTTPException(status_code=503, detail="PostgreSQL non disponible")
    
    try:
        result = weekly_storage.add_day_from_csv_line(request.csv_line)
        
        if result.get("week_created") and weekly_storage.count_weeks() >= MINIMUM_WEEKS_FOR_LSTM:
            if LSTM_AVAILABLE and not weekly_storage.is_lstm_trained():
                await _auto_train_lstm()
                result["lstm_auto_trained"] = True
        
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/weeks/upload-csv")
async def upload_days_csv(request: MultiDayCSVRequest):
    """
    Upload CSV multi-jours (jusqu'à 7 jours = 1 semaine).
    
    Format (sans header optionnel):
    ```
    Lundi,5,35,42,28,8,25,35,28
    Mardi,6,38,45,30,10,28,38,30
    Mercredi,4,32,38,25,6,22,32,25
    Jeudi,8,42,50,35,15,38,48,40
    Vendredi,10,45,55,40,20,45,55,48
    Samedi,15,50,60,45,25,55,65,55
    Dimanche,12,42,48,35,18,40,50,42
    ```
    
    Quand 7 jours sont présents, une semaine est automatiquement créée.
    """
    if not STORAGE_AVAILABLE:
        raise HTTPException(status_code=503, detail="PostgreSQL non disponible")
    
    try:
        result = weekly_storage.add_days_from_csv(request.csv_content)
        
        if result.get("week_created") and weekly_storage.count_weeks() >= MINIMUM_WEEKS_FOR_LSTM:
            if LSTM_AVAILABLE and not weekly_storage.is_lstm_trained():
                await _auto_train_lstm()
                result["lstm_auto_trained"] = True
        
        status = weekly_storage.get_status()
        result["status"] = {
            "weeks_count": status.weeks_count,
            "pending_days": status.pending_days_count,
            "ready_for_lstm": status.ready_for_lstm,
            "lstm_trained": status.lstm_trained
        }
        
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/api/weeks/pending")
async def get_pending_days():
    """Retourne les jours en attente (pas encore une semaine complète)."""
    if not STORAGE_AVAILABLE:
        raise HTTPException(status_code=503, detail="PostgreSQL non disponible")
    
    try:
        pending = weekly_storage.get_pending_status()
        missing = set(DAYS_LIST) - set(pending.days_list)
        
        return {
            "success": True,
            "days_uploaded": pending.days_uploaded,
            "days_remaining": pending.days_remaining,
            "days_list": pending.days_list,
            "missing_days": list(missing),
            "is_week_complete": pending.is_week_complete
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/api/weeks/pending/clear")
async def clear_pending_days():
    """Supprime les jours en attente (sans créer de semaine)."""
    if not STORAGE_AVAILABLE:
        raise HTTPException(status_code=503, detail="PostgreSQL non disponible")
    
    return weekly_storage.clear_pending()


@app.get("/api/weeks/history")
async def get_weeks_history():
    """Retourne l'historique des semaines complètes."""
    if not STORAGE_AVAILABLE:
        raise HTTPException(status_code=503, detail="PostgreSQL non disponible")
    
    weeks_list = weekly_storage.get_weeks_list()
    return {
        "success": True,
        "count": len(weeks_list),
        "weeks": weeks_list
    }


@app.get("/api/weeks/{week_number}")
async def get_week(week_number: int):
    """Récupère les données d'une semaine spécifique."""
    if not STORAGE_AVAILABLE:
        raise HTTPException(status_code=503, detail="PostgreSQL non disponible")
    
    week = weekly_storage.get_week(week_number)
    if not week:
        raise HTTPException(status_code=404, detail=f"Semaine {week_number} non trouvée")
    
    return {
        "success": True,
        "week_number": week.week_number,
        "data": week.data,
        "uploaded_at": week.uploaded_at.isoformat(),
        "total_attendance": week.total_attendance,
        "notes": week.notes,
        "days": DAYS_LIST,
        "hours": HOURS_LIST
    }


@app.delete("/api/weeks/{week_number}")
async def delete_week(week_number: int):
    """Supprime une semaine."""
    if not STORAGE_AVAILABLE:
        raise HTTPException(status_code=503, detail="PostgreSQL non disponible")
    
    result = weekly_storage.delete_week(week_number)
    if not result["success"]:
        raise HTTPException(status_code=404, detail=result.get("error"))
    
    return {"success": True, "message": f"Semaine {week_number} supprimée"}


@app.delete("/api/weeks/clear/all")
async def clear_all_weeks():
    """Supprime toutes les semaines et réinitialise le modèle LSTM."""
    if not STORAGE_AVAILABLE:
        raise HTTPException(status_code=503, detail="PostgreSQL non disponible")
    
    return weekly_storage.clear_all()


@app.post("/api/weeks/train-lstm")
async def train_lstm_from_storage():
    """Entraîne le modèle LSTM avec les semaines stockées."""
    if not STORAGE_AVAILABLE:
        raise HTTPException(status_code=503, detail="PostgreSQL non disponible")
    
    if not LSTM_AVAILABLE:
        raise HTTPException(status_code=503, detail="TensorFlow non installé")
    
    weeks_count = weekly_storage.count_weeks()
    if weeks_count < MINIMUM_WEEKS_FOR_LSTM:
        raise HTTPException(
            status_code=400, 
            detail=f"Minimum {MINIMUM_WEEKS_FOR_LSTM} semaines requises, {weeks_count} disponibles"
        )
    
    try:
        matrices = weekly_storage.get_all_weeks()
        result = svd_lstm_predictor.train(matrices, epochs=100, verbose=0)
        
        weekly_storage.mark_lstm_trained(weeks_count, result)
        
        return {
            "success": True,
            "message": f"Modèle LSTM entraîné avec {weeks_count} semaines",
            "weeks_used": weeks_count,
            "metrics": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


class ManualHistoryRequest(BaseModel):
    """
    Requête pour uploader manuellement l'historique (ex: 12 semaines).
    """
    weeks: List[List[List[float]]] = Field(..., description="Liste de matrices 7x8")


@app.post("/api/weeks/upload-history-manual")
async def upload_history_manual(request: ManualHistoryRequest):
    """
    Upload manuel d'un historique complet (ex: 12 semaines).
    Déclenche l'entraînement LSTM immédiatement.
    """
    if not STORAGE_AVAILABLE:
        raise HTTPException(status_code=503, detail="PostgreSQL non disponible")
    
    try:
        weeks_added = 0
        errors = []
        
        # Récupérer le numéro de semaine de départ
        current_status = weekly_storage.get_status()
        start_week = current_status.weeks_count + 1
        
        # 1. Stocker les semaines avec numéros explicites
        for i, matrix_data in enumerate(request.weeks):
            data = np.array(matrix_data)
            
            if data.shape != (7, 8):
                errors.append(f"Semaine {i+1}: format invalide {data.shape}")
                continue
            
            week_number = start_week + i
            result = weekly_storage.add_week(week_number, data, notes=f"Import manuel S{i+1}")
            
            if result.get("success"):
                weeks_added += 1
            else:
                errors.append(f"Semaine {i+1}: {result.get('error', 'Erreur inconnue')}")
        
        # 2. Entraîner le LSTM si possible
        lstm_trained = False
        if LSTM_AVAILABLE and weeks_added >= MINIMUM_WEEKS_FOR_LSTM:
            train_result = await _auto_train_lstm()
            lstm_trained = train_result.get("success", False)
            
        status = weekly_storage.get_status()
        
        message = f"{weeks_added} semaines importées avec succès"
        if errors:
            message += f" ({len(errors)} erreurs)"
        
        return {
            "success": True,
            "message": message,
            "weeks_added": weeks_added,
            "lstm_trained": lstm_trained,
            "errors": errors if errors else None,
            "status": {
                "count": status.weeks_count,
                "ready_for_lstm": status.ready_for_lstm,
                "lstm_trained": status.lstm_trained
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Erreur import: {str(e)}")


async def _auto_train_lstm():
    """Entraîne automatiquement le LSTM quand assez de semaines sont disponibles."""
    if not LSTM_AVAILABLE or not STORAGE_AVAILABLE:
        return False
    
    try:
        matrices = weekly_storage.get_all_weeks()
        if len(matrices) >= MINIMUM_WEEKS_FOR_LSTM:
            result = svd_lstm_predictor.train(matrices, epochs=100, verbose=0)
            weekly_storage.mark_lstm_trained(len(matrices), result)
            return True
    except Exception as e:
        print(f"⚠️ Erreur auto-train LSTM: {e}")
    return False


# =============================================================================
# LANCEMENT
# =============================================================================

if __name__ == "__main__":
    import uvicorn
    print("🍽️ Démarrage de SVD Restaurant Analytics API...")
    print("📖 Documentation: http://localhost:8000/docs")
    uvicorn.run(app, host="0.0.0.0", port=8000)

