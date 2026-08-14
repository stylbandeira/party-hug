export type InvitationStatus = "pending" | "accepted" | "rejected" | "expired" | "cancelled";
export type SellerInvitation = { id: number; email: string; status: InvitationStatus; company: { id: number; name: string }; seller: { id: number; name: string; email: string } | null; sender: { id: number; name: string }; event: { id: number; name: string } | null; created_at: string };
export type Collaborator = { id: number; name: string; email: string; status: "active" | "inactive"; is_active: boolean; joined_at: string };
export type SellerTeam = { collaborators: Collaborator[]; invitations: SellerInvitation[] };
