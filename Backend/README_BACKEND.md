# E-commerce Backend API

Backend NestJS pour l'application e-commerce avec base de données MySQL.

## 🚀 Fonctionnalités

- **Authentification JWT** - Inscription, connexion et protection des routes
- **Gestion des utilisateurs** - Profils utilisateurs avec rôles (admin/user)
- **Catalogue de produits** - CRUD complet pour les téléphones
- **Système de catégories** - Organisation des produits par catégories
- **Panier d'achat** - Ajout, modification et suppression d'articles
- **Gestion des commandes** - Création et suivi des commandes
- **Base de données relationnelle** - Relations entre entités avec TypeORM

## 📋 Prérequis

- Node.js (v16 ou supérieur)
- MySQL (v8.0 ou supérieur)
- npm ou yarn

## 🛠️ Installation

1. **Cloner le projet**
   ```bash
   git clone <repository-url>
   cd Backend
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Configuration de la base de données**
   - Créer une base de données MySQL
   - Copier `.env.example` vers `.env`
   - Configurer les variables d'environnement

4. **Variables d'environnement**
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USERNAME=root
   DB_PASSWORD=your_password
   DB_DATABASE=ecommerce_db
   JWT_SECRET=your_jwt_secret_key
   ```

## 🚀 Démarrage

1. **Mode développement**
   ```bash
   npm run start:dev
   ```

2. **Peupler la base de données** (optionnel)
   ```bash
   npm run seed
   ```

3. **Mode production**
   ```bash
   npm run build
   npm run start:prod
   ```

L'API sera accessible sur `http://localhost:3000`

## 📚 Structure du projet

```
src/
├── auth/           # Module d'authentification
├── users/          # Gestion des utilisateurs
├── phones/         # Catalogue de produits
├── categories/     # Système de catégories
├── cart/           # Panier d'achat
├── orders/         # Gestion des commandes
├── seed/           # Scripts de données de test
└── main.ts         # Point d'entrée
```

## 🔗 Endpoints principaux

### Authentification
- `POST /auth/register` - Inscription
- `POST /auth/login` - Connexion

### Produits
- `GET /phones` - Liste des téléphones
- `GET /phones/:id` - Détail d'un téléphone
- `POST /phones` - Créer un téléphone (admin)
- `PUT /phones/:id` - Modifier un téléphone (admin)
- `DELETE /phones/:id` - Supprimer un téléphone (admin)

### Catégories
- `GET /categories` - Liste des catégories
- `GET /categories/:id` - Détail d'une catégorie
- `POST /categories` - Créer une catégorie (admin)

### Panier
- `GET /cart` - Voir le panier
- `POST /cart/add` - Ajouter au panier
- `PATCH /cart/item/:id` - Modifier quantité
- `DELETE /cart/item/:id` - Supprimer du panier

### Commandes
- `GET /orders` - Historique des commandes
- `POST /orders` - Créer une commande
- `GET /orders/:id` - Détail d'une commande

## 🗄️ Modèle de données

### Entités principales
- **User** - Utilisateurs avec authentification
- **Category** - Catégories de produits
- **Phone** - Produits (téléphones)
- **Cart** - Paniers utilisateurs
- **CartItem** - Articles dans le panier
- **Order** - Commandes
- **OrderItem** - Articles commandés

### Relations
- User → Cart (1:N)
- User → Order (1:N)
- Category → Phone (1:N)
- Cart → CartItem (1:N)
- Order → OrderItem (1:N)
- Phone → CartItem (1:N)
- Phone → OrderItem (1:N)

## 🔧 Scripts disponibles

- `npm run start:dev` - Démarrage en mode développement
- `npm run build` - Construction pour la production
- `npm run seed` - Peupler la base de données
- `npm run test` - Exécuter les tests
- `npm run lint` - Vérification du code

## 🛡️ Sécurité

- Authentification JWT
- Hachage des mots de passe avec bcrypt
- Validation des données avec class-validator
- Protection CORS configurée
- Rôles utilisateurs (admin/user)

## 📝 Notes de développement

- TypeORM avec synchronisation automatique en développement
- Validation automatique des DTOs
- Gestion d'erreurs centralisée
- Structure modulaire NestJS
- Support TypeScript complet