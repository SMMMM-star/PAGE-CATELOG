'use client';

import { useState } from 'react';
import Image from 'next/image';

export default function Gallery({
  images,
  name,
}: {
  images: string[];
  name: string;
}) {
  const [active, setActive] = useState(0);

  return (
    <div>
      {/* Mobile: scroll-snap swipe */}
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-sand shadow-soft sm:hidden">
        <div
          className="flex h-full w-full snap-x snap-mandatory overflow-x-auto"
          onScroll={(e) => {
            const el = e.currentTarget;
            setActive(Math.round(el.scrollLeft / el.clientWidth));
          }}
        >
          {images.map((src, i) => (
            <div key={src} className="relative h-full w-full shrink-0 snap-center">
              <Image
                src={src}
                alt={`${name} image ${i + 1}`}
                fill
                sizes="100vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
          {images.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 w-1.5 rounded-full transition-colors ${
                i === active ? 'bg-white' : 'bg-white/50'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Desktop: main image + thumbnails */}
      <div className="hidden sm:block">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-sand shadow-soft">
          <Image
            src={images[active]}
            alt={`${name} image ${active + 1}`}
            fill
            sizes="(max-width: 1024px) 50vw, 40vw"
            className="object-cover transition-transform duration-500 hover:scale-105"
            priority
          />
        </div>
        {images.length > 1 && (
          <div className="mt-3 flex gap-3">
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1}`}
                className={`relative h-20 w-20 overflow-hidden rounded-xl border-2 transition-colors ${
                  i === active ? 'border-terracotta' : 'border-transparent hover:border-sand'
                }`}
              >
                <Image src={src} alt="" fill sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
