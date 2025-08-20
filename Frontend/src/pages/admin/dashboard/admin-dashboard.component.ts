import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../../services/admin.service';
import { ErrorHandlerService } from '../../../services/error-handler.service';

interface DashboardStats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  totalMessages: number;
  pendingOrders: number;
  unreadMessages: number;
  recentOrders: any[];
  topProducts: any[];
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <!-- Loading State -->
      <div *ngIf="loading" class="flex justify-center items-center py-12">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>

      <!-- Dashboard Content -->
      <div *ngIf="!loading">
        <!-- Stats Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-5">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <i class="fas fa-users text-indigo-600 text-2xl"></i>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">Utilisateurs</dt>
                    <dd class="text-lg font-medium text-gray-900">{{ dashboardStats?.totalUsers || 0 }}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-5">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <i class="fas fa-mobile-alt text-green-600 text-2xl"></i>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">Produits</dt>
                    <dd class="text-lg font-medium text-gray-900">{{ dashboardStats?.totalProducts || 0 }}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-5">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <i class="fas fa-shopping-cart text-blue-600 text-2xl"></i>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">Commandes</dt>
                    <dd class="text-lg font-medium text-gray-900">{{ dashboardStats?.totalOrders || 0 }}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-5">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <i class="fas fa-euro-sign text-yellow-600 text-2xl"></i>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">Revenus</dt>
                    <dd class="text-lg font-medium text-gray-900">{{ dashboardStats?.totalRevenue || 0 }}€</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent Activity -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="bg-white shadow rounded-lg">
            <div class="px-4 py-5 sm:p-6">
              <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">Commandes récentes</h3>
              <div class="space-y-3">
                <div *ngFor="let order of dashboardStats?.recentOrders" class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p class="text-sm font-medium text-gray-900">Commande #{{ order.id.substring(0, 8) }}</p>
                    <p class="text-sm text-gray-500">{{ order.totalAmount }}€</p>
                  </div>
                  <span [class]="getOrderStatusClass(order.status)" class="px-2 py-1 text-xs font-medium rounded-full">
                    {{ order.status }}
                  </span>
                </div>
                <div *ngIf="!dashboardStats?.recentOrders?.length" class="text-center py-4 text-gray-500">
                  Aucune commande récente
                </div>
              </div>
            </div>
          </div>
<!-- 
          <div class="bg-white shadow rounded-lg">
            <div class="px-4 py-5 sm:p-6">
              <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">Messages récents</h3>
              <div class="space-y-3">
                <div *ngFor="let message of dashboardStats?.recentMessages" class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p class="text-sm font-medium text-gray-900">{{ message.title }}</p>
                    <p class="text-sm text-gray-500">{{ message.type }}</p>
                  </div>
                  <span [class]="getMessageStatusClass(message.status)" class="px-2 py-1 text-xs font-medium rounded-full">
                    {{ message.status }}
                  </span>
                </div>
                <div *ngIf="!dashboardStats?.recentMessages?.length" class="text-center py-4 text-gray-500">
                  Aucun message récent
                </div>
              </div>
            </div>
          </div> -->
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class AdminDashboardComponent implements OnInit {
  dashboardStats: DashboardStats | null = null;
  loading = false;

  constructor(
    private adminService: AdminService,
    private errorHandler: ErrorHandlerService
  ) {}

  ngOnInit() {
    this.loadDashboard();
  }

  loadDashboard() {
    this.loading = true;
    this.adminService.getDashboard().subscribe({
      next: (response: any) => {
        console.log('Dashboard stats reçues:', response);
        // Extract stats from the response structure
        this.dashboardStats = {
          totalUsers: response.stats?.totalUsers || 0,
          totalProducts: response.stats?.totalProducts || 0,
          totalOrders: response.stats?.totalOrders || 0,
          totalMessages: response.stats?.totalMessages || 0,
          totalRevenue: response.stats?.totalRevenue || 0,
          pendingOrders: response.stats?.pendingOrders || 0,
          unreadMessages: response.stats?.unreadMessages || 0,
          recentOrders: response.recentOrders || [],
          topProducts: response.topProducts || []
        };
        console.log('Dashboard stats après traitement:', this.dashboardStats);
        console.log('Dashboard recentOrders :', this.dashboardStats?.recentOrders);
        this.loading = false;
      },
      error: (error) => {
        this.errorHandler.handleHttpError(error, 'Chargement du tableau de bord');
        this.loading = false;
      }
    });
  }

  getOrderStatusClass(status: string): string {
    const statusClasses: { [key: string]: string } = {
      'PENDING': 'bg-yellow-100 text-yellow-800',
      'CONFIRMED': 'bg-blue-100 text-blue-800',
      'SHIPPED': 'bg-purple-100 text-purple-800',
      'DELIVERED': 'bg-green-100 text-green-800',
      'CANCELLED': 'bg-red-100 text-red-800'
    };
    return statusClasses[status] || 'bg-gray-100 text-gray-800';
  }

  getMessageStatusClass(status: string): string {
    const statusClasses: { [key: string]: string } = {
      'UNREAD': 'bg-red-100 text-red-800',
      'READ': 'bg-blue-100 text-blue-800',
      'REPLIED': 'bg-green-100 text-green-800',
      'ARCHIVED': 'bg-gray-100 text-gray-800'
    };
    return statusClasses[status] || 'bg-gray-100 text-gray-800';
  }
}