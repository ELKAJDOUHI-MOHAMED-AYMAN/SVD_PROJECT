# 🕰️ Option 2 Deep Dive: Days x Hours Analysis

Ce document détaille le fonctionnement de l'**Option 2 (Jours x Heures)**, de l'import des données jusqu'aux prédictions avancées. Il explique comment la SVD est utilisée pour optimiser le planning du personnel.

---

## 🚀 Le Pipeline Complet

Voici les étapes que suit l'application pour transformer vos données brutes en planning optimisé :

1.  **Import** : Chargement de la matrice (Lignes = Jours, Colonnes = Heures).
2.  **Analyse SVD** : Décomposition de la matrice en $U, \Sigma, V^T$.
3.  **Patterns** : Identification des "Profils de Rush" (Midi vs Soir).
4.  **Prédictions** : Calcul des heures critiques et de la charge attendue.
5.  **Visualisations** : Graphiques interactifs.
6.  **Actions** : Recommandations de staffing (ex: "Renforcer le service de 12h à 14h").

---

## 🧠 Comment la SVD travaille ici ?

Dans ce contexte, la SVD décompose votre activité en trois matrices clés :

*   **Matrice $U$ (Les Jours)** : Elle nous dit *quand* les patterns se produisent.
    *   *Exemple* : "Le Lundi et Mardi suivent fortement le Pattern 1".
*   **Matrice $\Sigma$ (La Force)** : Elle nous dit *quelle est l'importance* de chaque pattern.
    *   *Exemple* : "Le Pattern 1 (Rush Midi) explique 60% de toute l'activité".
*   **Matrice $V^T$ (Les Heures)** : Elle définit *à quoi ressemble* le pattern.
    *   *Exemple* : "Le Pattern 1 a des valeurs fortes à 12h et 13h".

---

## 📊 Analyse des Patterns

L'application identifie automatiquement les types de services.

### 1. Main Rush Profile (Le Rythme Structurel)
C'est toujours le **premier pattern** (Index 0) trouvé par la SVD.
*   **Définition** : Il représente le comportement "par défaut" de votre restaurant. C'est la colonne vertébrale de votre activité.
*   **Utilisation** : Votre planning de base (le "tronc commun") doit être calqué sur ce pattern.

### 2. Secondary Rush Profiles (Les Pics Spécifiques)
Ce sont les patterns suivants (Index 1, 2...).
*   **Définition** : Ils capturent les variations. Par exemple, un "Rush du Vendredi Soir" qui n'existe pas les autres jours.
*   **Utilisation** : Ils servent à ajuster le planning (les "extras") pour des jours spécifiques.

### ❓ Différence avec "Peak / Slow Hours"
*   **Peak / Slow Hours (Classique)** : C'est juste une **somme**. Si le Samedi soir il y a eu un groupe de 50 personnes une fois, le Samedi soir apparaîtra comme "Peak". C'est sensible au bruit.
*   **SVD Patterns (Intelligent)** : La SVD cherche des **corrélations**. Elle ne dira "C'est un pattern" que si le phénomène se répète régulièrement. Elle ignore le bruit (le groupe de 50 personnes unique).

---

## 🔮 Détails des Prédictions

Voici l'explication technique et mathématique des prédictions affichées.

### 🟠 Prediction 2 — Structural Peak Hours
*(Heures de Pointe Structurelles)*

**Objectif** : Identifier les heures qui sont *toujours* chargées, indépendamment des aléas quotidiens.

**Le Calcul (Code Source : `ProjectionsHourly.tsx`)** :
L'algorithme utilise la matrice $V$ (Heures) et les valeurs singulières $\Sigma$.
Pour chaque heure (ex: "13h"), on calcule un **Score de Contribution** :

$$ Contribution = \sum_{k=1}^{K} | \sigma_k \times V_{heure, k} | $$

*Traduction* : On regarde si l'heure "13h" joue un rôle important dans les patterns dominants.

**Classification** :
Le score est converti en pourcentage par rapport à l'heure la plus importante (le Max).
*   **> 80% (Critical 🔴)** : Heure absolument vitale. Staffing maximum requis.
*   **> 60% (High 🟠)** : Heure très chargée.
*   **> 40% (Moderate 🟡)** : Charge moyenne.
*   **<= 40% (Low 🟢)** : Heure creuse. Idéal pour les pauses ou la préparation.

---

### 🔵 Prediction 3 — Expected Daily Load Profile
*(Profil de Charge Journalière Attendu)*

**Objectif** : Prédire le total de couverts attendu pour chaque jour et vérifier la stabilité de cette prévision.

**Le Calcul** :
L'algorithme utilise la **Matrice Reconstituée ($\hat{A}$)**.
$\hat{A}$ est une version "nettoyée" de vos données, où le bruit a été supprimé par la SVD.

1.  **Expected (Attendu)** : Somme des couverts du jour dans la matrice $\hat{A}$.
2.  **Actual (Réel)** : Somme des couverts du jour dans vos données brutes $A$.
3.  **Variance** : Différence absolue $| Attendu - Réel |$.

**Indicateur de Stabilité** :
*   **Stable (Vert)** : Variance < 10%. Le jour est très prévisible.
*   **Moderate (Jaune)** : Variance < 25%. Quelques surprises possibles.
*   **Volatile (Rouge)** : Variance élevée. Ce jour est imprévisible (parfois vide, parfois plein).
    *   *Conseil Action* : Pour les jours "Volatiles", prévoyez du personnel en astreinte ou flexible, car le risque d'erreur de planning est élevé.

---

## 📝 Résumé pour l'Utilisateur

| Fonctionnalité | Ce que ça fait | Comment ça aide ? |
| :--- | :--- | :--- |
| **Main Rush** | Montre votre "journée type". | Créez vos horaires de base là-dessus. |
| **Prediction 2 (Peak)** | Identifie les heures critiques (SVD). | Ne mettez jamais de pause staff à ces heures-là (🔴). |
| **Prediction 3 (Load)** | Compare Réel vs Théorique. | Repérez les jours "Volatiles" qui nécessitent de la flexibilité. |
