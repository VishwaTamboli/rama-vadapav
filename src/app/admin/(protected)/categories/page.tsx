import type { Metadata } from "next";
import { CategoriesPanel } from "@/components/admin/panels";

export const metadata: Metadata = { title: "Categories" };

export default function AdminCategoriesPage() {
  return (
    <div>
      <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">Admin</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Categories</h1>
      <p className="mt-2 max-w-2xl text-charcoal/60">Organise the menu. Hidden categories disappear from the public menu.</p>
      <div className="mt-8"><CategoriesPanel /></div>
    </div>
  );
}
