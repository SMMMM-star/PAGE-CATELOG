'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { Minus, Plus, MessageCircle, ShoppingBag } from 'lucide-react';
import type { Product } from '@/lib/types';
import { useCartStore } from '@/lib/cart-store';
import { formatINR } from '@/lib/format';
import Gallery from '@/components/product/gallery';

export default function ProductDetail({
  product,
  whatsappNumber,
}: {
  product: Product;
  whatsappNumber: string;
}) {
  const router = useRouter();
  const add = useCartStore((s) => s.add);

  const [option, setOption] = useState<string | null>(product.options[0] ?? null);
  const [qty, setQty] = useState(1);
  const [touchedOption, setTouchedOption] = useState(false);

  const soldOut = product.status === 'sold_out';
  const discount =
    product.compare_at_price && product.compare_at_price > product.price
      ? Math.round(
          ((product.compare_at_price - product.price) / product.compare_at_price) * 100
        )
      : null;

  const waText = encodeURIComponent(
    `Hi! I'm interested in "${product.name}" priced at ${formatINR(product.price)}. Is it available?`
  );

  const handleAdd = () => {
    if (product.options.length > 0 && !option) {
      setTouchedOption(true);
      return;
    }
    add(
      {
        product_id: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: product.images[0],
        option,
      },
      qty
    );
    toast('Added to cart', {
      description: `${product.name}${option ? ` — ${option}` : ''} x${qty}`,
      action: {
        label: 'View cart',
        onClick: () => router.push('/cart'),
      },
    });
  };

  const statusBadge = () => {
    if (product.status === 'sold_out')
      return (
        <span className="rounded-full bg-ink/80 px-3 py-1 text-xs font-semibold text-white">
          Sold out
        </span>
      );
    if (product.status === 'made_to_order')
      return (
        <span className="rounded-full bg-terracotta-soft px-3 py-1 text-xs font-semibold text-terracotta">
          Made to order
        </span>
      );
    return null;
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-28 sm:py-12 md:pb-12">
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-[5fr_4fr] lg:gap-12">
        <Gallery images={product.images} name={product.name} />

        <div>
          <div className="flex items-center gap-2">
            {statusBadge()}
          </div>
          <h1 className="mt-3 text-2xl leading-tight text-ink sm:text-3xl md:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-baseline gap-3">
            <span className="text-2xl font-semibold text-terracotta">
              {formatINR(product.price)}
            </span>
            {product.compare_at_price && (
              <span className="text-base text-clay line-through">
                {formatINR(product.compare_at_price)}
              </span>
            )}
            {discount && (
              <span className="rounded-full bg-terracotta-soft px-2.5 py-0.5 text-xs font-semibold text-terracotta">
                {discount}% off
              </span>
            )}
          </div>

          <p className="mt-4 leading-relaxed text-clay">{product.description}</p>

          {/* Options */}
          {product.options.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center gap-1 text-sm font-medium text-ink">
                Colour
                <span className="text-terracotta">*</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.options.map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => setOption(o)}
                    className={`min-h-11 rounded-full border px-4 text-sm font-medium transition-colors ${
                      option === o
                        ? 'border-terracotta bg-terracotta text-white'
                        : 'border-sand bg-white text-ink hover:border-terracotta'
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
              {touchedOption && !option && (
                <p className="mt-2 text-xs text-terracotta">
                  Please pick a colour.
                </p>
              )}
            </div>
          )}

          {/* Quantity */}
          <div className="mt-6">
            <span className="text-sm font-medium text-ink">Quantity</span>
            <div className="mt-2 inline-flex items-center rounded-full border border-sand bg-white">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1}
                aria-label="Decrease quantity"
                className="flex h-11 w-11 items-center justify-center rounded-l-full text-ink transition-colors hover:bg-sand disabled:opacity-40"
              >
                <Minus className="h-4 w-4" aria-hidden />
              </button>
              <span className="w-10 text-center text-sm font-semibold" data-testid="qty">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(10, q + 1))}
                disabled={qty >= 10}
                aria-label="Increase quantity"
                className="flex h-11 w-11 items-center justify-center rounded-r-full text-ink transition-colors hover:bg-sand disabled:opacity-40"
              >
                <Plus className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <span className="ml-3 text-xs text-clay">Max 10 per order</span>
          </div>

          {/* Actions (desktop) */}
          <div className="mt-6 hidden gap-3 md:flex">
            <button
              type="button"
              onClick={handleAdd}
              disabled={soldOut}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-terracotta px-6 text-sm font-semibold text-white transition-colors hover:bg-terracotta-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden />
              {soldOut ? 'Sold out' : 'Add to cart'}
            </button>
            <a
              href={`https://wa.me/${whatsappNumber}?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-sand bg-white px-6 text-sm font-semibold text-ink transition-colors hover:border-terracotta hover:text-terracotta"
            >
              <MessageCircle className="h-4 w-4" aria-hidden />
              Ask on WhatsApp
            </a>
          </div>

          {/* Info rows */}
          <div className="mt-8 divide-y divide-sand rounded-2xl border border-sand bg-white text-sm">
            <div className="p-4">
              <p className="font-medium text-ink">Delivery</p>
              <p className="mt-1 text-clay">
                Dispatched in 2–3 days, delivered in 5–7 days across India.
              </p>
            </div>
            <div className="p-4">
              <p className="font-medium text-ink">Handmade note</p>
              <p className="mt-1 text-clay">
                Each piece is made by hand, so slight variations in colour and
                size are what make it yours.
              </p>
            </div>
            <div className="p-4">
              <p className="font-medium text-ink">Payment</p>
              <p className="mt-1 text-clay">
                Cash on Delivery or UPI — pay after we confirm your order on
                WhatsApp.
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs text-clay">
            Want it gift-wrapped or in a different colour?{' '}
            <a
              href={`https://wa.me/${whatsappNumber}?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-terracotta hover:underline"
            >
              Message us
            </a>{' '}
            or <Link href="/contact" className="font-medium text-terracotta hover:underline">contact us</Link>.
          </p>
        </div>
      </div>

      {/* Sticky mobile bottom bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-sand bg-white/95 p-3 backdrop-blur md:hidden">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleAdd}
            disabled={soldOut}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-terracotta px-4 text-sm font-semibold text-white transition-colors hover:bg-terracotta-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden />
            {soldOut ? 'Sold out' : `Add to cart · ${formatINR(product.price * qty)}`}
          </button>
          <a
            href={`https://wa.me/${whatsappNumber}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Ask on WhatsApp"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-sand text-ink transition-colors hover:border-terracotta hover:text-terracotta"
          >
            <MessageCircle className="h-5 w-5" aria-hidden />
          </a>
        </div>
      </div>
    </div>
  );
}
