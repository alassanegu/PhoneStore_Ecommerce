import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { PaymentService } from '../../services/payment.service';
import { Order } from '../../models';

@Component({
  selector: 'app-order-confirmation',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div *ngIf="order" class="text-center mb-8">
        <!-- Icône de succès -->
        <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
          </svg>
        </div>
        
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Commande confirmée !</h1>
        <p class="text-gray-600 mb-4">
          Merci pour votre achat. Votre commande a été traitée avec succès.
        </p>
        <p class="text-sm text-gray-500">
          Numéro de commande: <span class="font-mono font-semibold">{{ order.id }}</span>
        </p>
      </div>

      <div *ngIf="order" class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- Détails de la commande -->
        <div class="bg-white rounded-lg shadow-sm border p-6">
          <h2 class="text-xl font-semibold mb-6">Détails de la commande</h2>
          
          <!-- Articles commandés -->
          <div class="space-y-4 mb-6">
            <div 
              *ngFor="let item of order.items"
              class="flex items-center space-x-4 pb-4 border-b border-gray-100 last:border-b-0"
            >
              <img 
                [src]="item.phone?.image" 
                [alt]="item.phone?.name"
                class="w-16 h-16 object-cover rounded-lg"
              >
              <div class="flex-1">
                <h3 class="font-medium text-gray-900">{{ item.phone?.name }}</h3>
                <p class="text-sm text-gray-500">{{ item.phone?.brand }}</p>
                <p class="text-sm text-gray-500">Quantité: {{ item.quantity }}</p>
              </div>
              <div class="text-right">
                <p class="font-semibold">{{ ((item.phone?.price || 0) * item.quantity) | currency:'EUR':'symbol':'1.0-0' }}</p>
              </div>
            </div>
          </div>

          <!-- Totaux -->
          <div class="border-t pt-4 space-y-2">
            <div class="flex justify-between text-sm">
              <span>Sous-total</span>
              <span>{{ order.subtotal | currency:'EUR':'symbol':'1.0-0' }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span>Livraison</span>
              <span [class]="order.shipping === 0 ? 'text-green-600' : ''">
                {{ order.shipping === 0 ? 'Gratuite' : (order.shipping | currency:'EUR':'symbol':'1.0-0') }}
              </span>
            </div>
            <div class="flex justify-between text-sm">
              <span>TVA</span>
              <span>{{ order.tax | currency:'EUR':'symbol':'1.0-0' }}</span>
            </div>
            <div class="border-t pt-2">
              <div class="flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span>{{ order.totalAmount | currency:'EUR':'symbol':'1.0-0' }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Informations de livraison -->
        <div class="space-y-6">
          <!-- Statut -->
          <div class="bg-white rounded-lg shadow-sm border p-6">
            <h2 class="text-xl font-semibold mb-4">Statut de la commande</h2>
            <div class="flex items-center space-x-3">
              <div class="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span class="font-medium text-yellow-700 capitalize">{{ getStatusLabel(order.status) }}</span>
            </div>
            <p class="text-sm text-gray-600 mt-2">
              Votre commande est en cours de traitement. Vous recevrez un email de confirmation sous peu.
            </p>
          </div>

          <!-- Adresse de livraison -->
          <div class="bg-white rounded-lg shadow-sm border p-6">
            <h2 class="text-xl font-semibold mb-4">Adresse de livraison</h2>
            <div class="text-sm text-gray-600 space-y-1">
              <p class="font-medium text-gray-900">{{ order.billingAddress?.firstName }} {{ order.billingAddress?.lastName }}</p>
              <p>{{ order.billingAddress?.address }}</p>
              <p>{{ order.billingAddress?.postalCode }} {{ order.billingAddress?.city }}</p>
              <p>{{ getCountryName(order.billingAddress?.country) }}</p>
            </div>
          </div>

          <!-- Livraison estimée -->
          <div class="bg-white rounded-lg shadow-sm border p-6">
            <h2 class="text-xl font-semibold mb-4">Livraison estimée</h2>
            <div class="flex items-center space-x-3">
              <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 4v10a2 2 0 002 2h4a2 2 0 002-2V11m-6 0h8m-8 0V7a2 2 0 012-2h4a2 2 0 012 2v4"></path>
              </svg>
              <span class="font-medium">{{ order.estimatedDelivery | date:'fullDate':'':'fr' }}</span>
            </div>
            <p class="text-sm text-gray-600 mt-2">
              Livraison standard gratuite pour les commandes de plus de 50€
            </p>
          </div>

          <!-- Méthode de paiement -->
          <div class="bg-white rounded-lg shadow-sm border p-6">
            <h2 class="text-xl font-semibold mb-4">Paiement</h2>
            <div class="flex items-center space-x-3">
              <span class="text-2xl">{{ order.paymentMethod?.icon }}</span>
              <span class="font-medium">{{ order.paymentMethod?.name }}</span>
            </div>
            <p class="text-sm text-gray-600 mt-2">
              Paiement traité avec succès
            </p>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
        <a routerLink="/" class="btn-secondary text-center">
          Continuer mes achats
        </a>
        <a routerLink="/profile" class="btn-primary text-center">
          Voir mes commandes
        </a>
      </div>

      <!-- Commande non trouvée -->
      <div *ngIf="!order" class="text-center py-16">
        <svg class="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
        </svg>
        <h2 class="text-2xl font-semibold text-gray-900 mb-4">Commande non trouvée</h2>
        <p class="text-gray-600 mb-8">La commande que vous recherchez n'existe pas ou n'est plus disponible.</p>
        <a routerLink="/" class="btn-primary">Retour à l'accueil</a>
      </div>
    </div>
  `
})
export class OrderConfirmationComponent implements OnInit {
  order: Order | null = null;

  constructor(
    private route: ActivatedRoute,
    private paymentService: PaymentService
  ) {}

  ngOnInit(): void {
    const orderId = this.route.snapshot.paramMap.get('orderId');
    if (orderId) {
      this.order = this.paymentService.getOrderById(orderId) || null;
    }
  }

  getStatusLabel(status: string): string {
    const statusLabels: { [key: string]: string } = {
      'pending': 'En attente',
      'processing': 'En cours de traitement',
      'shipped': 'Expédiée',
      'delivered': 'Livrée',
      'cancelled': 'Annulée'
    };
    return statusLabels[status] || status;
  }

  getCountryName(countryCode: string | undefined): string {
    if (!countryCode) return '';
    const countries: { [key: string]: string } = {
      'FR': 'France',
      'BE': 'Belgique',
      'CH': 'Suisse',
      'CA': 'Canada'
    };
    return countries[countryCode] || countryCode;
  }
}