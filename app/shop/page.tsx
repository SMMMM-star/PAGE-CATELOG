import Link from 'next/link';
import { SearchX } from 'lucide-react';
import { getCategories, getProducts } from '@/lib/queries';
import type { SortOption } from '@/lib/types';
import ProductCard from '@/components/product-card';
import ShopFilters from '@/components/shop-filters';

export const metadata = { title: 'Shop' };

export const dynamic = 'force-dynamic';

export default async function ShopPage({
  searchParams,
}: {
  searchParams: { category?: string; q?: string; sort?: string };
}) {
  const category = searchParams.category;
  const q = searchParams.q ?? '';
  const sort = (searchParams.sort as SortOption) || 'newest';

  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts({ categorySlug: category, search: q, sort }),
  ]);

  const chips = [
    { slug: undefined, label: 'All' },
    ...categories.map((c) => ({ slug: c.slug, label: c.name })),
  ];

  const chipQuery = (slug?: string) => {
    const params = new URLSearchParams();
    if (slug) params.set('category', slug);
    if (q) params.set('q', q);
    if (sort !== 'newest') params.set('sort', sort);
    const qs = params.toString();
    return qs ? `/shop?${qs}` : '/shop';
  };

  const sortQuery = () => {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (q) params.set('q', q);
    const qs = params.toString();
    return qs ? `/shop?${qs}&` : '/shop?';
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <h1 className="text-3xl text-ink sm:text-4xl">Shop</h1>
      <p className="mt-2 text-sm text-clay">
        Handmade in small batches — what you see is what we made.
      </p>

      {/* Category chips + search */}
      <div className="mt-6 flex flex-col gap-4">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {chips.map((chip) => (
            <Link
              key={chip.label}
              href={chipQuery(chip.slug)}
              className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                category === chip.slug || (!category && !chip.slug)
                  ? 'border-terracotta bg-terracotta text-white'
                  : 'border-sand bg-white text-clay hover:border-terracotta hover:text-terracotta'
              }`}
            >
              {chip.label}
            </Link>
          ))}
        </div>

        <div className="flex gap-2">
          <ShopFilters hiddenFields={{ category, sort: sort !== 'newest' ? sort : undefined }}>
            <div className="flex flex-1 gap-2">
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Search pieces..."
                className="h-11 w-full min-w-0 rounded-full border border-sand bg-white px-4 text-sm text-ink placeholder:text-clay/70 focus:border-terracotta focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-11 rounded-full bg-ink px-5 text-sm font-semibold text-white transition-colors hover:bg-terracotta"
              >
                Search
              </button>
            </div>
          </ShopFilters>
          <ShopFilters hiddenFields={{ category, q: q || undefined }}>
            <select
              name="sort"
              defaultValue={sort}
              onChange={(e) => e.currentTarget.form?.requestSubmit()}
              aria-label="Sort products"
              className="h-11 rounded-full border border-sand bg-white px-4 text-sm text-ink focus:border-terracotta focus:outline-none"
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </ShopFilters>
        </div>
      </div>

      {/* Grid */}
      {products.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="mt-16 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-sand bg-white px-6 py-16 text-center">
          <SearchX className="h-10 w-10 text-clay" aria-hidden />
          <h2 className="text-lg text-ink">Nothing found</h2>
          <p className="max-w-xs text-sm text-clay">
            No pieces match your search. Try a different word or browse all
            categories.
          </p>
          <Link
            href="/shop"
            className="mt-2 inline-flex min-h-11 items-center rounded-full bg-terracotta px-6 text-sm font-semibold text-white transition-colors hover:bg-terracotta-hover"
          >
            Clear filters
          </Link>
        </div>
      )}
    </div>
  );
}
