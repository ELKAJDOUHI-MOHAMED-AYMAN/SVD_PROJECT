# Pipeline Détaillé des Options SVD

Ce document décrit le flux exact des données pour chaque option, étape par étape, en précisant le rôle des mathématiques (SVD) et de l'interface utilisateur.

---

## 📊 Option 1 : Clients × Jours (Segmentation)

### Pipeline Global
`Import Données` → `Analyse SVD (Backend)` → `Découverte Patterns` → `Projections` → `Visualisations` → `Actions`

### Étape 1 : Import Données (Data Input)
*   **Action** : L'utilisateur charge un fichier CSV ou utilise les données de démo.
*   **Format** : Matrice où les lignes sont les clients et les colonnes les jours de la semaine.
*   **Frontend** : Validation du format (CSV/Excel) et affichage dans l'éditeur de matrice.
*   **Maths** : Aucune à ce stade, juste du parsing de données brutes.

### Étape 2 : Analyse SVD (Backend)
*   **Action** : Le bouton "Lancer l'analyse" envoie la matrice au serveur Python.
*   **Rôle SVD (Réel)** : Le backend utilise `scipy.linalg.svd` pour décomposer la matrice $A$ en trois matrices :
    *   $U$ (Profils Clients)
    *   $\Sigma$ (Importance des Patterns)
    *   $V^T$ (Profils Jours)
*   **Résultat** : Ces matrices mathématiques pures sont renvoyées au frontend.

### Étape 3 : Patterns (Découverte)
*   **Action** : Identification des comportements types (ex: "Clients de Semaine").
*   **Rôle SVD** : On analyse les vecteurs de $V^T$ (les lignes).
    *   Si un vecteur a des valeurs fortes pour Lundi-Vendredi, c'est mathématiquement un pattern "Semaine".
*   **Frontend** : L'interface traduit ces vecteurs abstraits en cartes lisibles ("Pattern 1 : Clients de Semaine") et affiche les clients qui ont un score élevé dans la matrice $U$ correspondante.

### Étape 4 : Projections (Predictions)
*   **Action** : Estimation des visites théoriques épurées du bruit.
*   **Rôle SVD** : Reconstruction de la matrice approximée $A_{approx} = U_k \cdot \Sigma_k \cdot V_k^T$.
    *   Cela crée une version "idéalisée" de la fréquentation, sans les aléas quotidiens.
*   **Frontend** : Affiche un tableau comparatif "Réel vs Projeté" pour montrer la fiabilité du modèle.

### Étape 5 : Visualisations
*   **Action** : Exploration graphique des données.
*   **Frontend** : Utilise les coordonnées calculées par la SVD ($U$ et $V$) pour placer les points sur un graphique 2D (Scatter Plot).
    *   Les clients proches sur le graphique ont mathématiquement des comportements similaires.
    *   Les Heatmaps affichent la matrice reconstruite pour visualiser les zones chaudes.

### Étape 6 : Actions (Recommandations)
*   **Action** : Conseils stratégiques pour le gérant.
*   **Logique** :
    *   Si le Pattern "Week-end" est faible (valeur singulière basse dans $\Sigma$), l'algo suggère "Boostez vos offres du dimanche".
    *   Si un client est très éloigné du centre du graphe, il est identifié comme "Atypique" ou "VIP".

---

## ⏰ Option 2 : Jours × Heures (Optimisation Staff)

### Pipeline Global
`Import Données` → `Analyse SVD (Backend)` → `Patterns Temporels` → `Prédictions Charge` → `Visualisations` → `Planning`

### Étape 1 : Import Données
*   **Format** : Matrice où les lignes sont les jours et les colonnes les heures (11h-22h).
*   **Donnée** : Nombre de couverts par heure.

### Étape 2 : Analyse SVD (Backend)
*   **Rôle SVD (Réel)** : Décomposition de la matrice temporelle.
    *   $V^T$ capture les corrélations entre les heures (ex: 12h et 13h bougent ensemble).
    *   $\Sigma$ indique l'intensité des rushs.

### Étape 3 : Patterns (Rushs)
*   **Action** : Identification des moments clés (Midi vs Soir).
*   **Rôle SVD** : Le backend regarde les poids dans $V^T$.
    *   Poids forts sur 12h-14h → Pattern "Rush Midi".
    *   Poids forts sur 19h-21h → Pattern "Rush Soir".
*   **Frontend** : Affiche des cartes "Rush du Midi" avec l'intensité du phénomène.

### Étape 4 : Projections (Charge)
*   **Action** : Prévision de la charge de travail structurelle.
*   **Rôle SVD** : La matrice reconstruite $A_{approx}$ donne la charge "normale" attendue, en ignorant les pics exceptionnels d'un jour donné.
*   **Usage** : Sert de base fiable pour le planning, plus stable que la simple moyenne.

### Étape 5 : Visualisations
*   **Frontend** :
    *   **Courbes** : Affiche les profils horaires types (les lignes de $V^T$).
    *   **Heatmap** : Montre les zones rouges (surcharge) et bleues (calme) basées sur la matrice reconstruite.

### Étape 6 : Actions (Planning)
*   **Action** : Génération du planning du personnel.
*   **Logique** :
    *   Pour chaque créneau de la matrice projetée :
    *   Si Charge > 40 couverts → Recommandation : "4 Serveurs + 2 Cuisiniers".
    *   Si Charge < 10 couverts → Recommandation : "Service réduit".

---

## 🍽️ Option 3 : Plats × Clients (Recommandation)

### Pipeline Global
`Import Commandes` → `Analyse SVD (Backend)` → `Profils Goûts` → `Recommandations IA` → `Visualisations` → `Stratégie Menu`

### Étape 1 : Import Commandes
*   **Format** : Matrice où les lignes sont les plats et les colonnes les clients.
*   **Donnée** : Nombre de fois qu'un client a commandé un plat.

### Étape 2 : Analyse SVD (Backend)
*   **Rôle SVD (Réel)** : Création de l'espace des goûts.
    *   $U$ place les plats dans un espace abstrait (ex: axe "Healthy" vs "Gras").
    *   $V^T$ place les clients dans ce même espace selon leurs historiques.

### Étape 3 : Profils (Taste Profiles)
*   **Action** : Catégorisation des préférences (Healthy, Carnivore, Sucré...).
*   **Rôle SVD** : Analyse des vecteurs de $U$ (les plats).
    *   Si un vecteur regroupe "Salade", "Poisson", "Eau" → Pattern "Healthy".
*   **Frontend** : Affiche "Profil Dominant : Healthy" pour les clients concernés.

### Étape 4 : Projections (Recommandations)
*   **Action** : Prédire si un client aimera un plat qu'il n'a jamais goûté.
*   **Rôle SVD (Matrix Completion)** :
    *   On calcule $A_{approx}$.
    *   Si la case (Client A, Plat B) est 0 dans la réalité mais 0.8 dans $A_{approx}$, c'est une **recommandation forte**.
    *   C'est le principe du "Filtrage Collaboratif" : "Les gens comme vous ont aimé ce plat".

### Étape 5 : Visualisations
*   **Frontend** :
    *   **Biplot** : Affiche clients et plats sur le même graphique.
    *   Si un point "Client" est proche d'un point "Plat", il y a une forte affinité mathématique.

### Étape 6 : Actions (Stratégie Menu)
*   **Action** : Optimisation de la carte et cross-selling.
*   **Logique** :
    *   Suggérer des associations de plats basées sur les corrélations SVD.
    *   Identifier les "Plats Étoiles" (ceux qui contribuent le plus à la variance $\Sigma$) à mettre en avant.
