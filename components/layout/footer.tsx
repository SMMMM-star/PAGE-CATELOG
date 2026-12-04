import Link from 'next/link';
import { Flower2, Instagram, Mail, MessageCircle } from 'lucide-react';
import { getSettings } from '@/lib/queries';

export default async function Footer() {
  const settings = await getSettings();
  const waLink = `https://wa.me/${settings.whatsapp_number}`;

  return (
    <footer className="border-t border-sand bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col gap-8 md:flex-row md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-lg font-semibold text-ink">
              <Flower2 className="h-5 w-5 text-terracotta" aria-hidden />
              <span className="font-heading">{settings.store_name}</span>
            </div>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-clay">
              {settings.tagline}
            </p>
          </div>
          <nav className="grid gap-2" aria-label="Footer">
            <Link href="/shop" className="text-sm text-clay hover:text-terracotta">
              Shop
            </Link>
            <Link href="/about" className="text-sm text-clay hover:text-terracotta">
              About
            </Link>
            <Link href="/contact" className="text-sm text-clay hover:text-terracotta">
              Contact
            </Link>
            <Link href="/cart" className="text-sm text-clay hover:text-terracotta">
              Cart
            </Link>
          </nav>
          <div className="grid gap-2">
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-clay hover:text-terracotta"
            >
              <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp
            </a>
            <a
              href={`https://instagram.com/${settings.instagram_handle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-clay hover:text-terracotta"
            >
              <Instagram className="h-4 w-4" aria-hidden /> Instagram
            </a>
            <a
              href={`mailto:${settings.email}`}
              className="flex items-center gap-2 text-sm text-clay hover:text-terracotta"
            >
              <Mail className="h-4 w-4" aria-hidden /> {settings.email}
            </a>
          </div>
        </div>
        <p className="mt-10 border-t border-sand pt-6 text-xs text-clay">
          &copy; {new Date().getFullYear()} {settings.store_name}. Handmade in India.
        </p>
      </div>
    </footer>
  );
}
