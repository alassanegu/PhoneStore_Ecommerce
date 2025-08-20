import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgFor } from '@angular/common';
import { Category } from '../../models';
import { PhoneService } from '../../services/phone.service';

@Component({
  selector: 'app-category-table',
  standalone: true,
  imports: [NgFor],
  template: `
    <div class="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
      <table class="min-w-full divide-y divide-gray-300">
        <thead class="bg-gray-50">
          <tr>
            <th scope="col" class="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">Image</th>
            <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Nom</th>
            <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Description</th>
            <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Nombre de produits</th>
            <th scope="col" class="relative py-3.5 pl-3 pr-4 sm:pr-6">
              <span class="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200 bg-white">
          <tr *ngFor="let category of categories">
            <td class="whitespace-nowrap py-4 pl-4 pr-3 text-sm sm:pl-6">
              <div class="flex items-center">
                <div class="h-10 w-10 shrink-0">
                  <img class="h-10 w-10 rounded-full object-cover" [src]="category.image" [alt]="category.name">
                </div>
              </div>
            </td>
            <td class="whitespace-nowrap px-3 py-4 text-sm text-gray-900">{{ category.name }}</td>
            <td class="px-3 py-4 text-sm text-gray-500">{{ category.description }}</td>
            <td class="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{{ category.productCount }}</td>
            <td class="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
              <button (click)="viewCategory(category.id)" class="text-primary-600 hover:text-primary-900">Voir<span class="sr-only">, {{ category.name }}</span></button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }
  `]
})
export class CategoryTableComponent implements OnInit {
  categories: Category[] = [];

  constructor(
    private phoneService: PhoneService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.phoneService.categories$.subscribe(categories => {
      this.categories = categories;
    });
  }

  viewCategory(categoryId: string): void {
    // Naviguer vers une page de catégorie ou filtrer les produits par catégorie
    this.router.navigate(['/products'], { queryParams: { category: categoryId } });
  }
}