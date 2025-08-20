import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div class="sm:mx-auto sm:w-full sm:max-w-md">
        <div class="flex justify-center">
          <div class="w-12 h-12 bg-primary-500 rounded-lg flex items-center justify-center">
            <span class="text-white font-bold text-xl">📱</span>
          </div>
        </div>
        <h2 class="mt-6 text-center text-3xl font-bold text-gray-900">
          Créer votre compte
        </h2>
        <p class="mt-2 text-center text-sm text-gray-600">
          Ou
          <a routerLink="/login" class="font-medium text-primary-600 hover:text-primary-500">
            connectez-vous à votre compte existant
          </a>
        </p>
      </div>

      <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div class="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form (ngSubmit)="onSubmit()" class="space-y-6">
            <div>
              <label for="userName" class="block text-sm font-medium text-gray-700">
                Nom d'utilisateur
              </label>
              <div class="mt-1">
                <input
                  id="userName"
                  [(ngModel)]="userName"
                  name="userName"
                  type="text"
                  class="input-field"
                  placeholder="UserName"
                  required
                >
              </div>
            </div>

            <div>
              <label for="email" class="block text-sm font-medium text-gray-700">
                Adresse email
              </label>
              <div class="mt-1">
                <input
                  id="email"
                  [(ngModel)]="email"
                  name="email"
                  type="email"
                  class="input-field"
                  placeholder="votre@email.com"
                  required
                >
              </div>
            </div>
            
            <div>
              <label for="password" class="block text-sm font-medium text-gray-700">
                Mot de passe
              </label>
              <div class="mt-1">
                <input
                  id="password"
                  [(ngModel)]="password"
                  name="password"
                  type="password"
                  class="input-field"
                  placeholder="••••••••"
                  required
                >
              </div>
            </div>

            <div>
              <label for="confirmPassword" class="block text-sm font-medium text-gray-700">
                Confirmer le mot de passe
              </label>
              <div class="mt-1">
                <input
                  id="confirmPassword"
                  [(ngModel)]="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  class="input-field"
                  placeholder="••••••••"
                  required
                >
              </div>
            </div>

            <div class="flex items-center">
              <input
                id="terms"
                [(ngModel)]="acceptTerms"
                name="acceptTerms"
                type="checkbox"
                class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                required
              >
              <label for="terms" class="ml-2 block text-sm text-gray-900">
                J'accepte les
                <a href="#" class="text-primary-600 hover:text-primary-500">
                  conditions d'utilisation
                </a>
                et la
                <a href="#" class="text-primary-600 hover:text-primary-500">
                  politique de confidentialité
                </a>
              </label>
            </div>


            <div>
              <button
                type="submit"
                [disabled]="isLoading"
                class="w-full btn-primary py-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span *ngIf="!isLoading">Créer mon compte</span>
                <span *ngIf="isLoading" class="flex items-center justify-center">
                  <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Création...
                </span>
              </button>
            </div>

            <div *ngIf="error" class="text-red-600 text-sm text-center">
              {{ error }}
            </div>
          </form>
        </div>
      </div>
    </div>
  `
})
export class RegisterComponent implements OnDestroy {
  userName = '';
  email = '';
  password = '';
  confirmPassword = '';
  acceptTerms = false;
  isLoading = false;
  error = '';
  errorTimeout: any;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit(): void {
    if (!this.userName || !this.email || !this.password || !this.confirmPassword || !this.acceptTerms) {
      this.showErrorMessage('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.showErrorMessage('Les mots de passe ne correspondent pas');
      return;
    }

    this.isLoading = true;
    this.error = '';

    this.authService.register(this.userName, this.email, this.password).subscribe({
      next: (response) => {
        this.router.navigate(['/']);
      },
      error: (error) => {
        console.error('Registration error:', error);
        let errorMessage = 'Une erreur est survenue lors de la création du compte';
        if (error.status === 409) {
          errorMessage = 'Cette adresse email est déjà utilisée';
        } else if (error.status === 400) {
          errorMessage = 'Données invalides. Veuillez vérifier vos informations';
        } else if (error.status === 500) {
          errorMessage = 'Erreur serveur, veuillez réessayer';
        }
        this.showErrorMessage(errorMessage);
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  ngOnDestroy(): void {
    if (this.errorTimeout) {
      clearTimeout(this.errorTimeout);
    }
  }

  showErrorMessage(message: string): void {
    this.error = message;
    if (this.errorTimeout) {
      clearTimeout(this.errorTimeout);
    }
    this.errorTimeout = setTimeout(() => {
      this.error = '';
    }, 2000);
  }


}