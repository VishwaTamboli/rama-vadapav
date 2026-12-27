import type { Metadata } from "next";
import { LocationPanel } from "@/components/admin/panels";

export const metadata: Metadata = { title: "Location & Hours" };

export default function AdminLocationPage() {
  return (
    <div>
      <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">Admin</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Location &amp; Opening Hours</h1>
      <p className="mt-2 max-w-2xl text-charcoal/60">These details appear on the Location page and in the footer.</p>
      <div className="mt-8"><LocationPanel /></div>
    </div>
  );
}
