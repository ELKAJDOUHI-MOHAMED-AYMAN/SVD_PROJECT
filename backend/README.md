# 🍽️ SVD Restaurant Analytics - Backend RÉEL

## ✅ Ce backend fait les VRAIS calculs SVD !

Ce n'est PAS des données mockées. Tous les calculs sont faits avec NumPy/SciPy.

## 📊 Résultats du test

```
🧪 TEST DES CALCULS SVD RÉELS
==================================================
Matrice A: 5 clients × 7 jours

📊 Valeurs singulières σᵢ:
   σ1 = 5.4086
   σ2 = 3.5616
   σ3 = 0.6539
   σ4 = 0.5655
   σ5 = 0.5616

📈 Variance expliquée:
   Pattern 1: 68.0% (cumulée: 68.0%)
   Pattern 2: 29.5% (cumulée: 97.5%)

🔍 PATTERNS DÉTECTÉS:

Pattern 1: Clients de SEMAINE 💼
   Importance: 68.0%
   Clients: ['Ahmed', 'Mohamed', 'Youssef']
   Jours: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven']

Pattern 2: Clients du WEEKEND 🎉
   Importance: 29.5%
   Clients: ['Fatima', 'Sara']
   Jours: ['Sam', 'Dim']

📐 APPROXIMATION RANG k=2:
   Erreur Frobenius: 1.0309
   Erreur relative: 15.72%
   Info capturée: 97.5%
```

## 🚀 Démarrage rapide

```bash
# 1. Installer les dépendances
pip install -r requirements.txt

# 2. Lancer le serveur
uvicorn api:app --reload --port 8000

# 3. Ouvrir la documentation
# http://localhost:8000/docs
```

## 📡 Endpoints

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/` | Info API |
| GET | `/api/demo/{1,2,3}` | Données de démo |
| POST | `/api/analyze/option1` | Clients × Jours |
| POST | `/api/analyze/option2` | Jours × Heures |
| POST | `/api/analyze/option3` | Plats × Clients |
| POST | `/api/recommend` | Recommandations |
| POST | `/api/svd/detailed` | Calculs détaillés |

## 📐 Formules implémentées

### SVD
```
A = U × Σ × Vᵀ
```

### Variance expliquée
```
Variance_i = σᵢ² / Σσⱼ² × 100%
```

### Approximation rang k
```
Aₖ = U[:,:k] × Σ[:k] × Vᵀ[:k,:]
```

### Erreur de Frobenius
```
||A - Aₖ||_F = √(Σᵢⱼ (aᵢⱼ - âᵢⱼ)²)
```

## 📝 Fichiers

| Fichier | Description |
|---------|-------------|
| `api.py` | Backend FastAPI complet (800+ lignes) |
| `requirements.txt` | Dépendances Python |
| `PROMPT_LOVABLE_UPDATE.md` | Prompt pour mettre à jour le frontend |
| `PROMPT_ANTIGRAVITY.md` | Prompt pour générer un nouveau backend |

## ✅ Vérifié

- ✅ Calculs SVD réels avec NumPy/SciPy
- ✅ Détection automatique des patterns
- ✅ Nommage intelligent (Semaine/Weekend, Midi/Soir, Healthy/Carnivore)
- ✅ Recommandation de plats
- ✅ Approximation low-rank
- ✅ Erreur de Frobenius
- ✅ Documentation Swagger automatique
