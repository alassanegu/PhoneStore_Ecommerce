import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { PaymentService } from '../../services/payment.service';
import { AuthService } from '../../services/auth.service';
import { CartItem } from '../../models';
import { PaymentMethod, BillingAddress, CardDetails } from '../../models/payment.interface';


@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-8">Finaliser la commande</h1>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Formulaire de commande -->
        <div class="lg:col-span-2 space-y-8">
          <!-- Adresse de facturation -->
          <div class="bg-white rounded-lg shadow-sm border p-6">
            <h2 class="text-xl font-semibold mb-6">Adresse de facturation</h2>
            <form class="space-y-4">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
                  <input
                    type="text"
                    [(ngModel)]="billingAddress.firstName"
                    name="firstName"
                    class="input-field"
                    placeholder="John"
                  >
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                  <input
                    type="text"
                    [(ngModel)]="billingAddress.lastName"
                    name="lastName"
                    class="input-field"
                    placeholder="Doe"
                  >
                </div>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    [(ngModel)]="billingAddress.email"
                    name="email"
                    class="input-field"
                    placeholder="john@example.com"
                  >
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                  <input
                    type="tel"
                    [(ngModel)]="billingAddress.phone"
                    name="phone"
                    class="input-field"
                    placeholder="+33 1 23 45 67 89"
                  >
                </div>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
                <input
                  type="text"
                  [(ngModel)]="billingAddress.address"
                  name="address"
                  class="input-field"
                  placeholder="123 Rue de la Paix"
                >
              </div>

              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Ville</label>
                  <input
                    type="text"
                    [(ngModel)]="billingAddress.city"
                    name="city"
                    class="input-field"
                    placeholder="Paris"
                  >
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Code postal</label>
                  <input
                    type="text"
                    [(ngModel)]="billingAddress.postalCode"
                    name="postalCode"
                    class="input-field"
                    placeholder="75001"
                  >
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Pays</label>
                  <select
                    [(ngModel)]="billingAddress.country"
                    name="country"
                    class="input-field"
                  >
                    <option value="FR">France</option>
                    <option value="BE">Belgique</option>
                    <option value="CH">Suisse</option>
                    <option value="CA">Canada</option>
                  </select>
                </div>
              </div>
            </form>
          </div>

          <!-- Méthode de paiement -->
          <div class="bg-white rounded-lg shadow-sm border p-6">
            <h2 class="text-xl font-semibold mb-6">Méthode de paiement</h2>
            
            <!-- Sélection de la méthode -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div 
                *ngFor="let method of paymentMethods"
                (click)="selectedPaymentMethod = method"
                [class]="selectedPaymentMethod?.id === method.id ? 'ring-2 ring-primary-500 bg-primary-50' : 'hover:bg-gray-50'"
                class="border rounded-lg p-4 cursor-pointer transition-all"
              >
                <div class="flex items-center space-x-3">
                  <span class="text-2xl">{{ method.icon }}</span>
                  <span class="font-medium">{{ method.name }}</span>
                  <span *ngIf="method.isDefault" class="text-xs bg-primary-100 text-primary-800 px-2 py-1 rounded">
                    Recommandé
                  </span>
                </div>
              </div>
            </div>

            <!-- Détails de la carte -->
            <div *ngIf="selectedPaymentMethod?.type === 'card'" class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Nom sur la carte</label>
                <input
                  type="text"
                  [(ngModel)]="cardDetails.cardholderName"
                  name="cardholderName"
                  required
                  class="input-field"
                  placeholder="John Doe"
                >
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Numéro de carte</label>
                <input
                  type="text"
                  [(ngModel)]="cardDetails.cardNumber"
                  name="cardNumber"
                  required
                  maxlength="19"
                  (input)="formatCardNumber($event)"
                  class="input-field"
                  placeholder="1234 5678 9012 3456"
                >
              </div>

              <div class="grid grid-cols-3 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Mois</label>
                  <select
                    [(ngModel)]="cardDetails.expiryMonth"
                    name="expiryMonth"
                    required
                    class="input-field"
                  >
                    <option value="">MM</option>
                    <option *ngFor="let month of months" [value]="month.value">{{ month.label }}</option>
                  </select>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Année</label>
                  <select
                    [(ngModel)]="cardDetails.expiryYear"
                    name="expiryYear"
                    required
                    class="input-field"
                  >
                    <option value="">AAAA</option>
                    <option *ngFor="let year of years" [value]="year">{{ year }}</option>
                  </select>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                  <input
                    type="text"
                    [(ngModel)]="cardDetails.cvv"
                    name="cvv"
                    required
                    maxlength="4"
                    class="input-field"
                    placeholder="123"
                  >
                </div>
              </div>
            </div>

            <!-- Autres méthodes de paiement -->
            <div *ngIf="selectedPaymentMethod?.type !== 'card'" class="text-center py-8">
              <div class="text-4xl mb-4">{{ selectedPaymentMethod?.icon }}</div>
              <p class="text-gray-600">
                Vous serez redirigé vers {{ selectedPaymentMethod?.name }} pour finaliser le paiement.
              </p>
            </div>
          </div>
        </div>

        <!-- Résumé de commande -->
        <div class="bg-white rounded-lg shadow-sm border p-6 h-fit">
          <h2 class="text-xl font-semibold mb-6">Résumé de commande</h2>
          
          <!-- Articles -->
          <div class="space-y-4 mb-6">
            <div 
              *ngFor="let item of cartItems"
              class="flex items-center space-x-3"
            >
              <img 
                [src]="item.phone.image" 
                [alt]="item.phone.name"
                class="w-12 h-12 object-cover rounded"
              >
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-900 truncate">{{ item.phone.name }}</p>
                <p class="text-sm text-gray-500">Quantité: {{ item.quantity }}</p>
              </div>
              <span class="text-sm font-medium">
                {{ (item.phone.price * item.quantity) | currency:'EUR':'symbol':'1.0-0' }}
              </span>
            </div>
          </div>

          <!-- Totaux -->
          <div class="border-t pt-4 space-y-2">
            <div class="flex justify-between text-sm">
              <span>Sous-total</span>
              <span>{{ subtotal | currency:'EUR':'symbol':'1.0-0' }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span>Livraison</span>
              <span [class]="shipping === 0 ? 'text-green-600' : ''">
                {{ shipping === 0 ? 'Gratuite' : (shipping | currency:'EUR':'symbol':'1.0-0') }}
              </span>
            </div>
            <div class="flex justify-between text-sm">
              <span>TVA (20%)</span>
              <span>{{ tax | currency:'EUR':'symbol':'1.0-0' }}</span>
            </div>
            <div class="border-t pt-2">
              <div class="flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span>{{ total | currency:'EUR':'symbol':'1.0-0' }}</span>
              </div>
            </div>
          </div>

          <!-- Bouton de paiement -->
          <button
            (click)="processPayment()"
            [disabled]="!isFormValid() || isProcessing"
            class="w-full btn-primary py-3 mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span *ngIf="!isProcessing">
              Payer {{ total | currency:'EUR':'symbol':'1.0-0' }}
            </span>
            <span *ngIf="isProcessing" class="flex items-center justify-center">
              <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Traitement...
            </span>
          </button>

          <div *ngIf="error" class="mt-4 text-red-600 text-sm text-center">
            {{ error }}
          </div>
        </div>
      </div>
    </div>
  `
})
export class CheckoutComponent implements OnInit, OnDestroy {
  cartItems: CartItem[] = [];
  paymentMethods: PaymentMethod[] = [];
  selectedPaymentMethod: PaymentMethod | null = null;

  
  billingAddress: BillingAddress = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'FR'
  };

  cardDetails: CardDetails = {
    cardNumber: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: '',
    cardholderName: ''
  };

  subtotal = 0;
  shipping = 0;
  tax = 0;
  total = 0;
  
  isProcessing = false;
  error = '';
  errorTimeout: any;

  months = [
    { value: '01', label: '01 - Janvier' },
    { value: '02', label: '02 - Février' },
    { value: '03', label: '03 - Mars' },
    { value: '04', label: '04 - Avril' },
    { value: '05', label: '05 - Mai' },
    { value: '06', label: '06 - Juin' },
    { value: '07', label: '07 - Juillet' },
    { value: '08', label: '08 - Août' },
    { value: '09', label: '09 - Septembre' },
    { value: '10', label: '10 - Octobre' },
    { value: '11', label: '11 - Novembre' },
    { value: '12', label: '12 - Décembre' }
  ];

  years: number[] = [];

  constructor(
    private cartService: CartService,
    private paymentService: PaymentService,
    private authService: AuthService,
    private router: Router
  ) {
    // Générer les années (année actuelle + 10 ans)
    const currentYear = new Date().getFullYear();
    for (let i = 0; i < 11; i++) {
      this.years.push(currentYear + i);
    }
  }

  ngOnInit(): void {
    // Vérifier si l'utilisateur est connecté
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }

    // Vérifier si le panier n'est pas vide
    this.cartService.cart$.subscribe(items => {
      this.cartItems = items;
      if (items.length === 0) {
        this.router.navigate(['/cart']);
        return;
      }
      this.calculateTotals();
    });

    // Charger les méthodes de paiement
    this.paymentMethods = this.paymentService.getPaymentMethods();
    this.selectedPaymentMethod = this.paymentMethods.find(m => m.isDefault) || this.paymentMethods[0];

    // Pré-remplir avec les données utilisateur
    const currentUser = this.authService.getCurrentUser();
    if (currentUser) {
      this.billingAddress.firstName = currentUser.firstName || '';
      this.billingAddress.lastName = currentUser.lastName || '';
      this.billingAddress.email = currentUser.email;
      
      // Les données utilisateur sont déjà assignées aux propriétés billingAddress
    }
  }

  calculateTotals(): void {
    this.cartService.cartTotal$.subscribe(total => {
      this.subtotal = total;
      this.shipping = this.paymentService.calculateShipping(this.subtotal);
      this.tax = this.paymentService.calculateTax(this.subtotal);
      this.total = this.subtotal + this.shipping + this.tax;
    });
  }

  formatCardNumber(event: any): void {
    let value = event.target.value.replace(/\s/g, '');
    let formattedValue = value.replace(/(.{4})/g, '$1 ').trim();
    if (formattedValue.length > 19) {
      formattedValue = formattedValue.substring(0, 19);
    }
    this.cardDetails.cardNumber = formattedValue;
  }

  isFormValid(): boolean {
    const addressValid = this.billingAddress.firstName && 
                        this.billingAddress.lastName && 
                        this.billingAddress.email && 
                        this.billingAddress.phone && 
                        this.billingAddress.address && 
                        this.billingAddress.city && 
                        this.billingAddress.postalCode;

    if (!addressValid || !this.selectedPaymentMethod) return false;

    if (this.selectedPaymentMethod.type === 'card') {
      return !!(this.cardDetails.cardholderName && 
                this.cardDetails.cardNumber && 
                this.cardDetails.expiryMonth && 
                this.cardDetails.expiryYear && 
                this.cardDetails.cvv);
    }

    return true;
  }

  async processPayment(): Promise<void> {
    if (!this.isFormValid()) return;

    this.isProcessing = true;
    this.error = '';

    try {
      const result = await this.paymentService.processPayment(
        this.cartItems,
        this.billingAddress,
        this.selectedPaymentMethod!,
        this.selectedPaymentMethod!.type === 'card' ? this.cardDetails : undefined
      );

      if (result.success) {
        // Vider le panier
        this.cartService.clearCart().subscribe({
          next: () => {
            // Rediriger vers la page de confirmation
            this.router.navigate(['/order-confirmation', result.orderId]);
          },
          error: (error) => {
            console.error('Error clearing cart:', error);
            // Rediriger quand même vers la confirmation
            this.router.navigate(['/order-confirmation', result.orderId]);
          }
        });
      } else {
        this.showErrorMessage(result.error || 'Erreur lors du traitement du paiement');
      }
    } catch (error) {
      this.showErrorMessage('Une erreur inattendue s\'est produite');
    } finally {
      this.isProcessing = false;
    }
  }

  ngOnDestroy(): void {
    if (this.errorTimeout) {
      clearTimeout(this.errorTimeout);
    }
  }

  showErrorMessage(message: string): void {
    this.error = message;
    if (this.errorTimeout) {
      clearTimeout(this.errorTimeout);
    }
    this.errorTimeout = setTimeout(() => {
      this.error = '';
    }, 2000);
  }




}