import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PhoneService } from '../../services/phone.service';
import { ProductCardComponent } from '../../components/product-card/product-card.component';
import { CategoryFilterComponent } from '../../components/category-filter/category-filter.component';
import { Phone } from '../../models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, ProductCardComponent, CategoryFilterComponent],
  template: `
    <!-- Hero Banner -->
    <section class="bg-linear-to-r from-primary-600 to-primary-700 text-white py-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div>
            <h1 class="text-4xl md:text-5xl font-bold mb-4">
              Les Derniers Smartphones
            </h1>
            <p class="text-xl mb-6 text-blue-100">
              Découvrez notre collection exclusive des meilleurs téléphones du marché avec des prix imbattables.
            </p>
            <div class="flex flex-col sm:flex-row gap-4">
              <button class="bg-white text-primary-600 font-semibold py-3 px-6 rounded-lg hover:bg-gray-100 transition-colors">
                Voir le Catalogue
              </button>
              <button class="border-2 border-white text-white font-semibold py-3 px-6 rounded-lg hover:bg-white hover:text-primary-600 transition-colors">
                Offres Spéciales
              </button>
            </div>
          </div>
          <div class="hidden lg:block">
            <img 
              src="https://images.pexels.com/photos/788946/pexels-photo-788946.jpeg?auto=compress&cs=tinysrgb&w=600" 
              alt="Latest Phones"
              class="rounded-lg shadow-xl"
            >
          </div>
        </div>
      </div>
    </section>

    <!-- Featured Products -->
    <section class="py-16 bg-gray-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-12">
          <h2 class="text-3xl font-bold text-gray-900 mb-4">Téléphones en Vedette</h2>
          <p class="text-gray-600 max-w-2xl mx-auto">
            Découvrez notre sélection des smartphones les plus populaires avec des caractéristiques exceptionnelles.
          </p>
        </div>
        
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
          <app-product-card 
            *ngFor="let phone of featuredPhones" 
            [phone]="phone">
          </app-product-card>
        </div>
      </div>
    </section>

    <!-- All Products -->
    <section class="py-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-8">
          <h2 class="text-3xl font-bold text-gray-900 mb-4">Tous nos Produits</h2>
        </div>
        
        <!-- Category Filter -->
        <app-category-filter></app-category-filter>
        
        <!-- Products Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <app-product-card 
            *ngFor="let phone of phones" 
            [phone]="phone">
          </app-product-card>
        </div>
        
        <!-- Empty State -->
        <div *ngIf="phones.length === 0" class="text-center py-12">
          <svg class="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
          </svg>
          <h3 class="text-lg font-medium text-gray-900 mb-2">Aucun produit trouvé</h3>
          <p class="text-gray-500">Essayez de modifier vos critères de recherche.</p>
        </div>
      </div>
    </section>

    <!-- Newsletter -->
    <section class="bg-gray-800 text-white py-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 class="text-3xl font-bold mb-4">Restez Informé</h2>
        <p class="text-gray-300 mb-8 max-w-2xl mx-auto">
          Inscrivez-vous à notre newsletter pour recevoir les dernières offres et nouveautés en avant-première.
        </p>
        <div class="flex flex-col sm:flex-row max-w-md mx-auto gap-4">
          <input 
            type="email" 
            placeholder="Votre adresse email"
            class="flex-1 px-4 py-3 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
          <button class="bg-primary-500 hover:bg-primary-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors">
            S'abonner
          </button>
        </div>
      </div>
    </section>
  `
})
export class HomeComponent implements OnInit {
  phones: Phone[] = [];
  featuredPhones: Phone[] = [];

  constructor(private phoneService: PhoneService) {}

  ngOnInit(): void {
    this.phoneService.phones$.subscribe(phones => {
      this.featuredPhones = phones.filter(phone => phone.isFeatured);
    });
    
    this.phoneService.filteredPhones$.subscribe(phones => {
      this.phones = phones;
    });
  }
}