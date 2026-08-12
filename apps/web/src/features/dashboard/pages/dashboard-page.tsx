import { DashboardSession } from "@/features/dashboard/components/dashboard-session";

export function DashboardPage({ adminOnly = false }: { adminOnly?: boolean }) {
  return <DashboardSession adminOnly={adminOnly} />;
}
