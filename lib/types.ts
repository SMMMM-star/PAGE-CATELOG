export interface Category {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
}

export type ProductStatus = 'available' | 'sold_out' | 'made_to_order';

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compare_at_price: number | null;
  category_id: string | null;
  images: string[];
  options: string[];
  stock_quantity: number | null;
  status: ProductStatus;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface StoreSettings {
  store_name: string;
  tagline: string;
  whatsapp_number: string;
  instagram_handle: string;
  email: string;
  upi_id: string;
  shipping_fee: number;
  free_shipping_above: number | null;
  cod_enabled: boolean;
  about_text: string;
}

export type SortOption = 'newest' | 'price-asc' | 'price-desc';

export interface CartItem {
  product_id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  option: string | null;
  quantity: number;
}
