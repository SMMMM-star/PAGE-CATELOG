import Link from 'next/link';
import { Flower2 } from 'lucide-react';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-4 px-4 py-24 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-terracotta-soft">
        <Flower2 className="h-8 w-8 text-terracotta" aria-hidden />
      </div>
      <h1 className="text-3xl text-ink sm:text-4xl">Page not found</h1>
      <p className="max-w-xs leading-relaxed text-clay">
        This page seems to have unravelled. Let&apos;s get you back to
        something beautiful.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-full bg-terracotta px-7 text-sm font-semibold text-white transition-colors hover:bg-terracotta-hover"
        >
          Go home
        </Link>
        <Link
          href="/shop"
          className="inline-flex min-h-11 items-center rounded-full border border-sand bg-white px-7 text-sm font-semibold text-ink transition-colors hover:border-terracotta hover:text-terracotta"
        >
          Browse the shop
        </Link>
      </div>
    </div>
  );
}
