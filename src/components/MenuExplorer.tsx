"use client";

import { useMemo, useState } from "react";
import ProductCard from "./ProductCard";
import OrderButtons from "./OrderButtons";
import { categories as localCategories, products as localProducts } from "@/data/content";
import type { Category, Product } from "@/lib/types";

export default function MenuExplorer({
  categories = localCategories,
  products = localProducts,
}: {
  /** From Supabase via repository (server page); local fallback by default. */
  categories?: Category[];
  products?: Product[];
}) {
  const [active, setActive] = useState<string>("all");
  const visible = useMemo(
    () =>
      products.filter(
        (p) => !p.isArchived && (active === "all" || p.categoryId === active),
      ),
    [active, products],
  );

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Menu categories">
        <button
          type="button"
          role="tab"
          aria-selected={active === "all"}
          onClick={() => setActive("all")}
          className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
            active === "all"
              ? "bg-brand text-white"
              : "bg-white text-charcoal ring-1 ring-orange-200 hover:bg-brand-light"
          }`}
        >
          Everything
        </button>
        {categories
          .filter((c) => c.isActive)
          .map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={active === c.id}
              onClick={() => setActive(c.id)}
              className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
                active === c.id
                  ? "bg-brand text-white"
                  : "bg-white text-charcoal ring-1 ring-orange-200 hover:bg-brand-light"
              }`}
            >
              {c.name}
            </button>
          ))}
      </div>

      {active !== "all" && (
        <p className="mt-5 max-w-2xl text-charcoal/60">
          {categories.find((c) => c.id === active)?.description}
        </p>
      )}

      {visible.length === 0 ? (
        <p className="mt-10 rounded-3xl bg-white p-10 text-center text-charcoal/55 ring-1 ring-orange-100">
          Nothing here yet — check back soon.
        </p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              categoryName={categories.find((c) => c.id === p.categoryId)?.name}
            />
          ))}
        </div>
      )}

      <div id="order" className="mt-14 scroll-mt-28 rounded-3xl bg-brand-light p-8 text-center">
        <h2 className="font-display text-2xl font-bold">Hungry already?</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-charcoal/60">
          Order ahead on Zomato or Swiggy and skip the queue.
        </p>
        <div className="mt-5 flex justify-center">
          <OrderButtons />
        </div>
      </div>
    </div>
  );
}
