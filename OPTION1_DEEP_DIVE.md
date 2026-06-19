# 🕵️‍♂️ Option 1 : Analyse Approfondie (Clients × Jours)

Ce document est une "autopsie" complète de l'Option 1. Nous allons décortiquer chaque étape pour comprendre comment des mathématiques abstraites (SVD) se transforment en décisions business concrètes.

---

## 🧠 C'est quoi la SVD (simplement) ?

Imaginez que vous avez un tableau géant avec 100 clients et leurs visites sur 7 jours. C'est illisible.
La **SVD (Singular Value Decomposition)** est une méthode mathématique qui dit :
*"Je peux résumer tout ce tableau complexe en superposant seulement 2 ou 3 'comportements types' (patterns)."*

Mathématiquement, elle décompose votre matrice de données $A$ en trois matrices plus simples :
$$ A = U \times \Sigma \times V^T $$

1.  **$U$ (La matrice des Clients)** : "À quel point Ahmed ressemble au Pattern 1 ?"
2.  **$\Sigma$ (La force du signal)** : "Le Pattern 1 est-il très fréquent ou rare ?"
3.  **$V^T$ (La matrice des Jours)** : "À quoi ressemble le Pattern 1 sur une semaine ?"

---

## 🚀 Le Pipeline : De la Donnée à la Décision

Voici le chemin exact que parcourt votre donnée.

### Étape 1 : Import & Matrice $A$
Vous importez un fichier Excel. Le système le transforme en une matrice numérique $A$.
*   **Lignes ($i$)** : Les Clients (ex: Client 0 = Ahmed, Client 1 = Sarah...)
*   **Colonnes ($j$)** : Les Jours (ex: Col 0 = Lundi, Col 1 = Mardi...)
*   **Valeur ($A_{ij}$)** : Nombre de visites (ou 1 si présent, 0 si absent).

---

### Étape 2 : L'Analyse SVD (Le Moteur)
Le backend Python reçoit $A$ et lance `scipy.linalg.svd(A)`.
Il obtient trois matrices. Prenons un exemple concret avec $k=2$ patterns.

#### 1. La Matrice $V^T$ (Les "Archétypes de Semaine")
C'est ici que le système "comprend" le calendrier. Chaque ligne de $V^T$ est un "concept".
*   **Vecteur $V_1$ (Pattern 1)** : `[0.1, 0.1, 0.1, 0.1, 0.1, 0.8, 0.9]`
    *   *Analyse* : Les valeurs sont faibles du Lundi au Vendredi, mais très fortes (0.8, 0.9) le Samedi/Dimanche.
    *   *Conclusion SVD* : "Il existe un comportement de type 'Week-end'".
*   **Vecteur $V_2$ (Pattern 2)** : `[0.7, 0.7, 0.6, 0.7, 0.6, 0.1, 0.1]`
    *   *Analyse* : Fort en semaine, faible le week-end.
    *   *Conclusion SVD* : "Il existe un comportement de type 'Travailleur/Semaine'".

#### 2. La Matrice $\Sigma$ (L'Importance)
*   $\sigma_1 = 50$ (Le Pattern Week-end explique beaucoup de visites).
*   $\sigma_2 = 30$ (Le Pattern Semaine est un peu moins fort).
*   $\sigma_3 = 2$ (Bruit négligeable).

#### 3. La Matrice $U$ (Le Profil des Clients)
C'est ici qu'on lie les clients aux concepts.
*   **Ahmed** (Ligne 0 de $U$) : `[0.9, 0.1]`
    *   *Traduction* : Ahmed est à 90% un "Client Week-end" et 10% "Semaine".
*   **Sarah** (Ligne 1 de $U$) : `[0.2, 0.8]`
    *   *Traduction* : Sarah est surtout une "Cliente Semaine".

---

## 🔍 FOCUS : L'Étape "Patterns" (Détails Techniques)

Comment l'application passe-t-elle des chiffres aux cartes "Clients de Semaine" ?

### 1. Détection Automatique du Nom
Le code (`api.py`) regarde la ligne du Pattern dans $V^T$ (les jours).
*   Il sélectionne les jours où le score > 0.2 (le seuil).
*   Si ces jours sont majoritairement `{Samedi, Dimanche}`, il nomme le pattern **"Clients du WEEKEND 🎉"**.
*   Si c'est `{Lundi...Vendredi}`, il nomme **"Clients de SEMAINE 💼"**.

### 2. Recrutement des Membres (Qui est dans ce pattern ?)
Le code regarde la colonne du Pattern dans $U$ (les clients).
*   Pour le Pattern 1 ("Week-end"), il scanne tous les clients.
*   Si `U[Ahmed, Pattern1] > 0.2`, alors Ahmed est ajouté à la liste des membres.
*   **Origine de la donnée** : C'est purement la valeur dans la matrice $U$ calculée par la SVD.

### 3. Calcul de l'Importance (%)
*   Formule : `(sigma_du_pattern² / somme_de_tous_les_sigma²) * 100`
*   **Signification** : "Ce pattern représente 45% de toute l'activité de votre restaurant".

---

## 🔮 FOCUS : L'Étape "Prédictions" (Détails Techniques)

C'est souvent l'étape la plus magique. Comment prédire l'avenir avec la SVD ?

### Le Concept : "Denoising" (Suppression du Bruit)
Les données réelles sont "sales" (Ahmed est venu mardi par hasard, mais d'habitude il ne vient pas). La SVD permet de reconstruire une version "idéale" de la réalité.

### La Formule de Reconstruction
Le système calcule une nouvelle matrice $A_{approx}$ :
$$ A_{approx} = U_{k} \times \Sigma_{k} \times V_{k}^T $$
On ne garde que les $k$ patterns principaux (ex: $k=2$) et on ignore le reste (le bruit).

### Exemple Concret de Calcul
Imaginons qu'on veuille prédire si **Ahmed** viendra **Lundi**.
*   Dans la réalité ($A$), Ahmed est venu 0 fois le Lundi.
*   Mais le modèle sait que :
    1.  Ahmed est un "Client Semaine" (score 0.4 dans $U$).
    2.  Le "Pattern Semaine" a un score fort le Lundi (0.7 dans $V^T$).
*   Calcul SVD (simplifié) : $0.4 (Ahmed) \times 30 (Force) \times 0.7 (Lundi) = 8.4$
*   **Résultat** : La matrice reconstruite met une valeur positive pour Ahmed le Lundi, même s'il n'est jamais venu !
*   **Interprétation** : "Ahmed *devrait* venir le lundi selon son profil, c'est une opportunité manquée ou une visite future probable."

### Les Graphiques de Projection
*   **Courbe Bleue (Réelle)** : Somme des colonnes de la matrice originale $A$. C'est ce qui s'est passé.
*   **Courbe Pointillée (Projetée)** : Somme des colonnes de la matrice $A_{approx}$. C'est la "tendance de fond".
    *   Si la courbe projetée est plus haute que la réelle un Mardi, cela veut dire "Vous avez sous-performé ce Mardi par rapport à votre potentiel structurel".

---

## 🎨 L'Étape "Visualisations" (D'où viennent les points ?)

Quand vous voyez le graphique avec les points (Scatter Plot) :
*   **Axe X** : C'est la valeur du client pour le Pattern 1 (colonne 1 de $U$).
*   **Axe Y** : C'est la valeur du client pour le Pattern 2 (colonne 2 de $U$).
*   **Proximité** : Si deux points (clients) sont proches, cela veut dire qu'ils ont mathématiquement les mêmes habitudes, car ils ont les mêmes "coordonnées SVD".

---

## ⚡ Résumé pour "Manger" l'Option 1

1.  **SVD** = Découpeur de données. Il sépare "Qui" ($U$), "Quoi" ($V^T$) et "Combien" ($\Sigma$).
2.  **Patterns** = Lecture humaine des vecteurs $V^T$ (Jours) et $U$ (Clients). C'est de la classification automatique.
3.  **Prédictions** = On recrée le passé en enlevant le hasard. Ce qui reste, c'est la structure solide de votre business, sur laquelle vous pouvez parier pour l'avenir.
