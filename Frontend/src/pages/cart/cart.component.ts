import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { CartItem } from '../../models';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-8">Mon Panier</h1>

      <div *ngIf="cartItems.length > 0" class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Cart Items -->
        <div class="lg:col-span-2 space-y-4">
          <div 
            *ngFor="let item of cartItems" 
            class="bg-white rounded-lg shadow-sm border p-6 flex items-center space-x-4"
          >
            <img 
              [src]="item.phone.image" 
              [alt]="item.phone.name"
              class="w-20 h-20 object-cover rounded-lg"
            >
            
            <div class="flex-1 min-w-0">
              <h3 class="font-semibold text-gray-900 truncate">{{ item.phone.name }}</h3>
              <p class="text-sm text-gray-500">{{ item.phone.color || 'Standard' }}</p>
              <div class="flex items-center space-x-2 mt-2">
                <span class="text-lg font-bold text-gray-900">
                  {{ item.phone.price | currency:'EUR':'symbol':'1.0-0' }}
                </span>
              </div>
            </div>

            <!-- Quantity Controls -->
            <div class="flex items-center space-x-2">
              <button 
                (click)="decreaseQuantity(item.phone.id)"
                class="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
              >
                <svg class="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"></path>
                </svg>
              </button>
              <span class="w-8 text-center font-medium">{{ item.quantity }}</span>
              <button 
                (click)="increaseQuantity(item.phone.id)"
                class="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
              >
                <svg class="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
                </svg>
              </button>
            </div>

            <!-- Item Total -->
            <div class="text-right">
              <div class="font-semibold text-gray-900">
                {{ (item.phone.price * item.quantity) | currency:'EUR':'symbol':'1.0-0' }}
              </div>
              <button 
                (click)="removeItem(item.phone.id)"
                class="text-sm text-red-600 hover:text-red-800 mt-2"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>

        <!-- Order Summary -->
        <div class="bg-white rounded-lg shadow-sm border p-6 h-fit">
          <h2 class="text-lg font-semibold mb-4">Résumé de la commande</h2>
          
          <div class="space-y-3 mb-6">
            <div class="flex justify-between text-sm">
              <span>Sous-total ({{ getTotalItems() }} articles)</span>
              <span>{{ getSubtotal() | currency:'EUR':'symbol':'1.0-0' }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span>Livraison</span>
              <span class="text-green-600">Gratuite</span>
            </div>
            <div class="border-t pt-3">
              <div class="flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span>{{ getSubtotal() | currency:'EUR':'symbol':'1.0-0' }}</span>
              </div>
            </div>
          </div>

          <button class="w-full btn-primary py-3 mb-4">
            <a routerLink="/checkout" class="block">Procéder au paiement</a>
          </button>
          
          <a routerLink="/" class="block text-center text-sm text-primary-600 hover:text-primary-800">
            Continuer mes achats
          </a>
        </div>
      </div>

      <!-- Empty Cart -->
      <div *ngIf="cartItems.length === 0" class="text-center py-16">
        <svg class="w-24 h-24 text-gray-300 mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M3 3h2l.4 2M7 13h10l4-8H5.4m1.6 8L5 3H3m4 10v4a2 2 0 002 2h6a2 2 0 002-2v-4m-6 4h-4"></path>
        </svg>
        <h2 class="text-2xl font-semibold text-gray-900 mb-4">Votre panier est vide</h2>
        <p class="text-gray-600 mb-8">Découvrez nos produits et ajoutez-les à votre panier.</p>
        <a routerLink="/" class="btn-primary">
          Découvrir nos produits
        </a>
      </div>
    </div>
  `
})
export class CartComponent implements OnInit {
  cartItems: CartItem[] = [];
  cartTotal: number = 0;

  constructor(private cartService: CartService) {}

  ngOnInit(): void {
    this.cartService.cart$.subscribe(items => {
      this.cartItems = items;
    });
    
    this.loadCartTotal();
  }

  private loadCartTotal(): void {
    this.cartService.cartTotal$.subscribe({
      next: (total) => {
        this.cartTotal = total;
      },
      error: (error) => {
        console.error('Error loading cart total:', error);
        this.cartTotal = 0;
      }
    });
  }

  increaseQuantity(phoneId: string): void {
    const item = this.cartItems.find(item => item.phone.id === phoneId);
    if (item && item.id) {
      this.cartService.updateQuantity(item.id, item.quantity + 1).subscribe({
        next: () => {
          this.loadCartTotal();
        },
        error: (error) => {
          console.error('Error updating quantity:', error);
        }
      });
    }
  }

  decreaseQuantity(phoneId: string): void {
    const item = this.cartItems.find(item => item.phone.id === phoneId);
    if (item && item.quantity > 1 && item.id) {
      this.cartService.updateQuantity(item.id, item.quantity - 1).subscribe({
        next: () => {
          this.loadCartTotal();
        },
        error: (error) => {
          console.error('Error updating quantity:', error);
        }
      });
    }
  }

  removeItem(phoneId: string): void {
    const item = this.cartItems.find(item => item.phone.id === phoneId);
    if (item && item.id) {
      this.cartService.removeFromCart(item.id).subscribe({
        next: () => {
          this.loadCartTotal();
        },
        error: (error) => {
          console.error('Error removing item:', error);
        }
      });
    }
  }

  getTotalItems(): number {
    return this.cartItems.reduce((count, item) => count + item.quantity, 0);
  }

  getSubtotal(): number {
    return this.cartTotal;
  }
}