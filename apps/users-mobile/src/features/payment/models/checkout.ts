export type CheckoutItem = {
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
};

export type Checkout = {
  id: string;
  establishment: string;
  eventId: string;
  eventName: string;
  total: number;
  expiresAt: string;
  items: CheckoutItem[];
};

export function parsePartyHugCheckoutQr(value: string): string | undefined {
  const match = /^partyhug:\/\/checkout\?token=([^&]+)$/.exec(value.trim());
  if (!match) return undefined;

  try {
    const token = decodeURIComponent(match[1]);
    return token.length >= 32 && token.length <= 512 ? token : undefined;
  } catch {
    return undefined;
  }
}
