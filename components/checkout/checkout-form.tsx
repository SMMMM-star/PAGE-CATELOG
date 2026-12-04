'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ChevronDown, Loader2 } from 'lucide-react';
import { useCartStore } from '@/lib/cart-store';
import { placeOrder } from '@/lib/orders';
import { formatINR } from '@/lib/format';
import { INDIAN_STATES } from '@/lib/indian-states';
import type { StoreSettings } from '@/lib/types';

const checkoutSchema = z.object({
  name: z.string().min(2, 'Please enter your full name'),
  phone: z
    .string()
    .regex(/^(\+91)?\s?[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  email: z.string().email('Enter a valid email').optional().or(z.literal('')),
  address: z.string().min(10, 'Please enter your full address'),
  city: z.string().min(2, 'Please enter your city'),
  state: z.string().min(2, 'Please select your state'),
  pincode: z.string().regex(/^\d{6}$/, 'Enter a valid 6-digit pincode'),
  notes: z.string().max(500, 'Notes are too long').optional().or(z.literal('')),
  payment_method: z.enum(['cod', 'upi']),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

const inputClass =
  'h-11 w-full rounded-xl border border-sand bg-white px-4 text-sm text-ink placeholder:text-clay/60 focus:border-terracotta focus:outline-none';
const labelClass = 'mb-1.5 block text-sm font-medium text-ink';

export default function CheckoutForm({ settings }: { settings: StoreSettings }) {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const clear = useCartStore((s) => s.clear);

  const [error, setError] = useState<string | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { payment_method: settings.cod_enabled ? 'cod' : 'upi' },
  });

  const paymentMethod = watch('payment_method');

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const freeAbove = settings.free_shipping_above;
  const qualifiesFree = freeAbove !== null && subtotal >= freeAbove;
  const shipping = qualifiesFree ? 0 : settings.shipping_fee;
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-20 text-center">
        <h1 className="text-2xl text-ink">Nothing to check out</h1>
        <p className="max-w-xs text-sm text-clay">
          Your cart is empty. Add a few pieces first.
        </p>
        <Link
          href="/shop"
          className="mt-2 inline-flex min-h-11 items-center rounded-full bg-terracotta px-7 text-sm font-semibold text-white transition-colors hover:bg-terracotta-hover"
        >
          Browse the shop
        </Link>
      </div>
    );
  }

  const onSubmit = async (values: CheckoutForm) => {
    setError(null);
    try {
      const order = await placeOrder(
        {
          name: values.name,
          phone: values.phone,
          email: values.email || undefined,
          address: values.address,
          city: values.city,
          state: values.state,
          pincode: values.pincode,
          notes: values.notes || undefined,
        },
        items,
        values.payment_method as 'cod' | 'upi'
      );
      clear();
      router.push(
        `/order-success?no=${order.order_number}&total=${order.total}&pm=${values.payment_method}`
      );
    } catch {
      setError('Something went wrong placing your order. Please try again.');
    }
  };

  const summaryBody = (
    <div className="rounded-2xl border border-sand bg-white p-5 shadow-soft">
      <h2 className="text-lg text-ink">Order summary</h2>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li
            key={`${item.product_id}-${item.option ?? 'noopt'}`}
            className="flex items-center gap-3"
          >
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg">
              <Image
                src={item.image}
                alt={item.name}
                fill
                sizes="48px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">{item.name}</p>
              <p className="text-xs text-clay">
                {item.option ? `${item.option} · ` : ''}Qty {item.quantity}
              </p>
            </div>
            <span className="text-sm font-medium text-ink">
              {formatINR(item.price * item.quantity)}
            </span>
          </li>
        ))}
      </ul>
      <dl className="mt-4 space-y-2 border-t border-sand pt-4 text-sm">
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
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <h1 className="text-3xl text-ink sm:text-4xl">Checkout</h1>
      <p className="mt-2 text-sm text-clay">
        No online payment needed — we confirm every order on WhatsApp.
      </p>

      {/* Mobile collapsible summary */}
      <div className="mt-6 lg:hidden">
        <button
          type="button"
          onClick={() => setSummaryOpen((v) => !v)}
          className="flex min-h-11 w-full items-center justify-between rounded-2xl border border-sand bg-white px-4 text-sm font-medium text-ink"
          aria-expanded={summaryOpen}
        >
          <span>
            {items.length} item{items.length > 1 ? 's' : ''} · {formatINR(total)}
          </span>
          <ChevronDown
            className={`h-4 w-4 transition-transform ${summaryOpen ? 'rotate-180' : ''}`}
            aria-hidden
          />
        </button>
        {summaryOpen && <div className="mt-3">{summaryBody}</div>}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid gap-8 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-6">
          {/* Contact */}
          <fieldset className="rounded-2xl border border-sand bg-white p-5 shadow-soft">
            <legend className="px-2 font-heading text-lg text-ink">Your details</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="name" className={labelClass}>Full name *</label>
                <input id="name" {...register('name')} className={inputClass} placeholder="Ananya Iyer" autoComplete="name" />
                {errors.name && <p className="mt-1 text-xs text-terracotta">{errors.name.message}</p>}
              </div>
              <div>
                <label htmlFor="phone" className={labelClass}>Phone *</label>
                <input id="phone" {...register('phone')} className={inputClass} placeholder="9876543210" inputMode="tel" autoComplete="tel" />
                {errors.phone && <p className="mt-1 text-xs text-terracotta">{errors.phone.message}</p>}
              </div>
              <div>
                <label htmlFor="email" className={labelClass}>Email (optional)</label>
                <input id="email" {...register('email')} className={inputClass} placeholder="you@example.com" inputMode="email" autoComplete="email" />
                {errors.email && <p className="mt-1 text-xs text-terracotta">{errors.email.message}</p>}
              </div>
            </div>
          </fieldset>

          {/* Address */}
          <fieldset className="rounded-2xl border border-sand bg-white p-5 shadow-soft">
            <legend className="px-2 font-heading text-lg text-ink">Delivery address</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="address" className={labelClass}>Address *</label>
                <textarea
                  id="address"
                  {...register('address')}
                  rows={3}
                  className="w-full rounded-xl border border-sand bg-white px-4 py-3 text-sm text-ink placeholder:text-clay/60 focus:border-terracotta focus:outline-none"
                  placeholder="House / flat, street, landmark"
                  autoComplete="street-address"
                />
                {errors.address && <p className="mt-1 text-xs text-terracotta">{errors.address.message}</p>}
              </div>
              <div>
                <label htmlFor="city" className={labelClass}>City *</label>
                <input id="city" {...register('city')} className={inputClass} autoComplete="address-level2" />
                {errors.city && <p className="mt-1 text-xs text-terracotta">{errors.city.message}</p>}
              </div>
              <div>
                <label htmlFor="state" className={labelClass}>State *</label>
                <select id="state" {...register('state')} className={inputClass} autoComplete="address-level1" defaultValue="">
                  <option value="" disabled>Select state</option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                {errors.state && <p className="mt-1 text-xs text-terracotta">{errors.state.message}</p>}
              </div>
              <div>
                <label htmlFor="pincode" className={labelClass}>Pincode *</label>
                <input id="pincode" {...register('pincode')} className={inputClass} placeholder="682001" inputMode="numeric" autoComplete="postal-code" />
                {errors.pincode && <p className="mt-1 text-xs text-terracotta">{errors.pincode.message}</p>}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="notes" className={labelClass}>Notes (optional)</label>
                <textarea
                  id="notes"
                  {...register('notes')}
                  rows={2}
                  className="w-full rounded-xl border border-sand bg-white px-4 py-3 text-sm text-ink placeholder:text-clay/60 focus:border-terracotta focus:outline-none"
                  placeholder="Gift wrap, colour preference, delivery instructions..."
                />
                {errors.notes && <p className="mt-1 text-xs text-terracotta">{errors.notes.message}</p>}
              </div>
            </div>
          </fieldset>

          {/* Payment */}
          <fieldset className="rounded-2xl border border-sand bg-white p-5 shadow-soft">
            <legend className="px-2 font-heading text-lg text-ink">Payment</legend>
            <div className="space-y-3">
              {settings.cod_enabled && (
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                    paymentMethod === 'cod'
                      ? 'border-terracotta bg-terracotta-soft/50'
                      : 'border-sand hover:border-terracotta'
                  }`}
                >
                  <input
                    type="radio"
                    value="cod"
                    {...register('payment_method')}
                    className="mt-1 h-4 w-4 accent-[#B5523B]"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-ink">
                      Cash on Delivery
                    </span>
                    <span className="mt-0.5 block text-xs text-clay">
                      Pay in cash when your parcel arrives.
                    </span>
                  </span>
                </label>
              )}
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                  paymentMethod === 'upi'
                    ? 'border-terracotta bg-terracotta-soft/50'
                    : 'border-sand hover:border-terracotta'
                }`}
              >
                <input
                  type="radio"
                  value="upi"
                  {...register('payment_method')}
                  className="mt-1 h-4 w-4 accent-[#B5523B]"
                />
                <span>
                  <span className="block text-sm font-semibold text-ink">
                    UPI &mdash; pay after we confirm on WhatsApp
                  </span>
                  <span className="mt-0.5 block text-xs text-clay">
                    We&apos;ll share our UPI ID when we confirm your order. No
                    advance payment.
                  </span>
                </span>
              </label>
            </div>
          </fieldset>

          {error && (
            <p role="alert" className="rounded-xl border border-terracotta bg-terracotta-soft px-4 py-3 text-sm font-medium text-terracotta">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-terracotta text-sm font-semibold text-white transition-colors hover:bg-terracotta-hover disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            {isSubmitting ? 'Placing order...' : `Place order · ${formatINR(total)}`}
          </button>
        </div>

        {/* Desktop sticky summary */}
        <div className="hidden lg:block">
          <div className="sticky top-24">{summaryBody}</div>
        </div>
      </form>
    </div>
  );
}
