# 🛒 Mini Shop – Application CRUD avec Pagination, Filtres et Recherche

Ce projet est une application **Full Stack (Backend + Frontend)** permettant de gérer des produits :
- ➕ Ajouter un produit  
- ✏️ Modifier un produit  
- 🗑️ Supprimer un produit  
- 🔍 Rechercher  
- 🎛️ Filtrer  
- 📦 Pagination  
- ↕️ Tri A-Z / Z-A  

Ce projet utilise :
- **Node.js + Express (Backend)**
- **React + Vite + TailwindCSS (Frontend)**
- **MySQL Workbench (Base de données)**  
- **Axios (Appels API)**

---

# 🗄️ 2️⃣ Installation et configuration Backend

cd backend
npm install
Créer un fichier **.env** 

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=19882025
DB_NAME=mini_shop
PORT=3000

Démarrer le backend :
npm run dev

Le serveur démarre sur :  
👉 http://localhost:3000

---

# 🎨 3️⃣ Installation et démarrage Frontend

cd frontend
npm install
npm run dev


Frontend disponible sur :  
👉 http://localhost:5173

# 🗄️ 4️⃣ Importer la base de données

Ouvre **MySQL Workbench** :

1. Onglet **Server → Data Import**
2. Choisir "Import from Self-Contained File"
3. Sélectionner **database.sql**
4. Choisir une base vide ou en créer une nouvelle
5. Cliquer **Start Import**

# 🔥 Fonctionnalités

### ✔ CRUD (Create, Read, Update, Delete)
### ✔ Pagination (5 produits par page)
### ✔ Recherche par nom
### ✔ Filtre par catégorie
### ✔ Filtre par prix min / max
### ✔ Tri alphabétique (A-Z, Z-A)
### ✔ Loader de chargement
### ✔ Interface moderne grâce à TailwindCSS


Frontend disponible sur :  
👉 http://localhost:5173

---

# 🗄️ 4️⃣ Importer la base de données

Ouvre **MySQL Workbench** :

1. Onglet **Server → Data Import**
2. Choisir "Import from Self-Contained File"
3. Sélectionner **database.sql**
4. Choisir une base vide ou en créer une nouvelle
5. Cliquer **Start Import**

---

# 🔥 Fonctionnalités

### ✔ CRUD (Create, Read, Update, Delete)
### ✔ Pagination (5 produits par page)
### ✔ Recherche par nom
### ✔ Filtre par catégorie
### ✔ Filtre par prix min / max
### ✔ Tri alphabétique (A-Z, Z-A)
### ✔ Loader de chargement
### ✔ Interface moderne grâce à TailwindCSS

---

# 🔌 Endpoints API (Backend)

| Méthode | Endpoint | Description |
|--------|----------|-------------|
| **GET** | `/api/products` | Récupérer tous les produits (avec pagination + filtres) |
| **GET** | `/api/products/:id` | Récupérer un produit |
| **POST** | `/api/products` | Ajouter un produit |
| **PATCH** | `/api/products/:id` | Modifier un produit |
| **DELETE** | `/api/products/:id` | Supprimer un produit |

---

# 🧪 Exemple d’appel API

### GET produits avec filtres :

GET /api/products?page=1&limit=5&search=phone&sort=asc


