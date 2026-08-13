"use client";

import { adminEventCardsRoute, adminEventDetailsRoute, adminEventReportsRoute, adminEventSalesRoute, adminEventTicketsRoute } from "@/routes/app-routes";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function EventDashboardNav({ eventId }: { eventId: number | string }) {
  const pathname = usePathname();
  const items = [
    { label: "Resumo", href: adminEventDetailsRoute(eventId) },
    { label: "Cartões", href: adminEventCardsRoute(eventId) },
    { label: "Vendas", href: adminEventSalesRoute(eventId) },
    { label: "Ingressos", href: adminEventTicketsRoute(eventId) },
    { label: "Relatórios", href: adminEventReportsRoute(eventId) },
  ];

  return <nav className="event-dashboard-nav" aria-label="Dashboard do evento">
    {items.map((item) => <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined}>{item.label}</Link>)}
  </nav>;
}
