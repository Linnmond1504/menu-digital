export interface Category {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  category_id: string | null;
  is_available: boolean;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  // Campos derivados (joins)
  category?: Category | null;
  tags?: Tag[];
}

export interface Combo {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  is_available: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  // Campos derivados
  products?: { product: Product; quantity: number }[];
}

export interface ProductFormData {
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  category_id: string | null;
  is_available: boolean;
  is_featured: boolean;
  tag_ids: string[];
}

export interface ComboFormData {
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  is_available: boolean;
  product_ids: { product_id: string; quantity: number }[];
}
