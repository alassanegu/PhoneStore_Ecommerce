import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ErrorHandlerService } from '../services/error-handler.service';
import { Router } from '@angular/router';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(
    private errorHandler: ErrorHandlerService,
    private router: Router
  ) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        // Déterminer le contexte basé sur l'URL
        let context = this.getContextFromUrl(request.url);
        
        // Gérer l'erreur via le service
        this.errorHandler.handleHttpError(error, context);
        
        // Redirection pour certaines erreurs
        if (error.status === 401) {
          // Rediriger vers la page de connexion pour les erreurs 401
          this.router.navigate(['/auth/login']);
        }
        
        // Propager l'erreur pour que les composants puissent encore la traiter si nécessaire
        return throwError(() => error);
      })
    );
  }

  private getContextFromUrl(url: string): string {
    if (url.includes('/api/admin/users')) {
      return 'Gestion des utilisateurs';
    } else if (url.includes('/api/admin/products')) {
      return 'Gestion des produits';
    } else if (url.includes('/api/admin/orders')) {
      return 'Gestion des commandes';
    } else if (url.includes('/api/admin/messages')) {
      return 'Gestion des messages';
    } else if (url.includes('/api/admin/categories')) {
      return 'Gestion des catégories';
    } else if (url.includes('/api/admin/dashboard')) {
      return 'Tableau de bord';
    } else if (url.includes('/api/admin/analytics')) {
      return 'Analytics';
    } else if (url.includes('/api/auth')) {
      return 'Authentification';
    } else if (url.includes('/api/cart')) {
      return 'Panier';
    } else if (url.includes('/api/products')) {
      return 'Produits';
    } else if (url.includes('/api/orders')) {
      return 'Commandes';
    } else if (url.includes('/api/contact')) {
      return 'Contact';
    }
    return 'Application';
  }
}