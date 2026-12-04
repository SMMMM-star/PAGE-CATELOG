import { Instagram, Mail, MessageCircle, Truck, PackageCheck, HeartHandshake } from 'lucide-react';
import { getSettings } from '@/lib/queries';

export const metadata = { title: 'Contact' };

export default async function ContactPage() {
  const settings = await getSettings();

  const cards = [
    {
      icon: MessageCircle,
      title: 'WhatsApp',
      text: 'Fastest way to reach us, usually within a few hours.',
      href: `https://wa.me/${settings.whatsapp_number}`,
      label: 'Chat with us',
    },
    {
      icon: Instagram,
      title: 'Instagram',
      text: `DM us @${settings.instagram_handle} — we love seeing your pieces in place.`,
      href: `https://instagram.com/${settings.instagram_handle}`,
      label: 'Follow & DM',
    },
    {
      icon: Mail,
      title: 'Email',
      text: 'For order questions and wholesale enquiries.',
      href: `mailto:${settings.email}`,
      label: settings.email,
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:py-16">
      <h1 className="text-3xl text-ink sm:text-4xl">Contact us</h1>
      <p className="mt-2 text-clay">
        Questions about a piece, an order or a custom request? We&apos;d love to
        hear from you.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <a
            key={c.title}
            href={c.href}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-2xl border border-sand bg-white p-6 shadow-soft transition-shadow hover:shadow-card"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-terracotta-soft text-terracotta">
              <c.icon className="h-5 w-5" aria-hidden />
            </div>
            <h2 className="mt-4 text-lg text-ink">{c.title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-clay">{c.text}</p>
            <span className="mt-3 inline-block text-sm font-semibold text-terracotta">
              {c.label} &rarr;
            </span>
          </a>
        ))}
      </div>

      <div className="mt-12 space-y-4">
        <div className="rounded-2xl border border-sand bg-white p-6 shadow-soft">
          <div className="flex items-center gap-3">
            <Truck className="h-5 w-5 text-terracotta" aria-hidden />
            <h2 className="text-xl text-ink">Shipping &amp; Delivery</h2>
          </div>
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-clay">
            <p>
              We ship across India. Orders are dispatched within 2–3 working
              days and usually delivered in 5–7 days. Shipping is a flat{' '}
              {'\u20B9'}60, free on orders above {'\u20B9'}999.
            </p>
            <p>
              Made-to-order pieces take a little longer — we&apos;ll confirm
              timelines on WhatsApp before we start.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-sand bg-white p-6 shadow-soft">
          <div className="flex items-center gap-3">
            <PackageCheck className="h-5 w-5 text-terracotta" aria-hidden />
            <h2 className="text-xl text-ink">Returns &amp; Care</h2>
          </div>
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-clay">
            <p>
              {/* TODO: replace with final returns policy copy */}
              If something arrives damaged, message us within 48 hours with a
              photo and we&apos;ll replace it or refund you — your choice.
            </p>
            <p>
              Handloom pieces age beautifully: spot-clean fabric flowers, roll
              bracelets rather than folding them, and keep bright silks out of
              direct sunlight.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 rounded-2xl bg-terracotta-soft px-6 py-5 text-center">
          <HeartHandshake className="h-5 w-5 shrink-0 text-terracotta" aria-hidden />
          <p className="text-sm font-medium text-terracotta">
            Every message is read by the people who make your pieces.
          </p>
        </div>
      </div>
    </div>
  );
}
