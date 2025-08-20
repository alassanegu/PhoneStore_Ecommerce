import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PhoneService } from '../../services/phone.service';
import { Category } from '../../models';

@Component({
  selector: 'app-category-filter',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white p-4 rounded-lg shadow-sm border mb-6">
      <h3 class="text-lg font-semibold mb-4">Catégories</h3>
      <div class="flex flex-wrap gap-4">
        <div class="flex flex-col items-center">
          <button 
            (click)="selectCategory('all')"
            [class]="selectedCategory === 'all' ? 'border-2 border-primary-500' : 'border border-gray-200'"
            class="w-16 h-16 rounded-full overflow-hidden mb-2 flex items-center justify-center bg-gray-100"
          >
            <span class="text-sm font-medium">Tous</span>
          </button>
          <span class="text-xs">Tous</span>
        </div>
        
        <div *ngFor="let category of categories" class="flex flex-col items-center">
          <button 
            (click)="selectCategory(category.id)"
            [class]="selectedCategory === category.id ? 'border-2 border-primary-500' : 'border border-gray-200'"
            class="w-16 h-16 rounded-full overflow-hidden mb-2"
          >
            <img [src]="category.image" [alt]="category.name" class="w-full h-full object-cover">
          </button>
          <span class="text-xs">{{ category.name }}</span>
        </div>
      </div>
    </div>
  `
})
export class CategoryFilterComponent implements OnInit {
  categories: Category[] = [];
  selectedCategory = 'all';

  constructor(private phoneService: PhoneService) {}

  ngOnInit(): void {
    // this.phoneService.categories$.subscribe(categories => {
    //   this.categories = categories;
    // });
  }

  selectCategory(categoryId: string): void {
    // console.log(categoryId);
    // this.selectedCategory = categoryId;
    // if (categoryId === 'all') {
    //   this.phoneService.filterByCategory('all');
    // } else {
    //   const category = this.categories.find(c => c.id === categoryId);
    //   if (category) {
    //     this.phoneService.filterByCategory(category.id);
    //   }
    // }
  }
}