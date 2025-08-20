// Interfaces basées sur l'entité Phone du backend

// Interface pour les couleurs de téléphone
export interface PhoneColor {
  name: string;
  code: string;
  stockQuantity: number;
}

// Interface pour les spécifications
export interface PhoneSpecifications {
  screen: string;
  storage: string;
  ram: string;
  camera: string;
  battery: string;
  os: string;
}

// Interface pour créer un téléphone
export interface CreatePhoneRequest {
  name: string;
  brand: string;
  categoryId: string;
  price: number;
  originalPrice?: number;
  description: string;
  specifications: PhoneSpecifications;
  features: string[];
  colors: PhoneColor[];
  stockQuantity: number;
  rating?: number;
  reviews?: number;
  isFeatured?: boolean;
}

// Interface pour mettre à jour un téléphone
export interface UpdatePhoneRequest {
  id: string;
  name?: string;
  brand?: string;
  categoryId?: string;
  price?: number;
  originalPrice?: number;
  description?: string;
  specifications?: Partial<PhoneSpecifications>;
  features?: string[];
  colors?: PhoneColor[];
  stockQuantity?: number;
  rating?: number;
  reviews?: number;
  isFeatured?: boolean;
}

// Interface principale Phone basée sur l'entité backend
export interface Phone {
  id: string;
  name: string;
  brand: string;
  categoryId: string;
  price: number;
  originalPrice?: number;
  image: string;
  images: string[];
  description: string;
  specifications: PhoneSpecifications;
  features: string[];
  colors: PhoneColor[];
  stockQuantity: number;
  rating?: number;
  reviews?: number;
  isFeatured?: boolean;
  createdAt: Date;
  updatedAt: Date;
  // Propriété optionnelle pour la compatibilité avec l'ancien code
  category?: { name: string };
}

// Interface pour les réponses paginées de téléphones
export interface PhoneResponse {
  phones: Phone[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Interface pour les réponses paginées de produits (admin)
export interface PaginatedProductsResponse {
  phones: Phone[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Interface pour les analytics de produits (admin)
export interface ProductAnalytics {
  totalProducts: number;
  productsByCategory: { category: any; count: number }[];
  lowStockProducts: Phone[];
}

// Interface pour les téléphones côté backend (mapping)
export interface BackendPhone {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  originalPrice?: number;
  image: string;
  images: string[];
  description: string;
  specifications: PhoneSpecifications;
  features: string[];
  colors: PhoneColor[];
  stockQuantity: number;
  rating: number;
  reviews: number;
  isFeatured: boolean;
  createdAt?: string;
  updatedAt?: string;
}