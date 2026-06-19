# SVD Restaurant Analytics - Frontend

Application React pour l'analyse SVD de données de restaurant.

## 🚀 Démarrage rapide

```bash
# Installation des dépendances
npm install

# Lancement du serveur de développement
npm run dev
```

L'application sera accessible sur `http://localhost:8080`

## 📁 Structure

```
src/
├── pages/          # Pages principales (Option1, Option2, Option3)
├── components/     # Composants UI et analytiques
├── lib/            # API client et utilitaires
└── data/           # Données initiales
```

## 🔌 API Backend

Le frontend communique avec le backend FastAPI sur `http://localhost:8000`.

Configurez l'URL dans `.env`:
```
VITE_API_URL=http://localhost:8000
```

## 📊 Fonctionnalités

- **Option 1**: Analyse Clients × Jours
- **Option 2**: Analyse Jours × Heures  
- **Option 3**: Analyse Plats × Clients
- Import CSV/Excel
- Export CSV
- Visualisations interactives
