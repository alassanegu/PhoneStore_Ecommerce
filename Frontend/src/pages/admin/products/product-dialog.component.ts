import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { trigger, transition, style, animate } from '@angular/animations';
import { Phone, Category } from '../../../models';

@Component({
  selector: 'app-product-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  animations: [
    trigger('fadeInOut', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('200ms ease-out', style({ opacity: 1 }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ opacity: 0 }))
      ]),
    ]),
    trigger('slideInOut', [
      transition(':enter', [
        style({ transform: 'translateY(1rem)', opacity: 0 }),
        animate('200ms ease-out', style({ transform: 'translateY(0)', opacity: 1 }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ transform: 'translateY(1rem)', opacity: 0 }))
      ]),
    ])
  ],
  template: `
    <!-- Create/Edit Modal Dialog -->
    <div *ngIf="isVisible" 
         class="fixed inset-0 z-50 flex items-center justify-center p-4"
         (click)="onBackdropClick()" 
         [@fadeInOut]>
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true"></div>
       
      <!-- Modal panel -->
      <div class="relative w-full max-w-4xl max-h-[90vh] overflow-hidden bg-white shadow-2xl rounded-xl"
           (click)="$event.stopPropagation()"
           [@slideInOut]>
             
          <!-- Header -->
          <div class="relative bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-3">
                <div class="flex items-center justify-center w-10 h-10 bg-white bg-opacity-20 rounded-lg">
                  <i class="fas fa-mobile-alt text-white text-lg" *ngIf="isCreateMode"></i>
                  <i class="fas fa-edit text-white text-lg" *ngIf="!isCreateMode"></i>
                </div>
                <div>
                  <h3 class="text-xl font-semibold text-white">
                    {{ isCreateMode ? 'Nouveau Produit' : 'Modifier le Produit' }}
                  </h3>
                  <p class="text-indigo-100 text-sm">
                    {{ isCreateMode ? 'Ajoutez un nouveau produit à votre catalogue' : 'Modifiez les informations du produit' }}
                  </p>
                </div>
              </div>
              <button
                type="button"
                (click)="onClose()"
                class="text-white hover:text-gray-200 focus:outline-none focus:text-gray-200 transition-colors"
              >
                <span class="sr-only">Fermer</span>
                <i class="fas fa-times text-xl"></i>
              </button>
            </div>
          </div>

          <!-- Body -->
          <div class="overflow-y-auto max-h-[70vh]">
            <form (ngSubmit)="onSave()" class="p-6 space-y-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Nom du produit</label>
                <input
                  type="text"
                  [(ngModel)]="product.name"
                  name="name"
                  (input)="onFormChange()"
                  class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 border-gray-300"
                >

              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Marque</label>
                <input
                  type="text"
                  [(ngModel)]="product.brand"
                  name="brand"
                  (input)="onFormChange()"
                  class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 border-gray-300"
                >

              </div>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Prix (€)</label>
                <input
                  type="number"
                  [(ngModel)]="product.price"
                  name="price"
                  (input)="onFormChange()"
                  step="0.01"
                  class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 border-gray-300"
                >

              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Prix original (€)</label>
                <input
                  type="number"
                  [(ngModel)]="product.originalPrice"
                  name="originalPrice"
                  (input)="onFormChange()"
                  step="0.01"
                  class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 border-gray-300"
                >

              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Stock total</label>
                <input
                  type="number"
                  [(ngModel)]="product.stockQuantity"
                  name="stockQuantity"
                  (input)="onFormChange()"
                  class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 border-gray-300"
                >

              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
              <select
                [(ngModel)]="product.categoryId"
                name="categoryId"
                (change)="onFormChange()"
                class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 border-gray-300"
              >
                <option value="">Sélectionner une catégorie</option>
                <option *ngFor="let category of categories" [value]="category.id">{{ category.name }}</option>
              </select>

            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Image principale</label>
              <div class="space-y-3">
                <!-- Upload d'image -->
                <div class="flex items-center justify-center w-full">
                  <label class="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                    <div class="flex flex-col items-center justify-center pt-5 pb-6">
                      <i class="fas fa-cloud-upload-alt text-gray-400 text-2xl mb-2"></i>
                      <p class="mb-2 text-sm text-gray-500">
                        <span class="font-semibold">Cliquez pour téléverser</span> ou glissez-déposez
                      </p>
                      <p class="text-xs text-gray-500">PNG, JPG, JPEG (MAX. 5MB)</p>
                    </div>
                    <input 
                      type="file" 
                      class="hidden" 
                      accept="image/*"
                      (change)="onMainImageSelected($event)"
                    >
                  </label>
                </div>
                
                <!-- Aperçu de l'image -->
                <div *ngIf="product.image" class="relative bg-gray-50 rounded-lg p-2">
                  <img 
                    [src]="product.image" 
                    alt="Aperçu de l'image principale" 
                    class="w-full h-32 object-cover rounded-lg border border-gray-200 shadow-sm"
                  >
                  <button
                    type="button"
                    (click)="removeMainImage()"
                    class="absolute top-3 right-3 bg-red-500 hover:bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center transition-colors shadow-sm"
                    title="Supprimer l'image"
                  >
                    <i class="fas fa-times text-xs"></i>
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Images supplémentaires</label>
              <div class="space-y-3">
                <!-- Upload d'images multiples -->
                <div class="flex items-center justify-center w-full">
                  <label class="flex flex-col items-center justify-center w-full h-24 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                    <div class="flex flex-col items-center justify-center pt-2 pb-3">
                      <i class="fas fa-images text-gray-400 text-lg mb-1"></i>
                      <p class="text-xs text-gray-500">Sélectionner plusieurs images</p>
                    </div>
                    <input 
                      type="file" 
                      class="hidden" 
                      accept="image/*"
                      multiple
                      (change)="onAdditionalImagesSelected($event)"
                    >
                  </label>
                </div>
                
                <!-- Aperçu des images supplémentaires -->
                <div *ngIf="product.images && product.images.length > 0" class="grid grid-cols-3 gap-2">
                  <div *ngFor="let image of product.images; let i = index" class="relative">
                    <img 
                      [src]="image" 
                      alt="Image {{ i + 1 }}" 
                      class="w-full h-20 object-cover rounded border"
                    >
                    <button
                      type="button"
                      (click)="removeAdditionalImage(i)"
                      class="absolute -top-1 -right-1 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 transition-colors"
                    >
                      <i class="fas fa-times text-xs"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                [(ngModel)]="product.description"
                name="description"
                (input)="onFormChange()"
                rows="4"
                class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 border-gray-300"
                placeholder="Description détaillée du produit..."
              ></textarea>
            </div>

            <!-- Couleurs & Stock -->
            <div class="bg-gray-50 rounded-xl p-6 border border-gray-200">
              <div class="flex items-center justify-between mb-6">
                <div class="flex items-center space-x-3">
                  <div class="flex items-center justify-center w-8 h-8 bg-indigo-100 rounded-lg">
                    <i class="fas fa-palette text-indigo-600 text-sm"></i>
                  </div>
                  <div>
                    <h4 class="text-lg font-semibold text-gray-900">Couleurs & Stock</h4>
                    <p class="text-sm text-gray-500">{{ product.colors.length || 0 }} couleur(s)</p>
                  </div>
                </div>
                <button
                  type="button"
                  (click)="addColor()"
                  class="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  <i class="fas fa-plus text-sm mr-2"></i>
                  Ajouter une couleur
                </button>
              </div>

              <div class="grid gap-4" *ngIf="product.colors && product.colors.length > 0">
                <div
                  *ngFor="let color of product.colors; let i = index"
                  class="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
                >
                  <div class="flex items-center justify-between mb-3">
                    <div class="flex items-center space-x-3">
                      <!-- Prévisualisation de la couleur -->
                      <div class="relative">
                        <div
                          class="w-8 h-8 rounded-full border-2 border-gray-300 shadow-sm"
                          [style.backgroundColor]="color.code || 'gray'"
                        ></div>
                        <div class="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full border border-gray-300"></div>
                      </div>
                      <div>
                        <p class="text-sm font-medium text-gray-900">{{ color.name || 'Nouvelle couleur' }}</p>
                        <p class="text-xs text-gray-500">{{ color.code || '#000000' }}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      (click)="removeColor(i)"
                      class="text-red-500 hover:text-red-700 transition-colors p-1"
                      title="Supprimer cette couleur"
                    >
                      <i class="fas fa-trash text-sm"></i>
                    </button>
                  </div>

                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label class="block text-xs font-medium text-gray-700 mb-1">Nom de la couleur</label>
                      <input
                        type="text"
                        [(ngModel)]="color.name"
                        [name]="'colorName_' + i"
                        placeholder="ex: Rouge"
                        class="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      >
                    </div>
                    <div>
                      <label class="block text-xs font-medium text-gray-700 mb-1">Code couleur</label>
                      <input
                        type="color"
                        [(ngModel)]="color.code"
                        [name]="'colorCode_' + i"
                        class="w-full h-9 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      >
                    </div>
                    <div>
                      <label class="block text-xs font-medium text-gray-700 mb-1">Stock</label>
                      <div class="relative">
                        <input
                          type="number"
                          [(ngModel)]="color.stockQuantity"
                          [name]="'colorStock_' + i"
                          min="0"
                          placeholder="0"
                          class="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        >
                        <div class="absolute inset-y-0 right-0 flex items-center pr-3">
                          <span
                            class="text-xs px-1.5 py-0.5 rounded-full"
                            [class]="getStockClass(color.stockQuantity || 0)"
                          >
                            {{ getStockStatus(color.stockQuantity || 0) }}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div *ngIf="!product.colors || product.colors.length === 0" class="text-center py-8">
                <i class="fas fa-palette text-gray-300 text-3xl mb-3"></i>
                <p class="text-gray-500 mb-4">Aucune couleur ajoutée</p>
                <button
                  type="button"
                  (click)="addColor()"
                  class="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <i class="fas fa-plus text-sm mr-2"></i>
                  Ajouter la première couleur
                </button>
              </div>
            </div>

            <!-- Spécifications techniques -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-3">Spécifications techniques</label>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-medium text-gray-600 mb-1">Écran</label>
                  <input
                    type="text"
                    [(ngModel)]="product.specifications.screen"
                    name="screen"
                    (input)="onFormChange()"
                    placeholder="ex: 6.1 pouces, OLED"
                    class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 border-gray-300"
                  >
                </div>
                <div>
                  <label class="block text-xs font-medium text-gray-600 mb-1">Stockage</label>
                  <input
                    type="text"
                    [(ngModel)]="product.specifications.storage"
                    name="storage"
                    (input)="onFormChange()"
                    placeholder="ex: 128 GB"
                    class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 border-gray-300"
                  >
                </div>
                <div>
                  <label class="block text-xs font-medium text-gray-600 mb-1">RAM</label>
                  <input
                    type="text"
                    [(ngModel)]="product.specifications.ram"
                    name="ram"
                    (input)="onFormChange()"
                    placeholder="ex: 6 GB"
                    class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 border-gray-300"
                  >
                </div>
                <div>
                  <label class="block text-xs font-medium text-gray-600 mb-1">Appareil photo</label>
                  <input
                    type="text"
                    [(ngModel)]="product.specifications.camera"
                    name="camera"
                    (input)="onFormChange()"
                    placeholder="ex: 48 MP"
                    class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 border-gray-300"
                  >
                </div>
                <div>
                  <label class="block text-xs font-medium text-gray-600 mb-1">Batterie</label>
                  <input
                    type="text"
                    [(ngModel)]="product.specifications.battery"
                    name="battery"
                    (input)="onFormChange()"
                    placeholder="ex: 3000 mAh"
                    class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 border-gray-300"
                  >
                </div>
                <div>
                  <label class="block text-xs font-medium text-gray-600 mb-1">Système d'exploitation</label>
                  <input
                    type="text"
                    [(ngModel)]="product.specifications.os"
                    name="os"
                    (input)="onFormChange()"
                    placeholder="ex: iOS 17"
                    class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 border-gray-300"
                  >
                </div>
              </div>
            </div>

            <!-- Fonctionnalités -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Fonctionnalités</label>
              <textarea
                [(ngModel)]="featuresText"
                name="features"
                rows="3"
                placeholder="Séparez les fonctionnalités par des virgules (ex: Face ID, Résistance à l'eau, Charge sans fil)"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              ></textarea>
              <p class="text-xs text-gray-500 mt-1">Séparez chaque fonctionnalité par une virgule</p>
            </div>

            <!-- Options supplémentaires -->
            <div class="flex items-center space-x-6">
              <label class="flex items-center">
                <input
                  type="checkbox"
                  [(ngModel)]="product.isFeatured"
                  name="isFeatured"
                  class="rounded border-gray-300 text-indigo-600 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                >
                <span class="ml-2 text-sm text-gray-700">Produit vedette</span>
              </label>
            </div>

            <!-- Footer -->
            <div class="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                (click)="onClose()"
                class="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
              >
                <i class="fas fa-times mr-2"></i>
                Annuler
              </button>
              <button
                type="submit"
                [disabled]="!canSave"
                [class]="'px-6 py-2 border border-transparent rounded-lg font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors shadow-sm ' + (canSave ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-gray-400 cursor-not-allowed')"
              >
                <i [class]="'mr-2 ' + (loading ? 'fas fa-spinner fa-spin' : 'fas fa-save')"></i>
                {{ loading ? 'En cours...' : (isCreateMode ? 'Créer' : 'Modifier') }}
              </button>
            </div>
            </form>
          </div>
        </div>
      </div>
  `
})
export class ProductDialogComponent implements OnInit {
  @Input() isVisible = false;
  @Input() isCreateMode = true;
  @Input() product: Phone = this.getDefaultProduct();
  @Input() categories: Category[] = [];

  @Input() validationErrors: { [key: string]: string } = {};
  @Input() canSave = false;
  @Input() loading = false;
  
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<Phone>();
  @Output() formChange = new EventEmitter<void>();

  featuresText = '';
  selectedMainImageFile: File | null = null;
  selectedAdditionalImageFiles: File[] = [];

  ngOnInit() {
    if (this.product.features) {
      this.featuresText = this.product.features.join(', ');
    }
  }

  getDefaultProduct(): Phone {
    return {
      id: '',
      name: '',
      brand: '',
      categoryId: '',
      price: 0,
      originalPrice: 0,
      stockQuantity: 0,
      image: '',
      images: [],
      description: '',
      specifications: {
        screen: '',
        storage: '',
        ram: '',
        camera: '',
        battery: '',
        os: ''
      },
      features: [],
      colors: [],
      rating: 0,
      reviews: 0,
      isFeatured: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  onBackdropClick() {
    this.onClose();
  }

  onClose() {
    this.close.emit();
  }

  onSave() {
    // Process features text
    this.product.features = this.featuresText ? this.featuresText.split(',').map(feature => feature.trim()) : [];
    
    if (this.canSave) {
      this.save.emit(this.product);
    }
  }

  onFormChange() {
    this.formChange.emit();
  }

  addColor() {
    if (!this.product.colors) {
      this.product.colors = [];
    }
    this.product.colors.push({
      name: '',
      code: '#000000',
      stockQuantity: 0
    });
  }

  removeColor(index: number) {
    if (this.product.colors) {
      this.product.colors.splice(index, 1);
    }
  }

  getStockClass(stock: number): string {
    if (stock === 0) return 'bg-red-100 text-red-800';
    if (stock < 10) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  }

  getStockStatus(stock: number): string {
    if (stock === 0) return 'Épuisé';
    if (stock < 10) return 'Faible';
    return 'OK';
  }

  onMainImageSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        alert('La taille du fichier ne doit pas dépasser 5MB');
        return;
      }
      
      // Créer une URL temporaire pour l'aperçu
      this.product.image = URL.createObjectURL(file);
      
      // Stocker le fichier pour l'upload
      this.selectedMainImageFile = file;
    }
  }

  removeMainImage() {
    // Nettoyer l'URL blob si nécessaire
    if (this.product.image && this.product.image.startsWith('blob:')) {
      URL.revokeObjectURL(this.product.image);
    }
    
    this.product.image = '';
    this.selectedMainImageFile = null;
  }

  onAdditionalImagesSelected(event: any) {
    const files = Array.from(event.target.files) as File[];
    
    files.forEach(file => {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        alert(`Le fichier ${file.name} dépasse la limite de 5MB`);
        return;
      }
      
      // Créer une URL temporaire pour l'aperçu
      const imageUrl = URL.createObjectURL(file);
      
      if (!this.product.images) {
        this.product.images = [];
      }
      this.product.images.push(imageUrl);
      
      // Stocker les fichiers pour l'upload
      if (!this.selectedAdditionalImageFiles) {
        this.selectedAdditionalImageFiles = [];
      }
      this.selectedAdditionalImageFiles.push(file);
    });
  }

  removeAdditionalImage(index: number) {
    if (this.product.images) {
      // Nettoyer l'URL blob si nécessaire
      const imageUrl = this.product.images[index];
      if (imageUrl && imageUrl.startsWith('blob:')) {
        URL.revokeObjectURL(imageUrl);
      }
      
      this.product.images.splice(index, 1);
      
      // Supprimer aussi le fichier correspondant
      if (this.selectedAdditionalImageFiles && this.selectedAdditionalImageFiles[index]) {
        this.selectedAdditionalImageFiles.splice(index, 1);
      }
    }
  }
}