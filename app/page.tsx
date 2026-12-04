import Link from 'next/link';
import Image from 'next/image';
import { Instagram, HeartHandshake, ShoppingBag, MessageCircle } from 'lucide-react';
import { getCategories, getFeaturedProducts, getSettings } from '@/lib/queries';
import ProductCard from '@/components/product-card';

export default async function HomePage() {
  const [settings, categories, featured] = await Promise.all([
    getSettings(),
    getCategories(),
    getFeaturedProducts(),
  ]);

  const steps = [
    {
      icon: ShoppingBag,
      title: 'Add to cart',
      text: 'Pick your pieces and choose colours where available.',
    },
    {
      icon: HeartHandshake,
      title: 'Place order',
      text: 'Check out with COD or UPI — no online payment needed yet.',
    },
    {
      icon: MessageCircle,
      title: 'We confirm on WhatsApp',
      text: 'We message you to confirm details and confirm payment.',
    },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="https://picsum.photos/seed/threads-petals-hero/1600/900"
            alt=""
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-ink/50" />
        </div>
        <div className="relative mx-auto flex max-w-6xl flex-col items-start gap-5 px-4 py-20 sm:py-28 md:py-36">
          <span className="rounded-full bg-cream/90 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-terracotta">
            Handmade in India
          </span>
          <h1 className="max-w-xl text-4xl leading-tight text-white sm:text-5xl md:text-6xl">
            {settings.store_name}
          </h1>
          <p className="max-w-md text-base leading-relaxed text-cream/90 sm:text-lg">
            {settings.tagline}
          </p>
          <Link
            href="/shop"
            className="mt-2 inline-flex min-h-11 items-center rounded-full bg-terracotta px-7 text-sm font-semibold text-white transition-colors hover:bg-terracotta-hover"
          >
            Shop now
          </Link>
        </div>
      </section>

      {/* Category tiles */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <h2 className="text-2xl text-ink sm:text-3xl">Shop by category</h2>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl shadow-soft"
            >
              <Image
                src={`https://picsum.photos/seed/cat-${cat.slug}/800/600`}
                alt={cat.name}
                fill
                sizes="(max-width: 640px) 100vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
              <div className="absolute bottom-4 left-4">
                <span className="text-lg font-semibold text-white">{cat.name}</span>
                <span className="block text-xs text-cream/80">Explore &rarr;</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-6xl px-4 pb-12 sm:pb-16">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl text-ink sm:text-3xl">Featured pieces</h2>
          <Link href="/shop" className="text-sm font-medium text-terracotta hover:underline">
            View all
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Story */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 md:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-soft">
            <Image
              src="https://picsum.photos/seed/studio-story/800/600"
              alt="Our studio in Kochi"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div>
            <h2 className="text-2xl text-ink sm:text-3xl">Handmade with love</h2>
            <p className="mt-4 leading-relaxed text-clay">{settings.about_text}</p>
            <Link
              href="/about"
              className="mt-6 inline-flex min-h-11 items-center rounded-full border border-terracotta px-6 text-sm font-semibold text-terracotta transition-colors hover:bg-terracotta-soft"
            >
              Read our story
            </Link>
          </div>
        </div>
      </section>

      {/* How to order */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <h2 className="text-center text-2xl text-ink sm:text-3xl">How to order</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {steps.map((step, i) => (
            <div
              key={step.title}
              className="rounded-2xl border border-sand bg-white p-6 text-center shadow-soft"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-terracotta-soft text-terracotta">
                <step.icon className="h-6 w-6" aria-hidden />
              </div>
              <div className="mt-4 text-xs font-semibold uppercase tracking-widest text-clay">
                Step {i + 1}
              </div>
              <h3 className="mt-1 text-lg text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-clay">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Instagram banner */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <a
          href={`https://instagram.com/${settings.instagram_handle}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex flex-col items-center gap-3 rounded-2xl bg-ink px-6 py-10 text-center"
        >
          <Instagram className="h-8 w-8 text-cream" aria-hidden />
          <h2 className="text-xl text-white sm:text-2xl">
            Follow @{settings.instagram_handle}
          </h2>
          <p className="max-w-sm text-sm text-cream/80">
            Behind-the-scenes of the loom, new drops and workshop chaos — all on
            Instagram.
          </p>
        </a>
      </section>
    </div>
  );
}
