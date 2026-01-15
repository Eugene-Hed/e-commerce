# Configuration PostgreSQL - E-Commerce

## 🗄️ Base de données configurée

**Nom :** `ecommerce_db`
**Utilisateur :** `postgres`
**Port :** `5432`

---

## 📋 Tables créées

### 1. **categories**
- `id` (INT, PRIMARY KEY)
- `name` (VARCHAR, UNIQUE)
- `description` (TEXT)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### 2. **products**
- `id` (INT, PRIMARY KEY)
- `name` (VARCHAR)
- `description` (TEXT)
- `price` (DECIMAL)
- `category_id` (INT, FOREIGN KEY)
- `image_url` (VARCHAR)
- `stock` (INT)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### 3. **users** (pour l'admin)
- `id` (INT, PRIMARY KEY)
- `email` (VARCHAR, UNIQUE)
- `password_hash` (VARCHAR)
- `name` (VARCHAR)
- `role` (VARCHAR)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### 4. **orders**
- `id` (INT, PRIMARY KEY)
- `customer_email` (VARCHAR)
- `customer_name` (VARCHAR)
- `customer_phone` (VARCHAR)
- `total_amount` (DECIMAL)
- `status` (VARCHAR) - pending, completed, cancelled
- `payment_method` (VARCHAR)
- `notes` (TEXT)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### 5. **order_items**
- `id` (INT, PRIMARY KEY)
- `order_id` (INT, FOREIGN KEY)
- `product_id` (INT, FOREIGN KEY)
- `quantity` (INT)
- `price` (DECIMAL)
- `created_at` (TIMESTAMP)

---

## 🚀 Commandes utiles

### Démarrer le serveur backend
```bash
npm run server
```

### Démarrer frontend + backend
```bash
npm run dev:all
```

### Accéder à PostgreSQL
```bash
psql -U postgres -d ecommerce_db
```

### Voir tous les produits
```bash
SELECT * FROM products;
```

### Voir toutes les commandes
```bash
SELECT * FROM orders;
```

### Voir les catégories
```bash
SELECT * FROM categories;
```

---

## 📡 API Endpoints

### Categories
- `GET /api/categories` - Récupérer toutes les catégories
- `POST /api/categories` - Créer une catégorie
- `PUT /api/categories/:id` - Modifier une catégorie
- `DELETE /api/categories/:id` - Supprimer une catégorie

### Products
- `GET /api/products` - Récupérer tous les produits
- `GET /api/products?category_id=1` - Filtrer par catégorie
- `GET /api/products/:id` - Détails d'un produit
- `POST /api/products` - Créer un produit
- `PUT /api/products/:id` - Modifier un produit
- `DELETE /api/products/:id` - Supprimer un produit

### Orders
- `GET /api/orders` - Récupérer toutes les commandes
- `GET /api/orders/:id` - Détails d'une commande
- `POST /api/orders` - Créer une commande
- `PUT /api/orders/:id` - Modifier le statut d'une commande

---

## 🔐 Variables d'environnement (.env)

```env
DB_USER=postgres
DB_PASSWORD=postgres
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ecommerce_db
SERVER_PORT=5000
NODE_ENV=development
```

---

## 📊 Données de test

9 produits ont été insérés dans 4 catégories :
- 3 robes
- 2 accessoires
- 2 chaussures
- 2 sacs

Admin user: `admin@shop.com`

---

## ✅ Status

✅ PostgreSQL configuré et fonctionnel
✅ Tables créées avec indexes
✅ Données de test insérées
✅ API REST complète
✅ Transactions (pour les commandes)
