// Interfaces spécifiques à l'administration

import { User } from './user.interface';
import { Phone } from './phone.model';
import { Category } from './category.interface';
import { Order, OrderItem } from './order.interface';

// Interface pour les statistiques du dashboard
export interface DashboardStats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalMessages: number;
  totalRevenue: number;
  pendingOrders: number;
  unreadMessages: number;
  recentOrders: Order[];
}

// Interface pour les analytics de ventes
export interface SalesAnalytics {
  totalSales: number;
  salesByMonth: { month: string; sales: number }[];
  topProducts: { product: Phone; sales: number }[];
}

// Interface pour les analytics de produits
export interface ProductAnalytics {
  totalProducts: number;
  productsByCategory: { category: Category; count: number }[];
  lowStockProducts: Phone[];
}

// Interface pour les analytics d'utilisateurs
export interface UserAnalytics {
  totalUsers: number;
  usersByMonth: { month: string; users: number }[];
  usersByRole: { role: string; count: number }[];
}

// Interfaces pour les réponses paginées (admin)
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Types spécifiques pour l'admin
export type AdminUsersResponse = PaginatedResponse<User>;
export type AdminProductsResponse = PaginatedResponse<Phone>;
export type AdminOrdersResponse = PaginatedResponse<Order>;
export type AdminCategoriesResponse = PaginatedResponse<Category>;