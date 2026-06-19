"""
SVD + LSTM sur Coefficients Projetés
====================================
Version mathématiquement robuste avec U_k et V_k fixes.

Pipeline:
1. SVD globale → U_k, V_k FIXES
2. C_t = Uₖᵀ × A_t × Vₖ pour chaque semaine
3. LSTM prédit Ĉ_{t+1}
4. Reconstruction : Â = Uₖ × Ĉ × Vₖᵀ
"""

import numpy as np
from typing import List, Dict, Tuple, Optional
from scipy.linalg import svd
from sklearn.preprocessing import StandardScaler
import os

os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'
from tensorflow import keras
from keras.models import Sequential
from keras.layers import LSTM, Dense, Dropout
from keras.callbacks import EarlyStopping


class SVDLSTMProjected:
    """
    Prédicteur SVD+LSTM avec coefficients projetés.
    
    Formules:
    - Projection: C_t = Uₖᵀ × A_t × Vₖ
    - Reconstruction: Â = Uₖ × Ĉ × Vₖᵀ
    """
    
    def __init__(self, 
                 k: int = 2,
                 sequence_length: int = 4,
                 n_days: int = 7,
                 n_hours: int = 8):
        """
        Args:
            k: Rang de l'approximation (nombre de composantes)
            sequence_length: Semaines en entrée du LSTM
            n_days: Jours par semaine (7)
            n_hours: Heures par jour (8)
        """
        self.k = k
        self.sequence_length = sequence_length
        self.n_days = n_days
        self.n_hours = n_hours
        
        # Matrices fixes après SVD globale
        self.U_k: Optional[np.ndarray] = None  # (7, k)
        self.V_k: Optional[np.ndarray] = None  # (8, k)
        
        # Normalisateur pour les coefficients
        self.scaler = StandardScaler()
        
        # Modèle LSTM
        self.model: Optional[Sequential] = None
        self.is_trained = False
        
    def compute_global_svd(self, weekly_matrices: List[np.ndarray]) -> Tuple[np.ndarray, np.ndarray]:
        """
        ÉTAPE 1 : Calcul de la SVD globale pour obtenir U_k et V_k FIXES.
        
        Méthode : Empiler toutes les semaines verticalement
        A_global = [A₁; A₂; ...; Aₙ]  de taille (n×7, 8)
        """
        # Empiler verticalement toutes les semaines
        A_global = np.vstack(weekly_matrices)  # (n*7, 8)
        
        # SVD globale
        U_full, sigma, Vt_full = svd(A_global, full_matrices=False)
        
        # Extraire U sur les 7 premiers jours (pattern moyen)
        n_weeks = len(weekly_matrices)
        U_blocks = [U_full[i*7:(i+1)*7, :self.k] for i in range(n_weeks)]
        self.U_k = np.mean(U_blocks, axis=0)  # (7, k)
        
        # V_k directement depuis Vt
        self.V_k = Vt_full[:self.k, :].T  # (8, k)
        
        # Calcul variance expliquée
        total_var = (sigma**2).sum()
        explained_var = (sigma[:self.k]**2).sum() / total_var * 100
        
        return self.U_k, self.V_k, explained_var
    
    def project_to_coefficients(self, A: np.ndarray) -> np.ndarray:
        """
        ÉTAPE 2 : Projette une matrice A dans l'espace des coefficients.
        
        Formule : C = Uₖᵀ × A × Vₖ
        """
        C = self.U_k.T @ A @ self.V_k  # (k, k)
        return C
    
    def reconstruct_from_coefficients(self, C: np.ndarray) -> np.ndarray:
        """
        ÉTAPE 4 : Reconstruit une matrice à partir des coefficients.
        
        Formule : Â = Uₖ × C × Vₖᵀ
        """
        A_hat = self.U_k @ C @ self.V_k.T  # (7, 8)
        return np.maximum(A_hat, 0)  # Valeurs positives
    
    def extract_features(self, weekly_matrices: List[np.ndarray]) -> np.ndarray:
        """Extrait les coefficients projetés de chaque semaine."""
        features = []
        for A in weekly_matrices:
            C = self.project_to_coefficients(A)
            features.append(C.flatten())  # (k²,)
        return np.array(features)
    
    def build_model(self) -> Sequential:
        """Construit le modèle LSTM."""
        input_dim = self.k * self.k
        
        model = Sequential([
            LSTM(32, return_sequences=True, 
                 input_shape=(self.sequence_length, input_dim)),
            Dropout(0.2),
            LSTM(16, return_sequences=False),
            Dropout(0.2),
            Dense(input_dim)
        ])
        
        model.compile(optimizer='adam', loss='mse', metrics=['mae'])
        self.model = model
        return model
    
    def prepare_sequences(self, features: np.ndarray) -> Tuple[np.ndarray, np.ndarray]:
        """Prépare les séquences d'entraînement."""
        features_scaled = self.scaler.fit_transform(features)
        
        X, y = [], []
        for i in range(len(features_scaled) - self.sequence_length):
            X.append(features_scaled[i:i + self.sequence_length])
            y.append(features_scaled[i + self.sequence_length])
        
        return np.array(X), np.array(y)
    
    def train(self, weekly_matrices: List[np.ndarray], 
              epochs: int = 100, verbose: int = 1) -> Dict:
        """
        Entraîne le pipeline complet.
        """
        n_weeks = len(weekly_matrices)
        min_required = self.sequence_length + 3
        
        if n_weeks < min_required:
            raise ValueError(f"Minimum {min_required} semaines requises, reçu {n_weeks}")
        
        # PHASE 1 : SVD Globale
        self.U_k, self.V_k, explained_var = self.compute_global_svd(weekly_matrices)
        
        # PHASE 2 : Extraction des coefficients
        features = self.extract_features(weekly_matrices)
        
        # Préparer séquences
        X, y = self.prepare_sequences(features)
        
        # PHASE 3 : Entraînement LSTM
        if self.model is None:
            self.build_model()
        
        early_stop = EarlyStopping(
            monitor='val_loss', patience=15, restore_best_weights=True
        )
        
        history = self.model.fit(
            X, y,
            epochs=epochs,
            batch_size=min(16, len(X)),
            validation_split=0.2,
            callbacks=[early_stop],
            verbose=verbose
        )
        
        self.is_trained = True
        
        return {
            "epochs_completed": len(history.history['loss']),
            "final_loss": float(history.history['loss'][-1]),
            "final_val_loss": float(history.history['val_loss'][-1]),
            "k": self.k,
            "coefficient_dim": self.k * self.k,
            "weeks_trained": n_weeks,
            "variance_explained": float(explained_var)
        }
    
    def predict_week(self, last_weeks: List[np.ndarray]) -> Dict:
        """Prédit la semaine suivante."""
        if not self.is_trained:
            raise ValueError("Le modèle doit être entraîné")
        
        if len(last_weeks) != self.sequence_length:
            raise ValueError(f"Exactement {self.sequence_length} semaines requises")
        
        # Projeter les semaines récentes
        features = self.extract_features(last_weeks)
        features_scaled = self.scaler.transform(features)
        features_scaled = features_scaled.reshape(1, self.sequence_length, -1)
        
        # Prédiction LSTM
        predicted_scaled = self.model.predict(features_scaled, verbose=0)
        predicted_flat = self.scaler.inverse_transform(predicted_scaled)[0]
        
        # Reshape et reconstruit
        C_predicted = predicted_flat.reshape(self.k, self.k)
        A_predicted = self.reconstruct_from_coefficients(C_predicted)
        
        # Résumé
        days = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"]
        hours = ["11h", "12h", "13h", "14h", "19h", "20h", "21h", "22h"]
        
        daily_totals = A_predicted.sum(axis=1)
        hourly_totals = A_predicted.sum(axis=0)
        
        return {
            "predicted_matrix": A_predicted.tolist(),
            "predicted_coefficients": C_predicted.tolist(),
            "days": days,
            "hours": hours,
            "total_predicted": float(A_predicted.sum()),
            "daily_totals": daily_totals.tolist(),
            "summary": {
                "total_week": int(A_predicted.sum()),
                "busiest_day": {
                    "name": days[int(np.argmax(daily_totals))],
                    "clients": int(np.max(daily_totals))
                },
                "busiest_hour": {
                    "name": hours[int(np.argmax(hourly_totals))],
                    "clients": int(np.max(hourly_totals))
                },
                "daily_breakdown": [
                    {"day": days[i], "clients": int(daily_totals[i])}
                    for i in range(len(days))
                ]
            }
        }
