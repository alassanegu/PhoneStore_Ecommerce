import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../services/admin.service';

interface SalesAnalytics {
  totalSales: number;
  [key: string]: any;
}

interface ProductAnalytics {
  totalProducts: number;
  [key: string]: any;
}

interface UserAnalytics {
  totalUsers: number;
  [key: string]: any;
}

@Component({
  selector: 'app-admin-analytics',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex justify-between items-center">
        <h2 class="text-2xl font-bold text-gray-900">Analytics & Rapports</h2>
        <div class="flex space-x-2">
          <select
            [(ngModel)]="selectedPeriod"
            (change)="loadAnalytics()"
            class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="7">7 derniers jours</option>
            <option value="30">30 derniers jours</option>
            <option value="90">3 derniers mois</option>
            <option value="365">Dernière année</option>
          </select>
        </div>
      </div>

      <!-- Sales Analytics -->
      <div class="bg-white rounded-lg shadow p-6">
        <h3 class="text-lg font-medium text-gray-900 mb-4">
          <i class="fas fa-chart-line mr-2 text-indigo-600"></i>
          Analyse des ventes
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div class="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-blue-100 text-sm">Revenus totaux</p>
                <p class="text-2xl font-bold">{{ salesAnalytics?.totalSales || 0 }}€</p>
              </div>
              <i class="fas fa-euro-sign text-3xl text-blue-200"></i>
            </div>
          </div>
          <div class="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-green-100 text-sm">Commandes</p>
                <p class="text-2xl font-bold">0</p>
              </div>
              <i class="fas fa-shopping-cart text-3xl text-green-200"></i>
            </div>
          </div>
          <div class="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-4 text-white">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-purple-100 text-sm">Panier moyen</p>
                <p class="text-2xl font-bold">0€</p>
              </div>
              <i class="fas fa-calculator text-3xl text-purple-200"></i>
            </div>
          </div>
          <div class="bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg p-4 text-white">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-orange-100 text-sm">Taux de conversion</p>
                <p class="text-2xl font-bold">0%</p>
              </div>
              <i class="fas fa-percentage text-3xl text-orange-200"></i>
            </div>
          </div>
        </div>
        
        <!-- Sales Chart Placeholder -->
        <div class="bg-gray-50 rounded-lg p-8 text-center">
          <i class="fas fa-chart-area text-4xl text-gray-400 mb-4"></i>
          <h4 class="text-lg font-medium text-gray-600 mb-2">Graphique des ventes</h4>
          <p class="text-gray-500">Évolution des ventes sur la période sélectionnée</p>
          <div class="mt-4 h-64 bg-white rounded border-2 border-dashed border-gray-300 flex items-center justify-center">
            <span class="text-gray-400">Graphique à implémenter avec Chart.js</span>
          </div>
        </div>
      </div>

      <!-- Product Analytics -->
      <div class="bg-white rounded-lg shadow p-6">
        <h3 class="text-lg font-medium text-gray-900 mb-4">
          <i class="fas fa-mobile-alt mr-2 text-indigo-600"></i>
          Analyse des produits
        </h3>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Top Products -->
          <div>
            <h4 class="font-medium text-gray-900 mb-3">Produits les plus vendus</h4>
            <div class="space-y-3">
              <div *ngFor="let product of salesAnalytics?.['topProducts']?.slice(0, 5); let i = index" 
                   class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div class="flex items-center space-x-3">
                  <div class="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                    {{ i + 1 }}
                  </div>
                  <div>
                    <p class="font-medium text-gray-900">{{ product.product.name }}</p>
                    <p class="text-sm text-gray-500">{{ product.product.brand }}</p>
                  </div>
                </div>
                <div class="text-right">
                  <p class="font-medium text-gray-900">{{ product.sales }} vendus</p>
                  <p class="text-sm text-gray-500">{{ product.product.price }}€</p>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Low Stock Products -->
          <div>
            <h4 class="font-medium text-gray-900 mb-3">Stock faible</h4>
            <div class="space-y-3">
              <div *ngFor="let product of productAnalytics?.['lowStockProducts']?.slice(0, 5)" 
                   class="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                <div>
                  <p class="font-medium text-gray-900">{{ product.name }}</p>
                  <p class="text-sm text-gray-500">{{ product.brand }}</p>
                </div>
                <div class="text-right">
                  <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                    {{ product.stockQuantity }} en stock
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- User Analytics -->
      <div class="bg-white rounded-lg shadow p-6">
        <h3 class="text-lg font-medium text-gray-900 mb-4">
          <i class="fas fa-users mr-2 text-indigo-600"></i>
          Analyse des utilisateurs
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <!-- User Stats -->
          <div class="space-y-4">
            <div class="bg-gradient-to-r from-teal-500 to-teal-600 rounded-lg p-4 text-white">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-teal-100 text-sm">Nouveaux utilisateurs</p>
                  <p class="text-2xl font-bold">0</p>
                </div>
                <i class="fas fa-user-plus text-3xl text-teal-200"></i>
              </div>
            </div>
            <div class="bg-gradient-to-r from-pink-500 to-pink-600 rounded-lg p-4 text-white">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-pink-100 text-sm">Utilisateurs actifs</p>
                  <p class="text-2xl font-bold">{{ userAnalytics?.totalUsers || 0 }}</p>
                </div>
                <i class="fas fa-user-check text-3xl text-pink-200"></i>
              </div>
            </div>
          </div>
          
          <!-- Top Customers -->
          <div class="col-span-2">
            <h4 class="font-medium text-gray-900 mb-3">Meilleurs clients</h4>
            <div class="space-y-3">
              <div *ngFor="let user of userAnalytics?.['usersByRole']?.slice(0, 5); let i = index" 
                   class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div class="flex items-center space-x-3">
                  <div class="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                    {{ i + 1 }}
                  </div>
                  <div>
                    <p class="font-medium text-gray-900">{{ user.role }}</p>
                    <p class="text-sm text-gray-500">{{ user.count }} utilisateurs</p>
                  </div>
                </div>
                <div class="text-right">
                  <p class="font-medium text-gray-900">{{ user.count }}</p>
                  <p class="text-sm text-gray-500">utilisateurs</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="bg-white rounded-lg shadow p-6">
        <h3 class="text-lg font-medium text-gray-900 mb-4">
          <i class="fas fa-clock mr-2 text-indigo-600"></i>
          Activité récente
        </h3>
        <div class="space-y-4">
          <div class="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
            <div class="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <i class="fas fa-shopping-cart text-green-600"></i>
            </div>
            <div class="flex-1">
              <p class="font-medium text-gray-900">Nouvelle commande #1234</p>
              <p class="text-sm text-gray-500">Il y a 5 minutes</p>
            </div>
            <span class="text-green-600 font-medium">+299€</span>
          </div>
          
          <div class="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
            <div class="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <i class="fas fa-user-plus text-blue-600"></i>
            </div>
            <div class="flex-1">
              <p class="font-medium text-gray-900">Nouvel utilisateur inscrit</p>
              <p class="text-sm text-gray-500">Il y a 12 minutes</p>
            </div>
          </div>
          
          <div class="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
            <div class="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
              <i class="fas fa-box text-purple-600"></i>
            </div>
            <div class="flex-1">
              <p class="font-medium text-gray-900">Stock faible: iPhone 13 Pro</p>
              <p class="text-sm text-gray-500">Il y a 1 heure</p>
            </div>
            <span class="text-red-600 font-medium">3 restants</span>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AdminAnalyticsComponent implements OnInit {
  salesAnalytics: SalesAnalytics | null = null;
  productAnalytics: ProductAnalytics | null = null;
  userAnalytics: UserAnalytics | null = null;
  selectedPeriod = '30';
  loading = false;

  constructor(private adminService: AdminService) {}

  ngOnInit() {
    this.loadAnalytics();
  }

  loadAnalytics() {
    this.loading = true;
    
    // Load Sales Analytics
    this.adminService.getSalesAnalytics().subscribe({
      next: (data) => {
        this.salesAnalytics = data;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des analytics de vente:', error);
      }
    });

    // Load Product Analytics
    this.adminService.getProductAnalytics().subscribe({
      next: (data) => {
        this.productAnalytics = data;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des analytics produit:', error);
      }
    });

    // Load User Analytics
    this.adminService.getUserAnalytics().subscribe({
      next: (data) => {
        this.userAnalytics = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des analytics utilisateur:', error);
        this.loading = false;
      }
    });
  }
}