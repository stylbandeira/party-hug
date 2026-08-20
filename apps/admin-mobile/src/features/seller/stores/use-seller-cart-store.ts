import { create } from 'zustand';

import type { SellerProduct } from '@/features/seller/models/sale';

export type SellerCartItem = { product: SellerProduct; quantity: number };

type SellerCartState = {
  eventId: string;
  idempotencyKey: string;
  items: Record<string, SellerCartItem>;
  selectEvent: (eventId: string) => boolean;
  discardAndSelectEvent: (eventId: string) => void;
  add: (product: SellerProduct) => void;
  decrease: (productId: string) => void;
  remove: (productId: string) => void;
  setQuantity: (product: SellerProduct, quantity: number) => void;
  clear: () => void;
};

const newIdempotencyKey = () => `mobile-${Date.now()}-${Math.random().toString(36).slice(2)}`;

export const useSellerCartStore = create<SellerCartState>((set, get) => ({
  eventId: '',
  idempotencyKey: newIdempotencyKey(),
  items: {},
  selectEvent: (eventId) => {
    const state = get();
    if (state.eventId === eventId) return true;
    if (Object.keys(state.items).length > 0) return false;
    set({ eventId, items: {}, idempotencyKey: newIdempotencyKey() });
    return true;
  },
  discardAndSelectEvent: (eventId) => set({ eventId, items: {}, idempotencyKey: newIdempotencyKey() }),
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
  setQuantity: (product, quantity) => set((state) => {
    if (!Number.isInteger(quantity) || quantity < 0 || quantity > 9999 || !product.available) return state;
    const items = { ...state.items };
    if (quantity === 0) delete items[product.id];
    else items[product.id] = { product, quantity };
    return { items };
  }),
  clear: () => set({ items: {}, idempotencyKey: newIdempotencyKey() }),
}));

export function priceToCents(price: string): number {
  const normalized = price.trim().replace(',', '.');
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) return 0;
  const [whole, decimal = ''] = normalized.split('.');
  return Number(whole) * 100 + Number(decimal.padEnd(2, '0'));
}

export function cartTotalInCents(items: Record<string, SellerCartItem>): number {
  return Object.values(items).reduce((total, item) => total + priceToCents(item.product.price) * item.quantity, 0);
}
