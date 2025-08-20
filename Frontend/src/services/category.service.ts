import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Category, CreateCategoryRequest, UpdateCategoryRequest } from '../models';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private apiUrl = 'http://localhost:3000/categories';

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

  // Récupérer toutes les catégories
  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(this.apiUrl);
  }

  // Récupérer une catégorie par ID
  getCategory(id: string): Observable<Category> {
    return this.http.get<Category>(`${this.apiUrl}/${id}`);
  }

  // Créer une nouvelle catégorie avec image
  createCategory(categoryData: CreateCategoryRequest, imageFile?: File): Observable<Category> {
    const formData = new FormData();
    
    // Ajouter les données de la catégorie
    formData.append('name', categoryData.name);
    if (categoryData.description) {
      formData.append('description', categoryData.description);
    }
    
    // Ajouter l'image si fournie
    if (imageFile) {
      formData.append('image', imageFile);
    }
    
    return this.http.post<Category>(this.apiUrl, formData, {
      headers: this.getAuthHeaders(false) // false pour ne pas inclure Content-Type avec FormData
    });
  }

  // Mettre à jour une catégorie avec image optionnelle
  updateCategory(id: string, categoryData: UpdateCategoryRequest, imageFile?: File): Observable<Category> {
    const formData = new FormData();
    
    // Ajouter les données de mise à jour
    if (categoryData.name) {
      formData.append('name', categoryData.name);
    }
    if (categoryData.description !== undefined) {
      formData.append('description', categoryData.description);
    }
    
    // Ajouter l'image si fournie
    if (imageFile) {
      formData.append('image', imageFile);
    }
    
    return this.http.patch<Category>(`${this.apiUrl}/${id}`, formData, {
      headers: this.getAuthHeaders(false) // false pour ne pas inclure Content-Type avec FormData
    });
  }

  // Supprimer une catégorie
  deleteCategory(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  // Obtenir l'URL complète de l'image
  getImageUrl(imageName?: string): string {
    if (!imageName) {
      return '';
    }
    return `${this.apiUrl}/images/${imageName}`;
  }

  // Valider le fichier image
  validateImageFile(file: File): { valid: boolean; error?: string } {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    const maxSize = 5 * 1024 * 1024; // 5MB
    
    if (!allowedTypes.includes(file.type)) {
      return {
        valid: false,
        error: 'Seuls les fichiers JPEG, PNG et GIF sont autorisés.'
      };
    }
    
    if (file.size > maxSize) {
      return {
        valid: false,
        error: 'La taille du fichier ne doit pas dépasser 5MB.'
      };
    }
    
    return { valid: true };
  }
}