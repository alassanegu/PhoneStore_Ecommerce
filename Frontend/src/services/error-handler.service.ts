import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ErrorMessage {
  id: string;
  message: string;
  type: 'error' | 'warning' | 'info' | 'success';
  timestamp: Date;
  details?: any;
}

@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService {
  private errorsSubject = new BehaviorSubject<ErrorMessage[]>([]);
  public errors$ = this.errorsSubject.asObservable();

  constructor() {}

  // Ajouter une erreur
  addError(message: string, type: 'error' | 'warning' | 'info' | 'success' = 'error', details?: any) {
    const error: ErrorMessage = {
      id: this.generateId(),
      message,
      type,
      timestamp: new Date(),
      details
    };

    const currentErrors = this.errorsSubject.value;
    this.errorsSubject.next([...currentErrors, error]);

    // Auto-supprimer après 5 secondes pour les messages de succès et info
    if (type === 'success' || type === 'info') {
      setTimeout(() => this.removeError(error.id), 5000);
    }
    // Auto-supprimer après 10 secondes pour les erreurs et warnings
    else {
      setTimeout(() => this.removeError(error.id), 10000);
    }
  }

  // Supprimer une erreur
  removeError(id: string) {
    const currentErrors = this.errorsSubject.value;
    this.errorsSubject.next(currentErrors.filter(error => error.id !== id));
  }

  // Vider toutes les erreurs
  clearAll() {
    this.errorsSubject.next([]);
  }

  // Gérer les erreurs HTTP
  handleHttpError(error: any, context?: string): string {
    let errorMessage = 'Une erreur inattendue s\'est produite';
    
    if (error.error) {
      // Erreur avec message du serveur
      if (typeof error.error === 'string') {
        errorMessage = error.error;
      } else if (error.error.message) {
        errorMessage = error.error.message;
      } else if (error.error.error) {
        errorMessage = error.error.error;
      }
    } else if (error.message) {
      errorMessage = error.message;
    }

    // Messages spécifiques selon le code d'erreur
    switch (error.status) {
      case 400:
        errorMessage = 'Données invalides: ' + errorMessage;
        break;
      case 401:
        errorMessage = 'Non autorisé. Veuillez vous reconnecter.';
        break;
      case 403:
        errorMessage = 'Accès refusé. Vous n\'avez pas les permissions nécessaires.';
        break;
      case 404:
        errorMessage = 'Ressource non trouvée: ' + errorMessage;
        break;
      case 409:
        errorMessage = 'Conflit: ' + errorMessage;
        break;
      case 422:
        errorMessage = 'Données non valides: ' + errorMessage;
        break;
      case 500:
        errorMessage = 'Erreur serveur interne: ' + errorMessage;
        break;
      case 502:
        errorMessage = 'Serveur indisponible. Veuillez réessayer plus tard.';
        break;
      case 503:
        errorMessage = 'Service temporairement indisponible.';
        break;
      case 0:
        errorMessage = 'Impossible de contacter le serveur. Vérifiez votre connexion.';
        break;
    }

    // Ajouter le contexte si fourni
    if (context) {
      errorMessage = `${context}: ${errorMessage}`;
    }

    this.addError(errorMessage, 'error', {
      status: error.status,
      url: error.url,
      originalError: error
    });

    return errorMessage;
  }

  // Ajouter un message de succès
  addSuccess(message: string) {
    this.addError(message, 'success');
  }

  // Ajouter un message d'information
  addInfo(message: string) {
    this.addError(message, 'info');
  }

  // Ajouter un avertissement
  addWarning(message: string) {
    this.addError(message, 'warning');
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}