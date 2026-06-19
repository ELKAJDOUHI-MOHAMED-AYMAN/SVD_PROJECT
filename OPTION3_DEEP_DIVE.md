# 🍽️ Option 3 Deep Dive: Dishes x Clients Analysis

Ce document détaille le fonctionnement de l'**Option 3 (Plats x Clients)**, qui est probablement la plus puissante pour le marketing. Il explique comment la SVD détecte les goûts cachés et génère des recommandations personnalisées.

---

## 🚀 Le Pipeline Complet

Voici comment l'application transforme vos tickets de caisse en intelligence client :

1.  **Import** : Chargement de la matrice (Lignes = Plats, Colonnes = Clients).
2.  **Analyse SVD** : Décomposition en $U$ (Plats), $\Sigma$ (Force), $V^T$ (Clients).
3.  **Patterns** : Identification des "Profils Culinaires" (Healthy, Carnivore, etc.).
4.  **Prédictions** : Calcul des affinités cachées et recommandations.
5.  **Visualisations** : Cartes de chaleur et graphiques radar.
6.  **Actions** : Stratégie de menu et cross-selling.

---

## 🧠 Analyse des Patterns (Profils Culinaires)

Contrairement aux options précédentes où les patterns étaient temporels, ici les patterns sont **thématiques**.

### Comment l'algorithme nomme-t-il les profils ?
L'algorithme analyse les plats qui composent chaque pattern SVD et cherche des mots-clés spécifiques dans leurs noms.

*   **🥗 Profil "Healthy"** : Si le pattern contient beaucoup de mots comme : *salade, légume, poisson, grillé, saumon*.
*   **🥩 Profil "Carnivore"** : Si le pattern contient : *viande, steak, burger, boeuf, poulet*.
*   **🍰 Profil "Gourmand"** : Si le pattern contient : *dessert, gâteau, glace, mousse, chocolat*.
*   **🍕 Profil "Pizza Lover"** : Si le pattern contient : *pizza, pâtes, lasagne, spaghetti*.
*   **🍲 Profil "Traditionnel"** : Si le pattern contient : *couscous, tajine, riz, cantonais*.

### Primary vs Secondary Profiles
*   **Primary Profile (Le Dominant)** : C'est le Pattern 1. Il représente le goût "grand public" de votre restaurant (ce que la majorité des gens aiment).
*   **Secondary Profiles (Les Niches)** : Ce sont les patterns suivants. Ils représentent des segments de clientèle spécifiques (ex: les végétariens, les amateurs de sucre).

---

## 🔮 Détails des Prédictions

Voici l'explication technique des trois grandes prédictions de cette option.

### 🔵 Prediction 1 — Recommended Dishes (SVD-based)
*(Plats Recommandés)*

**Objectif** : Suggérer à un client un plat qu'il n'a *jamais* commandé, mais qu'il va probablement aimer.

**Le Calcul (Code Source : `ProjectionsMenu.tsx`)** :
1.  On utilise la **Matrice Reconstituée ($\hat{A}$)**.
2.  Pour un client donné, on regarde tous les plats où il a **0 commande** dans la réalité ($A$), mais une **valeur positive** dans la prédiction ($\hat{A} > 0.5$).
3.  **Score** : La valeur dans $\hat{A}$ est son "Score d'Affinité Prédit".
4.  On trie par score décroissant.

*Exemple* : Si "Ahmed" n'a jamais mangé de "Tiramisu", mais que la SVD prédit un score de 0.8 pour le Tiramisu (parce qu'il ressemble aux autres clients "Gourmands"), le système lui recommandera ce dessert.

---

### 🟣 Prediction 2 — Client Taste Profiles
*(Profils de Goût Client)*

**Objectif** : Donner une "étiquette" à chaque client (ex: "Carnivore") basée sur son historique réel.

**Le Calcul** :
1.  On prend tout l'historique de commandes du client.
2.  On compte combien de plats il a mangé dans chaque catégorie (Healthy, Carnivore, etc.) en utilisant les mêmes mots-clés que pour les patterns.
3.  **Normalisation** : On transforme ces comptes en pourcentages (0-100%).
4.  **Attribution** :
    *   **Primary Taste** : La catégorie avec le score le plus élevé.
    *   **Diversity** : Si le client a des scores élevés dans > 4 catégories, il est classé "High Diversity". Sinon "Low".

---

### 🟠 Prediction 3 — Dish Affinity
*(Affinité Plat-Client)*

**Objectif** : Pour un plat donné (ex: "Burger Spécial"), trouver quels sont les meilleurs clients à cibler (pour une promo par SMS par exemple).

**Le Calcul (Produit Scalaire SVD)** :
L'algorithme calcule la "compatibilité mathématique" entre un plat et un client en utilisant l'espace latent SVD :

$$ Affinité = \sum_{k=1}^{K} (U_{plat, k} \times \sigma_k \times V_{client, k}) $$

*   $U_{plat}$ : Les caractéristiques cachées du plat (ex: "c'est gras", "c'est salé").
*   $V_{client}$ : Les préférences cachées du client (ex: "aime le gras", "aime le salé").
*   $\sigma$ : L'importance de ces caractéristiques.

Si les caractéristiques du plat s'alignent avec les préférences du client, le score d'affinité est élevé. C'est beaucoup plus puissant qu'une simple moyenne car cela capture des liens indirects.

---

## 📝 Résumé pour l'Utilisateur

| Prédiction | Question Business | Méthode Technique |
| :--- | :--- | :--- |
| **1. Recommandations** | "Que vendre à ce client aujourd'hui ?" | Matrice Reconstituée ($\hat{A}$) sur les cases vides. |
| **2. Profils Clients** | "Qui est ce client ?" | Analyse sémantique de l'historique de commandes. |
| **3. Affinité Plat** | "À qui envoyer une promo pour ce plat ?" | Produit scalaire dans l'espace latent ($U \cdot \Sigma \cdot V^T$). |
