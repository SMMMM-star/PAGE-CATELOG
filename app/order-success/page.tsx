import { getSettings } from '@/lib/queries';
import SuccessClient from '@/components/checkout/success-client';

export const metadata = { title: 'Order confirmed' };

export const dynamic = 'force-dynamic';

export default async function OrderSuccessPage({
  searchParams,
}: {
  searchParams: { no?: string; total?: string; pm?: string };
}) {
  const settings = await getSettings();
  const total = searchParams.total ? Number(searchParams.total) : null;

  return (
    <SuccessClient
      orderNumber={searchParams.no ?? 'ORD-0000'}
      total={total !== null && !Number.isNaN(total) ? total : null}
      paymentMethod={searchParams.pm ?? 'cod'}
      upiId={settings.upi_id}
      whatsappNumber={settings.whatsapp_number}
    />
  );
}
