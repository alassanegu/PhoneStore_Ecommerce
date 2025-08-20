// Interfaces basées sur les entités Order et OrderItem du backend

import { User } from './user.interface';
import { Phone } from './phone.model';

// Enum pour les statuts de commande
export enum OrderStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled'
}

// Interface pour les items de commande
export interface OrderItem {
  id: string;
  orderId: string;
  phoneId: string;
  quantity: number;
  price: number;
  selectedColor?: string;
  phone?: Phone;
  createdAt?: Date;
  updatedAt?: Date;
}

// Interface principale Order basée sur l'entité backend
export interface Order {
  id: string;
  userId: string;
  status: OrderStatus;
  totalAmount: number;
  subtotal?: number;
  shipping?: number;
  tax?: number;
  items: OrderItem[];
  user?: User;
  billingAddress?: BillingAddress;
  paymentMethod?: PaymentMethod;
  createdAt: Date;
  updatedAt: Date;
  estimatedDelivery?: Date;
}

// Interface pour l'adresse de facturation
export interface BillingAddress {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

// Interface pour les méthodes de paiement
export interface PaymentMethod {
  id: string;
  type: 'card' | 'paypal' | 'apple_pay' | 'google_pay';
  name: string;
  icon: string;
  isDefault?: boolean;
}

// Interface pour créer une commande
export interface CreateOrderRequest {
  items: {
    phoneId: string;
    quantity: number;
    selectedColor?: string;
  }[];
  billingAddress: BillingAddress;
  paymentMethod: PaymentMethod;
}

// Interface pour mettre à jour une commande (admin)
export interface UpdateOrderRequest {
  status?: OrderStatus;
  totalAmount?: number;
}

// Interface pour les réponses paginées de commandes
export interface PaginatedOrdersResponse {
  orders: Order[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Interface pour les analytics de ventes (admin)
export interface SalesAnalytics {
  totalSales: number;
  salesByMonth: { month: string; sales: number }[];
  topProducts: { product: Phone; sales: number }[];
}

// Interface pour les résultats de paiement
export interface PaymentResult {
  success: boolean;
  orderId?: string;
  error?: string;
  transactionId?: string;
}