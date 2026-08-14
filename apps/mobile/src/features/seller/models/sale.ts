export type SellerEvent = { id: string; name: string; starts_at: string | null };
export type SellerEstablishment = { id: string; name: string };
export type SellerProduct = { id: string; name: string; description: string | null; price: string };
export type SellerCard = { id: string; code: string; credit_balance: string; user: { name: string } };
export type SaleItem = { event_product_id: number; quantity: number };
export type SellerInvitation = { id: string; email: string; status: 'pending'; company: { id: string; name: string }; event: { id: string; name: string } | null; created_at: string };
