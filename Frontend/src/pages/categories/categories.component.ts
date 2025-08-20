import { Component, OnInit } from '@angular/core';
import { PhoneService } from '../../services/phone.service';
import { CategoryTableComponent } from '../../components/category-table/category-table.component';

@Component({
  selector: 'app-categories',
  template: `
    <div class="container mx-auto px-4 py-8">
      <h1 class="text-2xl font-bold text-gray-900 mb-6">Catégories</h1>
      <p class="text-gray-600 mb-8">Découvrez notre sélection de produits par catégorie</p>
      
      <div class="bg-white shadow-md rounded-lg overflow-hidden">
        <app-category-table></app-category-table>
      </div>
    </div>
  `,
  styles: [],
  standalone: true,
  imports: [CategoryTableComponent]
})
export class CategoriesComponent implements OnInit {

  constructor(private phoneService: PhoneService) { }

  ngOnInit(): void {
    // Les catégories sont automatiquement chargées via l'Observable categories$
  }
}