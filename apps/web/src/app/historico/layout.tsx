import { AdminShell } from "@/layouts/admin/admin-shell";

export default function HistoryLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
