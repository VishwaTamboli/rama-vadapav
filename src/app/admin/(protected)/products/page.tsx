import type { Metadata } from "next";
import ProductsManager from "@/components/admin/ProductsManager";

export const metadata: Metadata = { title: "Products" };

export default function AdminProductsPage() {
  return (
    <div>
      <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">Admin</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Products &amp; Prices</h1>
      <p className="mt-2 max-w-2xl text-charcoal/60">
        Live Supabase menu editor. Set item prices to enable them on the customer QR ordering
        screen, toggle availability, or add new items.
      </p>
      <div className="mt-8">
        <ProductsManager />
      </div>
    </div>
  );
}
