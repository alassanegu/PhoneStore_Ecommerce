import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PhoneService } from '../../../services/phone.service';
import { Phone, CreatePhoneRequest, UpdatePhoneRequest } from '../../../models/phone.model';
import { AdminService } from '../../../services/admin.service';
import { Category } from '../../../models';
import { ErrorHandlerService } from '../../../services/error-handler.service';
import { trigger, transition, style, animate } from '@angular/animations';
import { ProductDialogComponent } from './product-dialog.component';


@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductDialogComponent],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex justify-between items-center">
        <h2 class="text-2xl font-bold text-gray-900">Gestion des produits</h2>
        <button
          (click)="openCreateModal()"
          class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          <i class="fas fa-plus mr-2"></i>
          Nouveau produit
        </button>
      </div>

      <!-- Error state -->
      <div *ngIf="errorMessage" class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
        <div class="flex items-center">
          <i class="fas fa-exclamation-triangle text-red-500 mr-2"></i>
          <span class="text-red-700">{{ errorMessage }}</span>
        </div>
      </div>

      <!-- Success state -->
      <div *ngIf="successMessage" class="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
        <div class="flex items-center">
          <i class="fas fa-check-circle text-green-500 mr-2"></i>
          <span class="text-green-700">{{ successMessage }}</span>
        </div>
      </div>

      <!-- Search and Filters -->
      <div class="bg-white p-4 rounded-lg shadow">
        <div class="flex flex-col sm:flex-row gap-4">
          <div class="flex-1">
            <input
              type="text"
              [(ngModel)]="searchTerm"
              (input)="filterProducts()"
              placeholder="Rechercher par nom, marque ou description..."
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
          </div>
          <select
            [(ngModel)]="selectedCategory"
            (change)="onCategoryChange()"
            class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">Toutes les catégories</option>
            <option *ngFor="let category of categories" [value]="category.id">{{ category.name }}</option>
          </select>
          <input
            type="text"
            [(ngModel)]="selectedBrand"
            (input)="onBrandChange()"
            placeholder="Filtrer par marque..."
            class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
        </div>
      </div>

      <!-- Products Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <div *ngFor="let product of filteredProducts" class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
          <div class="aspect-w-1 aspect-h-1 w-full overflow-hidden bg-gray-200">
            <img 
              [src]="product.image" 
              [alt]="product.name"
              class="h-48 w-full object-cover object-center"
            >
          </div>
          <div class="p-4">
            <h3 class="text-lg font-medium text-gray-900 mb-1">{{ product.name }}</h3>
            <p class="text-sm text-gray-500 mb-2">{{ product.brand }}</p>
            <div class="flex items-center justify-between mb-2">
              <span class="text-lg font-bold text-indigo-600">{{ product.price }}€</span>
              <span [class]="getStockClass(product.stockQuantity)" class="px-2 py-1 text-xs font-medium rounded-full">
                Stock: {{ product.stockQuantity }}
              </span>
            </div>
            <!-- <p class="text-sm text-gray-600 mb-3 line-clamp-2">{{ product.description }}</p> -->
            <div class="flex justify-between items-center mb-2">
               <span class="text-xs text-gray-500">{{ getCategoryName(product.categoryId) }}</span>
               <button
                 (click)="toggleProductFeatured(product)"
                 [class]="product.isFeatured ? 'text-yellow-500 hover:text-yellow-600' : 'text-gray-400 hover:text-yellow-500'"
                 [title]="product.isFeatured ? 'Retirer des produits vedettes' : 'Ajouter aux produits vedettes'"
               >
                 <i class="fas fa-star"></i>
               </button>
             </div>
             <div class="flex justify-between items-center mb-3">
               <span class="text-xs text-gray-500">{{ product.isFeatured ? 'Produit vedette' : 'Non vedette' }}</span>
              <div class="flex space-x-2">
                <button
                  (click)="viewProductDetails(product.id)"
                  class="text-blue-600 hover:text-blue-900"
                  title="Voir détails"
                >
                  <i class="fas fa-eye"></i>
                </button>
                <button
                  (click)="editProduct(product)"
                  class="text-indigo-600 hover:text-indigo-900"
                  title="Modifier"
                >
                  <i class="fas fa-edit"></i>
                </button>
                <button
                  (click)="deleteProduct(product)"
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

      <!-- Pagination -->
      <div *ngIf="totalPages > 1" class="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 rounded-lg shadow">
        <div class="flex-1 flex justify-between sm:hidden">
          <button
            (click)="previousPage()"
            [disabled]="currentPage === 1"
            class="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Précédent
          </button>
          <button
            (click)="nextPage()"
            [disabled]="currentPage === totalPages"
            class="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Suivant
          </button>
        </div>
        <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
          <div>
            <p class="text-sm text-gray-700">
              Affichage de
              <span class="font-medium">{{ getStartIndex() }}</span>
              à
              <span class="font-medium">{{ getEndIndex() }}</span>
              sur
              <span class="font-medium">{{ totalProducts }}</span>
              produits
            </p>
          </div>
          <div>
            <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
              <button
                (click)="previousPage()"
                [disabled]="currentPage === 1"
                class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <i class="fas fa-chevron-left"></i>
              </button>
              <button
                *ngFor="let page of getPageNumbers()"
                (click)="goToPage(page)"
                [class]="'relative inline-flex items-center px-4 py-2 border text-sm font-medium ' + getPageClass(page)"
              >
                {{ page }}
              </button>
              <button
                (click)="nextPage()"
                [disabled]="currentPage === totalPages"
                class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <i class="fas fa-chevron-right"></i>
              </button>
            </nav>
          </div>
        </div>
      </div>

      <!-- Create/Edit Modal replaced by component -->
      <app-product-dialog
        [isVisible]="showCreateModal || showEditModal"
        [isCreateMode]="showCreateModal"
        [product]="currentProduct"
        [categories]="categories"
        [validationErrors]="validationErrors"
        [canSave]="canSave"
        [loading]="loading"
        (close)="closeModal()"
        (save)="saveProduct()"

      ></app-product-dialog>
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
export class AdminProductsComponent implements OnInit, OnDestroy {
  products: Phone[] = [];
  filteredProducts: Phone[] = [];
  categories: Category[] = [];
  searchTerm = '';
  selectedCategory = '';
  selectedBrand = '';
  showCreateModal = false;
  showEditModal = false;
  selectedMainImageFile: File | null = null;
  selectedAdditionalImageFiles: File[] = [];
  currentProduct: Phone = {
    id: '',
    name: '',
    brand: '',
    categoryId: '',
    price: 0,
    originalPrice: 0,
    stockQuantity: 0,
    image: '',
    images: [],
    description: '',
    specifications: {
      screen: '',
      storage: '',
      ram: '',
      camera: '',
      battery: '',
      os: ''
    },
    features: [],
    colors: [],
    rating: 0,
    reviews: 0,
    isFeatured: false,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  imagesText: string = '';
  featuresText: string = '';
  loading = false;
  errorMessage: string | null = null;
  successMessage: string = '';
  private errorTimeout: any = null;
  private successTimeout: any = null;
  
  // Pagination properties
  currentPage = 1;
  pageSize = 12;
  totalProducts = 0;
  totalPages = 0;
  
  // Search debounce
  searchTimeout: any;

  // Form validation
  validationErrors: { [key: string]: string } = {};

  constructor(
    private phoneService: PhoneService,
    private adminService: AdminService,
    private router: Router
  ) {
  }

  ngOnInit() {
    this.loadProducts();
    this.loadCategories();
  }

  ngOnDestroy() {
    if (this.errorTimeout) {
      clearTimeout(this.errorTimeout);
    }
    if (this.successTimeout) {
      clearTimeout(this.successTimeout);
    }
  }

  get canSave(): boolean {
    return this.featuresText.trim().length > 0 && this.currentProduct.colors.length > 0 && !this.loading;
  }



  private parseNumber(value: any): number {
    if (value === null || value === undefined || value === '') {
      return 0;
    }
    const parsed = Number(value);
    return isNaN(parsed) ? 0 : parsed;
  }



  showErrorMessage(message: string) {
    this.errorMessage = message;
    if (this.errorTimeout) {
      clearTimeout(this.errorTimeout);
    }
    this.errorTimeout = setTimeout(() => {
      this.errorMessage = null;
    }, 2000);
  }

  showSuccessMessage(message: string) {
    this.successMessage = message;
    if (this.successTimeout) {
      clearTimeout(this.successTimeout);
    }
    this.successTimeout = setTimeout(() => {
      this.successMessage = '';
    }, 2000);
  }


  loadProducts() {
    this.loading = true;
    this.phoneService.getAllPhones({
      page: this.currentPage,
      limit: this.pageSize,
      search: this.searchTerm || undefined,
      category: this.selectedCategory || undefined,
      brand: this.selectedBrand || undefined
    }).subscribe({
      next: (response) => {
        this.products = response.phones;
        this.filteredProducts = response.phones;
        this.totalProducts = response.total;
        this.totalPages = response.totalPages;
        this.currentPage = response.page;
        this.loading = false;
        console.log("Tous les phones : ", response);
        console.log("Tous les phones : ", response.phones);
        console.log("Tous les phones : ", this.products);
        console.log("Tous les phones : ", this.filteredProducts);

      },
      error: (error) => {
        this.errorMessage = 'Erreur lors du chargement des produits.';
        
        if (error.status === 403) {
          this.errorMessage = 'Vous n\'avez pas les permissions nécessaires pour accéder aux produits.';
        } else if (error.status === 500) {
          this.errorMessage = 'Erreur interne du serveur. Veuillez actualiser la page.';
        } else if (error.status === 0) {
          this.errorMessage = 'Impossible de contacter le serveur. Vérifiez votre connexion internet.';
        }
        
        this.showErrorMessage(this.errorMessage);
        this.loading = false;
      }
    });
  }

  loadCategories() {
    this.adminService.getCategories().subscribe({
      next: (response: any) => {
        // Le backend retourne un objet paginé avec une propriété categories
        this.categories = response.categories || response;
      },
      error: (error) => {
        this.errorMessage = 'Erreur lors du chargement des catégories.';
        
        if (error.status === 403) {
          this.errorMessage = 'Vous n\'avez pas les permissions nécessaires pour accéder aux catégories.';
        } else if (error.status === 500) {
          this.errorMessage = 'Erreur interne du serveur. Veuillez actualiser la page.';
        } else if (error.status === 0) {
          this.errorMessage = 'Impossible de contacter le serveur. Vérifiez votre connexion internet.';
        }
        
        this.showErrorMessage(this.errorMessage);
      }
    });
  }

  getCategoryName(categoryId: string): string {
    const category = this.categories.find(cat => cat.id === categoryId);
    return category?.name || 'Sans catégorie';
  }

  filterProducts() {
    // Clear existing timeout
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    
    // Reset to first page when filtering
    this.currentPage = 1;
    
    // Debounce search to avoid too many API calls
    this.searchTimeout = setTimeout(() => {
      this.loadProducts();
    }, 300);
  }
  
  onCategoryChange() {
    this.currentPage = 1;
    this.loadProducts();
  }


  
  onBrandChange() {
    this.currentPage = 1;
    this.loadProducts();
  }

  openCreateModal() {
    this.currentProduct = {
      id: '',
      name: '',
      brand: '',
      categoryId: '',
      price: 0,
      originalPrice: undefined,
      stockQuantity: 0,
      image: '',
      images: [],
      description: '',
      specifications: {
        screen: '',
        storage: '',
        ram: '',
        camera: '',
        battery: '',
        os: ''
      },
      features: [],
      colors: [],
      rating: undefined,
      reviews: undefined,
      isFeatured: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    // Réinitialiser les erreurs de validation
    this.validationErrors = {};
    
    this.imagesText = '';
    this.featuresText = '';
    this.showCreateModal = true;
    this.loadCategories();
  }

  editProduct(product: Phone) {
    this.currentProduct = { ...product };
    this.imagesText = product.images ? product.images.join(', ') : '';
    this.featuresText = product.features ? product.features.join(', ') : '';
    this.validationErrors = {};
    this.showEditModal = true;
    this.loadCategories();
  }

  deleteProduct(product: Phone) {
    if (confirm(`Êtes-vous sûr de vouloir supprimer le produit "${product.name}" ?`)) {
      this.loading = true;
      this.errorMessage = null;
      
      this.phoneService.deletePhone(product.id).subscribe({
        next: () => {
          this.showSuccessMessage('Produit supprimé avec succès');
          this.loadProducts();
          this.loading = false;
        },
        error: (error) => {
          console.error('Erreur lors de la suppression:', error);
          this.loading = false;
          if (error.status === 401) {
            this.router.navigate(['/auth/login']);
          } else {
            this.showErrorMessage('Erreur lors de la suppression du produit');
          }
        }
      });
    }
  }



  saveProduct() {
    // Validation des champs obligatoires
    if (!this.currentProduct.name || !this.currentProduct.brand || !this.currentProduct.categoryId || this.currentProduct.price <= 0) {
      this.showErrorMessage('Veuillez remplir tous les champs obligatoires');
      return;
    }

    // Validation des couleurs et features
    if (!this.currentProduct.colors || this.currentProduct.colors.length === 0) {
      this.showErrorMessage('Au moins une couleur est requise');
      return;
    }
    
    if (!this.currentProduct.features || this.currentProduct.features.length === 0) {
      this.showErrorMessage('Au moins une fonctionnalité est requise');
      return;
    }

    this.loading = true;
    this.errorMessage = null;

    // Traitement des features
    this.currentProduct.features = this.featuresText.split(',').map(feature => feature.trim()).filter(feature => feature);

    if (this.showCreateModal) {
      // Création d'un nouveau produit
      const createRequest: CreatePhoneRequest = {
        name: this.currentProduct.name,
        brand: this.currentProduct.brand,
        categoryId: this.currentProduct.categoryId,
        price: Number(this.currentProduct.price),
        originalPrice: this.currentProduct.originalPrice ? Number(this.currentProduct.originalPrice) : undefined,
        description: this.currentProduct.description,
        specifications: JSON.parse(JSON.stringify(this.currentProduct.specifications)),
        features: [...this.currentProduct.features],
        colors: [...this.currentProduct.colors],
        stockQuantity: Number(this.currentProduct.stockQuantity),
        rating: this.currentProduct.rating ? Number(this.currentProduct.rating) : undefined,
        reviews: this.currentProduct.reviews ? Number(this.currentProduct.reviews) : undefined,
        isFeatured: Boolean(this.currentProduct.isFeatured)
      };

      this.phoneService.createPhone(
        createRequest, 
        this.selectedMainImageFile || undefined, 
        this.selectedAdditionalImageFiles.length > 0 ? this.selectedAdditionalImageFiles : undefined
      ).subscribe({
        next: (product) => {
          this.showSuccessMessage('Produit créé avec succès');
          this.closeModal();
          this.loadProducts();
          this.loading = false;
        },
        error: (error) => {
          console.error('Erreur lors de la création:', error);
          this.loading = false;
          if (error.status === 401) {
            this.router.navigate(['/auth/login']);
          } else if (error.error && error.error.message) {
            const messages = Array.isArray(error.error.message) ? error.error.message : [error.error.message];
            this.showErrorMessage(`Erreur de validation: ${messages.join(', ')}`);
          } else {
            this.showErrorMessage('Erreur lors de la création du produit');
          }
        }
      });
    } else {
      // Mise à jour d'un produit existant
      const updateRequest: UpdatePhoneRequest = {
        id: this.currentProduct.id,
        name: this.currentProduct.name,
        brand: this.currentProduct.brand,
        categoryId: this.currentProduct.categoryId,
        price: Number(this.currentProduct.price),
        originalPrice: this.currentProduct.originalPrice ? Number(this.currentProduct.originalPrice) : undefined,
        description: this.currentProduct.description,
        specifications: JSON.parse(JSON.stringify(this.currentProduct.specifications)),
        features: [...this.currentProduct.features],
        colors: [...this.currentProduct.colors],
        stockQuantity: Number(this.currentProduct.stockQuantity),
        rating: this.currentProduct.rating ? Number(this.currentProduct.rating) : undefined,
        reviews: this.currentProduct.reviews ? Number(this.currentProduct.reviews) : undefined,
        isFeatured: Boolean(this.currentProduct.isFeatured)
      };

      this.phoneService.updatePhone(
        updateRequest, 
        this.selectedMainImageFile || undefined, 
        this.selectedAdditionalImageFiles.length > 0 ? this.selectedAdditionalImageFiles : undefined
      ).subscribe({
        next: (product) => {
          this.showSuccessMessage('Produit mis à jour avec succès');
          this.closeModal();
          this.loadProducts();
          this.loading = false;
        },
        error: (error) => {
          console.error('Erreur lors de la mise à jour:', error);
          this.loading = false;
          if (error.status === 401) {
            this.router.navigate(['/auth/login']);
          } else if (error.error && error.error.message) {
            const messages = Array.isArray(error.error.message) ? error.error.message : [error.error.message];
            this.showErrorMessage(`Erreur de validation: ${messages.join(', ')}`);
          } else {
            this.showErrorMessage('Erreur lors de la mise à jour du produit');
          }
        }
      });
    }
  }

  closeModal() {
    // Nettoyer les URLs blob pour éviter les fuites mémoire
    if (this.currentProduct.image && this.currentProduct.image.startsWith('blob:')) {
      URL.revokeObjectURL(this.currentProduct.image);
    }
    
    if (this.currentProduct.images) {
      this.currentProduct.images.forEach(imageUrl => {
        if (imageUrl.startsWith('blob:')) {
          URL.revokeObjectURL(imageUrl);
        }
      });
    }
    
    // Réinitialiser les fichiers sélectionnés
    this.selectedMainImageFile = null;
    this.selectedAdditionalImageFiles = [];
    
    this.showCreateModal = false;
    this.showEditModal = false;
    this.currentProduct = {
      id: '',
      name: '',
      brand: '',
      categoryId: '',
      price: 0,
      originalPrice: 0,
      stockQuantity: 0,
      image: '',
      images: [],
      description: '',
      specifications: {
        screen: '',
        storage: '',
        ram: '',
        camera: '',
        battery: '',
        os: ''
      },
      features: [],
      colors: [],
      rating: 0,
      reviews: 0,
      isFeatured: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.imagesText = '';
    this.featuresText = '';
  }

  addColor() {
    this.currentProduct.colors.push({
      name: '',
      code: '',
      stockQuantity: 0
    });
  }

  removeColor(index: number) {
    this.currentProduct.colors.splice(index, 1);
  }

  getStockClass(stock: number): string {
    if (stock === 0) return 'bg-red-100 text-red-800';
    if (stock < 10) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  }
  
  // Pagination methods
  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadProducts();
    }
  }
  
  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadProducts();
    }
  }
  
  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadProducts();
    }
  }
  
  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxPagesToShow = 5;
    const halfRange = Math.floor(maxPagesToShow / 2);
    
    let startPage = Math.max(1, this.currentPage - halfRange);
    let endPage = Math.min(this.totalPages, startPage + maxPagesToShow - 1);
    
    if (endPage - startPage + 1 < maxPagesToShow) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  }
  
  getPageClass(page: number): string {
    return page === this.currentPage 
      ? 'bg-indigo-600 text-white' 
      : 'bg-white text-gray-700 hover:bg-gray-50';
  }
  
  getStartIndex(): number {
    return (this.currentPage - 1) * this.pageSize + 1;
  }
  
  getEndIndex(): number {
    return Math.min(this.currentPage * this.pageSize, this.totalProducts);
  }
  
  toggleProductFeatured(product: Phone) {
    const newFeaturedStatus = !product.isFeatured;
    const updateRequest: UpdatePhoneRequest = {
      id: product.id,
      name: product.name,
      brand: product.brand,
      categoryId: product.categoryId,
      price: product.price,
      originalPrice: product.originalPrice,
      description: product.description,
      specifications: product.specifications,
      features: product.features,
      colors: product.colors,
      stockQuantity: product.stockQuantity,
      rating: product.rating,
      reviews: product.reviews,
      isFeatured: newFeaturedStatus
    };

    this.phoneService.updatePhone(updateRequest).subscribe({
      next: () => {
        product.isFeatured = newFeaturedStatus;
        this.showSuccessMessage(`Produit ${newFeaturedStatus ? 'ajouté aux' : 'retiré des'} produits vedettes`);
      },
      error: (error) => {
        console.error('Erreur lors de la modification:', error);
        this.showErrorMessage('Erreur lors de la modification du statut vedette');
      }
    });
  }

  viewProductDetails(productId: string) {
    this.router.navigate(['/admin/products', productId]);
  }

  onMainImageSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      // Valider le fichier avec PhoneService
      const validation = this.phoneService.validateImageFile(file);
      if (!validation.valid) {
        this.showErrorMessage(validation.error || 'Fichier image invalide');
        return;
      }
      
      // Créer une URL temporaire pour l'aperçu
      this.currentProduct.image = URL.createObjectURL(file);
      
      // Stocker le fichier pour l'upload
      this.selectedMainImageFile = file;
    }
  }

  removeMainImage() {
    // Nettoyer l'URL blob si nécessaire
    if (this.currentProduct.image && this.currentProduct.image.startsWith('blob:')) {
      URL.revokeObjectURL(this.currentProduct.image);
    }
    
    this.currentProduct.image = '';
    this.selectedMainImageFile = null;
  }

  onAdditionalImagesSelected(event: any) {
    const files = Array.from(event.target.files) as File[];
    
    // Valider tous les fichiers avec PhoneService
    const validation = this.phoneService.validateImageFiles(files);
    if (!validation.valid) {
      this.showErrorMessage(validation.errors?.join(', ') || 'Fichiers images invalides');
      return;
    }
    
    files.forEach(file => {
      // Créer une URL temporaire pour l'aperçu
      const imageUrl = URL.createObjectURL(file);
      
      if (!this.currentProduct.images) {
        this.currentProduct.images = [];
      }
      this.currentProduct.images.push(imageUrl);
      this.imagesText = this.currentProduct.images.join(', ');
      
      // Stocker les fichiers pour l'upload
      if (!this.selectedAdditionalImageFiles) {
        this.selectedAdditionalImageFiles = [];
      }
      this.selectedAdditionalImageFiles.push(file);
    });
  }

  removeAdditionalImage(index: number) {
    if (this.currentProduct.images) {
      // Nettoyer l'URL blob si nécessaire
      const imageUrl = this.currentProduct.images[index];
      if (imageUrl && imageUrl.startsWith('blob:')) {
        URL.revokeObjectURL(imageUrl);
      }
      
      this.currentProduct.images.splice(index, 1);
      this.imagesText = this.currentProduct.images.join(', ');
      
      // Supprimer aussi le fichier correspondant
      if (this.selectedAdditionalImageFiles && this.selectedAdditionalImageFiles[index]) {
        this.selectedAdditionalImageFiles.splice(index, 1);
      }
    }
  }
}