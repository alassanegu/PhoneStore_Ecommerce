import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Phone } from '../../models';
import { CartService } from '../../services/cart.service';
import { ColorService, ColorInfo } from '../../services/color.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="card hover:shadow-lg transition-shadow duration-300 group">
      <div class="relative overflow-hidden">
        <img 
          [src]="phone.image" 
          [alt]="phone.name"
          class="w-36 h-48 mx-auto object-cover group-hover:scale-105 transition-transform duration-300"
        >
        <div *ngIf="phone.originalPrice" class="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-semibold">
          -{{ getDiscountPercent() }}%
        </div>
        <div *ngIf="phone.stockQuantity <= 0" class="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <span class="text-white font-semibold">Rupture de stock</span>
        </div>
      </div>
      
      <div class="p-4">
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm font-medium text-primary-600 bg-primary-50 px-2 py-1 rounded">{{ phone.brand }}</span>
          <div class="flex items-center space-x-1">
            <div class="flex">
              <svg *ngFor="let star of getStarArray()" 
                   class="w-4 h-4 text-yellow-400 fill-current">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            </div>
            <span class="text-xs text-gray-500">({{ phone.reviews }})</span>
          </div>
        </div>
        
        <h3 class="font-semibold text-gray-900 mb-2 line-clamp-2">{{ phone.name }}</h3>
        
        <p class="text-sm text-gray-600 mb-3 line-clamp-2">{{ phone.description }}</p>
        
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center space-x-2">
            <span class="text-lg font-bold text-gray-900">{{ phone.price | currency:'EUR':'symbol':'1.0-0' }}</span>
            <span *ngIf="phone.originalPrice" class="text-sm text-gray-500 line-through">
              {{ phone.originalPrice | currency:'EUR':'symbol':'1.0-0' }}
            </span>
          </div>
          <div class="text-sm text-gray-600">
            <span *ngIf="phone.stockQuantity > 0">{{ phone.stockQuantity }} en stock</span>
          </div>
        </div>
        
        <!-- Couleurs disponibles -->
        <div class="flex items-center space-x-1 mb-3">
          <div *ngFor="let colorInfo of getDisplayColors() | slice:0:4" 
               [style.background-color]="colorInfo.cssColor"
               [class.opacity-50]="colorInfo.stockQuantity <= 0"
               class="w-4 h-4 rounded-full border border-gray-300"
               [title]="colorInfo.displayName">
          </div>
          <span *ngIf="getTotalColorCount() > 4" class="text-xs text-gray-500">+{{ getTotalColorCount() - 4 }}</span>
        </div>
        
        <div class="flex space-x-2">
          <a 
            [routerLink]="['/product', phone.id]"
            class="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-2 px-4 rounded-lg transition-colors duration-200 text-center text-sm"
          >
            Voir détails
          </a>
          <button 
            (click)="addToCart()"
            [disabled]="phone.stockQuantity <= 0"
            class="flex-1 btn-primary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span *ngIf="phone.stockQuantity > 0">Ajouter</span>
            <span *ngIf="phone.stockQuantity <= 0">Indisponible</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .line-clamp-2 {
      overflow: hidden;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
    }
  `]
})
export class ProductCardComponent {
  @Input() phone!: Phone;

  constructor(
    private cartService: CartService,
    private colorService: ColorService
  ) {}

  addToCart(): void {
    if (this.phone.stockQuantity > 0) {
      // Trouver une couleur disponible ou utiliser la première couleur par défaut
      let selectedColor = this.phone.colors?.find(color => color.stockQuantity > 0)?.name;
      
      // Si aucune couleur avec stock n'est trouvée, utiliser la première couleur disponible
      if (!selectedColor && this.phone.colors && this.phone.colors.length > 0) {
        selectedColor = this.phone.colors[0].name;
      }
      
      // Si toujours pas de couleur, utiliser une valeur par défaut
      if (!selectedColor) {
        selectedColor = 'Default';
      }
      
      const cartData = {
        phoneId: this.phone.id,
        quantity: 1,
        selectedColor: selectedColor
      };

      console.log("couleur est : ", cartData.selectedColor);
      
      this.cartService.addToCart(cartData).subscribe({
        next: (response) => {
          console.log('Product added to cart successfully');
        },
        error: (error) => {
          console.error('Error adding product to cart:', error);
        }
      });
    }
  }

  getDiscountPercent(): number {
    if (this.phone.originalPrice) {
      return Math.round(((this.phone.originalPrice - this.phone.price) / this.phone.originalPrice) * 100);
    }
    return 0;
  }

  getStarArray(): number[] {
    return Array(Math.floor(this.phone.rating || 0)).fill(0);
  }

  getDisplayColors(): Array<{cssColor: string, displayName: string, stockQuantity: number}> {
    if (!this.phone.colors) return [];
    
    const displayColors: Array<{cssColor: string, displayName: string, stockQuantity: number}> = [];
    
    this.phone.colors.forEach(color => {
      // Utiliser le service de couleurs pour parser les couleurs multiples
      const parsedColors = this.colorService.parseMultipleColors(color.name, color.stockQuantity);
      
      parsedColors.forEach(colorInfo => {
        displayColors.push({
          cssColor: colorInfo.cssColor,
          displayName: colorInfo.name,
          stockQuantity: color.stockQuantity
        });
      });
    });
    
    return displayColors;
  }

  getTotalColorCount(): number {
    return this.getDisplayColors().length;
  }
}