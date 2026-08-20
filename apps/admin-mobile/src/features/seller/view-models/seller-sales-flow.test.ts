import { describe, expect, it } from '@jest/globals';

import type { SellerEvent, SellerProduct } from '@/features/seller/models/sale';
import { cartTotalInCents, priceToCents, useSellerCartStore } from '@/features/seller/stores/use-seller-cart-store';
import { catalogColumnCount } from '@/features/seller/view-models/catalog-layout';
import { canAccessSellerSales } from '@/features/seller/view-models/seller-access';
import { getSellerEventAvailability } from '@/features/seller/view-models/seller-event-availability';

const now = new Date('2026-08-17T15:00:00.000Z');
const event = (values: Partial<SellerEvent>): SellerEvent => ({ id: '1', name: 'Evento', starts_at: '2026-08-17T14:00:00.000Z', ends_at: null, status: 'active', sales_available: true, ...values });
const product = (id: string, price: string): SellerProduct => ({ id, name: `Produto ${id}`, description: null, image_url: null, price, available: true });

describe('seller sales flow rules', () => {
  it('protects the sales flow by seller profile', () => {
    expect(canAccessSellerSales('seller')).toBe(true);
    expect(canAccessSellerSales('client')).toBe(false);
    expect(canAccessSellerSales('company')).toBe(false);
    expect(canAccessSellerSales(undefined)).toBe(false);
  });
  it('allows a started event until explicit closure and blocks future or closed events', () => {
    expect(getSellerEventAvailability(event({ ends_at: '2026-08-17T14:30:00.000Z' }), now)).toBe('available');
    expect(getSellerEventAvailability(event({ starts_at: '2026-08-17T16:00:00.000Z', sales_available: false }), now)).toBe('future');
    expect(getSellerEventAvailability(event({ status: 'finished', sales_available: false }), now)).toBe('closed');
  });

  it('uses three columns on a common phone and never exceeds five', () => {
    expect(catalogColumnCount(390)).toBe(3);
    expect(catalogColumnCount(280)).toBe(2);
    expect(catalogColumnCount(1200)).toBe(5);
  });

  it('calculates totals in integer cents and applies direct quantities safely', () => {
    useSellerCartStore.setState({ eventId: 'event-1', items: {} });
    useSellerCartStore.getState().setQuantity(product('1', '10.10'), 3);
    useSellerCartStore.getState().setQuantity(product('2', '0.20'), 2);
    expect(priceToCents('10.10')).toBe(1010);
    expect(cartTotalInCents(useSellerCartStore.getState().items)).toBe(3070);
    useSellerCartStore.getState().setQuantity(product('1', '10.10'), 0);
    expect(useSellerCartStore.getState().items['1']).toBeUndefined();
    useSellerCartStore.getState().setQuantity(product('2', '0.20'), -1);
    expect(useSellerCartStore.getState().items['2']?.quantity).toBe(2);
  });
});
