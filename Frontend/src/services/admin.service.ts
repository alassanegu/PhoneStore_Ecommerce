import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AuthService } from './auth.service';
import {
  User,
  Phone,
  Category,
  Order,
  OrderItem
} from '../models';
import {
  DashboardStats,
  SalesAnalytics,
  ProductAnalytics,
  UserAnalytics,
  AdminUsersResponse,
  AdminProductsResponse
} from '../models/admin.interface';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private readonly API_URL = 'http://localhost:3000/admin';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getAuthHeaders(includeContentType: boolean = true): HttpHeaders {
    const token = this.authService.getToken();
    let headers = new HttpHeaders();
    
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    
    if (includeContentType) {
      headers = headers.set('Content-Type', 'application/json');
    }
    
    return headers;
  }

  // Dashboard
  getDashboard(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.API_URL}/dashboard`, {
      headers: this.getAuthHeaders()
    });
  }

  // Users Management
  getUsers(): Observable<User[]> {
    return this.http.get<{users: User[], total: number, page: number, limit: number, totalPages: number}>(`${this.API_URL}/users`, {
      headers: this.getAuthHeaders()
    }).pipe(
      map(response => response.users)
    );
  }

  getAllUsers(options: {
    page: number;
    limit: number;
    search?: string;
    role?: string;
  }): Observable<AdminUsersResponse> {
    const params: any = {
      page: options.page.toString(),
      limit: options.limit.toString()
    };
    
    if (options.search) {
      params.search = options.search;
    }
    
    if (options.role) {
      params.role = options.role;
    }
    
    return this.http.get<AdminUsersResponse>(`${this.API_URL}/users`, {
      headers: this.getAuthHeaders(),
      params
    });
  }

  getUser(id: string): Observable<User> {
    return this.http.get<User>(`${this.API_URL}/users/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  createUser(userData: Partial<User>): Observable<User> {
    return this.http.post<User>(`${this.API_URL}/users`, userData, {
      headers: this.getAuthHeaders()
    });
  }

  updateUser(id: string, userData: Partial<User>) {
    return this.http.patch<User>(`${this.API_URL}/users/${id}`, userData, {
      headers: this.getAuthHeaders()
    });
  }

  updateUserRole(id: string, role: string): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.API_URL}/users/${id}/role`, { role }, {
      headers: this.getAuthHeaders()
    });
  }

  deleteUser(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API_URL}/users/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  // Products Management
  getProducts(): Observable<Phone[]> {
    return this.http.get<Phone[]>(`${this.API_URL}/products`, {
      headers: this.getAuthHeaders()
    });
  }

  getAllProducts(options: {
    page: number;
    limit: number;
    search?: string;
    category?: string;
    brand?: string;
  }): Observable<AdminProductsResponse> {
    let params: any = {
      page: options.page.toString(),
      limit: options.limit.toString()
    };

    if (options.search) {
      params.search = options.search;
    }

    if (options.category) {
      params.category = options.category;
    }

    if (options.brand) {
      params.brand = options.brand;
    }

    return this.http.get<AdminProductsResponse>(`${this.API_URL}/products`, {
      headers: this.getAuthHeaders(),
      params
    });
  }

  getProduct(id: string): Observable<Phone> {
    return this.http.get<Phone>(`${this.API_URL}/products/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  createProduct(productData: Partial<Phone>): Observable<Phone> {
    return this.http.post<Phone>(`${this.API_URL}/products`, productData, {
      headers: this.getAuthHeaders()
    });
  }

  updateProduct(id: string, productData: Partial<Phone>): Observable<Phone> {
    return this.http.patch<Phone>(`${this.API_URL}/products/${id}`, productData, {
      headers: this.getAuthHeaders()
    });
  }

  deleteProduct(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API_URL}/products/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  toggleProductFeatured(id: string, isFeatured: boolean): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.API_URL}/products/${id}/featured`, 
      { isFeatured }, 
      { headers: this.getAuthHeaders() }
    );
  }

  // Categories Management
  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.API_URL}/categories`, {
      headers: this.getAuthHeaders()
    });
  }

  getCategory(id: string): Observable<Category> {
    return this.http.get<Category>(`${this.API_URL}/categories/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  createCategory(categoryData: Partial<Category>, imageFile?: File): Observable<Category> {
    const formData = new FormData();
    
    if (categoryData.name) {
      formData.append('name', categoryData.name);
    }
    
    if (categoryData.description) {
      formData.append('description', categoryData.description);
    }
    
    if (imageFile) {
      formData.append('image', imageFile);
    }
    
    return this.http.post<Category>(`${this.API_URL}/categories`, formData, {
      headers: this.getAuthHeaders(false) // false pour ne pas inclure Content-Type
    });
  }

  updateCategory(id: string, categoryData: Partial<Category>, imageFile?: File): Observable<Category> {
    const formData = new FormData();
    
    if (categoryData.name) {
      formData.append('name', categoryData.name);
    }
    
    if (categoryData.description) {
      formData.append('description', categoryData.description);
    }
    
    if (imageFile) {
      formData.append('image', imageFile);
    }
    
    return this.http.patch<Category>(`${this.API_URL}/categories/${id}`, formData, {
      headers: this.getAuthHeaders(false) // false pour ne pas inclure Content-Type
    });
  }

  deleteCategory(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API_URL}/categories/${id}`, {
      headers: this.getAuthHeaders()
    });
  }



  // Orders Management
  getOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.API_URL}/orders`, {
      headers: this.getAuthHeaders()
    });
  }

  getOrder(id: string): Observable<Order> {
    return this.http.get<Order>(`${this.API_URL}/orders/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  updateOrderStatus(id: string, status: string): Observable<Order> {
    return this.http.patch<Order>(`${this.API_URL}/orders/${id}/status`, { status }, {
      headers: this.getAuthHeaders()
    });
  }

  deleteOrder(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API_URL}/orders/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  // Analytics
  getSalesAnalytics(): Observable<SalesAnalytics> {
    return this.http.get<SalesAnalytics>(`${this.API_URL}/analytics/sales`, {
      headers: this.getAuthHeaders()
    });
  }

  getProductAnalytics(): Observable<ProductAnalytics> {
    return this.http.get<ProductAnalytics>(`${this.API_URL}/analytics/products`, {
      headers: this.getAuthHeaders()
    });
  }

  getUserAnalytics(): Observable<UserAnalytics> {
    return this.http.get<UserAnalytics>(`${this.API_URL}/analytics/users`, {
      headers: this.getAuthHeaders()
    });
  }
}