import { Injectable } from '@angular/core';
import { 
  ALL_PHONE_COLORS, 
  COLOR_NAME_TO_CSS, 
  PhoneColorDefinition,
  getColorByName,
  getColorsByCategory,
  getColorCss
} from '../constants/colors.constants';

export interface ColorInfo {
  name: string;
  cssColor: string;
  category?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ColorService {
  private colorMap: { [key: string]: string } = COLOR_NAME_TO_CSS;

  constructor() {}

  /**
   * Convertit un nom de couleur en code CSS hexadécimal
   * @param colorName Le nom de la couleur
   * @returns Le code couleur CSS correspondant
   */
  convertColorNameToCss(colorName: string): string {
    return getColorCss(colorName);
  }

  /**
   * Sépare les couleurs multiples et retourne un tableau d'objets couleur
   * @param colorString Chaîne contenant une ou plusieurs couleurs séparées par ';'
   * @param stockQuantity Quantité en stock pour ces couleurs
   * @returns Tableau d'objets ColorInfo
   */
  parseMultipleColors(colorString: string, stockQuantity: number = 0): ColorInfo[] {
    if (!colorString) return [];
    
    const colorNames = colorString.split(';').map(c => c.trim()).filter(c => c.length > 0);
    
    return colorNames.map(colorName => ({
      name: colorName,
      cssColor: this.convertColorNameToCss(colorName),
      category: this.getColorCategory(colorName)
    }));
  }

  /**
   * Détermine la catégorie d'une couleur
   * @param colorName Le nom de la couleur
   * @returns La catégorie de la couleur
   */
  private getColorCategory(colorName: string): string {
    const colorDef = getColorByName(colorName);
    return colorDef?.category || 'standard';
  }

  /**
   * Ajoute une nouvelle couleur au mapping
   * @param colorName Le nom de la couleur
   * @param cssColor Le code CSS correspondant
   */
  addColor(colorName: string, cssColor: string): void {
    this.colorMap[colorName.toLowerCase()] = cssColor;
  }

  /**
   * Retourne toutes les couleurs disponibles
   * @returns Objet contenant tous les mappings de couleurs
   */
  getAllColors(): { [key: string]: string } {
    return { ...this.colorMap };
  }

  /**
   * Vérifie si une couleur existe dans le mapping
   * @param colorName Le nom de la couleur
   * @returns true si la couleur existe, false sinon
   */
  hasColor(colorName: string): boolean {
    return this.colorMap.hasOwnProperty(colorName.toLowerCase());
  }

  /**
   * Retourne les couleurs d'une catégorie spécifique
   * @param category La catégorie recherchée
   * @returns Tableau des couleurs de la catégorie
   */
  getColorsByCategory(category: string): ColorInfo[] {
    return getColorsByCategory(category).map(colorDef => ({
      name: colorDef.name,
      cssColor: colorDef.cssColor,
      category: colorDef.category
    }));
  }

  /**
   * Retourne toutes les définitions de couleurs disponibles
   * @returns Tableau de toutes les couleurs avec leurs informations complètes
   */
  getAllColorDefinitions(): PhoneColorDefinition[] {
    return ALL_PHONE_COLORS;
  }

  /**
   * Recherche une couleur par son nom
   * @param colorName Le nom de la couleur
   * @returns La définition de la couleur ou undefined
   */
  findColorByName(colorName: string): PhoneColorDefinition | undefined {
    return getColorByName(colorName);
  }
}