# Présentation du Projet SVD Restaurant Analytics

Ce document présente les objectifs, les problématiques résolues, les fonctionnalités clés et la stack technique de notre application d'analyse pour restaurants.

## 4 Objectifs du Projet

1.  **Optimisation de la gestion du personnel** : Adapter les effectifs en fonction des prévisions d'affluence pour éviter le sous-effectif en période de pointe ou le sur-effectif en période creuse.
2.  **Personnalisation de l'expérience client** : Analyser les préférences culinaires individuelles pour proposer des recommandations de plats ciblées et améliorer la satisfaction client.
3.  **Prévision précise de la demande** : Anticiper l'affluence future grâce à des modèles d'intelligence artificielle (LSTM) pour mieux gérer les stocks et réduire le gaspillage.
4.  **Compréhension approfondie des habitudes** : Identifier les tendances de visite (jours préférentiels, horaires critiques) pour ajuster les stratégies marketing et les horaires d'ouverture.

## 4 Problèmes Résolus (Pourquoi ce projet ?)

1.  **Planification inefficace** : Sans données, les gérants créent des plannings basés sur l'intuition, ce qui entraîne souvent des coûts salariaux inutiles ou un service client dégradé lors des rushs imprévus.
2.  **Manque de connaissance client** : L'incapacité à suivre les préférences individuelles des clients empêche de faire des suggestions pertinentes, limitant ainsi la fidélisation et le panier moyen.
3.  **Gaspillage alimentaire et ruptures de stock** : La difficulté à prévoir la demande future conduit soit à des pertes de marchandises périssables, soit à des ruptures de stock frustrantes pour les clients.
4.  **Données inexploitées** : Les restaurants accumulent des données de caisse mais manquent d'outils pour les transformer en informations visuelles et actionnables pour la prise de décision.

## 6 Fonctionnalités Clés

1.  **Analyse des Habitudes de Visite (Clients × Jours)** : Utilisation de la SVD pour détecter les patterns de fréquentation et segmenter les clients (ex: clients de semaine vs clients du week-end).
2.  **Identification des Heures de Pointe (Jours × Heures)** : Génération de "Heatmaps" (cartes thermiques) pour visualiser instantanément les créneaux les plus chargés et optimiser les rotations d'équipe.
3.  **Système de Recommandation de Plats** : Analyse des commandes passées (Plats × Clients) pour suggérer des plats susceptibles de plaire à chaque client spécifique (filtrage collaboratif).
4.  **Prédictions d'Affluence par IA (LSTM)** : Utilisation de réseaux de neurones récurrents pour prédire le nombre de clients attendus pour chaque jour et heure de la semaine à venir.
5.  **Tableaux de Bord Interactifs** : Visualisation claire des données via des graphiques dynamiques (Recharts), permettant une lecture rapide et intuitive des performances.
6.  **Gestion Flexible des Données** : Possibilité d'importer facilement des historiques de données via fichiers CSV/Excel ou d'utiliser des données de démonstration intégrées pour tester les analyses.

## Stack Technologique

### Frontend (Interface Utilisateur)
-   **React** : Bibliothèque principale pour la construction de l'interface.
-   **TypeScript** : Pour un code robuste et typé.
-   **Vite** : Outil de build rapide et serveur de développement.
-   **TailwindCSS** : Framework CSS pour le stylisme rapide et moderne.
-   **Shadcn/ui** : Bibliothèque de composants pour une UI soignée.
-   **Recharts** : Pour la création des graphiques et visualisations de données.

### Backend (API & Logique)
-   **Python** : Langage principal du backend.
-   **FastAPI** : Framework performant pour la création de l'API REST.
-   **Uvicorn** : Serveur ASGI pour exécuter l'application.

### Data Science & Intelligence Artificielle
-   **NumPy & SciPy** : Pour les calculs matriciels et l'algorithme SVD (Singular Value Decomposition).
-   **TensorFlow** : Pour la création et l'entraînement du modèle de Deep Learning (LSTM) pour les prédictions.

### Base de Données
-   **PostgreSQL** : Système de gestion de base de données relationnelle pour stocker les historiques et les prédictions.
