import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { User, UpdateUserRequest } from '../models';

export interface CreateUserRequest {
  userName: string;
  email: string;
  userPassword: string;
  firstName?: string;
  lastName?: string;
  role?: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly apiUrl = 'http://localhost:3000/users';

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

  // Récupérer tous les utilisateurs
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl, {
      headers: this.getAuthHeaders()
    });
  }

  // Récupérer un utilisateur par ID
  getUser(id: string): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  // Créer un nouvel utilisateur avec avatar
  createUser(userData: CreateUserRequest, avatarFile?: File): Observable<User> {
    const formData = new FormData();
    
    // Ajouter les données de l'utilisateur
    formData.append('userName', userData.userName);
    formData.append('email', userData.email);
    formData.append('userPassword', userData.userPassword);
    
    if (userData.firstName) {
      formData.append('firstName', userData.firstName);
    }
    if (userData.lastName) {
      formData.append('lastName', userData.lastName);
    }
    if (userData.role) {
      formData.append('role', userData.role);
    }
    
    // Ajouter l'avatar si fourni
    if (avatarFile) {
      formData.append('avatar', avatarFile);
    }
    
    return this.http.post<User>(`${this.apiUrl}/createUser`, formData, {
      headers: this.getAuthHeaders(false) // false pour ne pas inclure Content-Type avec FormData
    });
  }

  // Mettre à jour un utilisateur avec avatar
  updateUser(id: string, userData: UpdateUserRequest, avatarFile?: File): Observable<User> {
    const formData = new FormData();
    
    // Ajouter les données de l'utilisateur
    // formData.append('id', userData.id);
    
    if (userData.userName) {
      formData.append('userName', userData.userName);
    }
    if (userData.email) {
      formData.append('email', userData.email);
    }
    if (userData.firstName) {
      formData.append('firstName', userData.firstName);
    }
    if (userData.lastName) {
      formData.append('lastName', userData.lastName);
    }
    if (userData.role) {
      formData.append('role', userData.role);
    }
    
    // Ajouter l'avatar si fourni
    if (avatarFile) {
      formData.append('avatar', avatarFile);
    }
    
    return this.http.patch<User>(`${this.apiUrl}/update/${id}`, formData, {
      headers: this.getAuthHeaders(false) // false pour ne pas inclure Content-Type avec FormData
    });
  }

  // Supprimer un utilisateur
  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/delete/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  // Obtenir l'URL complète de l'avatar
  getAvatarUrl(avatarName?: string): string {
    if (!avatarName) {
      return '';
    }
    return `${this.apiUrl}/images/${avatarName}`;
  }

  // Valider le fichier d'avatar
  validateAvatarFile(file: File): { valid: boolean; error?: string } {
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
}