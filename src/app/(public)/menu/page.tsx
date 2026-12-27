import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import MenuExplorer from "@/components/MenuExplorer";
import { getCategories, getProducts } from "@/lib/repositories/content";

export const metadata: Metadata = { title: "Menu" };

// Revalidate periodically so Supabase content changes appear without a rebuild.
export const revalidate = 60;

export default async function MenuPage() {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);

  return (
    <>
      <PageHero
        eyebrow="Our menu"
        title="Made fresh, served hot"
        intro="Vada pavs, snacks and sips — everything made to order. Ordering at the table? Use the live QR order menu below and pay directly via UPI."
      />
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-charcoal p-6 text-cream shadow-lg">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">Dine-in QR Ordering</p>
            <h2 className="mt-1 font-display text-2xl font-bold">Ordering at the table?</h2>
            <p className="mt-1 text-sm text-cream/70">
              Select your items, enter your table number, and pay the exact amount via UPI QR.
            </p>
          </div>
          <Link
            href="/order"
            className="rounded-full bg-brand px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-dark"
          >
            Open Live Order Menu →
          </Link>
        </div>
        <MenuExplorer categories={categories} products={products} />
      </section>
    </>
  );
}
