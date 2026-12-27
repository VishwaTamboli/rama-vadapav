"use client";

import { useCallback, useEffect, useState } from "react";
import { formatPrice } from "@/lib/format";

interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
}

interface ProductDTO {
  id: string;
  category_id: string;
  name: string;
  description: string | null;
  price: number | null;
  is_veg: boolean;
  is_available: boolean;
  is_featured: boolean;
  is_archived: boolean;
}

export default function ProductsManager() {
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // New product form
  const [newName, setNewName] = useState("");
  const [newCategoryId, setNewCategoryId] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [creating, setCreating] = useState(false);

  const loadProducts = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/products", { cache: "no-store" });
      if (!res.ok) {
        setError("Failed to load products from Supabase.");
        return;
      }
      const data = (await res.json()) as {
        categories: CategoryDTO[];
        products: ProductDTO[];
      };
      setCategories(data.categories);
      setProducts(data.products);
      setNewCategoryId((prev) => prev || data.categories[0]?.id || "");
      const drafts: Record<string, string> = {};
      for (const p of data.products) {
        drafts[p.id] = p.price === null ? "" : String(p.price);
      }
      setPriceDrafts(drafts);
      setError("");
    } catch {
      setError("Network error while loading products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  async function patchProduct(id: string, body: Record<string, unknown>, successMsg?: string) {
    setBusyId(id);
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Update failed.");
        return;
      }
      setProducts((prev) => prev.map((p) => (p.id === id ? data.product : p)));
      if (successMsg) setMessage(successMsg);
    } catch {
      setError("Network error updating product.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          categoryId: newCategoryId,
          price: newPrice.trim() === "" ? null : Number(newPrice),
          description: newDesc,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to add product.");
        return;
      }
      setNewName("");
      setNewPrice("");
      setNewDesc("");
      setMessage(`Added "${data.product.name}" to the live menu.`);
      await loadProducts();
    } catch {
      setError("Network error creating product.");
    } finally {
      setCreating(false);
    }
  }

  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? "Menu";

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 ring-1 ring-red-200">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200">
          {message}
        </div>
      )}

      {/* Quick add product */}
      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-orange-100 sm:grid-cols-2 lg:grid-cols-5"
      >
        <input
          type="text"
          required
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New item name"
          className="rounded-2xl border border-orange-200 bg-cream/40 px-3.5 py-2.5 text-sm outline-none focus:border-brand"
        />
        <select
          value={newCategoryId}
          onChange={(e) => setNewCategoryId(e.target.value)}
          className="rounded-2xl border border-orange-200 bg-cream/40 px-3.5 py-2.5 text-sm outline-none focus:border-brand"
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          type="number"
          min="0"
          step="0.01"
          value={newPrice}
          onChange={(e) => setNewPrice(e.target.value)}
          placeholder="Price (₹)"
          className="rounded-2xl border border-orange-200 bg-cream/40 px-3.5 py-2.5 text-sm outline-none focus:border-brand"
        />
        <input
          type="text"
          value={newDesc}
          onChange={(e) => setNewDesc(e.target.value)}
          placeholder="Short description"
          className="rounded-2xl border border-orange-200 bg-cream/40 px-3.5 py-2.5 text-sm outline-none focus:border-brand"
        />
        <button
          type="submit"
          disabled={creating || !newCategoryId}
          className="rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-dark disabled:opacity-60"
        >
          {creating ? "Adding..." : "+ Add Product"}
        </button>
      </form>

      {/* Live products table */}
      <div className="overflow-x-auto rounded-3xl bg-white shadow-sm ring-1 ring-orange-100">
        {loading ? (
          <p className="p-8 text-sm text-charcoal/55">Loading products...</p>
        ) : (
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-orange-100 text-xs tracking-wider text-charcoal/50 uppercase">
              <tr>
                <th className="px-5 py-3.5">Item</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Price (₹)</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-100">
              {products.map((p) => {
                const draft = priceDrafts[p.id] ?? "";
                const busy = busyId === p.id;
                return (
                  <tr key={p.id} className={p.is_archived ? "opacity-55" : ""}>
                    <td className="px-5 py-3.5">
                      <p className="font-bold">{p.name}</p>
                      <p className="text-xs text-charcoal/50">
                        {p.price !== null ? formatPrice(p.price) : "No price — disabled on /order"}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-charcoal/70">{categoryName(p.category_id)}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={draft}
                          onChange={(e) =>
                            setPriceDrafts((prev) => ({ ...prev, [p.id]: e.target.value }))
                          }
                          placeholder="TBC"
                          className="w-24 rounded-xl border border-orange-200 bg-cream/40 px-2.5 py-1.5 text-xs outline-none focus:border-brand"
                        />
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            void patchProduct(
                              p.id,
                              { price: draft.trim() === "" ? null : Number(draft) },
                              `Updated price for "${p.name}".`,
                            )
                          }
                          className="rounded-full bg-brand px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-dark disabled:opacity-50"
                        >
                          Save
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                          p.is_archived
                            ? "bg-charcoal/10 text-charcoal/60"
                            : p.is_available
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-orange-100 text-orange-800"
                        }`}
                      >
                        {p.is_archived ? "Archived" : p.is_available ? "Available" : "Unavailable"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            void patchProduct(p.id, { isAvailable: !p.is_available })
                          }
                          className="rounded-full bg-cream px-3 py-1.5 text-xs font-bold text-charcoal ring-1 ring-orange-200 hover:bg-brand-light disabled:opacity-50"
                        >
                          {p.is_available ? "Mark Out" : "Mark Available"}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            void patchProduct(p.id, { isArchived: !p.is_archived })
                          }
                          className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-charcoal/60 ring-1 ring-orange-200 hover:text-red-700 disabled:opacity-50"
                        >
                          {p.is_archived ? "Restore" : "Archive"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
