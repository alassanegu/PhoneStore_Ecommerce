import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { PaymentService } from '../../services/payment.service';
import { User, Order } from '../../models';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="bg-white shadow rounded-lg">
        <!-- Header -->
        <div class="px-4 py-5 sm:px-6 border-b border-gray-200">
          <div class="flex items-center space-x-4">
            <ng-container *ngIf="user?.avatar && userService.getAvatarUrl(user?.avatar); else defaultAvatar">
              <img 
                [src]="userService.getAvatarUrl(user?.avatar)"
                [alt]="user?.userName"
                class="w-16 h-16 rounded-full object-cover"
              >
            </ng-container>
            <ng-template #defaultAvatar>
              <div class="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
                <svg class="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            </ng-template>
            <div>
              <h1 class="text-2xl font-bold text-gray-900">{{ user?.firstName }} {{ user?.lastName }}</h1>
              <p class="text-gray-600">{{ user?.email }}</p>
            </div>
          </div>
        </div>

        <!-- Content -->
        <div class="px-4 py-5 sm:p-6">
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <!-- Profile Info -->
            <div class="lg:col-span-2 space-y-6">
              <div>
                <h2 class="text-lg font-medium text-gray-900 mb-4">Informations personnelles</h2>
                <form class="space-y-4">
                  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label for="firstName" class="block text-sm font-medium text-gray-700">Prénom</label>
                      <input
                        type="text"
                        id="firstName"
                        [value]="user?.firstName"
                        class="input-field mt-1"
                        readonly
                      >
                    </div>
                    <div>
                      <label for="lastName" class="block text-sm font-medium text-gray-700">Nom</label>
                      <input
                        type="text"
                        id="lastName"
                        [value]="user?.lastName"
                        class="input-field mt-1"
                        readonly
                      >
                    </div>
                  </div>
                  <div>
                    <label for="email" class="block text-sm font-medium text-gray-700">Email</label>
                    <input
                      type="email"
                      id="email"
                      [value]="user?.email"
                      class="input-field mt-1"
                      readonly
                    >
                  </div>
                  <div class="pt-4">
                    <button type="button" class="btn-primary">
                      Modifier mes informations
                    </button>
                  </div>
                </form>
              </div>

              <!-- Order History -->
              <div>
                <h2 class="text-lg font-medium text-gray-900 mb-4">Historique des commandes</h2>
                <div *ngIf="orders.length === 0" class="bg-gray-50 rounded-lg p-8 text-center">
                  <svg class="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
                  </svg>
                  <h3 class="text-lg font-medium text-gray-900 mb-2">Aucune commande</h3>
                  <p class="text-gray-600 mb-4">Vous n'avez pas encore passé de commande.</p>
                  <a routerLink="/" class="btn-primary">
                    Découvrir nos produits
                  </a>
                </div>
                
                <!-- Liste des commandes -->
                <div *ngIf="orders.length > 0" class="space-y-4">
                  <div 
                    *ngFor="let order of orders"
                    class="bg-white border rounded-lg p-4"
                  >
                    <div class="flex items-center justify-between mb-3">
                      <div>
                        <p class="font-medium">Commande #{{ order.id }}</p>
                        <p class="text-sm text-gray-500">{{ order.createdAt | date:'short':'':'fr' }}</p>
                      </div>
                      <div class="text-right">
                        <p class="font-semibold">{{ order.totalAmount | currency:'EUR':'symbol':'1.0-0' }}</p>
                        <span [class]="getStatusClass(order.status)" class="text-xs px-2 py-1 rounded-full">
                          {{ getStatusLabel(order.status) }}
                        </span>
                      </div>
                    </div>
                    <div class="flex items-center space-x-2 text-sm text-gray-600">
                      <span>{{ order.items.length }} article(s)</span>
                      <span>•</span>
                      <span>{{ order.paymentMethod?.name || 'N/A' }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Sidebar -->
            <div class="space-y-6">
              <!-- Quick Stats -->
              <div class="bg-gray-50 rounded-lg p-6">
                <h3 class="text-lg font-medium text-gray-900 mb-4">Statistiques</h3>
                <div class="space-y-3">
                  <div class="flex justify-between">
                    <span class="text-gray-600">Articles dans le panier</span>
                    <span class="font-medium">{{ cartCount }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-600">Commandes totales</span>
                    <span class="font-medium">{{ orders.length }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-600">Membre depuis</span>
                    <span class="font-medium">Aujourd'hui</span>
                  </div>
                </div>
              </div>

              <!-- Quick Actions -->
              <div class="bg-gray-50 rounded-lg p-6">
                <h3 class="text-lg font-medium text-gray-900 mb-4">Actions rapides</h3>
                <div class="space-y-3">
                  <a routerLink="/cart" class="block btn-secondary text-center">
                    Voir mon panier
                  </a>
                  <a routerLink="/" class="block btn-secondary text-center">
                    Continuer mes achats
                  </a>
                  <button 
                    (click)="logout()" 
                    class="block w-full text-center py-2 px-4 border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    Déconnexion
                  </button>
                </div>
              </div>

              <!-- Support -->
              <div class="bg-gray-50 rounded-lg p-6">
                <h3 class="text-lg font-medium text-gray-900 mb-4">Besoin d'aide ?</h3>
                <div class="space-y-3">
                  <a href="mailto:contact@phonestore.com" class="flex items-center space-x-2 text-sm text-gray-600 hover:text-primary-600">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                    </svg>
                    <span>Nous contacter</span>
                  </a>
                  <a href="tel:+33123456789" class="flex items-center space-x-2 text-sm text-gray-600 hover:text-primary-600">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path>
                    </svg>
                    <span>+33 1 23 45 67 89</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  cartCount = 0;
  orders: Order[] = [];
  
  userService = inject(UserService);

  constructor(
    private authService: AuthService,
    private cartService: CartService,
    private paymentService: PaymentService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();

    console.log("user : ", this.user);
    
    if (!this.user) {
      this.router.navigate(['/login']);
      return;
    }

    this.cartService.cartCount$.subscribe(count => {
      this.cartCount = count;
    });

    // Charger les commandes de l'utilisateur
    this.paymentService.orders$.subscribe(orders => {
      this.orders = orders.filter(order => order.userId === this.user?.id);
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  getStatusLabel(status: string): string {
    const statusLabels: { [key: string]: string } = {
      'pending': 'En attente',
      'processing': 'En cours',
      'shipped': 'Expédiée',
      'delivered': 'Livrée',
      'cancelled': 'Annulée'
    };
    return statusLabels[status] || status;
  }

  getStatusClass(status: string): string {
    const statusClasses: { [key: string]: string } = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'processing': 'bg-blue-100 text-blue-800',
      'shipped': 'bg-purple-100 text-purple-800',
      'delivered': 'bg-green-100 text-green-800',
      'cancelled': 'bg-red-100 text-red-800'
    };
    return statusClasses[status] || 'bg-gray-100 text-gray-800';
  }
}