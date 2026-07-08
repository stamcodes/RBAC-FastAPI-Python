export interface User {
  id: number;
  name: string;
  email: string;
  is_active: boolean;
  role_id?: number; // Optional or required depending on your DB
  role_name?: string;
}

export interface Role {
  id: number;
  name: string; // Matches backend database column
}
export interface Permission {
  id: number;
  name: string;
  description?: string;
}
export interface Branch {
  id: number;
  name: string;
  location: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: string;
  is_active: boolean;
  categories: { id: number; name: string }[];
}

export interface ProductVariant {
  id: number;
  product_id: number;
  sku: string;
  price: string;
  stock_quantity: number;
  options: VariantOption[];
  is_active: boolean;
}

export interface VariantOption {
  type: string;
  value: string;
}

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role_id: number;
  is_active: boolean;
  permissions: string[];
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}
