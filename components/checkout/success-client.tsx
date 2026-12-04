'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Copy, MessageCircle, ShoppingBag } from 'lucide-react';
import { formatINR } from '@/lib/format';

export default function SuccessClient({
  orderNumber,
  total,
  paymentMethod,
  upiId,
  whatsappNumber,
}: {
  orderNumber: string;
  total: number | null;
  paymentMethod: string;
  upiId: string;
  whatsappNumber: string;
}) {
  const [copied, setCopied] = useState(false);
  const isUpi = paymentMethod === 'upi';
  const totalDisplay =
    total !== null ? formatINR(total) : 'your order total';

  const waText = encodeURIComponent(
    `Hi Threads & Petals! I just placed order ${orderNumber} for ${totalDisplay}. Please confirm it.`
  );

  const copyUpi = async () => {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-12 text-center sm:py-20">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
        <Check className="h-8 w-8 text-green-700" aria-hidden />
      </div>
      <h1 className="mt-6 text-3xl text-ink sm:text-4xl">Thank you!</h1>
      <p className="mt-3 leading-relaxed text-clay">
        Your order has been placed. We&apos;ll confirm it on WhatsApp shortly.
      </p>

      <div className="mt-8 space-y-3 rounded-2xl border border-sand bg-white p-5 text-left shadow-soft">
        <div className="flex justify-between text-sm">
          <span className="text-clay">Order number</span>
          <span className="font-semibold text-ink" data-testid="order-number">
            {orderNumber}
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-clay">Total</span>
          <span className="font-semibold text-terracotta">{totalDisplay}</span>
        </div>
        {isUpi && (
          <div className="rounded-xl bg-terracotta-soft p-4">
            <p className="text-xs font-medium text-terracotta">
              UPI payment &mdash; pay after we confirm
            </p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <code className="text-sm font-semibold text-ink">{upiId}</code>
              <button
                type="button"
                onClick={copyUpi}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-terracotta px-4 text-xs font-semibold text-terracotta transition-colors hover:bg-terracotta hover:text-white"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden /> Copy
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 rounded-2xl border border-sand bg-white p-5 text-left shadow-soft">
        <h2 className="font-heading text-lg text-ink">What happens next</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-clay">
          <li>We message you on WhatsApp to confirm your order.</li>
          {isUpi ? (
            <li>You pay {totalDisplay} via UPI to the ID above.</li>
          ) : (
            <li>Keep {totalDisplay} ready for cash on delivery.</li>
          )}
          <li>We handcraft and dispatch your pieces in 2–3 days.</li>
        </ol>
      </div>

      <a
        href={`https://wa.me/${whatsappNumber}?text=${waText}`}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] text-sm font-semibold text-white transition-opacity hover:opacity-90"
      >
        <MessageCircle className="h-4 w-4" aria-hidden />
        Send order on WhatsApp
      </a>
      <Link
        href="/shop"
        className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-clay hover:text-terracotta"
      >
        <ShoppingBag className="h-4 w-4" aria-hidden />
        Continue shopping
      </Link>
    </div>
  );
}
