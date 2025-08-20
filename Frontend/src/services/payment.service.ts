import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { PaymentMethod, BillingAddress, CardDetails, Order, OrderItem, OrderStatus, PaymentResult, CartItem } from '../models';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private ordersSubject = new BehaviorSubject<Order[]>([]);
  orders$ = this.ordersSubject.asObservable();

  private paymentMethods: PaymentMethod[] = [
    {
      id: '1',
      type: 'card',
      name: 'Carte bancaire',
      icon: '💳',
      isDefault: true
    },
    {
      id: '2',
      type: 'paypal',
      name: 'PayPal',
      icon: '🅿️'
    },
    {
      id: '3',
      type: 'apple_pay',
      name: 'Apple Pay',
      icon: '🍎'
    },
    {
      id: '4',
      type: 'google_pay',
      name: 'Google Pay',
      icon: '🔵'
    }
  ];

  constructor() {
    this.loadOrdersFromStorage();
  }

  getPaymentMethods(): PaymentMethod[] {
    return this.paymentMethods;
  }

  calculateTax(subtotal: number): number {
    return Math.round(subtotal * 0.20 * 100) / 100; // TVA 20%
  }

  calculateShipping(subtotal: number): number {
    return subtotal >= 50 ? 0 : 5.99; // Livraison gratuite à partir de 50€
  }

  validateCardNumber(cardNumber: string): boolean {
    // Algorithme de Luhn simplifié
    const cleaned = cardNumber.replace(/\s/g, '');
    if (cleaned.length < 13 || cleaned.length > 19) return false;
    
    let sum = 0;
    let isEven = false;
    
    for (let i = cleaned.length - 1; i >= 0; i--) {
      let digit = parseInt(cleaned[i]);
      
      if (isEven) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      
      sum += digit;
      isEven = !isEven;
    }
    
    return sum % 10 === 0;
  }

  validateExpiryDate(month: string, year: string): boolean {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    
    const expMonth = parseInt(month);
    const expYear = parseInt(year);
    
    if (expMonth < 1 || expMonth > 12) return false;
    if (expYear < currentYear) return false;
    if (expYear === currentYear && expMonth < currentMonth) return false;
    
    return true;
  }

  async processPayment(
    cartItems: CartItem[],
    billingAddress: BillingAddress,
    paymentMethod: PaymentMethod,
    cardDetails?: CardDetails
  ): Promise<PaymentResult> {
    return new Promise((resolve) => {
      // Simulation d'un appel API de paiement
      setTimeout(() => {
        // Validation des données de carte si nécessaire
        if (paymentMethod.type === 'card' && cardDetails) {
          if (!this.validateCardNumber(cardDetails.cardNumber)) {
            resolve({ success: false, error: 'Numéro de carte invalide' });
            return;
          }
          
          if (!this.validateExpiryDate(cardDetails.expiryMonth, cardDetails.expiryYear)) {
            resolve({ success: false, error: 'Date d\'expiration invalide' });
            return;
          }
          
          if (cardDetails.cvv.length < 3) {
            resolve({ success: false, error: 'Code CVV invalide' });
            return;
          }
        }

        // Calcul des totaux
        const subtotal = cartItems.reduce((total, item) => total + (item.phone.price * item.quantity), 0);
        const shipping = this.calculateShipping(subtotal);
        const tax = this.calculateTax(subtotal);
        const total = subtotal + shipping + tax;

        // Création de la commande
        const orderId = Date.now().toString();
        const orderItems: OrderItem[] = cartItems.map(item => ({
          id: `${orderId}_${item.id}`,
          orderId: orderId,
          phoneId: item.phoneId || item.phone.id,
          quantity: item.quantity,
          price: item.unitPrice || item.phone.price,
          selectedColor: item.selectedColor,
          createdAt: new Date(),
          updatedAt: new Date()
        }));

        const order: Order = {
          id: orderId,
          userId: '1', // À remplacer par l'ID utilisateur réel
          items: orderItems,
          subtotal,
          shipping,
          tax,
          totalAmount: total,
          billingAddress,
          paymentMethod,
          status: OrderStatus.PROCESSING,
          createdAt: new Date(),
          updatedAt: new Date(),
          estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 jours
        };

        // Sauvegarde de la commande
        this.saveOrder(order);

        resolve({
          success: true,
          orderId: order.id,
          transactionId: `txn_${Date.now()}`
        });
      }, 2000); // Simulation d'un délai de traitement
    });
  }

  private saveOrder(order: Order): void {
    const currentOrders = this.ordersSubject.value;
    const updatedOrders = [order, ...currentOrders];
    this.ordersSubject.next(updatedOrders);
    localStorage.setItem('orders', JSON.stringify(updatedOrders));
  }

  private loadOrdersFromStorage(): void {
    const savedOrders = localStorage.getItem('orders');
    if (savedOrders) {
      const orders = JSON.parse(savedOrders);
      this.ordersSubject.next(orders);
    }
  }

  getOrderById(orderId: string): Order | undefined {
    return this.ordersSubject.value.find(order => order.id === orderId);
  }

  getUserOrders(userId: string): Order[] {
    return this.ordersSubject.value.filter(order => order.userId === userId);
  }
}