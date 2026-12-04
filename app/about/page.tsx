import Image from 'next/image';
import Link from 'next/link';
import { Leaf, HeartHandshake, Recycle } from 'lucide-react';
import { getSettings } from '@/lib/queries';

export const metadata = { title: 'About' };

export default async function AboutPage() {
  const settings = await getSettings();

  const processImages = [
    { src: 'https://picsum.photos/seed/process-loom/800/600', alt: 'Fabric arriving from the loom' },
    { src: 'https://picsum.photos/seed/process-cutting/800/600', alt: 'Cutting fabric in the studio' },
    { src: 'https://picsum.photos/seed/process-finishing/800/600', alt: 'Finishing a piece by hand' },
  ];

  const promises = [
    {
      icon: Leaf,
      title: 'Real handloom',
      text: 'We source directly from weaver cooperatives — every metre of fabric has a weaver behind it.',
    },
    {
      icon: HeartHandshake,
      title: 'Made by hand',
      text: 'Cut, stitched, strung and wrapped by the two of us. Small batches, never mass produced.',
    },
    {
      icon: Recycle,
      title: 'Nothing wasted',
      text: 'Offcuts become petals, braid and stuffing. Our studio sends almost nothing to landfill.',
    },
  ];

  return (
    <div>
      <section className="mx-auto max-w-3xl px-4 py-12 text-center sm:py-16">
        <h1 className="text-3xl text-ink sm:text-5xl">Our story</h1>
        <p className="mt-5 leading-relaxed text-clay sm:text-lg">
          {settings.about_text}
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-12 sm:pb-16">
        <h2 className="text-center text-2xl text-ink sm:text-3xl">How it&apos;s made</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {processImages.map((img, i) => (
            <div key={img.src} className="group">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-soft">
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <p className="mt-3 text-center text-xs font-medium uppercase tracking-widest text-clay">
                Step {i + 1}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-2xl text-ink sm:text-3xl">
            Three promises
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {promises.map((p) => (
              <div
                key={p.title}
                className="rounded-2xl border border-sand bg-cream p-6 text-center"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-terracotta-soft text-terracotta">
                  <p.icon className="h-6 w-6" aria-hidden />
                </div>
                <h3 className="mt-4 text-lg text-ink">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-clay">{p.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link
              href="/shop"
              className="inline-flex min-h-11 items-center rounded-full bg-terracotta px-7 text-sm font-semibold text-white transition-colors hover:bg-terracotta-hover"
            >
              Shop our pieces
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
