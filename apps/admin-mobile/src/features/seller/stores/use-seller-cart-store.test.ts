import { beforeEach, describe, expect, it } from '@jest/globals';

import type { SellerProduct } from '@/features/seller/models/sale';
import { useSellerCartStore } from '@/features/seller/stores/use-seller-cart-store';

const available: SellerProduct = { id: '1', name: 'Água', description: null, image_url: null, price: '8.50', available: true };
const unavailable: SellerProduct = { ...available, id: '2', name: 'Esgotado', available: false };

describe('seller cart store', () => {
  beforeEach(() => {
    useSellerCartStore.setState({ eventId: '', items: {} });
  });

  it('adds, changes quantities, removes and blocks unavailable products', () => {
    const store = useSellerCartStore.getState();
    store.selectEvent('event-1');
    useSellerCartStore.getState().add(available);
    useSellerCartStore.getState().add(available);
    useSellerCartStore.getState().add(unavailable);
    expect(useSellerCartStore.getState().items['1']?.quantity).toBe(2);
    expect(useSellerCartStore.getState().items['2']).toBeUndefined();

    useSellerCartStore.getState().decrease('1');
    expect(useSellerCartStore.getState().items['1']?.quantity).toBe(1);
    useSellerCartStore.getState().remove('1');
    expect(useSellerCartStore.getState().items).toEqual({});
  });

  it('keeps the cart in shared state and clears it when the event changes', () => {
    useSellerCartStore.getState().selectEvent('event-1');
    useSellerCartStore.getState().add(available);
    expect(useSellerCartStore.getState().items['1']).toBeDefined();
    expect(useSellerCartStore.getState().selectEvent('event-2')).toBe(false);
    expect(useSellerCartStore.getState().eventId).toBe('event-1');
    expect(useSellerCartStore.getState().items['1']).toBeDefined();

    useSellerCartStore.getState().discardAndSelectEvent('event-2');
    expect(useSellerCartStore.getState().eventId).toBe('event-2');
    expect(useSellerCartStore.getState().items).toEqual({});
  });
});
