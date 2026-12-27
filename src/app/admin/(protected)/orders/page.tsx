import type { Metadata } from "next";
import OrdersBoard from "@/components/admin/OrdersBoard";

export const metadata: Metadata = { title: "Live Orders" };

export default function AdminOrdersPage() {
  return (
    <div>
      <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">Owner Command Center</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Live Orders &amp; Active Diners</h1>
      <p className="mt-2 max-w-2xl text-charcoal/60">
        See everyone currently browsing or selecting items on the QR menu, confirm UPI or cash
        payments, move orders through the kitchen, and review the database event log.
      </p>
      <div className="mt-8">
        <OrdersBoard />
      </div>
    </div>
  );
}
