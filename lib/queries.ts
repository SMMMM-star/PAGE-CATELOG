// TODO(Claude Code): replace mock with Supabase
import { categories, products, settings } from './mock-data';
import type { Category, Product, SortOption, StoreSettings } from './types';

export async function getSettings(): Promise<StoreSettings> {
  return settings;
}

export async function getCategories(): Promise<Category[]> {
  return [...categories].sort((a, b) => a.sort_order - b.sort_order);
}

export async function getProducts(opts?: {
  categorySlug?: string;
  search?: string;
  sort?: SortOption;
}): Promise<Product[]> {
  let list = products.filter((p) => p.is_active);

  if (opts?.categorySlug) {
    const cat = categories.find((c) => c.slug === opts.categorySlug);
    list = cat ? list.filter((p) => p.category_id === cat.id) : [];
  }

  if (opts?.search) {
    const q = opts.search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }

  switch (opts?.sort) {
    case 'price-asc':
      list.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      list.sort((a, b) => b.price - a.price);
      break;
    default:
      list.sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  return list;
}

export async function getFeaturedProducts(): Promise<Product[]> {
  return products.filter((p) => p.is_active && p.is_featured);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return products.find((p) => p.slug === slug && p.is_active) ?? null;
}

export async function getRelatedProducts(
  product: Product
): Promise<Product[]> {
  const related = products
    .filter((p) => p.id !== product.id && p.is_active)
    .sort((a, b) => {
      const aSame = a.category_id === product.category_id ? 0 : 1;
      const bSame = b.category_id === product.category_id ? 0 : 1;
      return aSame - bSame;
    });
  return related.slice(0, 4);
}
