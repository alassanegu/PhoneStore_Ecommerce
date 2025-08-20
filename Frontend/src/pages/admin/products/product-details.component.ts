import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { PhoneService } from '../../../services/phone.service';
import { Phone } from '../../../models/phone.model';
import { ColorService, ColorInfo } from '../../../services/color.service';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Header avec bouton retour -->
      <div class="flex items-center justify-between mb-8">
        <div class="flex items-center space-x-4">
          <button
            (click)="goBack()"
            class="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
          >
            <i class="fas fa-arrow-left mr-2"></i>
            Retour à la liste
          </button>
          <h1 class="text-3xl font-bold text-gray-900">Détails du produit</h1>
        </div>
        <div class="flex space-x-3">
          <button
            (click)="editProduct()"
            class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            <i class="fas fa-edit mr-2"></i>
            Modifier
          </button>
          <button
            (click)="deleteProduct()"
            class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            <i class="fas fa-trash mr-2"></i>
            Supprimer
          </button>
        </div>
      </div>

      <!-- Loading state -->
      <div *ngIf="loading" class="flex justify-center items-center h-64">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>

      <!-- Error state -->
      <div *ngIf="error" class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
        <div class="flex items-center">
          <i class="fas fa-exclamation-triangle text-red-500 mr-2"></i>
          <span class="text-red-700">{{ error }}</span>
        </div>
      </div>

      <!-- Product Details -->
      <div *ngIf="product && !loading" class="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <!-- Images -->
        <div class="space-y-4">
          <div class="aspect-square bg-gray-100 rounded-lg overflow-hidden">
            <img 
              [src]="selectedImage" 
              [alt]="product.name"
              class="w-full h-full object-cover"
            >
          </div>
          <div class="grid grid-cols-4 gap-2" *ngIf="product.images && product.images.length > 0">
            <button 
              *ngFor="let image of product.images"
              (click)="selectImage(image)"
              [class]="selectedImage === image ? 'ring-2 ring-indigo-500' : ''"
              class="aspect-square bg-gray-100 rounded-lg overflow-hidden hover:opacity-80 transition-opacity"
            >
              <img 
                [src]="image" 
                [alt]="product.name"
                class="w-full h-full object-cover"
              >
            </button>
          </div>
        </div>

        <!-- Product Info -->
        <div class="space-y-6">
          <div>
            <div class="flex items-center space-x-2 mb-2">
              <span class="text-sm font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded">{{ product.brand }}</span>
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium" 
                    [class]="product.isFeatured ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'">
                {{ product.isFeatured ? 'Produit vedette' : 'Produit standard' }}
              </span>
              <div class="flex items-center space-x-1" *ngIf="product.rating">
                <div class="flex">
                  <i *ngFor="let star of getStarArray(product.rating)" 
                     [class]="star ? 'fas fa-star text-yellow-400' : 'far fa-star text-gray-300'"></i>
                </div>
                <span class="text-sm text-gray-500">({{ product.reviews || 0 }} avis)</span>
              </div>
            </div>
            <h1 class="text-3xl font-bold text-gray-900 mb-4">{{ product.name }}</h1>
            <p class="text-gray-600 mb-6">{{ product.description }}</p>
          </div>
          <!-- Price -->
          <div class="flex items-center space-x-4">
            <span class="text-3xl font-bold text-gray-900">{{ product.price | currency:'EUR':'symbol':'1.0-0' }}</span>
            <span *ngIf="product.originalPrice" class="text-xl text-gray-500 line-through">
              {{ product.originalPrice | currency:'EUR':'symbol':'1.0-0' }}
            </span>
            <span *ngIf="product.originalPrice" class="bg-red-500 text-white px-2 py-1 rounded text-sm font-semibold">
              -{{ getDiscountPercent() }}%
            </span>
          </div>

          <!-- Stock Status -->
          <div class="flex items-center space-x-2">
            <div [class]="product.stockQuantity > 0 ? 'w-3 h-3 bg-green-500 rounded-full' : 'w-3 h-3 bg-red-500 rounded-full'"></div>
            <span [class]="product.stockQuantity > 0 ? 'text-green-600' : 'text-red-600'" class="font-medium">
              <span *ngIf="product.stockQuantity > 0">En stock ({{ product.stockQuantity }} disponibles)</span>
              <span *ngIf="product.stockQuantity <= 0">Rupture de stock</span>
            </span>
          </div>

          <!-- Colors -->
          <div class="mt-4" *ngIf="product.colors && product.colors.length > 0">
            <h3 class="text-sm font-medium text-gray-900 mb-2">Couleurs disponibles</h3>
            <div class="flex flex-wrap items-center gap-3">
              <div 
                *ngFor="let colorInfo of getDisplayColors()"
                class="flex flex-col items-center space-y-1"
              >
                <div 
                   [class.opacity-50]="colorInfo.stockQuantity <= 0"
                   class="w-10 h-10 rounded-full border-1 border-gray-300"
                   [style.background-color]="colorInfo.cssColor"
                   [title]="colorInfo.displayName + (colorInfo.stockQuantity > 0 ? ' (' + colorInfo.stockQuantity + ' en stock)' : ' (Indisponible)')"
                 ></div>
                 <span class="text-xs text-gray-600 text-center">
                   {{ colorInfo.displayName }}
                 </span>
                 <span class="text-xs font-medium" [class.text-green-600]="colorInfo.stockQuantity > 0" [class.text-red-600]="colorInfo.stockQuantity <= 0">
                   {{ colorInfo.stockQuantity }} en stock
                 </span>
              </div>
            </div>
          </div>

          <!-- Admin Info -->
          <div class="border-t pt-6">
            <h3 class="text-lg font-semibold mb-4">Informations administratives</h3>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <span class="text-sm font-medium text-gray-500">Catégorie</span>
                <p class="text-sm text-gray-900">{{ getCategoryName(product.categoryId) }}</p>
              </div>
              <div>
                <span class="text-sm font-medium text-gray-500">Créé le</span>
                <p class="text-sm text-gray-900">{{ product.createdAt | date:'dd/MM/yyyy' }}</p>
              </div>
              <div>
                <span class="text-sm font-medium text-gray-500">Modifié le</span>
                <p class="text-sm text-gray-900">{{ product.updatedAt | date:'dd/MM/yyyy' }}</p>
              </div>
              <div>
                <span class="text-sm font-medium text-gray-500">ID Produit</span>
                <p class="text-sm text-gray-900 font-mono">{{ product.id }}</p>
              </div>
            </div>
          </div>

          <!-- Description -->
          <div class="bg-white p-6 rounded-lg shadow">
            <h3 class="text-xl font-semibold text-gray-900 mb-4">Description</h3>
            <p class="text-gray-700 leading-relaxed">{{ product.description }}</p>
          </div>

          <!-- Features -->
          <div class="border-t pt-6" *ngIf="product.features && product.features.length > 0">
            <h3 class="text-lg font-semibold mb-4">Caractéristiques principales</h3>
            <div class="flex flex-wrap gap-2">
              <span 
                *ngFor="let feature of product.features"
                class="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm"
              >
                {{ feature }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Specifications -->
      <div class="mt-16" *ngIf="product?.specifications">
        <h2 class="text-2xl font-bold text-gray-900 mb-8">Spécifications techniques</h2>
        <div class="bg-white rounded-lg shadow-sm border overflow-hidden">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-0">
            <div class="p-4 border-b md:border-b-0 md:border-r border-gray-200">
              <div class="space-y-4">
                <div class="flex justify-between" *ngIf="product?.specifications?.screen">
                  <span class="font-medium text-gray-900">Écran</span>
                  <span class="text-gray-600">{{ product?.specifications?.screen }}</span>
                </div>
                <div class="flex justify-between" *ngIf="product?.specifications?.storage">
                  <span class="font-medium text-gray-900">Stockage</span>
                  <span class="text-gray-600">{{ product?.specifications?.storage }}</span>
                </div>
                <div class="flex justify-between" *ngIf="product?.specifications?.ram">
                  <span class="font-medium text-gray-900">RAM</span>
                  <span class="text-gray-600">{{ product?.specifications?.ram }}</span>
                </div>
              </div>
            </div>
            <div class="p-4">
              <div class="space-y-4">
                <div class="flex justify-between" *ngIf="product?.specifications?.camera">
                  <span class="font-medium text-gray-900">Appareil photo</span>
                  <span class="text-gray-600">{{ product?.specifications?.camera }}</span>
                </div>
                <div class="flex justify-between" *ngIf="product?.specifications?.battery">
                  <span class="font-medium text-gray-900">Batterie</span>
                  <span class="text-gray-600">{{ product?.specifications?.battery }}</span>
                </div>
                <div class="flex justify-between" *ngIf="product?.specifications?.os">
                  <span class="font-medium text-gray-900">Système</span>
                  <span class="text-gray-600">{{ product?.specifications?.os }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>

    <!-- Not Found -->
    <div *ngIf="!product && !loading" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
      <h1 class="text-2xl font-bold text-gray-900 mb-4">Produit non trouvé</h1>
      <p class="text-gray-600 mb-8">Le produit que vous recherchez n'existe pas ou n'est plus disponible.</p>
      <button (click)="goBack()" class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors">
        Retour à la liste
      </button>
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
export class ProductDetailsComponent implements OnInit {
  product: Phone | null = null;
  loading = true;
  error: string | null = null;
  selectedImage: string | null = null;
  productId: string | null = null;


  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private phoneService: PhoneService,
    private colorService: ColorService
  ) {}

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.productId = params['id'];
      if (this.productId) {
        this.loadProduct();
      } else {
        this.error = 'ID du produit non fourni';
        this.loading = false;
      }
    });
  }

  loadProduct() {
    if (!this.productId) return;
    
    this.loading = true;
    this.error = null;
    
    this.phoneService.getPhone(this.productId).subscribe({
      next: (product) => {
        this.product = product;
        // Initialiser l'image sélectionnée
        this.selectedImage = product.images && product.images.length > 0 ? product.images[0] : product.image;
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement du produit:', error);
        this.error = 'Erreur lors du chargement du produit';
        this.loading = false;
      }
    });
  }

  selectImage(image: string) {
    this.selectedImage = image;
  }

  getStarArray(rating: number): boolean[] {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(i <= rating);
    }
    return stars;
  }

  getDiscountPercent(): number {
    if (this.product?.originalPrice && this.product?.price) {
      return Math.round(((this.product.originalPrice - this.product.price) / this.product.originalPrice) * 100);
    }
    return 0;
  }

  getStockClass(stock: number): string {
    if (stock === 0) {
      return 'text-red-600';
    } else if (stock < 10) {
      return 'text-orange-600';
    } else {
      return 'text-green-600';
    }
  }

  goBack(): void {
    this.router.navigate(['/admin/products']);
  }

  getDisplayColors(): Array<{cssColor: string, displayName: string, stockQuantity: number}> {
    if (!this.product?.colors) return [];
    
    const displayColors: Array<{cssColor: string, displayName: string, stockQuantity: number}> = [];
    
    this.product.colors.forEach(color => {
      // Utiliser le service de couleurs pour parser les couleurs multiples
      const parsedColors = this.colorService.parseMultipleColors(color.name, color.stockQuantity);
      
      // Si une couleur contient plusieurs couleurs (ex: "Black; White"), 
      // diviser le stock entre les couleurs individuelles
      const stockPerColor = parsedColors.length > 1 ? 
        Math.floor(color.stockQuantity / parsedColors.length) :
        color.stockQuantity;
      
      parsedColors.forEach((colorInfo, index) => {
        // Pour la dernière couleur, ajouter le reste du stock si nécessaire
        const finalStock = (index === parsedColors.length - 1 && parsedColors.length > 1) ?
          color.stockQuantity - (stockPerColor * (parsedColors.length - 1)) :
          stockPerColor;
          
        displayColors.push({
          cssColor: colorInfo.cssColor,
          displayName: colorInfo.name,
          stockQuantity: finalStock
        });
      });
    });
    
    return displayColors;
  }



  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  editProduct() {
    if (this.product) {
      this.router.navigate(['/admin/products'], { 
        queryParams: { edit: this.product.id } 
      });
    }
  }

  deleteProduct() {
    if (this.product && confirm(`Êtes-vous sûr de vouloir supprimer le produit "${this.product.name}" ?`)) {
      this.phoneService.deletePhone(this.product.id).subscribe({
        next: () => {
          this.router.navigate(['/admin/products']);
        },
        error: (error) => {
          console.error('Erreur lors de la suppression:', error);
          this.error = 'Erreur lors de la suppression du produit';
        }
      });
    }
  }

  getCategoryName(categoryId: string): string {
    const category = this.phoneService.getCategoryById(categoryId);
    return category?.name || 'Non définie';
  }
}