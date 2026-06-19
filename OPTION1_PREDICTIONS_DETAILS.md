# 🔮 Détails des Prédictions (Option 1)

Ce document explique **exactement** comment sont calculées les "Prédictions 2 et 3" que vous voyez dans l'interface, en se basant sur le code source (`ProjectionsEstimations.tsx`).

---

## 🟣 Prediction 2 — Client Behavior Classification
*(Classification du Comportement Client)*

### 🎯 Objectif
Deviner quel "type" de client est chaque personne (ex: "Visiteur du Week-end" ou "Habitué de Semaine") sans avoir à lire tout son historique manuellement.

### 🧮 La Formule Magique (SVD)
Cette prédiction utilise exclusivement la **Matrice $U$** (les coordonnées des clients).

Imaginez que la SVD a créé une carte (un graphique 2D) où chaque client est un point.
*   **Axe X (Composante 1)** : L'intensité globale (Gros client vs Petit client).
*   **Axe Y (Composante 2)** : La préférence temporelle (Semaine vs Week-end).

### ⚙️ L'Algorithme (Étape par Étape)

Pour chaque client (ex: "Ahmed"), le système regarde ses coordonnées SVD $[u_1, u_2]$ :

1.  **Calcul de l'Intensité (Fidélité)**
    *   Le système calcule la distance du point par rapport au centre (Magnitude) : $\sqrt{u_1^2 + u_2^2}$.
    *   **Règle** :
        *   Si Magnitude > 1.5 × Moyenne → **"High Intensity"** (Gros client).
        *   Si Magnitude < 0.5 × Moyenne → **"Low Intensity"** (Client occasionnel).

2.  **Calcul du Type (Semaine vs Week-end)**
    *   Le système regarde la **2ème coordonnée ($u_2$)**. C'est souvent elle qui capture la différence Semaine/Week-end.
    *   **Règle** :
        *   Si $u_2 > 0.1$ → Classé **"Weekend Visitor"** (Visiteur du Week-end).
        *   Si $u_2 < -0.1$ → Classé **"Weekday Regular"** (Habitué de Semaine).
        *   Sinon → Classé **"Balanced"** (Équilibré).

### 💡 Pourquoi ça marche ?
La SVD a automatiquement regroupé les clients qui se ressemblent. Si "Sarah" est une cliente du week-end, elle aura une coordonnée $u_2$ positive. Si "Ahmed" a le même comportement, il aura *aussi* une coordonnée positive. L'algorithme n'a plus qu'à lire cette valeur pour le classer.

---

## 🟢 Prediction 3 — Day Load Estimation
*(Estimation de la Charge Journalière)*

### 🎯 Objectif
Déterminer quels jours sont "structurellement" importants pour votre business, au-delà des simples totaux qui peuvent être faussés par un événement exceptionnel.

### 🧮 La Formule Magique (SVD)
Cette prédiction utilise la **Matrice $V^T$** (les jours) combinée aux **Valeurs Singulières $\Sigma$** (la force).

### ⚙️ L'Algorithme (Étape par Étape)

Pour chaque jour (ex: "Lundi"), le système calcule son "Score d'Importance Structurelle" :

1.  **Récupération des Poids**
    *   On prend le vecteur du Lundi dans $V^T$ : $[v_1, v_2]$.
    *   On prend les forces des patterns ($\Sigma$) : $[\sigma_1, \sigma_2]$.

2.  **Calcul de la Contribution**
    *   On multiplie le poids du jour par la force du pattern :
        $$ Contribution = |v_1 \times \sigma_1| + |v_2 \times \sigma_2| $$
    *   *Traduction* : "Est-ce que le Lundi joue un grand rôle dans le Pattern 1 ? Et dans le Pattern 2 ?"

3.  **Classement (Niveau de Charge)**
    *   On compare la contribution du Lundi par rapport au **jour le plus fort de la semaine** (le Max).
    *   *Exemple* : Si le Samedi a un score de 100 (le Max) et le Lundi a 80.
    *   **Règle** :
        *   Si > 70% du Max (ex: > 70) → **"High Load"** (Jour Critique).
        *   Si > 40% du Max (ex: > 40) → **"Medium Load"**.
        *   Sinon → **"Low Load"**.

### 💡 Pourquoi ça marche ?
Un jour peut avoir un total de visites élevé juste parce qu'il y a eu une fête une fois (bruit). Mais la SVD filtre ce bruit.
Si un jour est classé **"High Load"** par la SVD, cela veut dire qu'il est **régulièrement et structurellement** chargé. C'est une information beaucoup plus fiable pour faire les plannings de personnel à long terme.

---

## ⚡ Résumé Technique

| Prédiction | Matrice Utilisée | Ce que l'algo regarde | Interprétation Business |
| :--- | :--- | :--- | :--- |
| **2. Comportement Client** | **$U$ (Clients)** | La coordonnée $u_2$ (Axe Y) | Positif = Week-end<br>Négatif = Semaine |
| **3. Charge Journalière** | **$V^T$ (Jours) + $\Sigma$** | La somme pondérée $|v \times \sigma|$ | Score élevé = Jour pilier du chiffre d'affaires |

C'est ainsi que la SVD transforme des matrices abstraites en étiquettes business claires ("Weekend Visitor", "High Load").
