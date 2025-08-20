// Interfaces basées sur l'entité User du backend

export enum UserRole {
  USER = 'ROLE_USER',
  ADMIN = 'ROLE_ADMIN',
}

// Interface principale User basée sur l'entité backend
export interface User {
  id: string;
  userName: string;
  email: string;
  userPassword?: string; // Optionnel côté frontend pour sécurité
  firstName?: string;
  lastName?: string;
  phone?: string;
  role: UserRole;
  avatar?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Interface pour les requêtes d'authentification
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  userName: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

// Interface pour les réponses d'authentification
export interface AuthResponse {
  user: User;
  token: string;
  access_token?: string;
  refreshToken?: string;
}

// Interface pour la mise à jour du profil utilisateur
export interface UpdateUserRequest {
  userName?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  role?: UserRole;
}

// Interface pour les réponses paginées d'utilisateurs (admin)
export interface PaginatedUsersResponse {
  users: User[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Interface pour les analytics utilisateurs (admin)
export interface UserAnalytics {
  totalUsers: number;
  usersByMonth: { month: string; users: number }[];
  usersByRole: { role: string; count: number }[];
}