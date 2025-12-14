# Plateforme de e-commerce modulaire

Cette preuve de concept illustre une architecture microservices minimaliste pour un e-commerce :

- **catalogue-service** : CRUD produits en mémoire.
- **search-service** : agrégation et filtrage sur le catalogue.
- **commande-service** : panier + commandes.
- **gateway-service** : point d'entrée unique sécurisé, applique CORS, rate limiting et proxy dynamique.
- **frontend (React)** : interface légère consommant uniquement le gateway.

## Architecture & flux

| Module | Port par défaut | Dépendances | Endpoints principaux |
| --- | --- | --- | --- |
| gateway-service | `4000` | Proxy vers les trois microservices | `/api/catalogue/*`, `/api/search/*`, `/api/commande/*`, `/health` |
| catalogue-service | `4001` | — | `/api/products`, `/api/health` |
| search-service | `4002` | catalogue-service | `/api/search`, `/api/health` |
| commande-service | `4003` | catalogue-service | `/api/cart`, `/api/orders`, `/api/health` |
| frontend | `5173` (Vite) | gateway-service | Interface React consommant `/api/*` |

## Bonnes pratiques mises en œuvre

- **Gateway** : sécurisation par `helmet`, quota (rate limiting), en-têtes homogènes et proxy unique pour simplifier l'exposition publique.
- **Configuration externalisée** : chaque service lit ses URLs et ports via variables d'environnement (ex. `CATALOGUE_BASE_URL`).
- **Sondes health-check** : `/api/health` ou `/health` par service pour l'observabilité.
- **Stateless & séparation** : chaque service encapsule sa logique métier, ce qui facilite le scaling indépendant.
- **Front-end découplé** : la SPA React ne parle qu'au gateway (`/api/*`), ce qui permet de remplacer les services sans changer le client.

## Installation

Toutes les commandes se lancent depuis la racine du projet :

```bash
# Services Node
(cd catalogue-service && npm install)
(cd search-service && npm install)
(cd commande-service && npm install)
(cd gateway-service && npm install)

# Front-end React
(cd frontend && npm install)
```

## Démarrer les services

Ouvrez quatre terminaux (ou utilisez un gestionnaire de process) :

```bash
# 1. Catalogue
cd catalogue-service && npm start

# 2. Search
cd search-service && npm start

# 3. Commande
cd commande-service && npm start

# 4. Gateway
cd gateway-service && npm start
```

### Démarrer l'ensemble sous Windows

1. Ouvrez **quatre fenêtres PowerShell** (ou utilisez Windows Terminal avec plusieurs onglets).
2. Pour chaque fenêtre, placez-vous dans le dossier correspondant avec `cd .\\catalogue-service`, `cd .\\search-service`, etc., puis lancez `npm install` la première fois et enfin `npm start`.
3. (Optionnel) Pour définir une variable d'environnement avant `npm start`, utilisez `setx` pour un réglage persistant (`setx CATALOGUE_BASE_URL http://localhost:4001/api`) ou `$Env:CATALOGUE_BASE_URL = 'http://localhost:4001/api'` pour la session courante.
4. Une fois le gateway lancé (`npm start` dans `gateway-service`), démarrez une cinquième fenêtre pour le front-end (cf. section ci-dessous).

### Démarrer via IntelliJ IDEA (Windows)

1. **Ouvrir le projet** : dans IntelliJ IDEA, choisissez *File → Open...* puis sélectionnez le dossier `archi`.
2. **Configurer Node.js** : allez dans *File → Settings → Languages & Frameworks → Node.js* et vérifiez que l’interpréteur pointe vers votre installation locale (ex. `C:\Program Files\nodejs\node.exe`).
3. **Créer les configurations npm** : pour chaque service (`catalogue-service`, `search-service`, `commande-service`, `gateway-service`), créez une configuration via *Run → Edit Configurations...* → `+` → **npm** :
   - `Package.json` : sélectionnez celui du service concerné.
   - `Command` : `run`.
   - `Scripts` : `start`.
   - Cochez **Allow parallel run** afin de lancer plusieurs services simultanément.
4. **Lancer les services** : utilisez l’icône *Run* (triangle vert) pour chaque configuration. IntelliJ ouvrira un onglet de console par service.
5. **Front-end React** : répétez l’étape précédente pour le dossier `frontend`, mais sélectionnez le script `dev` (`npm run dev`). IntelliJ exposera l’URL fournie par Vite (par défaut `http://localhost:5173`).
6. **Variables d’environnement** : dans chaque configuration npm, vous pouvez renseigner les variables (`PORT`, `CATALOGUE_BASE_URL`, etc.) via le champ *Environment* si nécessaire.

Variables utiles :

- `PORT` pour chaque service.
- `CATALOGUE_BASE_URL`, `SEARCH_SERVICE_URL`, `COMMANDE_SERVICE_URL` pour le gateway.
- `ALLOWED_ORIGINS` (gateway) pour restreindre les origines CORS.

### Front-end React

```bash
cd frontend
npm run dev # http://localhost:5173
```

Le proxy Vite relaie `/api` vers `http://localhost:4000`. En production, définissez `VITE_GATEWAY_URL` (env Vite) et servez la build (`npm run build && npm run preview`).

## Exemple d'appel via Gateway

```bash
# Liste des produits
curl http://localhost:4000/api/catalogue/products

# Recherche texte
curl "http://localhost:4000/api/search/search?q=casque"

# Ajouter un article et valider la commande
curl -X POST http://localhost:4000/api/commande/cart/items \
  -H 'Content-Type: application/json' \
  -d '{"productId":"prd-1001","quantity":1}'

curl -X POST http://localhost:4000/api/commande/orders
```

## Front-end

L'application React affiche :

1. Le catalogue et des boutons d'ajout au panier.
2. Un formulaire de recherche s'appuyant sur `search-service`.
3. Le panier et la confirmation de commande.

L'état est volontairement minimal (pas de routing ni de stockage persistant) pour se concentrer sur la communication inter-services.

## Aller plus loin

- Ajouter une base de données et un bus d'événements.
- Séparer les réseaux (private/public) et introduire une passerelle API managée ou un service mesh.
- Automatiser le lancement (Docker Compose, Kubernetes) et ajouter des tests d'intégration.
