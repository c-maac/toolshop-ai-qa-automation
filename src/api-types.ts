export interface ProductImage {
  id: string;
  by_name: string;
  by_url: string;
  source_name: string;
  source_url: string;
  file_name: string;
  title: string;
}

export interface Brand {
  id: string;
  name: string;
  slug?: string;
}

export interface Category {
  id: string;
  name: string;
  slug?: string;
  parent_id: string | null;
  sub_categories?: Category[];
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  is_location_offer: boolean;
  is_rental: boolean;
  in_stock: boolean;
  is_eco_friendly: boolean;
  product_image: ProductImage;
  category: Category;
  brand: Brand;
}

export interface PaginatedProductResponse {
  current_page: number;
  data: Product[];
  from: number;
  to: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface ProductDetail extends Product {
  co2_rating: string;
  category: Category;
  brand: Brand;
  specs: ProductSpec[];
}

export interface ProductSpec {
  id: string;
  product_id: string;
  spec_name: string;
  spec_value: string;
  spec_unit: string | null;
}

export interface ProductSpecName {
  name: string;
  values: string[];
  unit: string | null;
}