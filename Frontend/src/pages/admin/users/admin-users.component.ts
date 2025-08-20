import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../services/admin.service';
import { User } from '../../../models';
import { ErrorHandlerService } from '../../../services/error-handler.service';
import { UserService } from '../../../services/user.service';


@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex justify-between items-center">
        <h2 class="text-2xl font-bold text-gray-900">Gestion des utilisateurs</h2>
        <button
          (click)="openCreateModal()"
          class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          <i class="fas fa-plus mr-2"></i>
          Nouvel utilisateur
        </button>
      </div>

      <!-- Success/Error Messages -->
      <div *ngIf="success" class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative" role="alert">
        <span class="block sm:inline">{{ success }}</span>
        <span class="absolute top-0 bottom-0 right-0 px-4 py-3" (click)="success = ''">
          <i class="fas fa-times cursor-pointer"></i>
        </span>
      </div>
      
      <div *ngIf="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
        <span class="block sm:inline">{{ error }}</span>
        <span class="absolute top-0 bottom-0 right-0 px-4 py-3" (click)="error = ''">
          <i class="fas fa-times cursor-pointer"></i>
        </span>
      </div>

      <!-- Search and Filters -->
      <div class="bg-white p-4 rounded-lg shadow">
        <div class="flex flex-col sm:flex-row gap-4">
          <div class="flex-1">
            <input
              type="text"
              [(ngModel)]="searchTerm"
              (input)="filterUsers()"
              placeholder="Rechercher par nom ou email..."
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
          </div>
          <select
            [(ngModel)]="selectedRole"
            (change)="onRoleChange()"
            class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">Tous les rôles</option>
            <option value="ROLE_USER">Utilisateur</option>
            <option value="ROLE_ADMIN">Administrateur</option>
          </select>
        </div>
       </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="flex justify-center items-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        <span class="ml-3 text-gray-600">Chargement des utilisateurs...</span>
      </div>

      <!-- Users Table -->
      <div *ngIf="!loading" class="bg-white shadow rounded-lg overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Utilisateur</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rôle</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date de création</th>
                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr *ngFor="let user of filteredUsers" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center">
                    <div class="h-10 w-10 flex-shrink-0">
                      <img *ngIf="user.avatar" 
                           [src]="userService.getAvatarUrl(user.avatar)" 
                           [alt]="getFullName(user) || user.userName"
                           class="h-10 w-10 rounded-full object-cover border border-gray-200">
                      <div *ngIf="!user.avatar" class="h-10 w-10 rounded-full bg-indigo-500 flex items-center justify-center">
                        <span class="text-white font-medium">{{ getUserInitials(user) }}</span>
                      </div>
                    </div>
                    <div class="ml-4">
                      <div class="text-sm font-medium text-gray-900">
                        {{ getFullName(user) || user.userName }}
                      </div>
                      <div class="text-sm text-gray-500">&#64;{{ user.userName }}</div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {{ user.email }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span [class]="getRoleClass(user.role)" class="px-2 py-1 text-xs font-medium rounded-full">
                    {{ user.role }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatDate(user.createdAt) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button
                    (click)="editUser(user)"
                    class="text-indigo-600 hover:text-indigo-900 mr-3"
                  >
                    <i class="fas fa-edit"></i>
                    Modifier
                  </button>
                  <button
                    (click)="deleteUser(user)"
                    class="text-red-600 hover:text-red-900"
                  >
                    <i class="fas fa-trash"></i>
                    Supprimer
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- Empty State -->
        <div *ngIf="filteredUsers.length === 0" class="text-center py-12">
          <i class="fas fa-users text-6xl text-gray-300 mb-4"></i>
          <h3 class="text-lg font-medium text-gray-900 mb-2">Aucun utilisateur trouvé</h3>
          <p class="text-gray-500">{{ searchTerm || selectedRole ? 'Aucun utilisateur ne correspond à vos critères.' : 'Aucun utilisateur pour le moment.' }}</p>
        </div>
      </div>

      <!-- Pagination -->
      <div *ngIf="!loading && totalPages > 1" class="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 rounded-lg shadow">
        <div class="flex-1 flex justify-between sm:hidden">
          <button
            (click)="previousPage()"
            [disabled]="currentPage === 1"
            class="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400"
          >
            Précédent
          </button>
          <button
            (click)="nextPage()"
            [disabled]="currentPage === totalPages"
            class="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400"
          >
            Suivant
          </button>
        </div>
        <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
          <div>
            <p class="text-sm text-gray-700">
              Affichage de
              <span class="font-medium">{{ getStartIndex() }}</span>
              à
              <span class="font-medium">{{ getEndIndex() }}</span>
              sur
              <span class="font-medium">{{ totalUsers }}</span>
              résultats
            </p>
          </div>
          <div>
            <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
              <button
                (click)="previousPage()"
                [disabled]="currentPage === 1"
                class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400"
              >
                <i class="fas fa-chevron-left"></i>
              </button>
              <button
                *ngFor="let page of getPageNumbers()"
                (click)="goToPage(page)"
                [class]="getPageClass(page)"
              >
                {{ page }}
              </button>
              <button
                (click)="nextPage()"
                [disabled]="currentPage === totalPages"
                class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400"
              >
                <i class="fas fa-chevron-right"></i>
              </button>
            </nav>
          </div>
        </div>
      </div>

      <!-- Create/Edit Modal -->
      <div *ngIf="showCreateModal || showEditModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
        <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
          <div class="mt-3">
            <h3 class="text-lg font-medium text-gray-900 mb-4">
              @if (showCreateModal) {
                Créer un utilisateur
              } @else {
                Modifier l'utilisateur
              }
            </h3>
            <form (ngSubmit)="saveUser()" class="space-y-4">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
                  <input
                    type="text"
                    [(ngModel)]="currentUser.firstName"
                    name="firstName"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                  <input
                    type="text"
                    [(ngModel)]="currentUser.lastName"
                    name="lastName"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Nom d'utilisateur</label>
                <input
                  type="text"
                  [(ngModel)]="currentUser.userName"
                  name="userName"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  [(ngModel)]="currentUser.email"
                  name="email"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
              </div>
              <div *ngIf="showCreateModal">
                <label class="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
                <input
                  type="password"
                  [(ngModel)]="currentUser.userPassword"
                  name="userPassword"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Avatar</label>
                <div class="space-y-3">
                  <!-- Upload d'avatar -->
                  <div class="flex items-center justify-center w-full">
                    <label class="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                      <div class="flex flex-col items-center justify-center pt-5 pb-6">
                        <i class="fas fa-user-circle text-gray-400 text-2xl mb-2"></i>
                        <p class="mb-2 text-sm text-gray-500">
                          <span class="font-semibold">Cliquez pour téléverser</span> un avatar
                        </p>
                        <p class="text-xs text-gray-500">PNG, JPG, JPEG (MAX. 5MB)</p>
                      </div>
                      <input 
                        type="file" 
                        class="hidden" 
                        accept="image/*"
                        (change)="onAvatarSelected($event)"
                      >
                    </label>
                  </div>
                  
                  <!-- Aperçu de l'avatar -->
                  <div *ngIf="currentUser.avatar || selectedAvatarFile" class="flex justify-center">
                    <div class="relative">
                      <img 
                        [src]="selectedAvatarFile ? getAvatarPreview() : userService.getAvatarUrl(currentUser.avatar)" 
                        alt="Aperçu de l'avatar" 
                        class="w-20 h-20 rounded-full object-cover border-2 border-gray-200 shadow-sm"
                      >
                      <button
                        type="button"
                        (click)="removeAvatar()"
                        class="absolute -top-1 -right-1 bg-red-500 hover:bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center transition-colors shadow-sm"
                        title="Supprimer l'avatar"
                      >
                        <i class="fas fa-times text-xs"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Rôle</label>
                <select
                  [(ngModel)]="currentUser.role"
                  name="role"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="ROLE_USER">Utilisateur</option>
                  <option value="ROLE_ADMIN">Administrateur</option>
                </select>
              </div>
              <div class="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  (click)="closeModal()"
                  class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors"
                >
                  Annuler
                </button>
                <button
                   type="submit"
                   [disabled]="loading"
                   class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed rounded-lg transition-colors"
                 >
                   <span *ngIf="loading" class="mr-2">
                     <i class="fas fa-spinner fa-spin"></i>
                   </span>
                   {{ showCreateModal ? 'Créer' : 'Modifier' }}
                 </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class AdminUsersComponent implements OnInit, OnDestroy {
  users: User[] = [];
  filteredUsers: User[] = [];
  searchTerm = '';
  selectedRole = '';
  showCreateModal = false;
  showEditModal = false;
  currentUser: any = {};
  loading = false;
  error: string = '';
  success: string = '';
  private errorTimeout: any = null;
  private successTimeout: any = null;
  
  // Pagination
  currentPage = 1;
  pageSize = 10;
  totalUsers = 0;
  totalPages = 0;
  
  // Search debounce
  private searchTimeout: any;
  
  // Avatar management
  selectedAvatarFile: File | null = null;
  avatarPreviewUrl: string | null = null;

  constructor(
    private adminService: AdminService,
    public userService: UserService
  ) {}

  ngOnInit() {
    this.loadUsers();
  }

  ngOnDestroy() {
    if (this.errorTimeout) {
      clearTimeout(this.errorTimeout);
    }
    if (this.successTimeout) {
      clearTimeout(this.successTimeout);
    }
  }

  showErrorMessage(message: string) {
    this.error = message;
    if (this.errorTimeout) {
      clearTimeout(this.errorTimeout);
    }
    this.errorTimeout = setTimeout(() => {
      this.error = '';
    }, 2000);
  }

  showSuccessMessage(message: string) {
    this.success = message;
    if (this.successTimeout) {
      clearTimeout(this.successTimeout);
    }
    this.successTimeout = setTimeout(() => {
      this.success = '';
    }, 2000);
  }

  loadUsers() {
    this.loading = true;
    const options = {
      page: this.currentPage,
      limit: this.pageSize,
      search: this.searchTerm || undefined,
      role: this.selectedRole || undefined
    };
    
    this.adminService.getAllUsers(options).subscribe({
      next: (response: any) => {
        let allUsers = response.users;

        // Préfixer les URLs d'images avec l'URL du serveur backend
        allUsers = allUsers.map((user: any) => ({
          ...user,
          image: user.avatar && !user.avatar.startsWith('http') 
            ? this.userService.getAvatarUrl(user.avatar)
            : user.avatar
        }));

        this.users = response.users;
        this.filteredUsers = response.users;
        this.totalUsers = response.total;
        this.totalPages = response.totalPages;
        this.loading = false;

        console.log("utilisateur : ", this.users);
        console.log("utilisateur 2 : ", allUsers);

      },
      error: (error) => {
        this.error = 'Erreur lors du chargement des utilisateurs.';
        
        if (error.status === 403) {
          this.error = 'Vous n\'avez pas les permissions nécessaires pour accéder aux utilisateurs.';
        } else if (error.status === 500) {
          this.error = 'Erreur interne du serveur. Veuillez actualiser la page.';
        } else if (error.status === 0) {
          this.error = 'Impossible de contacter le serveur. Vérifiez votre connexion internet.';
        }
        
        this.showErrorMessage(this.error);
        this.loading = false;
      }
    });
  }

  filterUsers() {
    // Débounce la recherche pour éviter trop de requêtes
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    
    this.searchTimeout = setTimeout(() => {
      this.currentPage = 1; // Reset à la première page lors d'une nouvelle recherche
      this.loadUsers();
    }, 300);
  }
  
  onRoleChange() {
    this.currentPage = 1; // Reset à la première page lors d'un changement de filtre
    this.loadUsers();
  }

  editUser(user: User) {
    this.currentUser = { ...user };
    this.showEditModal = true;
  }

  deleteUser(user: User) {
    const fullName = this.getFullName(user) || user.userName;
    if (confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur ${fullName} ?`)) {
      this.loading = true;
      this.userService.deleteUser(user.id).subscribe({
        next: () => {
          this.showSuccessMessage(`L'utilisateur ${fullName} a été supprimé avec succès.`);
          this.loadUsers();
        },
        error: (error) => {
          console.error('Erreur lors de la suppression:', error);
          this.error = 'Erreur lors de la suppression de l\'utilisateur.';
          
          if (error.status === 400) {
            if (error.error?.message?.includes('commandes')) {
              this.error = `Impossible de supprimer l'utilisateur ${fullName} car il a des commandes associées. Veuillez d'abord supprimer ses commandes.`;
            } else {
              this.error = 'Données invalides. Impossible de supprimer cet utilisateur.';
            }
          } else if (error.status === 404) {
            this.error = 'Utilisateur introuvable. Il a peut-être déjà été supprimé.';
          } else if (error.status === 403) {
            this.error = 'Vous n\'avez pas les permissions nécessaires pour supprimer cet utilisateur.';
          } else if (error.status === 500) {
            this.error = 'Erreur interne du serveur. Veuillez réessayer plus tard.';
          } else if (error.status === 0) {
            this.error = 'Impossible de contacter le serveur. Vérifiez votre connexion internet.';
          }
          
          this.showErrorMessage(this.error);
          this.loading = false;
        }
      });
    }
  }

  saveUser() {
    this.loading = true;
    const formData = this.currentUser;
    const fullName = this.getFullName(formData) || formData.userName;
    
    if (this.showCreateModal) {
      // Utiliser UserService pour créer un utilisateur avec gestion d'avatar
      this.userService.createUser(formData, this.selectedAvatarFile || undefined).subscribe({
        next: () => {
          this.showSuccessMessage(`L'utilisateur ${fullName} a été créé avec succès.`);
          this.loadUsers();
          this.closeModal();
        },
        error: (error) => {
          console.error('Erreur lors de la création:', error);
          this.error = 'Erreur lors de la création de l\'utilisateur.';
          
          if (error.status === 400) {
            this.error = 'Données invalides. Vérifiez que tous les champs requis sont remplis et que l\'email est unique.';
          } else if (error.status === 409) {
            this.error = 'Un utilisateur avec cet email ou nom d\'utilisateur existe déjà.';
          } else if (error.status === 403) {
            this.error = 'Vous n\'avez pas les permissions nécessaires pour créer un utilisateur.';
          } else if (error.status === 500) {
            this.error = 'Erreur interne du serveur. Veuillez réessayer plus tard.';
          } else if (error.status === 0) {
            this.error = 'Impossible de contacter le serveur. Vérifiez votre connexion internet.';
          }
          
          this.showErrorMessage(this.error);
          this.loading = false;
        }
      });
    } else {
      // Utiliser UserService pour mettre à jour un utilisateur avec gestion d'avatar
      this.userService.updateUser(this.currentUser.id, formData, this.selectedAvatarFile || undefined).subscribe({
        next: (updatedUser) => {
          this.showSuccessMessage(`L'utilisateur ${fullName} a été modifié avec succès.`);
          this.loadUsers();
          this.closeModal();
          console.log('User updated:', updatedUser);
        },
        error: (error) => {
          console.error('Erreur lors de la modification:', error);
          this.error = 'Erreur lors de la modification de l\'utilisateur.';
          
          if (error.status === 400) {
            this.error = 'Données invalides. Vérifiez que tous les champs requis sont remplis et que l\'email est unique.';
          } else if (error.status === 404) {
            this.error = 'Utilisateur introuvable. Il a peut-être été supprimé.';
          } else if (error.status === 409) {
            this.error = 'Un utilisateur avec cet email ou nom d\'utilisateur existe déjà.';
          } else if (error.status === 403) {
            this.error = 'Vous n\'avez pas les permissions nécessaires pour modifier cet utilisateur.';
          } else if (error.status === 500) {
            this.error = 'Erreur interne du serveur. Veuillez réessayer plus tard.';
          } else if (error.status === 0) {
            this.error = 'Impossible de contacter le serveur. Vérifiez votre connexion internet.';
          }
          
          this.showErrorMessage(this.error);
          this.loading = false;
        }
      });
    }
  }

  openCreateModal() {
    this.currentUser = {
      userName: '',
      email: '',
      role: 'ROLE_USER',
      firstName: '',
      lastName: '',
      userPassword: ''
    };
    this.showCreateModal = true;
    this.error = '';
    this.success = '';
  }

  closeModal() {
    this.showCreateModal = false;
    this.showEditModal = false;
    this.currentUser = {};
    this.error = '';
    this.resetAvatarSelection();
  }

  // Avatar management methods
  onAvatarSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      // Validate file
      const validation = this.userService.validateAvatarFile(file);
      if (!validation.valid) {
        this.error = validation.error || 'Fichier avatar invalide';
        this.showErrorMessage(this.error);
        return;
      }

      this.selectedAvatarFile = file;
      
      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.avatarPreviewUrl = e.target.result;
      };
      reader.readAsDataURL(file);
      
      this.error = '';
    }
  }

  removeAvatar() {
    this.currentUser.avatar = null;
    this.resetAvatarSelection();
  }

  private resetAvatarSelection() {
    this.selectedAvatarFile = null;
    this.avatarPreviewUrl = null;
    // Reset file input
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  getAvatarPreview(): string {
    return this.avatarPreviewUrl || '';
  }

  getUserAvatarUrl(user: any): string | null {
    return user.avatar ? this.userService.getAvatarUrl(user.avatar) : null;
  }

  getRoleClass(role: string): string {
    return role === 'ROLE_ADMIN' ? 'bg-purple-100 text-purple-800' 
      : role === 'ROLE_USER' ? 'bg-green-100 text-green-800'
      : 'bg-yellow-100 text-yellow-800';
  }

  formatDate(date: Date | string | undefined): string {
    if (!date) return '';
    return new Date(date).toLocaleDateString('fr-FR');
  }

  getFullName(user: User): string {
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    } else if (user.firstName) {
      return user.firstName;
    } else if (user.lastName) {
      return user.lastName;
    }
    return '';
  }

  getUserInitials(user: any): string {
    if (user.firstName && user.lastName) {
      return (user.firstName.charAt(0) + user.lastName.charAt(0)).toUpperCase();
    } else if (user.firstName) {
      return user.firstName.charAt(0).toUpperCase();
    } else if (user.lastName) {
      return user.lastName.charAt(0).toUpperCase();
    } else {
      return user.userName.charAt(0).toUpperCase();
    }
  }

  // ==================== PAGINATION METHODS ====================
  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadUsers();
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadUsers();
    }
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.currentPage = page;
      this.loadUsers();
    }
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, this.currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(this.totalPages, startPage + maxVisiblePages - 1);

    // Ajuster startPage si on est près de la fin
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  }

  getPageClass(page: number): string {
    const baseClass = 'relative inline-flex items-center px-4 py-2 border text-sm font-medium';
    if (page === this.currentPage) {
      return `${baseClass} z-10 bg-indigo-50 border-indigo-500 text-indigo-600`;
    }
    return `${baseClass} bg-white border-gray-300 text-gray-500 hover:bg-gray-50`;
  }

  getStartIndex(): number {
    return (this.currentPage - 1) * this.pageSize + 1;
  }

  getEndIndex(): number {
    return Math.min(this.currentPage * this.pageSize, this.totalUsers);
  }

  // ==================== FORM MANAGEMENT ====================

  // ==================== ROLE MANAGEMENT ====================
  updateUserRole(user: User, newRole: string) {
    if (confirm(`Êtes-vous sûr de vouloir changer le rôle de ${this.getFullName(user) || user.userName} en ${newRole} ?`)) {
      this.loading = true;
      this.adminService.updateUserRole(user.id, newRole).subscribe({
        next: () => {
          this.success = `Le rôle de l'utilisateur a été mis à jour avec succès.`;
          this.loadUsers();
          setTimeout(() => this.success = '', 5000);
        },
        error: (error) => {
          console.error('Erreur lors de la mise à jour du rôle:', error);
          this.error = 'Erreur lors de la mise à jour du rôle.';
          this.loading = false;
          setTimeout(() => this.error = '', 5000);
        }
      });
    }
  }
}