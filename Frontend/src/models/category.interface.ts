// Interfaces basées sur l'entité Category du backend

// Interface principale Category basée sur l'entité backend
export interface Category {
  id: string;
  name: string;
  image?: string;
  description?: string;
  productCount?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// Interface pour créer une catégorie
export interface CreateCategoryRequest {
  name: string;
  description?: string;
  image?: string;
}

// Interface pour mettre à jour une catégorie
export interface UpdateCategoryRequest {
  name?: string;
  description?: string;
  image?: string;
}

// Interface pour les catégories côté backend (mapping)
export interface BackendCategory {
  id: string;
  name: string;
  description?: string;
  image?: string;
  productCount?: number;
}

// Interface pour les réponses paginées de catégories
export interface PaginatedCategoriesResponse {
  categories: Category[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
