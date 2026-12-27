import type { Metadata } from "next";
import { ProductsPanel } from "@/components/admin/panels";

export const metadata: Metadata = { title: "Products" };

export default function AdminProductsPage() {
  return (
    <div>
      <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">Admin</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Products</h1>
      <p className="mt-2 max-w-2xl text-charcoal/60">
        Add, edit, archive products and control price &amp; availability. Leave price blank to show “Price coming soon”.
      </p>
      <div className="mt-8"><ProductsPanel /></div>
    </div>
  );
}
