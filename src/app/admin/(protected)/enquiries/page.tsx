import type { Metadata } from "next";
import { EnquiriesPanel } from "@/components/admin/panels";

export const metadata: Metadata = { title: "Franchise Enquiries" };

export default function AdminEnquiriesPage() {
  return (
    <div>
      <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">Admin</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Franchise Enquiries</h1>
      <p className="mt-2 max-w-2xl text-charcoal/60">Review submissions and track follow-up status.</p>
      <div className="mt-8"><EnquiriesPanel /></div>
    </div>
  );
}
