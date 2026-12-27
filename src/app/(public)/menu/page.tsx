import type { Metadata } from "next";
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
        intro="Vada pavs, snacks and sips — everything made to order. Prices are being confirmed and will be added shortly; order on Zomato or Swiggy for today's offers."
      />
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <MenuExplorer categories={categories} products={products} />
      </section>
    </>
  );
}
