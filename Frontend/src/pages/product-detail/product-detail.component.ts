import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { PhoneService } from '../../services/phone.service';
import { CartService } from '../../services/cart.service';
import { ColorService, ColorInfo } from '../../services/color.service';
import { Phone, PhoneColor } from '../../models';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="phone" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Breadcrumb -->
      <nav class="mb-8">
        <ol class="flex items-center space-x-2 text-sm text-gray-500">
          <li><a routerLink="/" class="hover:text-primary-500">Accueil</a></li>
          <li><span class="mx-2">/</span></li>
          <li><span class="text-gray-900">{{ phone.name }}</span></li>
        </ol>
      </nav>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <!-- Images -->
        <div class="space-y-4">
          <div class="aspect-square bg-gray-100 rounded-lg overflow-hidden">
            <img 
              [src]="selectedImage" 
              [alt]="phone.name"
              class="w-full h-full object-cover"
            >
          </div>
          <div class="grid grid-cols-4 gap-2">
            <button 
              *ngFor="let image of phone.images"
              (click)="selectedImage = image"
              [class]="selectedImage === image ? 'ring-2 ring-primary-500' : ''"
              class="aspect-square bg-gray-100 rounded-lg overflow-hidden hover:opacity-80 transition-opacity"
            >
              <img 
                [src]="image" 
                [alt]="phone.name"
                class="w-full h-full object-cover"
              >
            </button>
          </div>
        </div>

        <!-- Product Info -->
        <div class="space-y-6">
          <div>
            <div class="flex items-center space-x-2 mb-2">
              <span class="text-sm font-medium text-primary-600 bg-primary-50 px-2 py-1 rounded">{{ phone.brand }}</span>
              <div class="flex items-center space-x-1">
                <div class="flex">
                  <svg *ngFor="let star of getStarArray()" 
                       class="w-4 h-4 text-yellow-400 fill-current">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                  </svg>
                </div>
                <span class="text-sm text-gray-500">({{ phone.reviews }} avis)</span>
              </div>
            </div>
            <h1 class="text-3xl font-bold text-gray-900 mb-4">{{ phone.name }}</h1>
            <p class="text-gray-600 mb-6">{{ phone.description }}</p>
          </div>

          <!-- Price -->
          <div class="flex items-center space-x-4">
            <span class="text-3xl font-bold text-gray-900">{{ phone.price | currency:'EUR':'symbol':'1.0-0' }}</span>
            <span *ngIf="phone.originalPrice" class="text-xl text-gray-500 line-through">
              {{ phone.originalPrice | currency:'EUR':'symbol':'1.0-0' }}
            </span>
            <span *ngIf="phone.originalPrice" class="bg-red-500 text-white px-2 py-1 rounded text-sm font-semibold">
              -{{ getDiscountPercent() }}%
            </span>
          </div>

          <!-- Stock Status -->
          <div class="flex items-center space-x-2">
            <div [class]="phone.stockQuantity > 0 ? 'w-3 h-3 bg-green-500 rounded-full' : 'w-3 h-3 bg-red-500 rounded-full'"></div>
            <span [class]="phone.stockQuantity > 0 ? 'text-green-600' : 'text-red-600'" class="font-medium">
              <span *ngIf="phone.stockQuantity > 0">En stock ({{ phone.stockQuantity }} disponibles)</span>
              <span *ngIf="phone.stockQuantity <= 0">Rupture de stock</span>
            </span>
          </div>

          <!-- Colors -->
          <div class="mt-4">
            <h3 class="text-sm font-medium text-gray-900 mb-2">Couleurs disponibles</h3>
            <div class="flex flex-wrap items-center gap-3">
              <div 
                *ngFor="let colorInfo of getDisplayColors()"
                class="flex flex-col items-center space-y-1"
              >
                <button 
                   (click)="selectColorInfo(colorInfo)"
                   [class.ring-2]="selectedColorInfo?.displayName === colorInfo.displayName"
                   [class.ring-primary-500]="selectedColorInfo?.displayName === colorInfo.displayName"
                   [class.opacity-50]="colorInfo.stockQuantity <= 0"
                   class="w-10 h-10 rounded-full focus:outline-none transition-all duration-200 hover:scale-110 cursor-pointer"
                   [style.background-color]="colorInfo.cssColor"
                   [title]="colorInfo.displayName + (colorInfo.stockQuantity > 0 ? ' (' + colorInfo.stockQuantity + ' en stock)' : ' (Indisponible)')"
                 ></button>
              </div>
            </div>
            <div *ngIf="selectedColorInfo" class="mt-4 p-3 bg-gray-50 rounded-lg">
              <p class="text-sm text-gray-600 mb-2">
                Couleur sélectionnée: <span class="font-medium">{{ selectedColorInfo.displayName }}</span>
                <span class="text-sm" [class.text-green-600]="selectedColorInfo.stockQuantity > 0" [class.text-red-600]="selectedColorInfo.stockQuantity <= 0">
                  {{ selectedColorInfo.stockQuantity }} {{ selectedColorInfo.stockQuantity > 0 ? 'en stock' : 'rupture de stock' }}
                </span>
              </p>
            </div>
          </div>

          <!-- Quantity and Add to Cart -->
          <div class="flex items-center space-x-4">
            <div class="flex items-center border border-gray-300 rounded-lg">
              <button 
                (click)="decreaseQuantity()"
                class="px-3 py-2 text-gray-500 hover:text-gray-700"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"></path>
                </svg>
              </button>
              <span class="px-4 py-2 font-medium">{{ quantity }}</span>
              <button 
                (click)="increaseQuantity()"
                class="px-3 py-2 text-gray-500 hover:text-gray-700"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
                </svg>
              </button>
            </div>
            <button 
              (click)="addToCart()"
              [disabled]="phone.stockQuantity <= 0"
              class="flex-1 btn-primary py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span *ngIf="phone.stockQuantity > 0">Ajouter au panier</span>
              <span *ngIf="phone.stockQuantity <= 0">Indisponible</span>
            </button>
          </div>

          <!-- Features -->
          <div class="border-t pt-6">
            <h3 class="text-lg font-semibold mb-4">Caractéristiques principales</h3>
            <div class="flex flex-wrap gap-2">
              <span 
                *ngFor="let feature of phone.features"
                class="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm"
              >
                {{ feature }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Specifications -->
      <div class="mt-16">
        <h2 class="text-2xl font-bold text-gray-900 mb-8">Spécifications techniques</h2>
        <div class="bg-white rounded-lg shadow-sm border overflow-hidden">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-0">
            <div class="p-4 border-b md:border-b-0 md:border-r border-gray-200">
              <div class="space-y-4">
                <div class="flex justify-between">
                  <span class="font-medium text-gray-900">Écran</span>
                  <span class="text-gray-600">{{ phone.specifications.screen }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="font-medium text-gray-900">Stockage</span>
                  <span class="text-gray-600">{{ phone.specifications.storage }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="font-medium text-gray-900">RAM</span>
                  <span class="text-gray-600">{{ phone.specifications.ram }}</span>
                </div>
              </div>
            </div>
            <div class="p-4">
              <div class="space-y-4">
                <div class="flex justify-between">
                  <span class="font-medium text-gray-900">Appareil photo</span>
                  <span class="text-gray-600">{{ phone.specifications.camera }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="font-medium text-gray-900">Batterie</span>
                  <span class="text-gray-600">{{ phone.specifications.battery }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="font-medium text-gray-900">Système</span>
                  <span class="text-gray-600">{{ phone.specifications.os }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Not Found -->
    <div *ngIf="!phone" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
      <h1 class="text-2xl font-bold text-gray-900 mb-4">Produit non trouvé</h1>
      <p class="text-gray-600 mb-8">Le produit que vous recherchez n'existe pas ou n'est plus disponible.</p>
      <a routerLink="/" class="btn-primary">Retour à l'accueil</a>
    </div>
  `
})
export class ProductDetailComponent implements OnInit {
  phone: Phone | null = null;
  selectedImage = '';
  selectedColor: PhoneColor | null = null;
  selectedColorInfo: {cssColor: string, displayName: string, stockQuantity: number} | null = null;
  quantity = 1;



  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private phoneService: PhoneService,
    private cartService: CartService,
    private colorService: ColorService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.phoneService.phones$.subscribe(phones => {
        const phone = phones.find(p => p.id === id);
        if (phone) {
          this.phone = phone;
          this.selectedImage = phone.images[0];
          
          // Initialiser la couleur sélectionnée à la première couleur disponible en stock
          if (this.phone.colors && this.phone.colors.length > 0) {
            const availableColor = this.phone.colors.find((color: PhoneColor) => color.stockQuantity > 0);
            this.selectedColor = availableColor || this.phone.colors[0];
            
            // Initialiser la couleur sélectionnée avec le nouveau système
            const displayColors = this.getDisplayColors();
            if (displayColors.length > 0) {
              const availableColorInfo = displayColors.find(colorInfo => colorInfo.stockQuantity > 0);
              this.selectedColorInfo = availableColorInfo || displayColors[0];
            }
          }
        }
      }
    );
    }
  }

  addToCart(): void {
    if (this.phone && this.phone.stockQuantity > 0) {
      const selectedColorName = this.selectedColorInfo?.displayName || 
        this.selectedColor?.name || 
        (this.phone.colors && this.phone.colors.length > 0 ? 
          this.phone.colors.find((color: PhoneColor) => color.stockQuantity > 0)?.name || this.phone.colors[0].name : 
          'Default');
      
      const cartData = {
        phoneId: this.phone.id,
        quantity: this.quantity,
        selectedColor: selectedColorName
      };
      
      console.log('Ajout au panier - Couleur sélectionnée:', selectedColorName);
      
      this.cartService.addToCart(cartData).subscribe({
        next: (response) => {
          console.log('Produit ajouté au panier avec succès');
          // Optionally show a success message or redirect
        },
        error: (error) => {
          console.error('Erreur lors de l\'ajout au panier:', error);
          // Optionally show an error message
        }
      });
    }
  }

  increaseQuantity(): void {
    this.quantity++;
  }

  decreaseQuantity(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  getDiscountPercent(): number {
    if (this.phone?.originalPrice) {
      return Math.round(((this.phone.originalPrice - this.phone.price) / this.phone.originalPrice) * 100);
    }
    return 0;
  }

  getStarArray(): number[] {
    return Array(Math.floor(this.phone?.rating || 0)).fill(0);
  }

  selectColor(color: PhoneColor): void {
    if (color.stockQuantity > 0) {
      this.selectedColor = color;
    }
  }

  selectColorInfo(colorInfo: {cssColor: string, displayName: string, stockQuantity: number}): void {
    // Permettre la sélection même si le stock est à 0 pour l'affichage
    this.selectedColorInfo = colorInfo;
    console.log('Couleur sélectionnée:', colorInfo);
    
    // Synchroniser avec l'ancienne sélection de couleur si possible
    if (this.phone?.colors) {
      const matchingColor = this.phone.colors.find((color: PhoneColor) => 
        color.name.toLowerCase().includes(colorInfo.displayName.toLowerCase()) ||
        colorInfo.displayName.toLowerCase().includes(color.name.toLowerCase())
      );
      if (matchingColor) {
        this.selectedColor = matchingColor;
      }
    }
  }

  getDisplayColors(): Array<{cssColor: string, displayName: string, stockQuantity: number}> {
    if (!this.phone?.colors) return [];
    
    const displayColors: Array<{cssColor: string, displayName: string, stockQuantity: number}> = [];
    
    this.phone.colors.forEach((color: PhoneColor) => {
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
}