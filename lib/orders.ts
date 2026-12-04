// TODO(Claude Code): supabase.rpc('place_order')
import type { CartItem } from './types';

export interface OrderCustomer {
  name: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  notes?: string;
}

export type PaymentMethod = 'cod' | 'upi';

export interface PlacedOrder {
  order_number: string;
  total: number;
}

export async function placeOrder(
  customer: OrderCustomer,
  items: CartItem[],
  paymentMethod: PaymentMethod
): Promise<PlacedOrder> {
  await new Promise((resolve) => setTimeout(resolve, 800));

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const order_number = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;

  return { order_number, total: subtotal };
}
