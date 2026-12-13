const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/v1';

export interface ProductVariant {
  id: string;
  size: string | null;
  color: string | null;
  color_hex: string | null;
  price_pkr: number;
  compare_price_pkr: number | null;
  stock: number;
  is_default: boolean;
  sku: string | null;
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
  logo_url: string | null;
  cover_url: string | null;
  is_verified: boolean;
  cashback_pct: number;
  description: string | null;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  parent_id: string | null;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  images: string[];
  tags: string[];
  created_at: string;
  default_price_pkr: number;
  brand: Brand;
  category: Category;
  product_variants: ProductVariant[];
}

export interface ProductListItem extends Omit<Product, 'product_variants' | 'description'> {
  product_variants: Pick<ProductVariant, 'id' | 'price_pkr' | 'compare_price_pkr' | 'stock' | 'is_default'>[];
}

export interface ListMeta { total: number; page: number; limit: number }

async function apiFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { next: { revalidate: 60 } });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw Object.assign(new Error(err.message ?? 'API error'), { status: res.status });
  }
  return res.json();
}

export const getProducts = (params?: Record<string, string>) => {
  const qs = params ? '?' + new URLSearchParams(params).toString() : '';
  return apiFetch<{ data: ProductListItem[]; meta: ListMeta }>(`/products${qs}`);
};

export const getProduct = (id: string) =>
  apiFetch<Product>(`/products/${id}`);
