# Module d'Administration

Ce module fournit une interface d'administration complète pour gérer toutes les entités de l'application e-commerce.

## Authentification

Toutes les routes d'administration sont protégées par le `AdminGuard` qui vérifie :
- L'authentification JWT valide
- Le rôle utilisateur `ADMIN`

## Routes disponibles

### Dashboard
- `GET /admin/dashboard` - Statistiques générales du tableau de bord

### Gestion des utilisateurs
- `GET /admin/users` - Liste tous les utilisateurs
- `GET /admin/users/:id` - Détails d'un utilisateur
- `POST /admin/users` - Créer un nouvel utilisateur
- `PATCH /admin/users/:id` - Mettre à jour un utilisateur
- `DELETE /admin/users/:id` - Supprimer un utilisateur

### Gestion des produits (téléphones)
- `GET /admin/products` - Liste tous les produits
- `GET /admin/products/:id` - Détails d'un produit
- `POST /admin/products` - Créer un nouveau produit
- `PATCH /admin/products/:id` - Mettre à jour un produit
- `DELETE /admin/products/:id` - Supprimer un produit

### Gestion des catégories
- `GET /admin/categories` - Liste toutes les catégories
- `GET /admin/categories/:id` - Détails d'une catégorie
- `POST /admin/categories` - Créer une nouvelle catégorie
- `PATCH /admin/categories/:id` - Mettre à jour une catégorie
- `DELETE /admin/categories/:id` - Supprimer une catégorie

### Gestion des commandes
- `GET /admin/orders` - Liste toutes les commandes
- `GET /admin/orders/:id` - Détails d'une commande
- `POST /admin/orders` - Créer une nouvelle commande
- `PATCH /admin/orders/:id` - Mettre à jour une commande
- `PATCH /admin/orders/:id/status` - Mettre à jour le statut d'une commande
- `DELETE /admin/orders/:id` - Supprimer une commande


### Analytics
- `GET /admin/analytics/sales` - Analyse des ventes
- `GET /admin/analytics/products` - Analyse des produits
- `GET /admin/analytics/users` - Analyse des utilisateurs

## Entités gérées

### User
- **Rôles** : USER, ADMIN
- **Propriétés** : id, userName, userEmail, userPassword, userRole, createdAt, updatedAt

### Phone (Produit)
- **Propriétés** : id, name, brand, price, description, image, stock, categoryId, createdAt, updatedAt

### Category
- **Propriétés** : id, name, description, createdAt, updatedAt

### Order
- **Statuts** : PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED
- **Propriétés** : id, userId, status, totalAmount, items, createdAt, updatedAt

## Sécurité

- Toutes les routes sont protégées par authentification JWT
- Seuls les utilisateurs avec le rôle `ADMIN` peuvent accéder aux routes
- Les mots de passe sont hachés avec bcrypt
- Validation des données d'entrée avec class-validator

## Utilisation

1. S'authentifier avec un compte administrateur
2. Utiliser le token JWT dans l'en-tête Authorization
3. Accéder aux routes d'administration selon les besoins

Exemple d'en-tête :
```
Authorization: Bearer <jwt_token>
```