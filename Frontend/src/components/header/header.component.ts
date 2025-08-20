import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { PhoneService } from '../../services/phone.service';
import { User } from '../../models';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <header class="bg-white shadow-sm border-b sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          <!-- Logo -->
          <div class="flex items-center">
            <a routerLink="/" class="flex items-center space-x-2">
              <div class="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                <span class="text-white font-bold">📱</span>
              </div>
              <span class="text-xl font-bold text-gray-900">PhoneStore</span>
            </a>
            
            <!-- Navigation Links -->
            <div class="hidden md:flex ml-8 space-x-6">
              <a routerLink="/" class="text-gray-700 hover:text-primary-500 font-medium transition-colors">Accueil</a>
              <a routerLink="/products" class="text-gray-700 hover:text-primary-500 font-medium transition-colors">Produits</a>
              <a routerLink="/categories" class="text-gray-700 hover:text-primary-500 font-medium transition-colors">Catégories</a>
              <a routerLink="/about" class="text-gray-700 hover:text-primary-500 font-medium transition-colors">À propos</a>
              <a routerLink="/contact" class="text-gray-700 hover:text-primary-500 font-medium transition-colors">Contact</a>
              <a *ngIf="isAdmin()" routerLink="/admin" class="text-gray-700 hover:text-primary-500 font-medium transition-colors">Administration</a>
            </div>
          </div>

          <!-- Search Bar -->
          <div class="hidden md:flex flex-1 max-w-lg mx-8">
            <div class="relative w-full">
              <input
                type="text"
                placeholder="Rechercher un téléphone..."
                [(ngModel)]="searchQuery"
                (keyup.enter)="onSearch()"
                (input)="onSearchInput()"
                class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
              </div>
            </div>
          </div>

          <!-- Navigation -->
          <div class="flex items-center space-x-4">
            <!-- Cart -->
            <a routerLink="/cart" class="relative p-2 text-gray-600 hover:text-primary-500 transition-colors">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m1.6 8L5 3H3m4 10v4a2 2 0 002 2h6a2 2 0 002-2v-4m-6 4h-4"></path>
              </svg>
              <span *ngIf="cartCount > 0" class="absolute -top-1 -right-1 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-red-500 rounded-full">
                {{ cartCount }}
              </span>
            </a>

            <!-- User Menu -->
            <div class="relative" *ngIf="isLoggedIn">
              <button 
                (click)="toggleUserMenu()"
                class="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
              <ng-container *ngIf="currentUser?.avatar && userService.getAvatarUrl(currentUser?.avatar); else defaultAvatar">
                <img 
                  [src]="userService.getAvatarUrl(currentUser?.avatar)"
                  [alt]="currentUser?.firstName"
                  class="w-8 h-8 rounded-full object-cover"
                >
              </ng-container>
              <ng-template #defaultAvatar>
                <div class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                  <svg class="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
              </ng-template>
                
                <span class="hidden md:block text-sm font-medium text-gray-700">
                  {{ currentUser?.userName }}
                </span>
                <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                </svg>
              </button>
              
              <!-- Dropdown Menu -->
              <div *ngIf="showUserMenu" class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border py-1 z-10">
                <a routerLink="/profile" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                  <i class="fas fa-user mr-2"></i>
                  Mon Profil
                </a>
                <a *ngIf="isAdmin()" routerLink="/admin" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                  <i class="fas fa-cog mr-2"></i>
                  Administration
                </a>
                <a *ngIf="isAdmin()" routerLink="/test-errors" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                  <i class="fas fa-bug mr-2"></i>
                  Test Erreurs
                </a>
                <hr class="my-1">
                <button 
                  (click)="logout()" 
                  class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  <i class="fas fa-sign-out-alt mr-2"></i>
                  Déconnexion
                </button>
              </div>
            </div>

            <!-- Login/Register -->
            <div *ngIf="!isLoggedIn" class="flex items-center space-x-2">
              <a routerLink="/login" class="btn-secondary text-sm">Connexion</a>
              <a routerLink="/register" class="btn-primary text-sm">S'inscrire</a>
            </div>
          </div>
        </div>

        <!-- Mobile Search -->
        <div class="md:hidden pb-3">
          <div class="relative">
            <input
              type="text"
              placeholder="Rechercher un téléphone..."
              [(ngModel)]="searchQuery"
              (keyup.enter)="onSearch()"
              (input)="onSearchInput()"
              class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
              </svg>
            </div>
          </div>
          
          <!-- Mobile Navigation Links -->
          <div class="flex justify-between mt-3 pb-2">
            <a routerLink="/" class="text-gray-700 hover:text-primary-500 text-sm font-medium transition-colors">Accueil</a>
            <a routerLink="/products" class="text-gray-700 hover:text-primary-500 text-sm font-medium transition-colors">Produits</a>
            <a routerLink="/categories" class="text-gray-700 hover:text-primary-500 text-sm font-medium transition-colors">Catégories</a>
            <a routerLink="/about" class="text-gray-700 hover:text-primary-500 text-sm font-medium transition-colors">À propos</a>
            <a routerLink="/contact" class="text-gray-700 hover:text-primary-500 text-sm font-medium transition-colors">Contact</a>
            <a *ngIf="isAdmin()" routerLink="/admin" class="text-gray-700 hover:text-primary-500 text-sm font-medium transition-colors">Admin</a>
          </div>
        </div>
      </div>
    </header>
  `
})
export class HeaderComponent implements OnInit {
  searchQuery = '';
  cartCount = 0;
  isLoggedIn = false;
  currentUser: User | null = null;
  showUserMenu = false;
  
  userService = inject(UserService);

  constructor(
    private authService: AuthService,
    private cartService: CartService,
    private phoneService: PhoneService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.isLoggedIn$.subscribe(loggedIn => {
      this.isLoggedIn = loggedIn;
    });

    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      console.log("user connecter : ",  this.currentUser);
    });

    this.cartService.cartCount$.subscribe(count => {
      this.cartCount = count;
    });

    // Close user menu when clicking outside
    document.addEventListener('click', (event) => {
      if (!event.target) return;
      const target = event.target as HTMLElement;
      if (!target.closest('.relative')) {
        this.showUserMenu = false;
      }
    });
  }

  onSearch(): void {
    if (this.searchQuery.trim()) {
      this.phoneService.searchPhones(this.searchQuery);
      this.router.navigate(['/']);
    }
  }

  onSearchInput(): void {
    if (!this.searchQuery.trim()) {
      this.phoneService.filterByCategory('all');
    }
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
  }

  logout(): void {
    this.authService.logout();
    this.showUserMenu = false;
    this.router.navigate(['/']);
  }

  isAdmin(): boolean {
    return this.currentUser?.role === 'ROLE_ADMIN';
  }
}