# Guide de Gestion des Images

## Vue d'ensemble

Ce guide explique comment la gestion des images a été implémentée pour les entités Users, Phones et Categories dans l'application e-commerce.

## Structure des dossiers

```
Backend/public/images/
├── categories/     # Images des catégories
├── phones/         # Images des téléphones
└── users/          # Avatars des utilisateurs
```

## Endpoints Backend

### Categories
- **Endpoint**: `GET /categories/images/:filename`
- **Exemple**: `http://localhost:3000/categories/images/category-image.jpg`

### Users
- **Endpoint**: `GET /users/images/:filename`
- **Exemple**: `http://localhost:3000/users/images/user-avatar.jpg`

### Phones
- **Endpoint**: `GET /phones/images/:filename`
- **Exemple**: `http://localhost:3000/phones/images/phone-image.jpg`

## Services Frontend

### CategoryService
```typescript
// Obtenir l'URL complète d'une image de catégorie
getImageUrl(imageName?: string): string {
  if (!imageName) return '';
  return `http://localhost:3000/categories/images/${imageName}`;
}
```

### UserService
```typescript
// Obtenir l'URL complète d'un avatar utilisateur
getAvatarUrl(avatarName?: string): string {
  if (!avatarName) return '';
  return `http://localhost:3000/users/images/${avatarName}`;
}
```

### PhoneService
```typescript
// Obtenir l'URL complète d'une image de téléphone
getImageUrl(imageName?: string): string {
  if (!imageName) return '';
  return `http://localhost:3000/phones/images/${imageName}`;
}

// Obtenir les URLs de plusieurs images
getImagesUrls(imageNames: string[]): string[] {
  return imageNames.map(imageName => this.getImageUrl(imageName));
}
```

## Validation des fichiers

Tous les services incluent une validation des fichiers d'images :

- **Taille maximale**: 5MB
- **Types autorisés**: JPEG, JPG, PNG, GIF
- **Validation automatique** avant upload

### Exemple d'utilisation
```typescript
// Validation d'un fichier d'image
const validation = this.phoneService.validateImageFile(file);
if (!validation.valid) {
  console.error(validation.error);
  return;
}

// Upload avec validation
this.phoneService.createPhone(phoneData, imageFile, additionalImages)
  .subscribe(response => {
    console.log('Téléphone créé avec succès');
  });
```

## Fonctionnalités implémentées

### ✅ Categories
- [x] Endpoint pour servir les images
- [x] Service frontend avec `getImageUrl()`
- [x] Validation des fichiers
- [x] Upload via FormData
- [x] Intégration dans l'interface admin

### ✅ Users
- [x] Endpoint pour servir les avatars
- [x] Service frontend avec `getAvatarUrl()`
- [x] Validation des fichiers
- [x] Upload via FormData
- [x] Support pour création et mise à jour

### ✅ Phones
- [x] Endpoint pour servir les images
- [x] Service frontend avec `getImageUrl()` et `getImagesUrls()`
- [x] Validation des fichiers (simple et multiple)
- [x] Upload via FormData
- [x] Support pour image principale et images multiples
- [x] Mise à jour du ProductService existant

## Configuration Backend

### Contrôleurs
Chaque contrôleur (categories, users, phones) inclut un endpoint dédié :

```typescript
@Get('images/:filename')
async getImage(@Param('filename') filename: string, @Res() res: Response) {
  const imagePath = join(process.cwd(), 'public', 'images', 'entity_name', filename);
  
  if (!fs.existsSync(imagePath)) {
    return res.status(404).json({ message: 'Image not found' });
  }
  
  return res.sendFile(imagePath);
}
```

### Entités
- **User**: Champ `avatar` (string, nullable)
- **Phone**: Champs `image` (string) et `images` (string[])
- **Category**: Champ `image` (string, nullable)

## Utilisation dans les composants

### Affichage d'images
```typescript
// Dans le component
getImageUrl(imageName: string): string {
  return this.categoryService.getImageUrl(imageName);
}
```

```html
<!-- Dans le template -->
<img [src]="getImageUrl(category.image)" [alt]="category.name" />
```

### Upload d'images
```typescript
// Gestion du changement de fichier
onFileChange(event: any): void {
  const file = event.target.files[0];
  if (file) {
    const validation = this.phoneService.validateImageFile(file);
    if (validation.valid) {
      this.selectedFile = file;
    } else {
      alert(validation.error);
    }
  }
}

// Soumission du formulaire
onSubmit(): void {
  this.phoneService.createPhone(this.phoneData, this.selectedFile)
    .subscribe(response => {
      console.log('Téléphone créé avec succès');
    });
}
```

## Notes importantes

1. **Sécurité**: Tous les endpoints valident l'existence des fichiers avant de les servir
2. **Performance**: Les images sont servies directement par NestJS avec les en-têtes de cache appropriés
3. **Flexibilité**: Chaque entité a son propre dossier et endpoint pour une meilleure organisation
4. **Validation**: Validation côté frontend et backend pour les types et tailles de fichiers
5. **Compatibilité**: Les services existants ont été mis à jour pour utiliser les nouveaux endpoints

## Tests

Pour tester les endpoints :

```bash
# Test endpoint categories
curl -I http://localhost:3000/categories/images/image-name.jpg

# Test endpoint users
curl -I http://localhost:3000/users/images/avatar-name.jpg

# Test endpoint phones
curl -I http://localhost:3000/phones/images/phone-image.jpg
```

Tous les endpoints doivent retourner un code 200 pour les images existantes et 404 pour les images inexistantes.