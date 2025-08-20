import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { AuthService } from './auth.service';
import { Phone, CreatePhoneRequest, UpdatePhoneRequest, PhoneResponse, Category, PhoneColor, BackendPhone, BackendCategory } from '../models';

@Injectable({
  providedIn: 'root'
})
export class PhoneService {
  private readonly apiUrl = 'http://localhost:3000/phones';
  private readonly categoriesApiUrl = 'http://localhost:3000/categories';

  // BehaviorSubjects pour gérer les données
  private phonesSubject = new BehaviorSubject<Phone[]>([]);
  private categoriesSubject = new BehaviorSubject<Category[]>([]);
  private filteredPhonesSubject = new BehaviorSubject<Phone[]>([]);

  // Observables publics
  public phones$ = this.phonesSubject.asObservable();
  public categories$ = this.categoriesSubject.asObservable();
  public filteredPhones$ = this.filteredPhonesSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {
    this.loadPhones();
    this.loadCategories();
  }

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

  // Récupérer tous les téléphones
  getPhones(): Observable<Phone[]> {
    return this.http.get<Phone[]>(this.apiUrl);
  }

  // Récupérer tous les téléphones avec pagination et filtres
  getAllPhones(options?: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    brand?: string;
  }): Observable<PhoneResponse> {
    let params = '';
    if (options) {
      const queryParams = [];
      if (options.page) queryParams.push(`page=${options.page}`);
      if (options.limit) queryParams.push(`limit=${options.limit}`);
      if (options.search) queryParams.push(`search=${encodeURIComponent(options.search)}`);
      if (options.category) queryParams.push(`category=${encodeURIComponent(options.category)}`);
      if (options.brand) queryParams.push(`brand=${encodeURIComponent(options.brand)}`);
      
      if (queryParams.length > 0) {
        params = '?' + queryParams.join('&');
      }
    }
    
    return this.http.get<PhoneResponse>(`${this.apiUrl}/phones${params}`);
  }

  // Récupérer un téléphone par ID
  getPhone(id: string): Observable<Phone> {
    return this.http.get<Phone>(`${this.apiUrl}/${id}`);
  }

  // Récupérer les téléphones par marque
  getPhonesByBrand(brand: string): Observable<Phone[]> {
    return this.http.get<Phone[]>(`${this.apiUrl}/brand/${brand}`);
  }

  // Créer un nouveau téléphone avec images
  createPhone(phoneData: CreatePhoneRequest, imageFile?: File, imageFiles?: File[]): Observable<Phone> {
    const formData = new FormData();
    
    // Ajouter les données du téléphone
    formData.append('name', phoneData.name);
    formData.append('brand', phoneData.brand);
    formData.append('categoryId', phoneData.categoryId);
    formData.append('price', phoneData.price.toString());
    formData.append('description', phoneData.description);
    formData.append('specifications', JSON.stringify(phoneData.specifications));
    formData.append('features', JSON.stringify(phoneData.features));
    formData.append('colors', JSON.stringify(phoneData.colors));
    formData.append('stockQuantity', phoneData.stockQuantity.toString());
    
    if (phoneData.originalPrice !== undefined && phoneData.originalPrice !== null) {
      formData.append('originalPrice', phoneData.originalPrice.toString());
    }
    if (phoneData.rating !== undefined && phoneData.rating !== null) {
      formData.append('rating', phoneData.rating.toString());
    }
    if (phoneData.reviews !== undefined && phoneData.reviews !== null) {
      formData.append('reviews', phoneData.reviews.toString());
    }
    if (phoneData.isFeatured !== undefined && phoneData.isFeatured !== null) {
      formData.append('isFeatured', phoneData.isFeatured.toString());
    }
    
    // Ajouter l'image principale si fournie
    if (imageFile) {
      formData.append('image', imageFile);
    }
    
    // Ajouter les images supplémentaires si fournies
    if (imageFiles && imageFiles.length > 0) {
      imageFiles.forEach((file, index) => {
        formData.append(`images`, file);
      });
    }
    
    return this.http.post<Phone>(this.apiUrl, formData, {
      headers: this.getAuthHeaders(false) // false pour ne pas inclure Content-Type avec FormData
    });
  }

  // Mettre à jour un téléphone avec images
  updatePhone(phoneData: UpdatePhoneRequest, imageFile?: File, imageFiles?: File[]): Observable<Phone> {
    const formData = new FormData();
    
    // Ajouter les données du téléphone
    if (phoneData.name) {
      formData.append('name', phoneData.name);
    }
    if (phoneData.brand) {
      formData.append('brand', phoneData.brand);
    }
    if (phoneData.categoryId) {
      formData.append('categoryId', phoneData.categoryId);
    }
    if (phoneData.price) {
      formData.append('price', phoneData.price.toString());
    }
    if (phoneData.originalPrice) {
      formData.append('originalPrice', phoneData.originalPrice.toString());
    }
    if (phoneData.description) {
      formData.append('description', phoneData.description);
    }
    if (phoneData.specifications) {
      formData.append('specifications', JSON.stringify(phoneData.specifications));
    }
    if (phoneData.features) {
      formData.append('features', JSON.stringify(phoneData.features));
    }
    if (phoneData.colors) {
      formData.append('colors', JSON.stringify(phoneData.colors));
    }
    if (phoneData.stockQuantity) {
      formData.append('stockQuantity', phoneData.stockQuantity.toString());
    }
    if (phoneData.rating) {
      formData.append('rating', phoneData.rating.toString());
    }
    if (phoneData.reviews) {
      formData.append('reviews', phoneData.reviews.toString());
    }
    if (phoneData.isFeatured !== undefined) {
      formData.append('isFeatured', phoneData.isFeatured.toString());
    }
    
    // Ajouter l'image principale si fournie
    if (imageFile) {
      formData.append('image', imageFile);
    }
    
    // Ajouter les images supplémentaires si fournies
    if (imageFiles && imageFiles.length > 0) {
      imageFiles.forEach((file, index) => {
        formData.append(`images`, file);
      });
    }
    
    return this.http.put<Phone>(`${this.apiUrl}/${phoneData.id}`, formData, {
      headers: this.getAuthHeaders(false) // false pour ne pas inclure Content-Type avec FormData
    });
  }

  // Supprimer un téléphone
  deletePhone(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  // Obtenir l'URL complète de l'image principale
  getImageUrl(imageName?: string): string {
    if (!imageName) {
      return '';
    }
    return `${this.apiUrl}/images/${imageName}`;
  }

  // Récupérer une image de téléphone
  getPhoneImage(filename: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/images/${filename}`, {
      responseType: 'blob'
    });
  }


  // Obtenir les URLs complètes des images multiples
  getImagesUrls(imageNames: string[]): string[] {
    return imageNames.map(imageName => this.getImageUrl(imageName));
  }

  // Valider le fichier d'image
  validateImageFile(file: File): { valid: boolean; error?: string } {
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];

    if (file.size > maxSize) {
      return { valid: false, error: 'La taille du fichier ne doit pas dépasser 5MB' };
    }

    if (!allowedTypes.includes(file.type)) {
      return { valid: false, error: 'Seuls les fichiers JPEG, PNG et GIF sont autorisés' };
    }

    return { valid: true };
  }

  // Valider plusieurs fichiers d'images
  validateImageFiles(files: File[]): { valid: boolean; errors?: string[] } {
    const errors: string[] = [];
    
    files.forEach((file, index) => {
      const validation = this.validateImageFile(file);
      if (!validation.valid && validation.error) {
        errors.push(`Image ${index + 1}: ${validation.error}`);
      }
    });
    
    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined
    };
  }

  // Méthodes migrées de product.service.ts
  private loadPhones(): void {
    this.http.get<BackendPhone[]>(this.apiUrl).subscribe({
      next: (backendPhones) => {
        const phones = backendPhones.map(phone => this.mapBackendPhoneToPhone(phone));
        this.phonesSubject.next(phones);
        this.filteredPhonesSubject.next(phones);
        this.updateCategoryProductCount();
      },
      error: (error) => {
        console.error('Erreur lors du chargement des téléphones:', error);
      }
    });
  }

  private loadCategories(): void {
    this.http.get<BackendCategory[]>(this.categoriesApiUrl).subscribe({
      next: (backendCategories) => {
        const categories = backendCategories.map(category => this.mapBackendCategoryToCategory(category));
        this.categoriesSubject.next(categories);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des catégories:', error);
      }
    });
  }

  private mapBackendPhoneToPhone(backendPhone: BackendPhone): Phone {
    return {
      id: backendPhone.id,
      name: backendPhone.name,
      brand: backendPhone.brand,
      categoryId: backendPhone.category || '',
      price: backendPhone.price,
      originalPrice: backendPhone.originalPrice,
      description: backendPhone.description,
      image: this.fixImagePath(backendPhone.image),
      images: backendPhone.images?.map(img => this.fixImagePath(img)) || [],
      category: backendPhone.category ? { name: backendPhone.category } : undefined,
      specifications: backendPhone.specifications || {},
      features: backendPhone.features || [],
      colors: backendPhone.colors || [],
      stockQuantity: backendPhone.stockQuantity || 0,
      rating: backendPhone.rating,
      reviews: backendPhone.reviews,
      isFeatured: backendPhone.isFeatured || false,
      createdAt: backendPhone.createdAt ? new Date(backendPhone.createdAt) : new Date(),
      updatedAt: backendPhone.updatedAt ? new Date(backendPhone.updatedAt) : new Date()
    };
  }

  private mapBackendCategoryToCategory(backendCategory: BackendCategory): Category {
    return {
      id: backendCategory.id,
      name: backendCategory.name,
      description: backendCategory.description,
      productCount: backendCategory.productCount || 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  private fixImagePath(imagePath?: string): string {
    if (!imagePath) return '';
    if (imagePath.startsWith('http')) return imagePath;
    return imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  }

  // Méthodes publiques pour récupérer les téléphones
  getAllPhonesFromSubject(): Observable<Phone[]> {
    return this.phones$;
  }

  getPhoneById(id: string): Phone | undefined {
    return this.phonesSubject.value.find(phone => phone.id === id);
  }

  getFeaturedPhones(): Phone[] {
    return this.phonesSubject.value.filter(phone => phone.isFeatured);
  }

  getPhonesByCategory(categoryName: string): Phone[] {
    return this.phonesSubject.value.filter(phone => 
      phone.category?.name.toLowerCase() === categoryName.toLowerCase()
    );
  }

  searchPhones(query: string): void {
    const filtered = this.phonesSubject.value.filter(phone => 
      phone.name.toLowerCase().includes(query.toLowerCase()) ||
      phone.brand.toLowerCase().includes(query.toLowerCase()) ||
      phone.description.toLowerCase().includes(query.toLowerCase())
    );
    this.filteredPhonesSubject.next(filtered);
  }

  filterByCategory(category: string): void {
    if (category === 'all') {
      this.filteredPhonesSubject.next(this.phonesSubject.value);
    } else {
      const filtered = this.phonesSubject.value.filter(phone => 
        phone.category?.name && phone.category.name.toLowerCase() === category.toLowerCase()
      );
      this.filteredPhonesSubject.next(filtered);
    }
  }

  getCategories(): string[] {
    const phones = this.phonesSubject.value;
    const categories = phones.map(phone => phone.category?.name).filter(Boolean) as string[];
    return Array.from(new Set(categories));
  }

  getAllCategories(): Observable<Category[]> {
    return this.categories$;
  }

  getCategoryById(id: string): Category | undefined {
    return this.categoriesSubject.value.find(category => category.id === id);
  }

  getPhoneColors(phoneId: string): PhoneColor[] | undefined {
    const phone = this.phonesSubject.value.find(p => p.id === phoneId);
    return phone?.colors.map(color => ({
      name: color.name,
      code: color.code,
      stockQuantity: color.stockQuantity
    }));
  }

  isPhoneInStock(phoneId: string): boolean {
    const phone = this.phonesSubject.value.find(p => p.id === phoneId);
    return phone ? phone.stockQuantity > 0 : false;
  }

  getPhoneStockQuantity(phoneId: string): number {
    const phone = this.phonesSubject.value.find(p => p.id === phoneId);
    return phone?.stockQuantity || 0;
  }

  refreshPhones(): void {
    this.loadPhones();
  }

  refreshCategories(): void {
    this.loadCategories();
  }

  updateCategoryProductCount(): void {
    const phones = this.phonesSubject.value;
    const categories = this.categoriesSubject.value;
    
    categories.forEach(category => {
      const count = phones.filter(phone => phone.category?.name === category.name).length;
      category.productCount = count;
    });
    
    this.categoriesSubject.next([...categories]);
  }
}