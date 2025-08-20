/**
 * Constantes de couleurs pour l'application e-commerce
 * Contient toutes les couleurs disponibles pour les produits
 */

export interface PhoneColorDefinition {
  name: string;
  stock: number;
  cssColor: string;
  category: string;
}

/**
 * Couleurs Titanium pour iPhone et autres produits premium
 */
export const TITANIUM_COLORS: PhoneColorDefinition[] = [
  { name: 'Natural Titanium', stock: 25, cssColor: '#d5d8dc', category: 'titanium' },
  { name: 'Blue Titanium', stock: 20, cssColor: '#5dade2', category: 'titanium' },
  { name: 'White Titanium', stock: 15, cssColor: '#f8f9fa', category: 'titanium' },
  { name: 'Black Titanium', stock: 30, cssColor: '#2c2c2c', category: 'titanium' },
  { name: 'Titanium Black', stock: 35, cssColor: '#2c2c2c', category: 'titanium' },
  { name: 'Titanium Gray', stock: 25, cssColor: '#6c757d', category: 'titanium' },
  { name: 'Titanium Violet', stock: 20, cssColor: '#8e44ad', category: 'titanium' },
  { name: 'Titanium Yellow', stock: 15, cssColor: '#f4d03f', category: 'titanium' }
];

/**
 * Couleurs standard pour smartphones
 */
export const STANDARD_COLORS: PhoneColorDefinition[] = [
  { name: 'Black', stock: 50, cssColor: '#000000', category: 'standard' },
  { name: 'White', stock: 45, cssColor: '#ffffff', category: 'standard' },
  { name: 'Red', stock: 30, cssColor: '#ff0000', category: 'standard' },
  { name: 'Blue', stock: 35, cssColor: '#0000ff', category: 'standard' },
  { name: 'Green', stock: 25, cssColor: '#008000', category: 'standard' },
  { name: 'Yellow', stock: 20, cssColor: '#ffff00', category: 'standard' },
  { name: 'Purple', stock: 25, cssColor: '#800080', category: 'standard' },
  { name: 'Pink', stock: 30, cssColor: '#ffc0cb', category: 'standard' },
  { name: 'Orange', stock: 20, cssColor: '#ffa500', category: 'standard' },
  { name: 'Gray', stock: 40, cssColor: '#808080', category: 'standard' },
  { name: 'Silver', stock: 35, cssColor: '#c0c0c0', category: 'standard' },
  { name: 'Gold', stock: 25, cssColor: '#ffd700', category: 'standard' }
];

/**
 * Couleurs spécifiques Apple
 */
export const APPLE_COLORS: PhoneColorDefinition[] = [
  { name: 'Space Black', stock: 40, cssColor: '#1c1c1e', category: 'apple' },
  { name: 'Deep Purple', stock: 30, cssColor: '#5b2c87', category: 'apple' },
  { name: 'Midnight', stock: 35, cssColor: '#191970', category: 'apple' },
  { name: 'Starlight', stock: 25, cssColor: '#faf0e6', category: 'apple' },
  { name: 'Product Red', stock: 20, cssColor: '#ff3b30', category: 'apple' }
];

/**
 * Couleurs spécifiques Samsung
 */
export const SAMSUNG_COLORS: PhoneColorDefinition[] = [
  { name: 'Phantom Black', stock: 45, cssColor: '#2c2c2c', category: 'samsung' },
  { name: 'Phantom Silver', stock: 35, cssColor: '#e8e8e8', category: 'samsung' },
  { name: 'Phantom Violet', stock: 25, cssColor: '#9b59b6', category: 'samsung' },
  { name: 'Phantom Green', stock: 20, cssColor: '#27ae60', category: 'samsung' },
  { name: 'Cream', stock: 30, cssColor: '#f5f5dc', category: 'samsung' },
  { name: 'Lavender', stock: 25, cssColor: '#e6e6fa', category: 'samsung' },
  { name: 'Mint', stock: 20, cssColor: '#98fb98', category: 'samsung' }
];

/**
 * Couleurs spécifiques Google Pixel
 */
export const PIXEL_COLORS: PhoneColorDefinition[] = [
  { name: 'Obsidian', stock: 40, cssColor: '#36454f', category: 'pixel' },
  { name: 'Snow', stock: 35, cssColor: '#fffafa', category: 'pixel' },
  { name: 'Sage', stock: 25, cssColor: '#9caf88', category: 'pixel' },
  { name: 'Hazel', stock: 20, cssColor: '#8b7355', category: 'pixel' },
  { name: 'Porcelain', stock: 30, cssColor: '#f0f8ff', category: 'pixel' },
  { name: 'Bay', stock: 25, cssColor: '#4682b4', category: 'pixel' },
  { name: 'Coral', stock: 15, cssColor: '#ff7f50', category: 'pixel' }
];

/**
 * Toutes les couleurs disponibles
 */
export const ALL_PHONE_COLORS: PhoneColorDefinition[] = [
  ...TITANIUM_COLORS,
  ...STANDARD_COLORS,
  ...APPLE_COLORS,
  ...SAMSUNG_COLORS,
  ...PIXEL_COLORS
];

/**
 * Mapping des noms de couleurs vers leurs codes CSS
 */
export const COLOR_NAME_TO_CSS: { [key: string]: string } = ALL_PHONE_COLORS.reduce(
  (acc, color) => {
    acc[color.name.toLowerCase()] = color.cssColor;
    return acc;
  },
  {} as { [key: string]: string }
);

/**
 * Fonction utilitaire pour obtenir une couleur par nom
 */
export function getColorByName(colorName: string): PhoneColorDefinition | undefined {
  return ALL_PHONE_COLORS.find(
    color => color.name.toLowerCase() === colorName.toLowerCase()
  );
}

/**
 * Fonction utilitaire pour obtenir les couleurs par catégorie
 */
export function getColorsByCategory(category: string): PhoneColorDefinition[] {
  return ALL_PHONE_COLORS.filter(color => color.category === category);
}

/**
 * Fonction utilitaire pour obtenir le code CSS d'une couleur
 */
export function getColorCss(colorName: string): string {
  const lowerName = colorName.toLowerCase();
  return COLOR_NAME_TO_CSS[lowerName] || '#cccccc';
}