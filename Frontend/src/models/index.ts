// Fichier d'index pour centraliser tous les exports des modèles

// Core models
export { User, UserRole, AuthResponse, UpdateUserRequest, PaginatedUsersResponse } from './user.interface';
export { Phone, PhoneColor, PhoneResponse, BackendPhone, CreatePhoneRequest, UpdatePhoneRequest } from './phone.model';
export { Category, BackendCategory, CreateCategoryRequest, UpdateCategoryRequest } from './category.interface';

// E-commerce models
export { Cart, CartItem, CartItemData, BackendCart, BackendCartItem, AddToCartRequest, UpdateCartItemRequest } from './cart.interface';
export { Order, OrderItem, OrderStatus, BillingAddress, PaymentResult, CreateOrderRequest, UpdateOrderRequest, PaginatedOrdersResponse } from './order.interface';

// Payment models
export { PaymentMethod, BillingAddress as PaymentBillingAddress, CardDetails } from './payment.interface';

// Validators supprimés - utilisation de validations simples avec ngModel

// Admin interfaces - exported individually to avoid conflicts
// export * from './admin.interface';