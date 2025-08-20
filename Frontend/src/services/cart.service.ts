import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { map, catchError } from 'rxjs/operators';
import { 
  CartItem, 
  CartItemData, 
  BackendCart, 
  BackendCartItem,
  AddToCartRequest,
  UpdateCartItemRequest
} from '../models';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly API_URL = 'http://localhost:3000';
  private cartItems: CartItem[] = [];
  private cartSubject = new BehaviorSubject<CartItem[]>([]);
  private cartCountSubject = new BehaviorSubject<number>(0);

  cart$ = this.cartSubject.asObservable();
  cartCount$ = this.cartCountSubject.asObservable();

  constructor(private http: HttpClient, private authService: AuthService) {
    this.authService.isLoggedIn$.subscribe(isLoggedIn => {
      if (isLoggedIn) {
        this.loadCartFromBackend();
      } else {
        this.clearCart();
      }
    });
  }

  private loadCartFromBackend(): void {
    if (!this.authService.isAuthenticated()) {
      return;
    }

    const headers = this.authService.getAuthHeaders();
    this.http.get<BackendCart>(`${this.API_URL}/cart`, { headers })
      .pipe(
        catchError(error => {
          console.error('Error loading cart:', error);
          return throwError(() => error);
        })
      )
      .subscribe(backendCart => {
        this.cartItems = backendCart.items.map(this.mapBackendCartItemToCartItem);
        this.updateCartSubjects();
      });
  }

  private mapBackendCartItemToCartItem(backendItem: BackendCartItem): CartItem {
    return {
      id: backendItem.id, // Backend cart item ID
      phone: {
        id: backendItem.phone.id,
        name: backendItem.phone.name,
        price: backendItem.phone.price,
        image: backendItem.phone.image,
        color: backendItem.selectedColor
      },
      quantity: backendItem.quantity
    };
  }

  addToCart(itemData: CartItemData): Observable<any> {
    if (!this.authService.isAuthenticated()) {
      return throwError(() => new Error('User not authenticated'));
    }

    const headers = this.authService.getAuthHeaders();
    return this.http.post(`${this.API_URL}/cart/add`, itemData, { headers })
      .pipe(
        catchError(error => {
          console.error('Error adding to cart:', error);
          return throwError(() => error);
        }),
        map(response => {
          this.loadCartFromBackend();
          return response;
        })
      );
  }

  removeFromCart(itemId: string): Observable<any> {
    if (!this.authService.isAuthenticated()) {
      return throwError(() => new Error('User not authenticated'));
    }

    const headers = this.authService.getAuthHeaders();
    return this.http.delete(`${this.API_URL}/cart/item/${itemId}`, { headers })
      .pipe(
        catchError(error => {
          console.error('Error removing from cart:', error);
          return throwError(() => error);
        }),
        map(response => {
          this.loadCartFromBackend();
          return response;
        })
      );
  }

  updateQuantity(itemId: string, quantity: number): Observable<any> {
    if (!this.authService.isAuthenticated()) {
      return throwError(() => new Error('User not authenticated'));
    }

    const headers = this.authService.getAuthHeaders();
    const updateData = { quantity };
    
    return this.http.patch(`${this.API_URL}/cart/item/${itemId}`, updateData, { headers })
      .pipe(
        catchError(error => {
          console.error('Error updating cart item:', error);
          return throwError(() => error);
        }),
        map(response => {
          this.loadCartFromBackend();
          return response;
        })
      );
  }

  getCartItems(): CartItem[] {
    return this.cartItems;
  }

  getCartTotal(): Observable<number> {
    if (!this.authService.isAuthenticated()) {
      return throwError(() => new Error('User not authenticated'));
    }

    const headers = this.authService.getAuthHeaders();
    return this.http.get<{ total: number }>(`${this.API_URL}/cart/total`, { headers })
      .pipe(
        map(response => response.total),
        catchError(error => {
          console.error('Error getting cart total:', error);
          return throwError(() => error);
        })
      );
  }

  get cartTotal$(): Observable<number> {
    return this.getCartTotal();
  }

  getCartCount(): number {
    return this.cartItems.reduce((count, item) => count + item.quantity, 0);
  }

  clearCart(): Observable<any> {
    if (!this.authService.isAuthenticated()) {
      this.cartItems = [];
      this.updateCartSubjects();
      return throwError(() => new Error('User not authenticated'));
    }

    const headers = this.authService.getAuthHeaders();
    return this.http.delete(`${this.API_URL}/cart/clear`, { headers })
      .pipe(
        catchError(error => {
          console.error('Error clearing cart:', error);
          return throwError(() => error);
        }),
        map(response => {
          this.cartItems = [];
          this.updateCartSubjects();
          return response;
        })
      );
  }

  private updateCartSubjects(): void {
    this.cartSubject.next([...this.cartItems]);
    this.cartCountSubject.next(this.getCartCount());
  }
}