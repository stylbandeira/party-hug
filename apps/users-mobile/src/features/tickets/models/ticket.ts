export type TicketBatch = { id: string; name: string; ticket_price: string; quantity: number };
export type TicketType = { id: string; name: string; batches: TicketBatch[] };
export type PublicEvent = {
  id: string; name: string; starts_at: string; ends_at: string;
  ticket_types: TicketType[];
};
export type UserTicket = {
  id: string; code: string; event: { id: string; name: string };
  ticket_type: string | null; batch: string | null; document: string; status: string;
};
