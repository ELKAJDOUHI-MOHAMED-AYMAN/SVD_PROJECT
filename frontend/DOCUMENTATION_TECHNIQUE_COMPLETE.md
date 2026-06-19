# 📚 Documentation Technique Complète
## SVD Restaurant Analytics - Projet de Fin de Module

---

# Table des Matières

1. [Vue d'Ensemble](#1-vue-densemble)
2. [Partie SVD - La Classe SVDEngine](#2-partie-svd---la-classe-svdengine)
3. [Option 1 : Clients × Jours](#3-option-1--clients--jours)
4. [Option 2 : Jours × Heures](#4-option-2--jours--heures)  
5. [Option 3 : Plats × Clients](#5-option-3--plats--clients)
6. [Partie LSTM - Prédictions](#6-partie-lstm---prédictions)
7. [Stockage PostgreSQL](#7-stockage-postgresql)

---

# 1. Vue d'Ensemble

## Architecture du Backend

```
backend/
├── api.py                      # API principale FastAPI
├── models/
│   ├── weekly_storage.py       # Stockage des semaines dans PostgreSQL
│   └── svd_lstm_projected.py   # Modèle SVD + LSTM pour prédictions
```

## Flux de Données

```
Frontend                    Backend                         Base de données
   │                           │                                  │
   │  POST /analyze/option1    │                                  │
   ├──────────────────────────►│                                  │
   │                           │  1. Validation Pydantic          │
   │                           │  2. Conversion NumPy             │
   │                           │  3. Calcul SVD                   │
   │                           │  4. Détection patterns           │
   │                           │  5. Génération résultats         │
   │  ◄─────────────────────────                                  │
   │  JSON response                                               │
```

---

# 2. Partie SVD - La Classe SVDEngine

**Fichier** : `backend/api.py` (lignes 97-227)

Cette classe contient toute la logique mathématique de la SVD.

## 2.1 Constructeur `__init__`

```python
class SVDEngine:
    def __init__(self, A: np.ndarray, row_names: List[str], col_names: List[str]):
        self.A = A.astype(float)           # Matrice de données
        self.row_names = row_names          # Noms des lignes
        self.col_names = col_names          # Noms des colonnes
        self.m, self.n = A.shape            # Dimensions
        
        # CALCUL SVD avec SciPy
        self.U, self.sigma, self.Vt = svd(self.A, full_matrices=False)
        
        # CALCUL VARIANCE EXPLIQUEE
        total_var = np.sum(self.sigma ** 2)
        self.variance_explained = (self.sigma ** 2) / total_var * 100
        self.cumulative_variance = np.cumsum(self.variance_explained)
```

### Ce que fait cette fonction :

| Étape | Code | Description |
|-------|------|-------------|
| 1 | `A.astype(float)` | Convertit la matrice en nombres décimaux |
| 2 | `svd(A, full_matrices=False)` | Calcule U, σ, Vᵀ |
| 3 | `sigma ** 2` | Élève chaque σ au carré |
| 4 | `np.sum(sigma ** 2)` | Somme des carrés = variance totale |
| 5 | `(sigma ** 2) / total * 100` | Pourcentage de chaque composante |
| 6 | `np.cumsum(...)` | Variance cumulée |

### Exemple numérique :

```
Entrée : A = [[2, 2, 1, 2, 1, 0, 0],
              [0, 0, 0, 0, 0, 2, 2],
              [1, 1, 1, 1, 1, 0, 0],
              [0, 0, 0, 0, 0, 1, 2]]

Après svd():
  sigma = [4.36, 3.60, 0.17, 0.00]

Calcul variance:
  sigma² = [19.01, 12.96, 0.03, 0.00]
  total = 32.00
  
  variance[0] = 19.01 / 32.00 × 100 = 59.4%
  variance[1] = 12.96 / 32.00 × 100 = 40.5%
  variance[2] = 0.03 / 32.00 × 100 = 0.1%
  
  cumulative = [59.4%, 99.9%, 100%, 100%]
```

---

## 2.2 Méthode `get_analysis()`

```python
def get_analysis(self) -> Dict:
    return {
        "valeurs_singulieres": self.sigma.tolist(),
        "variance_par_composante": self.variance_explained.tolist(),
        "variance_cumulee": self.cumulative_variance.tolist(),
        "rang_optimal_90": int(np.argmax(self.cumulative_variance >= 90) + 1),
        "rang_optimal_95": int(np.argmax(self.cumulative_variance >= 95) + 1),
        "rang_matrice": int(np.sum(self.sigma > 1e-10))
    }
```

### Ce que fait cette fonction :

| Champ | Calcul | Exemple |
|-------|--------|---------|
| `valeurs_singulieres` | Retourne σ | [4.36, 3.60, 0.17, 0.00] |
| `variance_par_composante` | % de chaque pattern | [59.4, 40.5, 0.1, 0.0] |
| `variance_cumulee` | % cumulé | [59.4, 99.9, 100, 100] |
| `rang_optimal_90` | Premier indice ≥ 90% | 2 (car 99.9% ≥ 90%) |
| `rang_matrice` | Nombre de σ > 0 | 3 |

---

## 2.3 Méthode `approximate(k)`

```python
def approximate(self, k: int) -> Dict:
    k = min(k, len(self.sigma))
    
    # Approximation rang k : Aₖ = U[:,:k] × Σ[:k] × Vᵀ[:k,:]
    A_approx = self.U[:, :k] @ np.diag(self.sigma[:k]) @ self.Vt[:k, :]
    
    # Erreur de Frobenius
    diff = self.A - A_approx
    erreur_frobenius = np.sqrt(np.sum(diff ** 2))
    norme_A = np.sqrt(np.sum(self.A ** 2))
    erreur_relative = (erreur_frobenius / norme_A) * 100
    
    return {
        "k": k,
        "A_original": self.A.tolist(),
        "A_approx": A_approx.tolist(),
        "erreur_frobenius": float(erreur_frobenius),
        "erreur_relative_percent": float(erreur_relative),
        "info_capturee_percent": float(self.cumulative_variance[k-1])
    }
```

### Ce que fait cette fonction :

**Étape 1** : Extraire les k premières colonnes/lignes
```
U_k = U[:, 0:k]     → Garder k colonnes de U
Σ_k = diag(σ[0:k])  → Matrice diagonale k×k
Vt_k = Vt[0:k, :]   → Garder k lignes de Vt
```

**Étape 2** : Calculer l'approximation
```
A_approx = U_k × Σ_k × Vt_k
```

**Étape 3** : Calculer l'erreur
```
diff = A - A_approx
erreur = √(Σ diff²)
```

### Exemple numérique (k=2) :

```
U_k = [[-0.82,  0.00],    # Ahmed
       [ 0.00, -0.71],    # Fatima  
       [-0.56,  0.00],    # Mohamed
       [ 0.00, -0.71]]    # Sara

Σ_k = [[4.36, 0.00],
       [0.00, 3.60]]

Vt_k = [[-0.41, -0.41, -0.26, -0.41, -0.26, 0.00, 0.00],  # Pattern 1
        [ 0.00,  0.00,  0.00,  0.00,  0.00, -0.60, -0.80]] # Pattern 2

Calcul : A_approx = U_k @ Σ_k @ Vt_k

Résultat A_approx :
        Lun   Mar   Mer   Jeu   Ven   Sam   Dim
Ahmed  [1.45  1.45  0.92  1.45  0.92  0.00  0.00]
Fatima [0.00  0.00  0.00  0.00  0.00  1.53  2.04]
Mohamed[1.00  1.00  0.63  1.00  0.63  0.00  0.00]
Sara   [0.00  0.00  0.00  0.00  0.00  1.53  2.04]

Erreur = √((2-1.45)² + (2-1.45)² + ...) = 0.17
Erreur relative = 0.17 / 5.66 × 100 = 3%
```

---

## 2.4 Méthode `detect_pattern_members(pattern_idx, threshold)`

```python
def detect_pattern_members(self, pattern_idx: int, threshold: float = 0.2) -> Dict:
    # Scores des lignes (colonne de U)
    row_scores = np.abs(self.U[:, pattern_idx])
    
    # Scores des colonnes (ligne de Vt)
    col_scores = np.abs(self.Vt[pattern_idx, :])
    
    # Membres détectés : |score| > threshold
    row_members = [self.row_names[i] for i, s in enumerate(row_scores) if s > threshold]
    col_members = [self.col_names[j] for j, s in enumerate(col_scores) if s > threshold]
    
    return {
        "row_members": row_members,
        "col_members": col_members,
        "importance_percent": float(self.variance_explained[pattern_idx])
    }
```

### Ce que fait cette fonction :

| Étape | Description |
|-------|-------------|
| 1 | Prendre la colonne `pattern_idx` de U → scores des lignes |
| 2 | Prendre la ligne `pattern_idx` de Vt → scores des colonnes |
| 3 | Garder les éléments où |score| > seuil (0.2) |

### Exemple numérique (Pattern 0, seuil=0.2) :

```
U[:, 0] = [-0.82, 0.00, -0.56, 0.00]  (colonne 0 de U)

Valeurs absolues : [0.82, 0.00, 0.56, 0.00]

Comparaison avec seuil 0.2 :
  - Ahmed:   0.82 > 0.2 ✓ → MEMBRE
  - Fatima:  0.00 < 0.2 ✗
  - Mohamed: 0.56 > 0.2 ✓ → MEMBRE
  - Sara:    0.00 < 0.2 ✗

Résultat : row_members = ["Ahmed", "Mohamed"]

Vt[0, :] = [-0.41, -0.41, -0.26, -0.41, -0.26, 0.00, 0.00]

Valeurs absolues : [0.41, 0.41, 0.26, 0.41, 0.26, 0.00, 0.00]

Comparaison avec seuil 0.2 :
  - Lundi:    0.41 > 0.2 ✓ → MEMBRE
  - Mardi:    0.41 > 0.2 ✓ → MEMBRE
  - Mercredi: 0.26 > 0.2 ✓ → MEMBRE
  - Jeudi:    0.41 > 0.2 ✓ → MEMBRE
  - Vendredi: 0.26 > 0.2 ✓ → MEMBRE
  - Samedi:   0.00 < 0.2 ✗
  - Dimanche: 0.00 < 0.2 ✗

Résultat : col_members = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"]
```

---

## 2.5 Méthode `reconstruct_value(row_idx, col_idx, k)`

```python
def reconstruct_value(self, row_idx: int, col_idx: int, k: int) -> Dict:
    terms = []
    total = 0
    
    for p in range(k):
        # â_ij = Σₚ σₚ × U[i,p] × V[j,p]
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
        "valeur_originale": float(self.A[row_idx, col_idx]),
        "valeur_reconstruite": float(total),
        "erreur": float(abs(self.A[row_idx, col_idx] - total)),
        "termes": terms
    }
```

### Ce que fait cette fonction :

Reconstruit une valeur spécifique A[i,j] en décomposant par pattern.

**Formule** :
```
â[i,j] = Σᵖ (σₚ × U[i,p] × Vt[p,j])
```

### Exemple numérique : Reconstruire A[Ahmed, Lundi] avec k=2

```
Position : i=0 (Ahmed), j=0 (Lundi)

Pattern 1 (p=0) :
  σ₀ = 4.36
  U[0,0] = -0.82
  Vt[0,0] = -0.41
  contribution₁ = 4.36 × (-0.82) × (-0.41) = 1.47

Pattern 2 (p=1) :
  σ₁ = 3.60
  U[0,1] = 0.00
  Vt[1,0] = 0.00
  contribution₂ = 3.60 × 0.00 × 0.00 = 0.00

Total : â[Ahmed, Lundi] = 1.47 + 0.00 = 1.47

Valeur réelle : A[Ahmed, Lundi] = 2
Erreur : |2 - 1.47| = 0.53
```

---

# 3. Option 1 : Clients × Jours

**Fichier** : `backend/api.py` - Fonction `analyze_option1()`

## 3.1 Structure de la Fonction

```python
def analyze_option1(data: np.ndarray, clients: List[str], jours: List[str], 
                    k: int = 2, threshold: float = 0.2) -> Dict:
```

## 3.2 Étape par Étape

### Étape 1 : Créer le moteur SVD

```python
engine = SVDEngine(data, clients, jours)
```

### Étape 2 : Détecter les patterns et les classifier

```python
JOURS_SEMAINE = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi']
JOURS_WEEKEND = ['samedi', 'dimanche']

for p in range(k):
    members = engine.detect_pattern_members(p, threshold)
    
    # Compter les jours de chaque type
    jours_semaine_count = sum(1 for j in members['col_members'] 
                              if j.lower() in JOURS_SEMAINE)
    jours_weekend_count = sum(1 for j in members['col_members'] 
                              if j.lower() in JOURS_WEEKEND)
    
    # Classification
    if jours_semaine_count > jours_weekend_count:
        nom = "Clients de SEMAINE"
        emoji = "💼"
    else:
        nom = "Clients du WEEKEND"
        emoji = "🎉"
```

### Exemple numérique :

```
Pattern 0 :
  col_members = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"]
  
  jours_semaine_count = 5 (Lun, Mar, Mer, Jeu, Ven)
  jours_weekend_count = 0
  
  5 > 0 → "Clients de SEMAINE" 💼

Pattern 1 :
  col_members = ["Samedi", "Dimanche"]
  
  jours_semaine_count = 0
  jours_weekend_count = 2
  
  0 < 2 → "Clients du WEEKEND" 🎉
```

### Étape 3 : Calculer les jours chargés

```python
totaux_jours = np.sum(data, axis=0)  # Somme par colonne

jours_charges = sorted([
    {"jour": jours[i], "total": int(totaux_jours[i])} 
    for i in range(len(jours))
], key=lambda x: x['total'], reverse=True)
```

### Exemple numérique :

```
data = [[2, 2, 1, 2, 1, 0, 0],
        [0, 0, 0, 0, 0, 2, 2],
        [1, 1, 1, 1, 1, 0, 0],
        [0, 0, 0, 0, 0, 1, 2]]

Somme par colonne (axis=0) :
  Lundi:    2+0+1+0 = 3
  Mardi:    2+0+1+0 = 3
  Mercredi: 1+0+1+0 = 2
  Jeudi:    2+0+1+0 = 3
  Vendredi: 1+0+1+0 = 2
  Samedi:   0+2+0+1 = 3
  Dimanche: 0+2+0+2 = 4

Tri décroissant :
  1. Dimanche: 4
  2. Lundi: 3
  3. Mardi: 3
  4. Jeudi: 3
  5. Samedi: 3
```

### Étape 4 : Classifier la fidélité des clients

```python
totaux_clients = np.sum(data, axis=1)  # Somme par ligne

for i, client in enumerate(clients):
    total = int(totaux_clients[i])
    
    if total >= 10:
        categorie, emoji = "VIP", "⭐"
    elif total >= 5:
        categorie, emoji = "Régulier", "👍"
    elif total >= 2:
        categorie, emoji = "Occasionnel", "👋"
    else:
        categorie, emoji = "Nouveau", "🆕"
```

### Exemple numérique :

```
Somme par ligne (axis=1) :
  Ahmed:   2+2+1+2+1+0+0 = 8  → ≥5 → Régulier 👍
  Fatima:  0+0+0+0+0+2+2 = 4  → ≥2 → Occasionnel 👋
  Mohamed: 1+1+1+1+1+0+0 = 5  → ≥5 → Régulier 👍
  Sara:    0+0+0+0+0+1+2 = 3  → ≥2 → Occasionnel 👋
```

### Étape 5 : Générer les prédictions

```python
approx = engine.approximate(k)
A_approx = np.array(approx['A_approx'])

predictions = {
    jours[j]: float(np.sum(A_approx[:, j])) 
    for j in range(len(jours))
}
```

### Exemple numérique :

```
A_approx = [[1.45, 1.45, 0.92, 1.45, 0.92, 0.00, 0.00],
            [0.00, 0.00, 0.00, 0.00, 0.00, 1.53, 2.04],
            [1.00, 1.00, 0.63, 1.00, 0.63, 0.00, 0.00],
            [0.00, 0.00, 0.00, 0.00, 0.00, 1.53, 2.04]]

Somme par colonne :
  Lundi:    1.45+0+1.00+0 = 2.45 clients prévus
  Mardi:    1.45+0+1.00+0 = 2.45
  Mercredi: 0.92+0+0.63+0 = 1.55
  Jeudi:    1.45+0+1.00+0 = 2.45
  Vendredi: 0.92+0+0.63+0 = 1.55
  Samedi:   0+1.53+0+1.53 = 3.06
  Dimanche: 0+2.04+0+2.04 = 4.08 ← Maximum
```

---

# 4. Option 2 : Jours × Heures

**Fichier** : `backend/api.py` - Fonction `analyze_option2()`

## 4.1 Structure de la Fonction

```python
def analyze_option2(data: np.ndarray, jours: List[str], heures: List[str], 
                    k: int = 2) -> Dict:
```

## 4.2 Données d'entrée

```
Matrice 7 jours × 8 heures :

         11h   12h   13h   14h   19h   20h   21h   22h
Lundi   [  5    35    42    28     8    25    35    28 ]
Mardi   [  6    38    45    30    10    28    38    30 ]
Mercredi[  4    32    38    25     6    22    32    25 ]
Jeudi   [  7    40    48    32    12    30    40    32 ]
Vendredi[  8    42    50    35    15    35    45    38 ]
Samedi  [ 10    45    55    40    18    40    50    42 ]
Dimanche[  6    35    42    30    12    32    42    35 ]
```

## 4.3 Classification des patterns

```python
HEURES_MIDI = ['11h', '12h', '13h', '14h']
HEURES_SOIR = ['19h', '20h', '21h', '22h']

for p in range(k):
    members = engine.detect_pattern_members(p, threshold=0.2)
    
    heures_midi_count = sum(1 for h in members['col_members'] 
                            if h in HEURES_MIDI)
    heures_soir_count = sum(1 for h in members['col_members'] 
                            if h in HEURES_SOIR)
    
    if heures_midi_count > heures_soir_count:
        nom = "Rush du MIDI"
        emoji = "☀️"
    else:
        nom = "Rush du SOIR"
        emoji = "🌙"
```

## 4.4 Calcul des heures de pointe

```python
totaux_heures = np.sum(data, axis=0)  # Somme par colonne

heures_pointe = sorted([
    {"heure": heures[j], "total": int(totaux_heures[j])} 
    for j in range(len(heures))
], key=lambda x: x['total'], reverse=True)[:5]
```

### Exemple numérique :

```
Somme par heure (toutes les colonnes) :
  11h: 5+6+4+7+8+10+6 = 46
  12h: 35+38+32+40+42+45+35 = 267
  13h: 42+45+38+48+50+55+42 = 320 ← MAXIMUM (Rush midi)
  14h: 28+30+25+32+35+40+30 = 220
  19h: 8+10+6+12+15+18+12 = 81
  20h: 25+28+22+30+35+40+32 = 212
  21h: 35+38+32+40+45+50+42 = 282
  22h: 28+30+25+32+38+42+35 = 230

Top 5 heures de pointe :
  1. 13h: 320 clients
  2. 21h: 282 clients
  3. 12h: 267 clients
  4. 22h: 230 clients
  5. 14h: 220 clients
```

## 4.5 Génération du planning personnel

```python
for i, jour in enumerate(jours):
    for j, heure in enumerate(heures):
        affluence = int(data[i, j])
        
        if affluence <= 10:
            personnel = 1
            niveau = "faible"
        elif affluence <= 25:
            personnel = 2
            niveau = "normal"
        elif affluence <= 40:
            personnel = 3
            niveau = "fort"
        else:
            personnel = 4
            niveau = "rush"
```

### Exemple numérique pour Lundi :

```
Lundi = [5, 35, 42, 28, 8, 25, 35, 28]

11h: 5  → ≤10 → 1 personne (faible)
12h: 35 → ≤40 → 3 personnes (fort)
13h: 42 → >40 → 4 personnes (rush)
14h: 28 → ≤40 → 3 personnes (fort)
19h: 8  → ≤10 → 1 personne (faible)
20h: 25 → ≤25 → 2 personnes (normal)
21h: 35 → ≤40 → 3 personnes (fort)
22h: 28 → ≤40 → 3 personnes (fort)
```

---

# 5. Option 3 : Plats × Clients

**Fichier** : `backend/api.py` - Fonction `analyze_option3()`

## 5.1 Structure de la Fonction

```python
def analyze_option3(data: np.ndarray, plats: List[str], clients: List[str], 
                    k: int = 3) -> Dict:
```

## 5.2 Données d'entrée

```
Matrice plats × clients (commandes) :

               Ahmed  Fatima  Mohamed  Sara  Karim
Salade César  [  1      8        2      7      1  ]
Salade Niçoise[  0      6        1      5      0  ]
Steak frites  [  9      0        7      1      8  ]
Burger Classic[  7      1        5      0      6  ]
Saumon grillé [  2      7        1      6      2  ]
```

## 5.3 Classification des plats par catégorie

```python
PLATS_HEALTHY = ['salade', 'légume', 'poisson', 'saumon', 'quinoa']
PLATS_VIANDE = ['steak', 'burger', 'viande', 'boeuf', 'poulet']
PLATS_DESSERT = ['tiramisu', 'fondant', 'chocolat', 'tarte']

def categoriser_plat(nom_plat):
    nom_lower = nom_plat.lower()
    
    for mot in PLATS_HEALTHY:
        if mot in nom_lower:
            return "healthy"
    for mot in PLATS_VIANDE:
        if mot in nom_lower:
            return "viande"
    for mot in PLATS_DESSERT:
        if mot in nom_lower:
            return "dessert"
    return "autre"
```

### Exemple :

```
"Salade César"   → "salade" dans HEALTHY → catégorie = "healthy"
"Steak frites"   → "steak" dans VIANDE → catégorie = "viande"
"Burger Classic" → "burger" dans VIANDE → catégorie = "viande"
"Saumon grillé"  → "saumon" dans HEALTHY → catégorie = "healthy"
```

## 5.4 Détection des profils culinaires

```python
for p in range(k):
    members = engine.detect_pattern_members(p, threshold=0.2)
    plats_du_pattern = members['row_members']
    
    # Compter les catégories
    count_healthy = sum(1 for plat in plats_du_pattern 
                        if categoriser_plat(plat) == "healthy")
    count_viande = sum(1 for plat in plats_du_pattern 
                       if categoriser_plat(plat) == "viande")
    
    # Classifier le pattern
    if count_healthy > count_viande:
        nom = "Profil HEALTHY"
        emoji = "🥗"
    else:
        nom = "Profil CARNIVORE"
        emoji = "🥩"
```

## 5.5 Calcul des plats populaires

```python
totaux_plats = np.sum(data, axis=1)  # Somme par ligne

plats_populaires = sorted([
    {"plat": plats[i], "commandes": int(totaux_plats[i])} 
    for i in range(len(plats))
], key=lambda x: x['commandes'], reverse=True)
```

### Exemple numérique :

```
Somme par plat (lignes) :
  Salade César:   1+8+2+7+1 = 19 commandes
  Salade Niçoise: 0+6+1+5+0 = 12 commandes
  Steak frites:   9+0+7+1+8 = 25 commandes ← MAXIMUM
  Burger Classic: 7+1+5+0+6 = 19 commandes
  Saumon grillé:  2+7+1+6+2 = 18 commandes

Classement :
  1. Steak frites: 25
  2. Salade César: 19
  3. Burger Classic: 19
  4. Saumon grillé: 18
  5. Salade Niçoise: 12
```

## 5.6 Profils individuels des clients

```python
for j, client in enumerate(clients):
    commandes_client = data[:, j]  # Colonne du client
    
    # Trouver les plats commandés
    indices_tries = np.argsort(commandes_client)[::-1]  # Tri décroissant
    plats_preferes = [plats[i] for i in indices_tries[:3] 
                      if commandes_client[i] > 0]
    
    # Déterminer le profil dominant
    score_healthy = sum(commandes_client[i] 
                        for i in range(len(plats)) 
                        if categoriser_plat(plats[i]) == "healthy")
    score_viande = sum(commandes_client[i] 
                       for i in range(len(plats)) 
                       if categoriser_plat(plats[i]) == "viande")
    
    if score_healthy > score_viande:
        profil = "Healthy"
    else:
        profil = "Carnivore"
```

### Exemple numérique pour Ahmed :

```
Colonne Ahmed = [1, 0, 9, 7, 2]
                (César, Niçoise, Steak, Burger, Saumon)

Tri décroissant des indices : [2, 3, 4, 0, 1]
  → plats[2] = Steak: 9 commandes
  → plats[3] = Burger: 7 commandes
  → plats[4] = Saumon: 2 commandes

Plats préférés d'Ahmed : ["Steak frites", "Burger Classic", "Saumon grillé"]

Scores :
  healthy = César(1) + Niçoise(0) + Saumon(2) = 3
  viande = Steak(9) + Burger(7) = 16

16 > 3 → Profil = "Carnivore" 🥩
```

## 5.7 Algorithme de recommandation

```python
def recommend_dishes(data, plats, clients, client_cible, k=2, top_n=3):
    engine = SVDEngine(data.T, clients, plats)  # Transposée !
    approx = engine.approximate(k)
    A_approx = np.array(approx['A_approx']).T  # Re-transposer
    
    client_idx = clients.index(client_cible)
    
    recommendations = []
    for i, plat in enumerate(plats):
        score_reel = data[i, client_idx]
        score_predit = A_approx[i, client_idx]
        
        # Recommander si : peu commandé MAIS score prédit élevé
        if score_reel <= 1 and score_predit > 0.5:
            recommendations.append({
                "plat": plat,
                "score": float(score_predit),
                "raison": "Correspond à votre profil"
            })
    
    return sorted(recommendations, key=lambda x: x['score'], reverse=True)[:top_n]
```

### Exemple pour Fatima :

```
Commandes réelles Fatima = [8, 6, 0, 1, 7]
                           (César, Niçoise, Steak, Burger, Saumon)

Scores prédits (via A_approx) :
  Salade César:   8.2 (commandé 8× → pas recommandé)
  Salade Niçoise: 5.8 (commandé 6× → pas recommandé)
  Steak frites:   0.3 (commandé 0×, score < 0.5 → pas recommandé)
  Burger Classic: 0.8 (commandé 1×, score > 0.5 → RECOMMANDÉ)
  Saumon grillé:  6.9 (commandé 7× → pas recommandé)

Recommandation : Burger Classic (score 0.8)
  → Même si Fatima est "Healthy", le modèle détecte
    qu'elle pourrait aimer le Burger
```

---

# 6. Partie LSTM - Prédictions

**Fichier** : `backend/models/svd_lstm_projected.py`

## 6.1 Structure de la Classe

```python
class SVDLSTMProjected:
    def __init__(self, k: int = 3, sequence_length: int = 4):
        self.k = k                          # Rang SVD
        self.sequence_length = sequence_length  # Fenêtre temporelle
        self.U_global = None                # U de la SVD globale
        self.V_global = None                # V de la SVD globale
        self.lstm_model = None              # Modèle Keras
```

## 6.2 Méthode `compute_global_svd(matrices)`

```python
def compute_global_svd(self, matrices: List[np.ndarray]):
    """
    Calcule U et V sur tout l'historique combiné.
    """
    # Empiler toutes les matrices horizontalement
    stacked = np.hstack(matrices)  # (7 × 8*T)
    
    # SVD
    U, s, Vt = np.linalg.svd(stacked, full_matrices=False)
    
    # Garder les k premières composantes
    self.U_global = U[:, :self.k]   # (7 × k)
    self.V_global = Vt[:self.k, :].T  # (8*T × k)
    self.singular_values = s[:self.k]
```

### Ce que fait cette fonction :

```
Entrée : 12 matrices de 7×8

Étape 1 : Concaténer horizontalement
  [A₁ | A₂ | A₃ | ... | A₁₂] → Matrice 7 × 96

Étape 2 : SVD
  U, σ, Vt = svd(matrice_combinée)

Étape 3 : Garder k=3 premières colonnes de U
  U_global = U[:, 0:3] → Matrice 7 × 3
```

## 6.3 Méthode `project_to_coefficients(A)`

```python
def project_to_coefficients(self, A: np.ndarray) -> np.ndarray:
    """
    Projette une matrice 7×8 vers l'espace des coefficients k×k.
    """
    # V_week = les 8 premières colonnes de V correspondant à 1 semaine
    V_week = self.V_global[:8, :]  # (8 × k)
    
    # Projection : C = Uᵀ × A × V
    C = self.U_global.T @ A @ V_week  # (k × k)
    
    return C
```

### Exemple numérique :

```
Entrée : A = matrice 7×8 (1 semaine)

U_global = matrice 7×3
V_week = matrice 8×3

Calcul :
  C = U_globalᵀ × A × V_week
    = (3×7) × (7×8) × (8×3)
    = (3×8) × (8×3)
    = 3×3

Résultat : C = matrice 3×3 = 9 valeurs (au lieu de 56 !)
```

## 6.4 Méthode `build_lstm_model()`

```python
def build_lstm_model(self):
    """
    Construit le réseau de neurones LSTM.
    """
    input_size = self.k * self.k  # 9 si k=3
    
    model = Sequential([
        LSTM(64, input_shape=(self.sequence_length, input_size), 
             return_sequences=True),
        Dropout(0.2),
        LSTM(32, return_sequences=False),
        Dropout(0.2),
        Dense(input_size)
    ])
    
    model.compile(optimizer='adam', loss='mse')
    self.lstm_model = model
```

### Architecture du réseau :

```
Entrée : (4, 9)
         4 = nombre de semaines en entrée
         9 = coefficients aplatis (3×3)
    ↓
LSTM 64 unités (return_sequences=True)
    ↓
Dropout 20%
    ↓
LSTM 32 unités
    ↓
Dropout 20%
    ↓
Dense 9 unités
    ↓
Sortie : (9,) = coefficients prédits
```

## 6.5 Méthode `train(matrices, epochs)`

```python
def train(self, matrices: List[np.ndarray], epochs: int = 100):
    """
    Entraîne le modèle LSTM sur l'historique.
    """
    # 1. Calculer la SVD globale
    self.compute_global_svd(matrices)
    
    # 2. Projeter toutes les semaines en coefficients
    coefficients = [self.project_to_coefficients(m).flatten() for m in matrices]
    
    # 3. Créer les séquences d'entraînement
    X, y = [], []
    for i in range(len(coefficients) - self.sequence_length):
        X.append(coefficients[i : i + self.sequence_length])
        y.append(coefficients[i + self.sequence_length])
    
    X = np.array(X)  # (N, 4, 9)
    y = np.array(y)  # (N, 9)
    
    # 4. Entraîner le modèle
    self.build_lstm_model()
    history = self.lstm_model.fit(X, y, epochs=epochs, verbose=0)
    
    return {
        "final_loss": float(history.history['loss'][-1]),
        "epochs_completed": epochs
    }
```

### Exemple avec 12 semaines :

```
Entrée : 12 matrices de 7×8

Étape 1 : SVD globale
  → U_global (7×3), V_global

Étape 2 : Projection
  C₁ = project(A₁) → (3×3) → flatten → [c₁₁, c₁₂, ..., c₁₉]
  C₂ = project(A₂) → [c₂₁, c₂₂, ..., c₂₉]
  ...
  C₁₂ = project(A₁₂) → [c₁₂,₁, c₁₂,₂, ..., c₁₂,₉]

Étape 3 : Séquences (sequence_length=4)
  X[0] = [C₁, C₂, C₃, C₄]       → y[0] = C₅
  X[1] = [C₂, C₃, C₄, C₅]       → y[1] = C₆
  X[2] = [C₃, C₄, C₅, C₆]       → y[2] = C₇
  ...
  X[7] = [C₈, C₉, C₁₀, C₁₁]     → y[7] = C₁₂

  Total : 8 exemples d'entraînement

Étape 4 : Entraînement
  Le LSTM apprend : "étant donné 4 semaines, prédire la 5ème"
```

## 6.6 Méthode `predict_week(recent_matrices)`

```python
def predict_week(self, recent_matrices: List[np.ndarray]) -> np.ndarray:
    """
    Prédit la semaine suivante à partir des 4 dernières.
    """
    # 1. Projeter les matrices récentes
    coefficients = [self.project_to_coefficients(m).flatten() 
                    for m in recent_matrices[-self.sequence_length:]]
    
    # 2. Prédire les coefficients de la semaine suivante
    X = np.array([coefficients])  # (1, 4, 9)
    predicted_coeffs = self.lstm_model.predict(X, verbose=0)[0]  # (9,)
    
    # 3. Reconstruire la matrice
    predicted_coeffs = predicted_coeffs.reshape(self.k, self.k)  # (3, 3)
    
    V_week = self.V_global[:8, :]
    predicted_matrix = self.U_global @ predicted_coeffs @ V_week.T  # 7×8
    
    return predicted_matrix
```

### Exemple :

```
Entrée : 4 dernières semaines [A₉, A₁₀, A₁₁, A₁₂]

Étape 1 : Projection
  C₉, C₁₀, C₁₁, C₁₂ → chacun de taille 9

Étape 2 : Prédiction LSTM
  Input = [C₉, C₁₀, C₁₁, C₁₂]
  Output = Ĉ₁₃ (coefficients prédits pour semaine 13)

Étape 3 : Reconstruction
  Ĉ₁₃ reshape → (3×3)
  
  Â₁₃ = U_global × Ĉ₁₃ × V_weekᵀ
      = (7×3) × (3×3) × (3×8)
      = 7×8

Résultat : Matrice 7×8 = affluence prédite semaine 13
```

---

# 7. Stockage PostgreSQL

**Fichier** : `backend/models/weekly_storage.py`

## 7.1 Structure de la Base de Données

```sql
-- Table des semaines
CREATE TABLE weeks (
    id SERIAL PRIMARY KEY,
    week_number INTEGER UNIQUE NOT NULL,
    notes TEXT,
    total_attendance INTEGER,
    uploaded_at TIMESTAMP DEFAULT NOW()
);

-- Table des jours
CREATE TABLE days (
    id SERIAL PRIMARY KEY,
    name VARCHAR(20) NOT NULL,
    day_order INTEGER NOT NULL
);

-- Table des heures
CREATE TABLE hours (
    id SERIAL PRIMARY KEY,
    name VARCHAR(10) NOT NULL,
    hour_order INTEGER NOT NULL
);

-- Table des données d'affluence
CREATE TABLE attendance_data (
    id SERIAL PRIMARY KEY,
    week_id INTEGER REFERENCES weeks(id),
    day_id INTEGER REFERENCES days(id),
    hour_id INTEGER REFERENCES hours(id),
    client_count INTEGER NOT NULL
);
```

## 7.2 Méthode `add_week(week_number, data, notes)`

```python
def add_week(self, week_number: int, data: np.ndarray, notes: str = None):
    """
    Ajoute une semaine complète (matrice 7×8) dans la base.
    """
    total = int(np.sum(data))
    
    # 1. Créer l'entrée semaine
    INSERT INTO weeks (week_number, notes, total_attendance)
    VALUES (week_number, notes, total)
    RETURNING id
    
    # 2. Pour chaque case (jour, heure)
    for day_idx in range(7):
        for hour_idx in range(8):
            INSERT INTO attendance_data (week_id, day_id, hour_id, client_count)
            VALUES (week_id, day_id, hour_id, data[day_idx, hour_idx])
```

## 7.3 Méthode `get_all_weeks()`

```python
def get_all_weeks(self) -> List[np.ndarray]:
    """
    Récupère toutes les semaines sous forme de matrices.
    """
    matrices = []
    
    for week in weeks:
        # Récupérer les 56 valeurs
        SELECT client_count FROM attendance_data 
        WHERE week_id = week.id
        ORDER BY day_id, hour_id
        
        # Reconstruire la matrice 7×8
        matrix = np.array(values).reshape(7, 8)
        matrices.append(matrix)
    
    return matrices
```

---

# Résumé des Fonctions Backend

| Fichier | Fonction | Ce qu'elle fait |
|---------|----------|-----------------|
| api.py | `SVDEngine.__init__` | Calcule U, σ, Vt et variance |
| api.py | `SVDEngine.get_analysis` | Retourne statistiques SVD |
| api.py | `SVDEngine.approximate` | Calcule A_approx avec k patterns |
| api.py | `SVDEngine.detect_pattern_members` | Trouve les membres d'un pattern |
| api.py | `analyze_option1` | Analyse Clients×Jours |
| api.py | `analyze_option2` | Analyse Jours×Heures + planning |
| api.py | `analyze_option3` | Analyse Plats×Clients + recommandations |
| svd_lstm_projected.py | `compute_global_svd` | SVD sur tout l'historique |
| svd_lstm_projected.py | `project_to_coefficients` | Compresse une semaine en k×k |
| svd_lstm_projected.py | `build_lstm_model` | Crée le réseau de neurones |
| svd_lstm_projected.py | `train` | Entraîne le LSTM |
| svd_lstm_projected.py | `predict_week` | Prédit la semaine suivante |
| weekly_storage.py | `add_week` | Stocke une semaine dans PostgreSQL |
| weekly_storage.py | `get_all_weeks` | Récupère les matrices stockées |
