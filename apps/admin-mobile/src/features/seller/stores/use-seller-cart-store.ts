import { create } from 'zustand';

import type { SellerProduct } from '@/features/seller/models/sale';

export type SellerCartItem = { product: SellerProduct; quantity: number };

type SellerCartState = {
  eventId: string;
  idempotencyKey: string;
  items: Record<string, SellerCartItem>;
  selectEvent: (eventId: string) => void;
  add: (product: SellerProduct) => void;
  decrease: (productId: string) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

const newIdempotencyKey = () => `mobile-${Date.now()}-${Math.random().toString(36).slice(2)}`;

export const useSellerCartStore = create<SellerCartState>((set) => ({
  eventId: '',
  idempotencyKey: newIdempotencyKey(),
  items: {},
  selectEvent: (eventId) => set((state) => state.eventId === eventId ? state : ({ eventId, items: {}, idempotencyKey: newIdempotencyKey() })),
  add: (product) => set((state) => {
    if (!product.available || state.eventId === '') return state;
    const current = state.items[product.id];
    return { items: { ...state.items, [product.id]: { product, quantity: (current?.quantity ?? 0) + 1 } } };
  }),
  decrease: (productId) => set((state) => {
    const current = state.items[productId];
    if (!current) return state;
    if (current.quantity === 1) {
      const items = { ...state.items };
      delete items[productId];
      return { items };
    }
    return { items: { ...state.items, [productId]: { ...current, quantity: current.quantity - 1 } } };
  }),
  remove: (productId) => set((state) => {
    const items = { ...state.items };
    delete items[productId];
    return { items };
  }),
  clear: () => set({ items: {}, idempotencyKey: newIdempotencyKey() }),
}));
