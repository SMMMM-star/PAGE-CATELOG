'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/lib/cart-store';
import { formatINR } from '@/lib/format';
import type { StoreSettings } from '@/lib/types';

function QtyStepper({
  productId,
  option,
  quantity,
}: {
  productId: string;
  option: string | null;
  quantity: number;
}) {
  const updateQuantity = useCartStore((s) => s.updateQuantity);

  return (
    <div className="inline-flex items-center rounded-full border border-sand bg-white">
      <button
        type="button"
        onClick={() => updateQuantity(productId, option, quantity - 1)}
        aria-label="Decrease quantity"
        className="flex h-11 w-11 items-center justify-center rounded-l-full text-ink transition-colors hover:bg-sand"
      >
        <Minus className="h-4 w-4" aria-hidden />
      </button>
      <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
      <button
        type="button"
        onClick={() => updateQuantity(productId, option, Math.min(10, quantity + 1))}
        disabled={quantity >= 10}
        aria-label="Increase quantity"
        className="flex h-11 w-11 items-center justify-center rounded-r-full text-ink transition-colors hover:bg-sand disabled:opacity-40"
      >
        <Plus className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}

export default function CartPageClient({ settings }: { settings: StoreSettings }) {
  const items = useCartStore((s) => s.items);
  const remove = useCartStore((s) => s.remove);
  const clear = useCartStore((s) => s.clear);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const freeAbove = settings.free_shipping_above;
  const qualifiesFree = freeAbove !== null && subtotal >= freeAbove;
  const shipping =
    items.length === 0 || qualifiesFree ? 0 : settings.shipping_fee;
  const total = subtotal + shipping;
  const shortfall =
    freeAbove !== null && !qualifiesFree && items.length > 0
      ? freeAbove - subtotal
      : null;

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-20 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-terracotta-soft">
          <ShoppingBag className="h-8 w-8 text-terracotta" aria-hidden />
        </div>
        <h1 className="text-2xl text-ink">Your cart is empty</h1>
        <p className="max-w-xs text-sm text-clay">
          Fill it with something handmade — bracelets, flowers and more await.
        </p>
        <Link
          href="/shop"
          className="mt-2 inline-flex min-h-11 items-center rounded-full bg-terracotta px-7 text-sm font-semibold text-white transition-colors hover:bg-terracotta-hover"
        >
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <h1 className="text-3xl text-ink sm:text-4xl">Your cart</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[3fr_2fr]">
        {/* Items */}
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={`${item.product_id}-${item.option ?? 'noopt'}`}
              className="flex gap-4 rounded-2xl border border-sand bg-white p-3 shadow-soft sm:p-4"
            >
              <Link
                href={`/product/${item.slug}`}
                className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl sm:h-24 sm:w-24"
              >
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/product/${item.slug}`}
                        className="line-clamp-1 text-sm font-medium text-ink hover:text-terracotta sm:text-base"
                      >
                        {item.name}
                      </Link>
                      {item.option && (
                        <p className="mt-0.5 text-xs text-clay">{item.option}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(item.product_id, item.option)}
                      aria-label={`Remove ${item.name} from cart`}
                      className="flex h-11 w-11 items-center justify-center rounded-full text-clay transition-colors hover:bg-terracotta-soft hover:text-terracotta"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <QtyStepper
                    productId={item.product_id}
                    option={item.option}
                    quantity={item.quantity}
                  />
                  <span className="text-sm font-semibold text-ink">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={clear}
            className="text-sm text-clay underline hover:text-terracotta"
          >
            Clear cart
          </button>
        </div>

        {/* Summary */}
        <div>
          <div className="rounded-2xl border border-sand bg-white p-5 shadow-soft lg:sticky lg:top-24">
            <h2 className="text-lg text-ink">Order summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-clay">Subtotal</dt>
                <dd className="font-medium text-ink">{formatINR(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-clay">Shipping</dt>
                <dd className="font-medium text-ink">
                  {qualifiesFree ? (
                    <span className="text-green-700">FREE</span>
                  ) : (
                    formatINR(shipping)
                  )}
                </dd>
              </div>
              <div className="flex justify-between border-t border-sand pt-3 text-base">
                <dt className="font-semibold text-ink">Total</dt>
                <dd className="font-semibold text-terracotta">{formatINR(total)}</dd>
              </div>
            </dl>
            {shortfall !== null && (
              <p className="mt-3 rounded-xl bg-terracotta-soft px-3 py-2 text-xs font-medium text-terracotta">
                Add {formatINR(shortfall)} more for free shipping
              </p>
            )}
            <Link
              href="/checkout"
              className="mt-5 flex min-h-11 w-full items-center justify-center rounded-full bg-terracotta text-sm font-semibold text-white transition-colors hover:bg-terracotta-hover"
            >
              Checkout
            </Link>
            <Link
              href="/shop"
              className="mt-3 flex min-h-11 items-center justify-center text-sm font-medium text-clay hover:text-terracotta"
            >
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
