// Interfaces basées sur les entités Cart et CartItem du backend

// Interface pour les couleurs de téléphone
export interface PhoneColor {
  name: string;
  code: string;
  stockQuantity: number;
}

// Interface pour les informations de téléphone dans le panier
export interface CartPhone {
  id: string;
  name: string;
  price: number;
  image: string;
  color?: string;
}

// Interface principale CartItem basée sur l'entité backend
export interface CartItem {
  id: string;
  cartId?: string;
  phoneId?: string;
  phone: CartPhone;
  quantity: number;
  selectedColor?: string;
  unitPrice?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// Interface principale Cart basée sur l'entité backend
export interface Cart {
  id: string;
  userId: string;
  items: CartItem[];
  createdAt: Date;
  updatedAt: Date;
}

// Interface pour ajouter un item au panier
export interface AddToCartRequest {
  phoneId: string;
  quantity: number;
  selectedColor?: string;
}

// Interface pour mettre à jour un item du panier
export interface UpdateCartItemRequest {
  quantity: number;
}

// Interface pour les données d'item du panier (interne)
export interface CartItemData {
  phoneId: string;
  quantity: number;
  selectedColor?: string;
}

// Interface pour les items du panier côté backend
export interface BackendCartItem {
  id: string;
  cartId: string;
  phoneId: string;
  quantity: number;
  selectedColor?: string;
  unitPrice: number;
  phone: {
    id: string;
    name: string;
    price: number;
    image: string;
  };
}

// Interface pour le panier côté backend
export interface BackendCart {
  id: string;
  userId: string;
  items: BackendCartItem[];
  createdAt: string;
  updatedAt: string;
}