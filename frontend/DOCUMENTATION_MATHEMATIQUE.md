# 📐 Documentation Mathématique
## Projet de Fin de Module : SVD Restaurant Analytics

---

# Table des Matières

1. [Introduction](#1-introduction)
2. [Qu'est-ce que la SVD ?](#2-quest-ce-que-la-svd-)
3. [Comment ça marche ?](#3-comment-ça-marche-)
4. [Les 3 Applications du Projet](#4-les-3-applications-du-projet)
5. [Prédictions avec LSTM](#5-prédictions-avec-lstm)
6. [Exemples Pratiques](#6-exemples-pratiques)
7. [Résumé des Formules](#7-résumé-des-formules)

---

# 1. Introduction

## Le Problème

Un gérant de restaurant a des données :
- Quels clients viennent quels jours ?
- Combien de clients par heure ?
- Quels plats chaque client préfère ?

**Question** : Comment trouver automatiquement les tendances cachées ?

## La Solution

On utilise la **SVD** (Décomposition en Valeurs Singulières) pour :
- Trouver les groupes de clients similaires
- Détecter les heures de pointe
- Recommander des plats

---

# 2. Qu'est-ce que la SVD ?

## Explication Simple

La SVD décompose une matrice en **3 parties** :

```
A = U × Σ × Vᵀ
```

| Matrice | Ce qu'elle représente |
|---------|----------------------|
| **A** | Nos données de départ (ex: clients × jours) |
| **U** | Profils des lignes (ex: profils des clients) |
| **Σ** | Importance de chaque pattern (valeurs singulières) |
| **Vᵀ** | Profils des colonnes (ex: profils des jours) |

## Analogie

Imagine une photo. La SVD c'est comme la décomposer en :
- **Calque 1** : Les formes principales (très important)
- **Calque 2** : Les détails moyens (moyennement important)
- **Calque 3, 4, ...** : Les petits détails (peu important)

Avec les 2-3 premiers calques, on peut reconstruire 95% de l'image !

---

# 3. Comment ça marche ?

## Étape 1 : Préparer les données

On met les données dans une matrice. Exemple avec 4 clients et 7 jours :

```
              Lun  Mar  Mer  Jeu  Ven  Sam  Dim
Ahmed    =   [ 2    2    1    2    1    0    0  ]
Fatima   =   [ 0    0    0    0    0    2    2  ]
Mohamed  =   [ 1    1    1    1    1    0    0  ]
Sara     =   [ 0    0    0    0    0    1    2  ]
```

## Étape 2 : Calculer la SVD

L'ordinateur calcule automatiquement U, Σ, et V.

**Résultats obtenus :**

| Valeur singulière | Variance expliquée | Pattern |
|-------------------|-------------------|---------|
| σ₁ = 4.36 | 59.4% | Clients de semaine |
| σ₂ = 3.60 | 40.5% | Clients du weekend |
| σ₃ = 0.17 | 0.1% | Bruit (négligeable) |

**Total avec 2 patterns : 99.9%** → On capture presque toute l'information !

## Étape 3 : Interpréter les résultats

**Pattern 1 (Semaine)** :
- Clients concernés : Ahmed, Mohamed (score élevé dans U)
- Jours concernés : Lundi → Vendredi (score élevé dans V)

**Pattern 2 (Weekend)** :
- Clients concernés : Fatima, Sara
- Jours concernés : Samedi, Dimanche

## Étape 4 : Approximation

On peut reconstruire les données avec seulement les patterns importants :

```
Données approximées = U(2 colonnes) × Σ(2 valeurs) × V(2 lignes)
```

L'erreur est très faible (environ 3%) car on garde 99.9% de l'information.

---

# 4. Les 3 Applications du Projet

## Option 1 : Clients × Jours

**Matrice** : Nombre de visites de chaque client par jour

**Ce qu'on trouve** :
- Groupes de clients (semaine vs weekend)
- Jours les plus chargés
- Fidélité des clients (VIP, Régulier, Occasionnel)

**Utilité** : Marketing ciblé, offres personnalisées

---

## Option 2 : Jours × Heures

**Matrice** : Affluence par jour et créneau horaire

**Ce qu'on trouve** :
- Heures de pointe (midi, soir)
- Heures creuses
- Planning personnel recommandé

**Règle de personnel** :
| Clients | Personnel | Niveau |
|---------|-----------|--------|
| ≤ 10 | 1 personne | Faible |
| 11-25 | 2 personnes | Normal |
| 26-40 | 3 personnes | Fort |
| > 40 | 4 personnes | Rush |

---

## Option 3 : Plats × Clients

**Matrice** : Quantité commandée par plat et par client

**Ce qu'on trouve** :
- Profils culinaires (Healthy, Carnivore, Gourmand...)
- Plats populaires
- Recommandations personnalisées

**Algorithme de recommandation** :
1. Prédire le score d'un plat non commandé
2. Si score > seuil → Recommander ce plat

---

# 5. Prédictions avec LSTM

## Le Problème

On a l'historique de 12 semaines. Comment prédire la semaine 13 ?

## La Solution : SVD + LSTM

### Étape 1 : Compresser les données

Chaque semaine = matrice 7×8 = 56 valeurs

Avec la SVD, on compresse en **k×k = 9 valeurs** (si k=3)

```
Coefficients = Uᵀ × Semaine × V
```

### Étape 2 : Prédire avec le LSTM

Le LSTM est un réseau de neurones qui apprend les séquences :

```
Semaines 1,2,3,4 → Prédit → Coefficients semaine 5
```

### Étape 3 : Reconstruire

```
Semaine prédite = U × Coefficients prédits × Vᵀ
```

**Avantage** : On prédit 9 valeurs au lieu de 56 → plus rapide et plus précis !

---

# 6. Exemples Pratiques

## Exemple Complet : Option 1

**Données d'entrée** :
```
              Lun  Mar  Mer  Jeu  Ven  Sam  Dim
Ahmed         2    2    1    2    1    0    0     (8 visites)
Fatima        0    0    0    0    0    2    2     (4 visites)
Mohamed       1    1    1    1    1    0    0     (5 visites)
Sara          0    0    0    0    0    1    2     (3 visites)
```

**Calcul SVD** :
```python
from scipy.linalg import svd
U, sigma, Vt = svd(A)
```

**Résultats** :
- σ = [4.36, 3.60, 0.17, 0.00]
- Variance = [59.4%, 40.5%, 0.1%, 0%]

**Patterns détectés** :

| Pattern | Clients | Jours | Importance |
|---------|---------|-------|------------|
| 1 - Semaine | Ahmed, Mohamed | Lun-Ven | 59.4% |
| 2 - Weekend | Fatima, Sara | Sam-Dim | 40.5% |

**Prédictions d'affluence** :
- Dimanche : 4.08 clients attendus (max)
- Mercredi : 1.55 clients attendus (min)

**Classification des clients** :
- Ahmed : 8 visites → Régulier 👍
- Mohamed : 5 visites → Régulier 👍
- Fatima : 4 visites → Occasionnel 👋
- Sara : 3 visites → Occasionnel 👋

---

## Exemple : Reconstruction d'une valeur

**Question** : Pourquoi Ahmed vient 2 fois le lundi ?

**Calcul** :
```
Valeur[Ahmed, Lundi] = σ₁ × U[Ahmed,1] × V[Lundi,1]
                     + σ₂ × U[Ahmed,2] × V[Lundi,2]
                     
= 4.36 × 0.82 × 0.41 + 3.60 × 0.00 × 0.00
= 1.47 + 0.00
= 1.47 (≈ 2, valeur réelle)
```

**Interprétation** :
- Ahmed a un score élevé (0.82) dans le Pattern 1 (Semaine)
- Lundi a un score élevé (0.41) dans le Pattern 1
- Donc Ahmed visite le lundi grâce au Pattern "Semaine"
- Le Pattern "Weekend" ne contribue pas (score = 0)

---

# 7. Résumé des Formules

## Formules de Base

| Nom | Formule | Description |
|-----|---------|-------------|
| SVD | A = U × Σ × Vᵀ | Décomposition |
| Approximation | Aₖ = Σᵢ₌₁ᵏ σᵢ × uᵢ × vᵢᵀ | Garder k patterns |
| Variance | Var(i) = σᵢ² / Σσⱼ² | Importance du pattern i |
| Erreur | E = √(Σσᵢ² pour i>k) | Erreur d'approximation |

## Formules du Projet

| Calcul | Formule |
|--------|---------|
| Total par jour | Σ clients de la colonne j |
| Total par client | Σ jours de la ligne i |
| Personnel | Si affluence ≤ 10 → 1 pers, ≤ 25 → 2, ≤ 40 → 3, > 40 → 4 |
| Projection LSTM | C = Uᵀ × A × V |
| Reconstruction | Â = U × Ĉ × Vᵀ |

---

# Conclusion

Ce projet montre comment les mathématiques (algèbre linéaire, SVD) permettent de :

1. **Compresser** les données sans perdre d'information
2. **Détecter** des patterns cachés automatiquement
3. **Prédire** l'avenir grâce au Deep Learning
4. **Recommander** des produits de façon personnalisée

La SVD est utilisée par Netflix, Google, et de nombreuses entreprises pour leurs systèmes de recommandation !
