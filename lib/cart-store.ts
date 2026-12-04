import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem } from './types';

interface CartState {
  items: CartItem[];
  add: (item: Omit<CartItem, 'quantity'>, quantity: number) => void;
  updateQuantity: (product_id: string, option: string | null, quantity: number) => void;
  remove: (product_id: string, option: string | null) => void;
  clear: () => void;
  itemCount: () => number;
  subtotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (item, quantity) =>
        set((state) => {
          const existing = state.items.find(
            (i) => i.product_id === item.product_id && i.option === item.option
          );
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.product_id === item.product_id && i.option === item.option
                  ? { ...i, quantity: Math.min(10, i.quantity + quantity) }
                  : i
              ),
            };
          }
          return { items: [...state.items, { ...item, quantity }] };
        }),
      updateQuantity: (product_id, option, quantity) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              i.product_id === product_id && i.option === option
                ? { ...i, quantity }
                : i
            )
            .filter((i) => i.quantity > 0),
        })),
      remove: (product_id, option) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.product_id === product_id && i.option === option)
          ),
        })),
      clear: () => set({ items: [] }),
      itemCount: () =>
        get().items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    { name: 'cart' }
  )
);
