import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { User, UserRole, AuthResponse } from '../models';

interface BackendUser {
  id: string;
  userName: string;
  email: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  role: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = 'http://localhost:3000';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  private isLoggedInSubject = new BehaviorSubject<boolean>(false);
  private tokenSubject = new BehaviorSubject<string | null>(null);

  currentUser$ = this.currentUserSubject.asObservable();
  isLoggedIn$ = this.isLoggedInSubject.asObservable();
  token$ = this.tokenSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadUserFromStorage();
  }

  login(email: string, password: string): Observable<boolean> {
    const loginData = {
      email: email,
      userPassword: password
    };

    return this.http.post<AuthResponse>(`${this.API_URL}/auth/login`, loginData)
      .pipe(
        map(response => {
          if (response.access_token) {
            this.setToken(response.access_token);
            this.fetchUserProfile();
            return true;
          }
          return false;
        }),
        catchError(error => {
          console.error('Login error:', error);
          return throwError(() => error);
        })
      );
  }

  register(userName: string, email: string, password: string): Observable<boolean> {
    const registerData = {
      userName: userName,
      email: email,
      userPassword: password
    };

    return this.http.post<AuthResponse>(`${this.API_URL}/auth/register`, registerData)
      .pipe(
        map(response => {
          if (response.access_token) {
            this.setToken(response.access_token);
            this.fetchUserProfile();
            return true;
          }
          return false;
        }),
        catchError(error => {
          console.error('Register error:', error);
          return throwError(() => error);
        })
      );
  }

  logout(): void {
    this.currentUserSubject.next(null);
    this.isLoggedInSubject.next(false);
    this.tokenSubject.next(null);
    localStorage.removeItem('currentUser');
    localStorage.removeItem('access_token');
  }

  getToken(): string | null {
    return this.tokenSubject.value || localStorage.getItem('access_token');
  }

  getAuthHeaders(): HttpHeaders {
    const token = this.getToken();
    return new HttpHeaders({
      'Authorization': token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json'
    });
  }

  private setToken(token: string): void {
    this.tokenSubject.next(token);
    localStorage.setItem('access_token', token);
  }

  private fetchUserProfile(): void {
    const headers = this.getAuthHeaders();
    this.http.get<BackendUser>(`${this.API_URL}/auth`, { headers })
      .pipe(
        catchError(error => {
          console.error('Error fetching user profile:', error);
          return throwError(() => error);
        })
      )
      .subscribe(backendUser => {
        const user: User = {
          id: backendUser.id,
          userName: backendUser.userName,
          email: backendUser.email,
          firstName: backendUser.firstName || '',
          lastName: backendUser.lastName || '',
          avatar: backendUser.avatar || '',
          role: backendUser.role as UserRole,
        };
        this.setCurrentUser(user);
        console.log('User profile:', user);
      });
  }

  private setCurrentUser(user: User): void {
    this.currentUserSubject.next(user);
    this.isLoggedInSubject.next(true);
    localStorage.setItem('currentUser', JSON.stringify(user));
  }

  private loadUserFromStorage(): void {
    const savedUser = localStorage.getItem('currentUser');
    const savedToken = localStorage.getItem('access_token');
    
    if (savedUser && savedToken) {
      const user = JSON.parse(savedUser);
      this.currentUserSubject.next(user);
      this.isLoggedInSubject.next(true);
      this.tokenSubject.next(savedToken);
    }
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return this.isLoggedInSubject.value && !!this.getToken();
  }
}