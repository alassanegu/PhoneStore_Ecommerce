import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../../services/category.service';
import { Category } from '../../../models/category.interface';


@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex justify-between items-center">
        <h2 class="text-2xl font-bold text-gray-900">Gestion des catégories</h2>
        <button
          (click)="showCreateModal = true"
          class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          <i class="fas fa-plus mr-2"></i>
          Nouvelle catégorie
        </button>
      </div>

      <!-- Success state -->
      <div *ngIf="successMessage" class="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
        <div class="flex items-center">
          <i class="fas fa-check-circle text-green-500 mr-2"></i>
          <span class="text-green-700">{{ successMessage }}</span>
        </div>
      </div>

      <!-- Error state -->
      <div *ngIf="errorMessage" class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
        <div class="flex items-center">
          <i class="fas fa-exclamation-triangle text-red-500 mr-2"></i>
          <span class="text-red-700">{{ errorMessage }}</span>
        </div>
      </div>

      <!-- Search -->
      <div class="bg-white p-4 rounded-lg shadow">
        <input
          type="text"
          [(ngModel)]="searchTerm"
          (input)="filterCategories()"
          placeholder="Rechercher une catégorie..."
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        >
      </div>

      <!-- Categories Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <div *ngFor="let category of filteredCategories" class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
          <div class="aspect-w-16 aspect-h-9 w-full overflow-hidden bg-gradient-to-br from-indigo-500 to-purple-600">
            <div class="flex items-center justify-center h-32">
              <img 
                *ngIf="category.image; else defaultIcon"
                [src]="category.image" 
                [alt]="category.name"
                class="h-full w-full object-cover"
                (error)="onImageError($event)"
              >
              <ng-template #defaultIcon>
                <i class="fas fa-mobile-alt text-4xl text-white"></i>
              </ng-template>
            </div>
          </div>
          <div class="p-4">
            <h3 class="text-lg font-medium text-gray-900 mb-2">{{ category.name }}</h3>
            <p class="text-sm text-gray-600 mb-3 line-clamp-2">{{ category.description || 'Aucune description' }}</p>
            <div class="flex justify-between items-center">
              <span class="text-sm text-gray-500">
                <i class="fas fa-box mr-1"></i>
                {{ category.productCount }}
              </span>
              <div class="flex space-x-2">
                <button
                  (click)="editCategory(category)"
                  class="text-indigo-600 hover:text-indigo-900"
                  title="Modifier"
                >
                  <i class="fas fa-edit"></i>
                </button>
                <button
                  (click)="deleteCategory(category)"
                  class="text-red-600 hover:text-red-900"
                  title="Supprimer"
                >
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div *ngIf="filteredCategories.length === 0" class="text-center py-12">
        <i class="fas fa-folder-open text-6xl text-gray-300 mb-4"></i>
        <h3 class="text-lg font-medium text-gray-900 mb-2">Aucune catégorie trouvée</h3>
        <p class="text-gray-500">{{ searchTerm ? 'Aucune catégorie ne correspond à votre recherche.' : 'Commencez par créer votre première catégorie.' }}</p>
      </div>

      <!-- Create/Edit Modal -->
      <div *ngIf="showCreateModal || showEditModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
        <div class="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
          <div class="mt-3">
            <h3 class="text-lg font-medium text-gray-900 mb-4">
              {{ showCreateModal ? 'Créer une catégorie' : 'Modifier la catégorie' }}
            </h3>
            <form (ngSubmit)="saveCategory()" class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Nom de la catégorie</label>
                <input
                  type="text"
                  [(ngModel)]="currentCategory.name"
                  name="name"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Ex: Smartphones"
                  required
                >
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Image de la catégorie</label>
                <div class="space-y-3">
                  <!-- Prévisualisation de l'image -->
                  <div *ngIf="currentCategory.image || imagePreview" class="flex justify-center">
                    <img 
                      [src]="imagePreview || currentCategory.image" 
                      alt="Aperçu de l'image"
                      class="w-32 h-32 object-cover rounded-lg border border-gray-300"
                    >
                  </div>
                  
                  <!-- Input file pour upload -->
                  <input
                    type="file"
                    (change)="onImageSelected($event)"
                    accept="image/*"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                  >

                  <span *ngIf="errorValidationMessage" class="text-red-500 text-sm">{{ errorValidationMessage }}</span>

                </div>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  [(ngModel)]="currentCategory.description"
                  name="description"
                  rows="3"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Description de la catégorie..."
                ></textarea>
              </div>

              <div class="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  (click)="closeModal()"
                  class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  [disabled]="loading"
                  class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed rounded-lg transition-colors"
                >
                  {{ showCreateModal ? 'Créer' : 'Modifier' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `]
})
export class AdminCategoriesComponent implements OnInit, OnDestroy {
  categories: Category[] = [];
  filteredCategories: Category[] = [];
  searchTerm = '';
  showCreateModal = false;
  showEditModal = false;
  currentCategory: any = {};
  editingCategoryId: string = '';
  loading = false;
  imagePreview: string | null = null;
  selectedImageFile: File | null = null;
  successMessage: string | null = null;
  private successTimeout: any = null;
  errorMessage: string | null = null;
  private errorTimeout: any = null;

  errorValidationMessage: string | null = null;

  constructor(
    private categoryService: CategoryService
  ) {}

  ngOnInit() {
    this.loadCategories();
  }

  loadCategories() {
    this.loading = true;
    this.categoryService.getCategories().subscribe({
      next: (response: any) => {
        // Le backend retourne directement un tableau de catégories
        let categories = response;
        
        // Préfixer les URLs d'images avec l'URL du serveur backend
        categories = categories.map((category: any) => ({
          ...category,
          image: category.image && !category.image.startsWith('http') 
            ? this.categoryService.getImageUrl(category.image)
            : category.image
        }));
        
        this.categories = categories;
        this.filteredCategories = this.categories;
        this.loading = false;

        console.log('Catégories chargées avec succès:', this.categories);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des catégories:', error);
        this.errorMessage = 'Erreur lors du chargement des catégories.';
        
        if (error.status === 403) {
          this.errorMessage = 'Vous n\'avez pas les permissions nécessaires pour accéder aux catégories.';
        } else if (error.status === 500) {
          this.errorMessage = 'Erreur interne du serveur. Veuillez actualiser la page.';
        } else if (error.status === 0) {
          this.errorMessage = 'Impossible de contacter le serveur. Vérifiez votre connexion internet.';
        }
        
        // Afficher l'erreur de manière moins intrusive
         this.showErrorMessage(this.errorMessage);
         this.loading = false;
        }
    });
  }

  filterCategories() {
    if (!this.searchTerm.trim()) {
      this.filteredCategories = this.categories;
    } else {
      const searchLower = this.searchTerm.toLowerCase();
      this.filteredCategories = this.categories.filter(category =>
        category.name.toLowerCase().includes(searchLower) ||
        (category.description && category.description.toLowerCase().includes(searchLower))
      );
    }
  }

  editCategory(category: Category) {
    // Exclure les champs en lecture seule lors de l'édition
    this.editingCategoryId = category.id;
    this.currentCategory = {
      name: category.name,
      image: category.image,
      description: category.description
    };

    this.showEditModal = true;
  }

  deleteCategory(category: Category) {
    if (confirm(`Êtes-vous sûr de vouloir supprimer la catégorie ${category.name} ?`)) {
      this.categoryService.deleteCategory(category.id).subscribe({
        next: () => {
          this.loadCategories();
          this.showSuccessMessage('Catégorie supprimée avec succès!');
        },
        error: (error) => {
          // console.error('Erreur lors de la suppression:', error);
          this.errorMessage = 'Erreur lors de la suppression de la catégorie.';
          
          if (error.status === 400) {
            this.errorMessage = 'Cette catégorie ne peut pas être supprimée car elle contient des produits. Veuillez d\'abord supprimer ou déplacer les produits associés.';
          } else if (error.status === 404) {
            this.errorMessage = 'Catégorie introuvable. Elle a peut-être déjà été supprimée.';
          } else if (error.status === 403) {
            this.errorMessage = 'Vous n\'avez pas les permissions nécessaires pour supprimer cette catégorie.';
          } else if (error.status === 500) {
            this.errorMessage = 'Erreur interne du serveur. Veuillez réessayer plus tard.'; 
          } else if (error.status === 0) {
            this.errorMessage = 'Impossible de contacter le serveur. Vérifiez votre connexion internet.';
          }

          this.showErrorMessage(this.errorMessage);
        }
      });
    }
  }

  async saveCategory() {
    // Validation des champs obligatoires
    if (!this.currentCategory.name || !this.currentCategory.name.trim()) {
      this.showErrorMessage('Le nom de la catégorie est obligatoire');
      return;
    }

    // Validation du fichier image si sélectionné
    if (this.selectedImageFile) {
      // Validation de la taille du fichier (max 5MB)
      if (this.selectedImageFile.size > 5 * 1024 * 1024) {
        this.errorValidationMessage = 'La taille de l\'image ne doit pas dépasser 5MB.';
        return;
      }
      
      // Validation du type de fichier
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(this.selectedImageFile.type)) {
        this.errorValidationMessage = 'Format d\'image non supporté. Utilisez JPG, PNG, GIF ou WebP.';
        return;
      }
    }

    // Préparer les données de la catégorie
    const categoryData = {
      name: this.currentCategory.name.trim(),
      description: this.currentCategory.description?.trim() || ''
    };

    if (this.showCreateModal) {
      // Création d'une nouvelle catégorie
      this.categoryService.createCategory(categoryData, this.selectedImageFile || undefined).subscribe({
        next: (response) => {
          console.log('Catégorie créée avec succès:', response);
          this.loadCategories();
          this.closeModal();
          this.showSuccessMessage('Catégorie créée avec succès!');
        },
        error: (error) => {
          console.error('Erreur lors de la création:', error);
          let errorMessage = 'Erreur lors de la création de la catégorie.';
          
          if (error.status === 400) {
            if (error.error?.message) {
              errorMessage = error.error.message;
            } else {
              errorMessage = 'Données invalides. Vérifiez que le nom de la catégorie est unique et valide.';
            }
          } else if (error.status === 409) {
            errorMessage = 'Une catégorie avec ce nom existe déjà. Veuillez choisir un autre nom.';
          } else if (error.status === 500) {
            errorMessage = 'Erreur interne du serveur. Veuillez réessayer plus tard.';
          } else if (error.status === 0) {
            errorMessage = 'Impossible de contacter le serveur. Vérifiez votre connexion internet.';
          }
          
          this.showErrorMessage(errorMessage);
        }
      });
    } else {
      // Modification d'une catégorie existante
      this.categoryService.updateCategory(this.editingCategoryId, categoryData, this.selectedImageFile || undefined).subscribe({
        next: (response) => {
          console.log('Catégorie modifiée avec succès:', response);
          this.loadCategories();
          this.closeModal();
          this.showSuccessMessage('Catégorie modifiée avec succès!');
        },
        error: (error) => {
          console.error('Erreur lors de la modification:', error);
          let errorMessage = 'Erreur lors de la modification de la catégorie.';
          
          if (error.status === 400) {
            if (error.error?.message) {
              errorMessage = error.error.message;
            } else {
              errorMessage = 'Données invalides. Vérifiez que le nom de la catégorie est unique et valide.';
            }
          } else if (error.status === 404) {
            errorMessage = 'Catégorie introuvable. Elle a peut-être été supprimée.';
          } else if (error.status === 409) {
            errorMessage = 'Une catégorie avec ce nom existe déjà. Veuillez choisir un autre nom.';
          } else if (error.status === 403) {
            errorMessage = 'Vous n\'avez pas les permissions nécessaires pour modifier cette catégorie.';
          } else if (error.status === 500) {
            errorMessage = 'Erreur interne du serveur. Veuillez réessayer plus tard.';
          } else if (error.status === 0) {
            errorMessage = 'Impossible de contacter le serveur. Vérifiez votre connexion internet.';
          }
          
          this.showErrorMessage(errorMessage);
        }
      });
    }
  }

  closeModal() {
    // Nettoyer les URLs blob pour éviter les fuites de mémoire
    if (this.currentCategory.image && this.currentCategory.image.startsWith('blob:')) {
      URL.revokeObjectURL(this.currentCategory.image);
    }
    
    this.showCreateModal = false;
    this.showEditModal = false;
    this.currentCategory = {};
    this.imagePreview = null;
    this.selectedImageFile = null;

    this.errorValidationMessage = null;
  }

  onImageSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      // Validation de la taille du fichier (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.errorValidationMessage = 'La taille de l\'image ne doit pas dépasser 5MB.';
        event.target.value = ''; // Reset input
        return;
      }
      
      // Validation du type de fichier
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        this.errorValidationMessage = 'Format d\'image non supporté. Utilisez JPG, PNG, GIF ou WebP.';
        event.target.value = ''; // Reset input
        return;
      }
      
      this.selectedImageFile = file;
      
      // Nettoyer l'ancienne URL blob si elle existe
      if (this.currentCategory.image && this.currentCategory.image.startsWith('blob:')) {
        URL.revokeObjectURL(this.currentCategory.image);
      }
      
      // Créer une URL blob pour l'aperçu
      this.currentCategory.image = URL.createObjectURL(file);
    }
  }



  onImageError(event: any) {
    // En cas d'erreur de chargement d'image, masquer l'élément img
    // Le template affichera automatiquement l'icône par défaut
    event.target.style.display = 'none';
  }

  showErrorMessage(message: string) {
    // Effacer le timeout précédent s'il existe
    if (this.errorTimeout) {
      clearTimeout(this.errorTimeout);
    }
    
    this.errorMessage = message;
    
    // Masquer le message après 2 secondes
    this.errorTimeout = setTimeout(() => {
      this.errorMessage = null;
      this.errorTimeout = null;
    }, 5000);
  }

  showSuccessMessage(message: string) {
    // Effacer le timeout précédent s'il existe
    if (this.successTimeout) {
      clearTimeout(this.successTimeout);
    }
    
    this.successMessage = message;
    
    // Masquer le message après 2 secondes
    this.successTimeout = setTimeout(() => {
      this.successMessage = null;
      this.successTimeout = null;
    }, 5000);
  }



  ngOnDestroy() {
    // Nettoyer le timeout lors de la destruction du composant
    if (this.errorTimeout) {
      clearTimeout(this.errorTimeout);
    }
    if (this.successTimeout) {
      clearTimeout(this.successTimeout);
    }
  }
}