import Link from 'next/link';
import Image from 'next/image';
import { formatINR } from '@/lib/format';
import type { Product } from '@/lib/types';

function StatusBadge({ status }: { status: Product['status'] }) {
  if (status === 'available') return null;
  const label = status === 'sold_out' ? 'Sold out' : 'Made to order';
  return (
    <span
      className={`absolute left-3 top-3 z-10 rounded-full px-3 py-1 text-xs font-semibold ${
        status === 'sold_out'
          ? 'bg-ink/80 text-white'
          : 'bg-white/95 text-ink shadow-soft'
      }`}
    >
      {label}
    </span>
  );
}

export default function ProductCard({ product }: { product: Product }) {
  const discount =
    product.compare_at_price && product.compare_at_price > product.price
      ? Math.round(
          ((product.compare_at_price - product.price) /
            product.compare_at_price) *
            100
        )
      : null;

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group block overflow-hidden rounded-2xl border border-sand bg-white shadow-soft transition-shadow hover:shadow-card"
    >
      <div className="relative aspect-square overflow-hidden">
        <StatusBadge status={product.status} />
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="p-3 sm:p-4">
        <h3 className="line-clamp-1 text-sm font-medium text-ink sm:text-base">
          {product.name}
        </h3>
        <div className="mt-1 flex flex-wrap items-baseline gap-2">
          <span className="text-sm font-semibold text-terracotta sm:text-base">
            {formatINR(product.price)}
          </span>
          {product.compare_at_price && (
            <span className="text-xs text-clay line-through">
              {formatINR(product.compare_at_price)}
            </span>
          )}
          {discount && (
            <span className="rounded-full bg-terracotta-soft px-2 py-0.5 text-[11px] font-semibold text-terracotta">
              {discount}% off
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
