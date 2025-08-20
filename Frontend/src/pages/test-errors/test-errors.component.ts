import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ErrorHandlerService } from '../../services/error-handler.service';

@Component({
  selector: 'app-test-errors',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container mx-auto px-4 py-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-8">Test du système de gestion des erreurs</h1>
      
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <!-- Test erreur 404 -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h3 class="text-lg font-semibold mb-4">Erreur 404</h3>
          <p class="text-gray-600 mb-4">Teste une requête vers une ressource inexistante</p>
          <button 
            (click)="test404Error()"
            class="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded transition-colors"
          >
            Déclencher erreur 404
          </button>
        </div>

        <!-- Test erreur 500 -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h3 class="text-lg font-semibold mb-4">Erreur 500</h3>
          <p class="text-gray-600 mb-4">Teste une erreur serveur interne</p>
          <button 
            (click)="test500Error()"
            class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition-colors"
          >
            Déclencher erreur 500
          </button>
        </div>

        <!-- Test erreur réseau -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h3 class="text-lg font-semibold mb-4">Erreur réseau</h3>
          <p class="text-gray-600 mb-4">Teste une erreur de connexion</p>
          <button 
            (click)="testNetworkError()"
            class="bg-red-700 hover:bg-red-800 text-white px-4 py-2 rounded transition-colors"
          >
            Déclencher erreur réseau
          </button>
        </div>

        <!-- Test message de succès -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h3 class="text-lg font-semibold mb-4">Message de succès</h3>
          <p class="text-gray-600 mb-4">Teste l'affichage d'un message de succès</p>
          <button 
            (click)="testSuccessMessage()"
            class="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded transition-colors"
          >
            Afficher succès
          </button>
        </div>

        <!-- Test message d'information -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h3 class="text-lg font-semibold mb-4">Message d'information</h3>
          <p class="text-gray-600 mb-4">Teste l'affichage d'un message d'information</p>
          <button 
            (click)="testInfoMessage()"
            class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition-colors"
          >
            Afficher info
          </button>
        </div>

        <!-- Test avertissement -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h3 class="text-lg font-semibold mb-4">Message d'avertissement</h3>
          <p class="text-gray-600 mb-4">Teste l'affichage d'un avertissement</p>
          <button 
            (click)="testWarningMessage()"
            class="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded transition-colors"
          >
            Afficher avertissement
          </button>
        </div>

        <!-- Test erreur 401 -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h3 class="text-lg font-semibold mb-4">Erreur 401</h3>
          <p class="text-gray-600 mb-4">Teste une erreur d'authentification</p>
          <button 
            (click)="test401Error()"
            class="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded transition-colors"
          >
            Déclencher erreur 401
          </button>
        </div>

        <!-- Test erreur 403 -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h3 class="text-lg font-semibold mb-4">Erreur 403</h3>
          <p class="text-gray-600 mb-4">Teste une erreur d'autorisation</p>
          <button 
            (click)="test403Error()"
            class="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded transition-colors"
          >
            Déclencher erreur 403
          </button>
        </div>

        <!-- Effacer toutes les erreurs -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h3 class="text-lg font-semibold mb-4">Effacer les erreurs</h3>
          <p class="text-gray-600 mb-4">Efface toutes les notifications affichées</p>
          <button 
            (click)="clearAllErrors()"
            class="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition-colors"
          >
            Effacer tout
          </button>
        </div>
      </div>

      <div class="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 class="text-lg font-semibold text-blue-900 mb-2">
          <i class="fas fa-info-circle mr-2"></i>
          Instructions
        </h3>
        <ul class="text-blue-800 space-y-2">
          <li>• Cliquez sur les boutons pour tester différents types d'erreurs</li>
          <li>• Les notifications apparaîtront en haut à droite de l'écran</li>
          <li>• Les erreurs disparaissent automatiquement après 10 secondes</li>
          <li>• Les messages de succès et d'info disparaissent après 5 secondes</li>
          <li>• Vous pouvez fermer manuellement chaque notification</li>
          <li>• Le bouton "Effacer tout" supprime toutes les notifications</li>
        </ul>
      </div>
    </div>
  `
})
export class TestErrorsComponent {
  constructor(
    private http: HttpClient,
    private errorHandler: ErrorHandlerService
  ) {}

  test404Error() {
    this.http.get('http://localhost:3000/api/nonexistent-endpoint').subscribe({
      next: () => {},
      error: () => {} // L'intercepteur gère automatiquement l'erreur
    });
  }

  test500Error() {
    // Simuler une erreur 500 en appelant un endpoint qui pourrait échouer
    this.http.post('http://localhost:3000/api/admin/products', { invalid: 'data' }).subscribe({
      next: () => {},
      error: () => {} // L'intercepteur gère automatiquement l'erreur
    });
  }

  testNetworkError() {
    // Tenter de se connecter à un serveur inexistant
    this.http.get('http://nonexistent-server:9999/api/test').subscribe({
      next: () => {},
      error: () => {} // L'intercepteur gère automatiquement l'erreur
    });
  }

  test401Error() {
    // Tenter d'accéder à un endpoint admin sans authentification
    this.http.get('http://localhost:3000/api/admin/dashboard').subscribe({
      next: () => {},
      error: () => {} // L'intercepteur gère automatiquement l'erreur
    });
  }

  test403Error() {
    // Simuler une erreur 403
    this.http.delete('http://localhost:3000/api/admin/users/forbidden').subscribe({
      next: () => {},
      error: () => {} // L'intercepteur gère automatiquement l'erreur
    });
  }

  testSuccessMessage() {
    this.errorHandler.addSuccess('Opération réussie ! Votre action a été effectuée avec succès.');
  }

  testInfoMessage() {
    this.errorHandler.addInfo('Information : Cette fonctionnalité sera bientôt disponible.');
  }

  testWarningMessage() {
    this.errorHandler.addWarning('Attention : Veuillez vérifier vos données avant de continuer.');
  }

  clearAllErrors() {
    this.errorHandler.clearAll();
  }
}