import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
      <header class="bg-white shadow-sm border-b border-gray-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between items-center h-16">
            <div class="flex items-center">
              <h1 class="text-2xl font-bold text-gray-900">Administration</h1>
            </div>
            <div class="flex items-center space-x-4">
              <span class="text-sm text-gray-500">Connecté en tant qu'administrateur</span>
              <button 
                (click)="logout()"
                class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      </header>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Navigation Tabs -->
        <div class="mb-8">
          <nav class="flex space-x-8" aria-label="Tabs">
            <button
              *ngFor="let tab of tabs"
              (click)="navigateToTab(tab.id)"
              [class]="getTabClass(tab.id)"
              class="whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm transition-colors"
            >
              <i [class]="tab.icon + ' mr-2'"></i>
              {{ tab.label }}
            </button>
          </nav>
        </div>

        <!-- Content -->
        <router-outlet></router-outlet>
      </div>
    </div>
  `,
  styles: []
})
export class AdminComponent implements OnInit {
  tabs = [
    { id: 'dashboard', label: 'Tableau de bord', icon: 'fas fa-chart-line' },
    { id: 'users', label: 'Utilisateurs', icon: 'fas fa-users' },
    { id: 'products', label: 'Produits', icon: 'fas fa-mobile-alt' },
    { id: 'categories', label: 'Catégories', icon: 'fas fa-tags' },
    { id: 'orders', label: 'Commandes', icon: 'fas fa-shopping-cart' },
    { id: 'analytics', label: 'Analytics', icon: 'fas fa-chart-bar' }
  ];

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    // Le dashboard sera chargé par le composant enfant
  }

  navigateToTab(tabId: string) {
    this.router.navigate(['/admin', tabId]);
  }

  get currentRoute(): string {
    const url = this.router.url;
    const segments = url.split('/');
    return segments[segments.length - 1] || 'dashboard';
  }

  getTabClass(tabId: string): string {
    return this.currentRoute === tabId
      ? 'border-indigo-500 text-indigo-600'
      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300';
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}