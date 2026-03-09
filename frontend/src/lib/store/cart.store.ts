import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartItem } from '@/types/api.types';
import type { CartState } from '@/types/store.types';

const calculateTotals = (
  items: CartItem[]
): { totalItems: number; totalPrice: string } => {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items
    .reduce((sum, item) => {
      const price = item.discountPrice ?? item.price;
      return sum + parseFloat(price) * item.quantity;
    }, 0)
    .toFixed(0);
  return { totalItems, totalPrice };
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      totalItems: 0,
      totalPrice: '0',
      isOpen: false,

      setCart: (items: CartItem[], totalItems: number, totalPrice: string): void =>
        set({ items, totalItems, totalPrice }),

      addItem: (item: CartItem): void => {
        const existing = get().items.find((i) => i.productId === item.productId);
        let items: CartItem[];

        if (existing) {
          items = get().items.map((i) =>
            i.productId === item.productId
              ? { ...i, quantity: Math.min(i.quantity + item.quantity, i.stock) }
              : i
          );
        } else {
          items = [...get().items, item];
        }

        const { totalItems, totalPrice } = calculateTotals(items);
        set({ items, totalItems, totalPrice });
      },

      updateItemQuantity: (productId: string, quantity: number): void => {
        const items = get().items.map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.min(Math.max(1, quantity), item.stock) }
            : item
        );
        const { totalItems, totalPrice } = calculateTotals(items);
        set({ items, totalItems, totalPrice });
      },

      removeItem: (productId: string): void => {
        const items = get().items.filter((item) => item.productId !== productId);
        const { totalItems, totalPrice } = calculateTotals(items);
        set({ items, totalItems, totalPrice });
      },

      clearCart: (): void =>
        set({ items: [], totalItems: 0, totalPrice: '0' }),

      openCart: (): void => set({ isOpen: true }),

      closeCart: (): void => set({ isOpen: false }),
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        totalItems: state.totalItems,
        totalPrice: state.totalPrice,
      }),
    }
  )
);
