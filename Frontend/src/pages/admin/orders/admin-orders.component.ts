import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../services/admin.service';
import { Order } from '../../../models';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex justify-between items-center">
        <h2 class="text-2xl font-bold text-gray-900">Gestion des commandes</h2>
        <div class="flex space-x-2">
          <span class="text-sm text-gray-500">{{ filteredOrders.length }} commande(s)</span>
        </div>
      </div>

      <!-- Messages d'erreur et de succès -->
      <div *ngIf="errorMessage" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
        <span class="block sm:inline">{{ errorMessage }}</span>
      </div>
      <div *ngIf="successMessage" class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
        <span class="block sm:inline">{{ successMessage }}</span>
      </div>

      <!-- Filters -->
      <div class="bg-white p-4 rounded-lg shadow">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <input
              type="text"
              [(ngModel)]="searchTerm"
              (input)="filterOrders()"
              placeholder="Rechercher par ID ou email..."
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
          </div>
          <div>
            <select
              [(ngModel)]="selectedStatus"
              (change)="filterOrders()"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">Tous les statuts</option>
              <option value="PENDING">En attente</option>
              <option value="CONFIRMED">Confirmée</option>
              <option value="SHIPPED">Expédiée</option>
              <option value="DELIVERED">Livrée</option>
              <option value="CANCELLED">Annulée</option>
            </select>
          </div>
          <div>
            <input
              type="date"
              [(ngModel)]="selectedDate"
              (change)="filterOrders()"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
          </div>
        </div>
      </div>

      <!-- Orders Table -->
      <div class="bg-white shadow overflow-hidden sm:rounded-lg">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Commande</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr *ngFor="let order of filteredOrders" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-medium text-gray-900">#{{ order.id }}</div>
                  <div class="text-sm text-gray-500">{{ order.items.length || 0 }} article(s)</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-medium text-gray-900">{{ order.user?.firstName }} {{ order.user?.lastName }}</div>
                  <div class="text-sm text-gray-500">{{ order.user?.email }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {{ formatDate(order.createdAt) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-medium text-gray-900">{{ order.totalAmount }}€</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span [class]="getStatusClass(order.status)" class="inline-flex px-2 py-1 text-xs font-semibold rounded-full">
                    {{ getStatusLabel(order.status) }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  <button
                    (click)="viewOrder(order)"
                    class="text-indigo-600 hover:text-indigo-900"
                    title="Voir les détails"
                  >
                    <i class="fas fa-eye"></i>
                  </button>
                  <button
                    (click)="updateOrderStatus(order)"
                    class="text-green-600 hover:text-green-900"
                    title="Modifier le statut"
                  >
                    <i class="fas fa-edit"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Order Details Modal -->
      <div *ngIf="showDetailsModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
        <div class="relative top-10 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white">
          <div class="mt-3">
            <div class="flex justify-between items-center mb-4">
              <h3 class="text-lg font-medium text-gray-900">Détails de la commande #{{ selectedOrder?.id }}</h3>
              <button (click)="closeModal()" class="text-gray-400 hover:text-gray-600">
                <i class="fas fa-times"></i>
              </button>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <!-- Order Info -->
              <div class="space-y-4">
                <div class="bg-gray-50 p-4 rounded-lg">
                  <h4 class="font-medium text-gray-900 mb-2">Informations de la commande</h4>
                  <div class="space-y-2 text-sm">
                    <div><span class="font-medium">ID:</span> #{{ selectedOrder?.id }}</div>
                    <div><span class="font-medium">Date:</span> {{ formatDate(selectedOrder?.createdAt) }}</div>
                    <div><span class="font-medium">Total:</span> {{ selectedOrder?.totalAmount }}€</div>
                    <div><span class="font-medium">Statut:</span> 
                      <span [class]="getStatusClass(selectedOrder?.status)" class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ml-1">
                        {{ getStatusLabel(selectedOrder?.status) }}
                      </span>
                    </div>
                  </div>
                </div>

                <!-- Customer Info -->
                <div class="bg-gray-50 p-4 rounded-lg">
                  <h4 class="font-medium text-gray-900 mb-2">Informations client</h4>
                  <div class="space-y-2 text-sm">
                    <div><span class="font-medium">Nom:</span> {{ selectedOrder?.user?.firstName }} {{ selectedOrder?.user?.lastName }}</div>
                    <div><span class="font-medium">Email:</span> {{ selectedOrder?.user?.email }}</div>
                    <div><span class="font-medium">Téléphone:</span> {{ selectedOrder?.user?.phone || 'Non renseigné' }}</div>
                  </div>
                </div>
              </div>

              <!-- Order Items -->
              <div>
                <h4 class="font-medium text-gray-900 mb-2">Articles commandés</h4>
                <div class="space-y-3 max-h-96 overflow-y-auto">
                  <div *ngFor="let item of getOrderItems()" class="bg-gray-50 p-3 rounded-lg">
                    <div class="flex justify-between items-start">
                      <div class="flex-1">
                        <h5 class="font-medium text-gray-900">{{ item.phone?.name }}</h5>
                        <p class="text-sm text-gray-600">{{ item.phone?.brand }}</p>
                        <div class="text-sm text-gray-500 mt-1">
                          Quantité: {{ item.quantity }} × {{ item.price }}€
                        </div>
                      </div>
                      <div class="text-right">
                        <div class="font-medium text-gray-900">{{ item.quantity * item.price }}€</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Status Update Modal -->
      <div *ngIf="showStatusModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
        <div class="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
          <div class="mt-3">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Modifier le statut de la commande</h3>
            <form (ngSubmit)="saveOrderStatus()" class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Nouveau statut</label>
                <select
                  [(ngModel)]="newStatus"
                  name="status"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="PENDING">En attente</option>
                  <option value="CONFIRMED">Confirmée</option>
                  <option value="SHIPPED">Expédiée</option>
                  <option value="DELIVERED">Livrée</option>
                  <option value="CANCELLED">Annulée</option>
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
                  class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
                >
                  Modifier
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AdminOrdersComponent implements OnInit, OnDestroy {
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  searchTerm = '';
  selectedStatus = '';
  selectedDate = '';
  showDetailsModal = false;
  showStatusModal = false;
  selectedOrder: Order | null = null;
  newStatus = '';
  loading = false;
  errorMessage = '';
  successMessage = '';
  errorTimeout: any;
  successTimeout: any;

  constructor(private adminService: AdminService) {}

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.loading = true;
    this.adminService.getOrders().subscribe({
      next: (response) => {
        // S'assurer que la réponse est un tableau
        const orders = Array.isArray(response) ? response : [];
        // S'assurer que items est toujours un tableau
        this.orders = orders.map(order => ({
          ...order,
          items: Array.isArray(order.items) ? order.items : []
        }));
        this.filteredOrders = this.orders;
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        let errorMessage = 'Erreur lors du chargement des commandes';
        if (error.status === 404) {
          errorMessage = 'Commandes non trouvées';
        } else if (error.status === 403) {
          errorMessage = 'Accès non autorisé';
        } else if (error.status === 500) {
          errorMessage = 'Erreur serveur lors du chargement';
        }
        this.showErrorMessage(errorMessage);
      }
    });
  }

  filterOrders() {
    this.filteredOrders = this.orders.filter(order => {
      const matchesSearch = order.id.toString().includes(this.searchTerm) ||
                           order.user?.email?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                           `${order.user?.firstName} ${order.user?.lastName}`.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesStatus = !this.selectedStatus || order.status === this.selectedStatus;
      const matchesDate = !this.selectedDate || 
                         new Date(order.createdAt).toISOString().split('T')[0] === this.selectedDate;
      return matchesSearch && matchesStatus && matchesDate;
    });
  }

  viewOrder(order: Order) {
    // S'assurer que items est toujours un tableau
    this.selectedOrder = {
      ...order,
      items: Array.isArray(order.items) ? order.items : []
    };
    this.showDetailsModal = true;
  }

  updateOrderStatus(order: Order) {
    this.selectedOrder = order;
    this.newStatus = order.status;
    this.showStatusModal = true;
  }

  saveOrderStatus() {
    if (this.selectedOrder) {
      this.adminService.updateOrderStatus(this.selectedOrder.id, this.newStatus).subscribe({
        next: () => {
          this.showSuccessMessage('Statut de la commande mis à jour avec succès');
          this.loadOrders();
          this.closeModal();
        },
        error: (error) => {
          let errorMessage = 'Erreur lors de la mise à jour du statut';
          if (error.status === 404) {
            errorMessage = 'Commande non trouvée';
          } else if (error.status === 403) {
            errorMessage = 'Mise à jour non autorisée';
          } else if (error.status === 500) {
            errorMessage = 'Erreur serveur lors de la mise à jour';
          }
          this.showErrorMessage(errorMessage);
        }
      });
    }
  }

  closeModal() {
    this.showDetailsModal = false;
    this.showStatusModal = false;
    this.selectedOrder = null;
    this.newStatus = '';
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
    this.errorMessage = message;
    if (this.errorTimeout) {
      clearTimeout(this.errorTimeout);
    }
    this.errorTimeout = setTimeout(() => {
      this.errorMessage = '';
    }, 2000);
  }

  showSuccessMessage(message: string) {
    this.successMessage = message;
    if (this.successTimeout) {
      clearTimeout(this.successTimeout);
    }
    this.successTimeout = setTimeout(() => {
      this.successMessage = '';
    }, 2000);
  }

  formatDate(date: Date | string | undefined): string {
    if (!date) return 'Date inconnue';
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getStatusClass(status: string | undefined): string {
    if (!status) return 'bg-gray-100 text-gray-800';
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'CONFIRMED': return 'bg-blue-100 text-blue-800';
      case 'SHIPPED': return 'bg-purple-100 text-purple-800';
      case 'DELIVERED': return 'bg-green-100 text-green-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  getStatusLabel(status: string | undefined): string {
    switch (status) {
      case 'PENDING': return 'En attente';
      case 'CONFIRMED': return 'Confirmée';
      case 'SHIPPED': return 'Expédiée';
      case 'DELIVERED': return 'Livrée';
      case 'CANCELLED': return 'Annulée';
      default: return 'Inconnu';
    }
  }

  getOrderItems() {
    if (!this.selectedOrder || !this.selectedOrder.items) {
      return [];
    }
    return Array.isArray(this.selectedOrder.items) ? this.selectedOrder.items : [];
  }
}