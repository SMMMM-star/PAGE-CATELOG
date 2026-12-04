import { MessageCircle } from 'lucide-react';
import { getSettings } from '@/lib/queries';

export default async function WhatsAppButton() {
  const settings = await getSettings();

  return (
    <a
      href={`https://wa.me/${settings.whatsapp_number}?text=${encodeURIComponent(
        'Hi Threads & Petals! I have a question.'
      )}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-4 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-card transition-transform hover:scale-105"
    >
      <MessageCircle className="h-6 w-6" aria-hidden />
    </a>
  );
}
