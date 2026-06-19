# 📖 Guide d'Utilisation
## SVD Restaurant Analytics - Projet de Fin de Module

---

# Installation Complète (Étape par Étape)

## 1. Installer Python

### Windows

1. Allez sur : **https://www.python.org/downloads/**
2. Cliquez sur **"Download Python 3.12.x"** (ou la dernière version)
3. Exécutez le fichier téléchargé
4. ⚠️ **IMPORTANT** : Cochez la case **"Add Python to PATH"** en bas de la fenêtre
5. Cliquez sur **"Install Now"**

### Vérifier l'installation

Ouvrez un terminal (Invite de commandes ou PowerShell) et tapez :
```bash
python --version
```
Vous devez voir : `Python 3.12.x` (ou supérieur)

```bash
pip --version
```
Vous devez voir : `pip 24.x.x` (ou supérieur)

---

## 2. Installer Node.js

### Windows

1. Allez sur : **https://nodejs.org/**
2. Téléchargez la version **LTS** (Long Term Support)
3. Exécutez le fichier téléchargé
4. Cliquez sur **"Next"** jusqu'à la fin de l'installation

### Vérifier l'installation

```bash
node --version
```
Vous devez voir : `v20.x.x` (ou supérieur)

```bash
npm --version
```
Vous devez voir : `10.x.x` (ou supérieur)

---

## 3. Installer PostgreSQL (Optionnel - pour les prédictions LSTM)

### Windows

1. Allez sur : **https://www.postgresql.org/download/windows/**
2. Cliquez sur **"Download the installer"**
3. Téléchargez la dernière version
4. Exécutez l'installateur
5. Définissez un mot de passe pour l'utilisateur `postgres` (notez-le !)
6. Gardez le port par défaut : **5432**
7. Terminez l'installation

---

## 4. Télécharger le Projet

### Option A : Téléchargement ZIP

1. Téléchargez le dossier du projet
2. Décompressez-le sur votre ordinateur (ex: `C:\Projets\svd-restaurant-analytics`)

### Option B : Git Clone

```bash
git clone [URL_DU_PROJET]
cd svd-restaurant-analytics
```

---

## 5. Installer les Dépendances Backend (Python)

### Ouvrir un terminal dans le dossier backend

1. Ouvrez l'Explorateur de fichiers
2. Naviguez vers le dossier `svd-restaurant-analytics\backend`
3. Clic droit → **"Ouvrir dans Terminal"** (ou "Ouvrir PowerShell ici")

### Créer un environnement virtuel

```bash
python -m venv venv
```

### Activer l'environnement virtuel

**Windows (PowerShell)** :
```bash
.\venv\Scripts\Activate.ps1
```

**Windows (Invite de commandes)** :
```bash
venv\Scripts\activate
```

> ℹ️ Vous verrez `(venv)` apparaître au début de la ligne de commande

### Installer les bibliothèques Python

```bash
pip install -r requirements.txt
```

**Bibliothèques installées** :

| Bibliothèque | Version | Utilisation |
|--------------|---------|-------------|
| fastapi | ≥0.104.0 | Framework API web |
| uvicorn | ≥0.24.0 | Serveur web ASGI |
| numpy | ≥1.24.0 | Calculs matriciels |
| scipy | ≥1.11.0 | SVD et algèbre linéaire |
| pydantic | ≥2.0.0 | Validation des données |
| tensorflow | ≥2.15.0 | Réseau de neurones LSTM |
| psycopg2-binary | ≥2.9.0 | Connexion PostgreSQL |

### Démarrer le Backend

```bash
uvicorn api:app --reload --port 8000
```

✅ Le backend est accessible sur : **http://localhost:8000**
✅ Documentation API : **http://localhost:8000/docs**

---

## 6. Installer les Dépendances Frontend (Node.js)

### Ouvrir un nouveau terminal dans le dossier frontend

1. Ouvrez un **NOUVEAU** terminal (gardez le backend ouvert)
2. Naviguez vers le dossier `svd-restaurant-analytics\frontend`

### Installer les packages npm

```bash
npm install
```

**Packages installés** :

| Package | Utilisation |
|---------|-------------|
| react | Interface utilisateur |
| typescript | Typage JavaScript |
| vite | Serveur de développement |
| recharts | Graphiques |
| tailwindcss | Styles CSS |
| shadcn/ui | Composants UI |

### Démarrer le Frontend

```bash
npm run dev
```

✅ L'application est accessible sur : **http://localhost:5173**

---

## 7. Configurer la Base de Données (Optionnel)

### Créer la base de données

1. Ouvrez **pgAdmin** (installé avec PostgreSQL)
2. Connectez-vous avec le mot de passe défini
3. Clic droit sur **"Databases"** → **"Create"** → **"Database"**
4. Nom : `svd_restaurant`
5. Cliquez sur **"Save"**

### Configurer les variables d'environnement

Créez un fichier `.env` dans le dossier `backend` :

```
DATABASE_URL=postgresql://postgres:VOTRE_MOT_DE_PASSE@localhost:5432/svd_restaurant
```

### Initialiser les tables

```bash
python debug_db.py
```

---

## Résumé des Commandes

### Terminal 1 - Backend
```bash
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn api:app --reload --port 8000
```

### Terminal 2 - Frontend
```bash
cd frontend
npm install
npm run dev
```

### URLs d'accès

| URL | Description |
|-----|-------------|
| http://localhost:5173 | Application web |
| http://localhost:8000 | API Backend |
| http://localhost:8000/docs | Documentation API Swagger |

---

# Utilisation de l'Application

## Page d'Accueil

À l'ouverture, vous voyez 3 options d'analyse + la page Prédictions.

---

## Option 1 : Clients × Jours

**Objectif** : Analyser les habitudes de visite des clients par jour de la semaine.

### Étape 1 : Charger les données

**Méthode A : Données de démonstration (recommandé pour tester)**

1. Cliquez sur le bouton **"Charger Démo"**
2. Les données de test s'affichent automatiquement dans le tableau

**Méthode B : Importer votre propre fichier CSV**

1. Créez un fichier Excel ou CSV avec vos données
2. **Format requis** :
   - Première ligne : vide + noms des jours
   - Lignes suivantes : nom client + valeurs

**Exemple dans Excel** :

| | Lundi | Mardi | Mercredi | Jeudi | Vendredi | Samedi | Dimanche |
|---|---|---|---|---|---|---|---|
| Ahmed | 2 | 2 | 1 | 2 | 1 | 0 | 0 |
| Fatima | 0 | 0 | 0 | 0 | 0 | 2 | 2 |
| Mohamed | 1 | 1 | 1 | 1 | 1 | 0 | 0 |

3. Sauvegardez en **CSV** :
   - Excel : Fichier → Enregistrer sous → Type : **CSV (séparateur virgule)**
   
4. Dans l'application :
   - Cliquez sur le bouton **"Importer CSV"** (icône ↑)
   - Sélectionnez votre fichier
   - Les données s'affichent dans le tableau

**Méthode C : Saisie manuelle**

1. Cliquez directement dans les cellules du tableau
2. Modifiez les valeurs avec le clavier
3. Appuyez sur Entrée pour valider

### Étape 2 : Lancer l'analyse

Cliquez sur **"Lancer l'analyse SVD"**.

### Étape 3 : Consulter les résultats

| Onglet | Information |
|--------|-------------|
| **SVD** | Valeurs singulières, variance expliquée |
| **Patterns** | Clients de semaine vs weekend |
| **Visualisation** | Heatmap, scatter plot |
| **Recommandations** | Actions suggérées |

---

## Option 2 : Jours × Heures

**Objectif** : Identifier les heures de pointe et optimiser le personnel.

### Étape 1 : Charger les données

**Méthode A : Données de démonstration**

1. Cliquez sur **"Charger Démo"**

**Méthode B : Importer un fichier CSV**

1. Créez un fichier Excel avec ce format :

| | 11h | 12h | 13h | 14h | 19h | 20h | 21h | 22h |
|---|---|---|---|---|---|---|---|---|
| Lundi | 5 | 35 | 42 | 28 | 8 | 25 | 35 | 28 |
| Mardi | 6 | 38 | 45 | 30 | 10 | 28 | 38 | 30 |
| Mercredi | 4 | 32 | 38 | 25 | 6 | 22 | 32 | 25 |
| Jeudi | 7 | 40 | 48 | 32 | 12 | 30 | 40 | 32 |
| Vendredi | 8 | 42 | 50 | 35 | 15 | 35 | 45 | 38 |
| Samedi | 10 | 45 | 55 | 40 | 18 | 40 | 50 | 42 |
| Dimanche | 6 | 35 | 42 | 30 | 12 | 32 | 42 | 35 |

2. Sauvegardez en CSV : **Fichier → Enregistrer sous → CSV**
3. Cliquez sur **"Importer CSV"** dans l'application
4. Sélectionnez votre fichier

> **Fichier de test fourni** : `frontend/public/semaine_option2.csv`

### Étape 2 : Analyser

Cliquez sur **"Lancer l'analyse SVD"**.

### Résultats fournis

- **Heures de pointe** : Top 5 des créneaux les plus chargés
- **Heures creuses** : Créneaux à faible affluence
- **Planning personnel** : Recommandation (1-4 personnes par créneau)

---

## Option 3 : Plats × Clients

**Objectif** : Comprendre les préférences culinaires et recommander des plats.

### Étape 1 : Charger les données

Créez un fichier Excel avec les plats en lignes et clients en colonnes :

| | Ahmed | Fatima | Mohamed | Sara |
|---|---|---|---|---|
| Salade César | 1 | 8 | 2 | 7 |
| Steak frites | 9 | 0 | 7 | 1 |
| Burger Classic | 7 | 1 | 5 | 0 |
| Saumon grillé | 2 | 7 | 1 | 6 |

Les valeurs = nombre de fois que le client a commandé ce plat.

### Résultats fournis

- **Profils culinaires** : Healthy 🥗, Carnivore 🥩, etc.
- **Plats populaires** : Classement par nombre de commandes
- **Recommandations personnalisées** : Plats suggérés par client

---

## Page Prédictions (LSTM)

**Objectif** : Prédire l'affluence de la semaine suivante grâce au Deep Learning.

### Comment ça marche ?

Le système a besoin de **minimum 7 semaines** d'historique pour faire des prédictions.

### Mode 1 : Accumulation automatique via Option 2

1. Faites des analyses **Option 2** avec vos vraies données chaque semaine
2. Chaque analyse stocke automatiquement 1 semaine dans la base
3. Après **7 semaines**, le bouton "Entraîner LSTM" devient vert
4. Cliquez pour entraîner, puis **"Prédire la semaine"**

### Mode 2 : Import direct de 12 semaines (pour tester rapidement)

**Étape 1** : Aller sur l'onglet **"Upload Historique Manuel"**

**Étape 2** : Préparer le fichier CSV

Créez un fichier avec **84 lignes** (7 jours × 12 semaines) :

| jour | 11h | 12h | 13h | 14h | 19h | 20h | 21h | 22h |
|---|---|---|---|---|---|---|---|---|
| Lundi | 5 | 35 | 42 | 28 | 8 | 25 | 35 | 28 |
| Mardi | 6 | 38 | 45 | 30 | 10 | 28 | 38 | 30 |
| Mercredi | 4 | 32 | 38 | 25 | 6 | 22 | 32 | 25 |
| Jeudi | 7 | 40 | 48 | 32 | 12 | 30 | 40 | 32 |
| Vendredi | 8 | 42 | 50 | 35 | 15 | 35 | 45 | 38 |
| Samedi | 10 | 45 | 55 | 40 | 18 | 40 | 50 | 42 |
| Dimanche | 6 | 35 | 42 | 30 | 12 | 32 | 42 | 35 |
| Lundi | 6 | 36 | 44 | 29 | 9 | 26 | 36 | 29 |
| ... | ... | ... | ... | ... | ... | ... | ... | ... |

Le système détecte automatiquement les semaines : chaque groupe de 7 jours (Lundi→Dimanche) = 1 semaine.

> **Fichier de test fourni** : `frontend/public/historique_12_semaines.csv`

**Étape 3** : Importer

1. Cliquez sur **"Importer historique complet"**
2. Sélectionnez le fichier
3. Attendez le message "12 semaines importées"
4. Le modèle LSTM s'entraîne automatiquement

**Étape 4** : Prédire

1. Cliquez sur **"Prédire la semaine"**
2. Consultez les résultats :
   - Graphique par jour
   - Heatmap par jour × heure
   - Statistiques (total clients, jour/heure de pointe)

### Résultats de prédiction

- **Matrice 7×8** : Affluence prédite par jour et heure
- **Graphique** : Affluence totale par jour
- **Statistiques** : Total clients, jour le plus chargé, heure de pointe

---

# Fichiers de Test Fournis

| Fichier | Emplacement | Description |
|---------|-------------|-------------|
| `semaine_option2.csv` | `frontend/public/` | 1 semaine pour Option 2 |
| `historique_12_semaines.csv` | `frontend/public/` | 12 semaines pour prédictions |

---

# Documentation Technique

| Document | Description |
|----------|-------------|
| `DOCUMENTATION_MATHEMATIQUE.md` | Explications mathématiques simplifiées |
| `DOCUMENTATION_TECHNIQUE_COMPLETE.md` | Détail fonction par fonction |
| `backend/API_DOCUMENTATION.md` | Documentation API complète |

---

# Troubleshooting

| Problème | Solution |
|----------|----------|
| Backend ne démarre pas | Vérifier que Python 3.9+ est installé |
| Frontend ne démarre pas | Vérifier que Node.js 18+ est installé |
| Erreur PostgreSQL | Vérifier que PostgreSQL est démarré |
| Prédictions non disponibles | Besoin de 7+ semaines de données |

---

# Contacts

Projet réalisé dans le cadre du module de Mathématiques.

**Technologies utilisées** :
- Python (FastAPI, NumPy, SciPy, TensorFlow)
- React (TypeScript, Vite, Recharts)
- PostgreSQL
