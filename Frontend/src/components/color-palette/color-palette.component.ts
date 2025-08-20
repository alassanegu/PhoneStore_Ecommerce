import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ColorService, ColorInfo } from '../../services/color.service';
import { PhoneColorDefinition } from '../../constants/colors.constants';

@Component({
  selector: 'app-color-palette',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="color-palette">
      <h3 *ngIf="title" class="text-lg font-semibold mb-3">{{ title }}</h3>
      
      <!-- Affichage par catégorie -->
      <div *ngIf="showByCategory" class="space-y-4">
        <div *ngFor="let category of categories" class="category-section">
          <h4 class="text-md font-medium mb-2 capitalize">{{ category }}</h4>
          <div class="flex flex-wrap gap-2">
            <div 
              *ngFor="let color of getColorsByCategory(category)"
              class="color-item cursor-pointer transition-transform hover:scale-110"
              [class.selected]="selectedColor?.name === color.name"
              (click)="selectColor(color)"
              [title]="color.name + ' - Stock: ' + (color.stock || 0)"
            >
              <div 
                class="w-8 h-8 rounded-full border-2 border-gray-300 shadow-sm"
                [style.background-color]="color.cssColor"
                [class.border-blue-500]="selectedColor?.name === color.name"
                [class.opacity-50]="color.stock === 0"
              ></div>
              <span class="text-xs text-center mt-1 block truncate max-w-16">{{ color.name }}</span>
              <span *ngIf="showStock" class="text-xs text-gray-500 text-center block">{{ color.stock || 0 }}</span>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Affichage simple -->
      <div *ngIf="!showByCategory" class="flex flex-wrap gap-2">
        <div 
          *ngFor="let color of colors"
          class="color-item cursor-pointer transition-transform hover:scale-110"
          [class.selected]="selectedColor?.name === color.name"
          (click)="selectColor(color)"
          [title]="color.name + (color.stock !== undefined ? ' - Stock: ' + color.stock : '')"
        >
          <div 
            class="w-8 h-8 rounded-full border-2 border-gray-300 shadow-sm"
            [style.background-color]="color.cssColor"
            [class.border-blue-500]="selectedColor?.name === color.name"
            [class.opacity-50]="color.stock === 0"
          ></div>
          <span class="text-xs text-center mt-1 block truncate max-w-16">{{ color.name }}</span>
          <span *ngIf="showStock && color.stock !== undefined" class="text-xs text-gray-500 text-center block">{{ color.stock }}</span>
        </div>
      </div>
      
      <!-- Couleur sélectionnée -->
      <div *ngIf="selectedColor && showSelectedInfo" class="mt-4 p-3 bg-gray-50 rounded-lg">
        <h4 class="font-medium mb-2">Couleur sélectionnée :</h4>
        <div class="flex items-center space-x-3">
          <div 
            class="w-12 h-12 rounded-full border-2 border-gray-300"
            [style.background-color]="selectedColor.cssColor"
          ></div>
          <div>
            <p class="font-medium">{{ selectedColor.name }}</p>
            <p class="text-sm text-gray-600">{{ selectedColor.cssColor }}</p>
            <p *ngIf="selectedColor.stock !== undefined" class="text-sm text-gray-600">
              Stock: {{ selectedColor.stock }}
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .color-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      min-width: 4rem;
    }
    
    .color-item.selected {
      transform: scale(1.1);
    }
    
    .category-section {
      border-left: 3px solid #e5e7eb;
      padding-left: 1rem;
    }
  `]
})
export class ColorPaletteComponent {
  @Input() title?: string;
  @Input() colors: (ColorInfo & { stock?: number })[] = [];
  @Input() showByCategory: boolean = false;
  @Input() showStock: boolean = true;
  @Input() showSelectedInfo: boolean = true;
  @Input() categories: string[] = ['titanium', 'apple', 'samsung', 'pixel', 'standard'];
  @Input() selectedColor?: ColorInfo & { stock?: number };
  
  @Output() colorSelected = new EventEmitter<ColorInfo & { stock?: number }>();

  constructor(private colorService: ColorService) {}

  ngOnInit() {
    // Si aucune couleur n'est fournie, charger toutes les couleurs
    if (this.colors.length === 0) {
      this.loadAllColors();
    }
  }

  private loadAllColors() {
    const allColorDefs = this.colorService.getAllColorDefinitions();
    this.colors = allColorDefs.map(colorDef => ({
      name: colorDef.name,
      cssColor: colorDef.cssColor,
      category: colorDef.category,
      stock: colorDef.stock
    }));
  }

  getColorsByCategory(category: string): (ColorInfo & { stock?: number })[] {
    return this.colors.filter(color => color.category === category);
  }

  selectColor(color: ColorInfo & { stock?: number }) {
    this.selectedColor = color;
    this.colorSelected.emit(color);
  }

  /**
   * Méthode utilitaire pour parser des couleurs multiples
   * Utile pour les composants qui reçoivent des chaînes comme "Titanium Black; Titanium Yellow"
   */
  parseColorsString(colorsString: string, stock: number = 0): (ColorInfo & { stock?: number })[] {
    return this.colorService.parseMultipleColors(colorsString, stock).map(colorInfo => ({
      ...colorInfo,
      stock
    }));
  }
}