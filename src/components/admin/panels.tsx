"use client";

/**
 * Milestone 1 admin panels — UI only, state lives in the browser.
 * Each panel maps 1:1 to a future Supabase table + server actions:
 * products, categories, gallery_images, franchise_enquiries,
 * site_settings, locations/opening_hours.
 */
import { useState, type FormEvent } from "react";
import Image from "next/image";
import type { Category, FranchiseEnquiry, GalleryImage, Product } from "@/lib/types";
import { categories as seedCategories, galleryImages as seedGallery, openingHours, products as seedProducts, sampleEnquiries } from "@/data/content";
import { site } from "@/lib/site";

export const inputCls =
  "w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";
const labelCls = "mb-1 block text-xs font-bold tracking-wide text-charcoal/60 uppercase";
const btnPrimary = "rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-dark";
const btnGhost = "rounded-full bg-white px-4 py-2 text-sm font-bold ring-1 ring-orange-200 hover:bg-brand-light";

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`h-6 w-11 rounded-full p-0.5 transition ${checked ? "bg-brand" : "bg-charcoal/20"}`}
      >
        <span className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : ""}`} />
      </button>
      {label}
    </label>
  );
}

function SavedNote({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <p role="status" className="rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-800 ring-1 ring-green-200">
      Saved in this browser session only — connect Supabase in Milestone 2 to persist.
    </p>
  );
}

/* ---------------- Products ---------------- */

export function ProductsPanel() {
  const [items, setItems] = useState<Product[]>(seedProducts);
  const [editing, setEditing] = useState<Product | null>(null);
  const [adding, setAdding] = useState(false);
  const [saved, setSaved] = useState(false);

  const patch = (id: string, p: Partial<Product>) =>
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, ...p } : x)));

  const onSave = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const priceRaw = String(fd.get("price") ?? "").trim();
    const data: Partial<Product> = {
      name: String(fd.get("name")),
      categoryId: String(fd.get("categoryId")),
      description: String(fd.get("description")),
      price: priceRaw === "" ? null : Number(priceRaw),
      isAvailable: fd.get("isAvailable") === "on",
      isPopular: fd.get("isPopular") === "on",
    };
    if (editing) patch(editing.id, data);
    else
      setItems((prev) => [
        ...prev,
        {
          id: `p-${Date.now()}`, slug: "new-product", image: seedProducts[0].image,
          isArchived: false, isVeg: true, sortOrder: prev.length + 1,
          ...(data as Omit<Product, "id" | "slug" | "image" | "isArchived" | "isVeg" | "sortOrder">),
        },
      ]);
    setEditing(null); setAdding(false); setSaved(true);
  };

  const formFields = (p?: Product) => (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className={labelCls} htmlFor="name">Name</label><input id="name" name="name" required defaultValue={p?.name} placeholder="Product name" className={inputCls} /></div>
        <div>
          <label className={labelCls} htmlFor="categoryId">Category</label>
          <select id="categoryId" name="categoryId" defaultValue={p?.categoryId} className={inputCls}>
            {seedCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>
      <div><label className={labelCls} htmlFor="description">Description</label><textarea id="description" name="description" rows={3} defaultValue={p?.description} placeholder="Short, appetising description" className={inputCls} /></div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div><label className={labelCls} htmlFor="price">Price (₹)</label><input id="price" name="price" type="number" min="0" step="1" defaultValue={p?.price ?? ""} placeholder="Leave blank = coming soon" className={inputCls} /></div>
        <label className="flex items-end gap-2 pb-2 text-sm font-semibold"><input type="checkbox" name="isAvailable" defaultChecked={p?.isAvailable ?? true} className="h-4 w-4 accent-orange-600" /> Available</label>
        <label className="flex items-end gap-2 pb-2 text-sm font-semibold"><input type="checkbox" name="isPopular" defaultChecked={p?.isPopular ?? false} className="h-4 w-4 accent-orange-600" /> Popular</label>
      </div>
      <p className="text-xs text-charcoal/45">Photo upload &amp; crop arrive with Supabase Storage in Milestone 2.</p>
      <div className="flex gap-3">
        <button type="submit" className={btnPrimary}>Save product</button>
        <button type="button" onClick={() => { setEditing(null); setAdding(false); }} className={btnGhost}>Cancel</button>
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <SavedNote show={saved} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-charcoal/55">{items.filter((p) => !p.isArchived).length} live · {items.filter((p) => p.isArchived).length} archived</p>
        <button type="button" onClick={() => { setAdding(true); setEditing(null); }} className={btnPrimary}>+ Add product</button>
      </div>

      {(adding || editing) && (
        <form onSubmit={onSave} className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-orange-100">
          <h2 className="font-display text-xl font-bold">{editing ? `Edit — ${editing.name}` : "Add product"}</h2>
          {formFields(editing ?? undefined)}
        </form>
      )}

      <div className="overflow-x-auto rounded-3xl bg-white ring-1 ring-orange-100">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-orange-100 text-xs tracking-wider text-charcoal/50 uppercase">
            <tr><th className="px-5 py-4">Product</th><th className="px-5 py-4">Price</th><th className="px-5 py-4">Available</th><th className="px-5 py-4">Popular</th><th className="px-5 py-4 text-right">Actions</th></tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id} className={`border-b border-orange-50 ${p.isArchived ? "opacity-45" : ""}`}>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <Image src={p.image} alt="" width={48} height={48} className="h-12 w-12 rounded-xl object-cover" />
                    <div><p className="font-bold">{p.name}</p><p className="text-xs text-charcoal/45">{seedCategories.find((c) => c.id === p.categoryId)?.name}{p.isArchived ? " · Archived" : ""}</p></div>
                  </div>
                </td>
                <td className="px-5 py-4">{p.price === null ? <span className="text-charcoal/45 italic">Not set</span> : `₹${p.price}`}</td>
                <td className="px-5 py-4"><Toggle label={p.isAvailable ? "Yes" : "No"} checked={p.isAvailable} onChange={(v) => patch(p.id, { isAvailable: v })} /></td>
                <td className="px-5 py-4"><Toggle label={p.isPopular ? "Yes" : "No"} checked={p.isPopular} onChange={(v) => patch(p.id, { isPopular: v })} /></td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => { setEditing(p); setAdding(false); }} className={btnGhost}>Edit</button>
                    <button type="button" onClick={() => patch(p.id, { isArchived: !p.isArchived })} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-red-700 ring-1 ring-red-200 hover:bg-red-50">
                      {p.isArchived ? "Restore" : "Archive"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------- Categories ---------------- */

export function CategoriesPanel() {
  const [items, setItems] = useState<Category[]>(seedCategories);
  const [saved, setSaved] = useState(false);

  const onAdd = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name")).trim();
    if (!name) return;
    setItems((prev) => [...prev, { id: `c-${Date.now()}`, name, slug: name.toLowerCase().replace(/\s+/g, "-"), description: String(fd.get("description") ?? ""), sortOrder: prev.length + 1, isActive: true }]);
    e.currentTarget.reset(); setSaved(true);
  };

  return (
    <div className="space-y-6">
      <SavedNote show={saved} />
      <form onSubmit={onAdd} className="grid gap-4 rounded-3xl bg-white p-6 ring-1 ring-orange-100 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div><label className={labelCls} htmlFor="cname">New category</label><input id="cname" name="name" required placeholder="e.g. Combos" className={inputCls} /></div>
        <div><label className={labelCls} htmlFor="cdesc">Description</label><input id="cdesc" name="description" placeholder="Short description for the menu page" className={inputCls} /></div>
        <button type="submit" className={btnPrimary}>Add category</button>
      </form>
      <ul className="space-y-3">
        {items.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white px-6 py-5 ring-1 ring-orange-100">
            <div><p className="font-bold">{c.name}</p><p className="text-sm text-charcoal/55">{c.description}</p></div>
            <Toggle label={c.isActive ? "Visible" : "Hidden"} checked={c.isActive} onChange={(v) => { setItems((p) => p.map((x) => x.id === c.id ? { ...x, isActive: v } : x)); setSaved(true); }} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------------- Gallery ---------------- */

export function GalleryPanel() {
  const [items, setItems] = useState<GalleryImage[]>(seedGallery);
  const [saved, setSaved] = useState(false);
  return (
    <div className="space-y-6">
      <SavedNote show={saved} />
      <p className="text-sm text-charcoal/55">Toggle visibility to control what appears on the public gallery. Uploads arrive with Supabase Storage.</p>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {items.map((g) => (
          <figure key={g.id} className={`overflow-hidden rounded-3xl bg-white ring-1 ring-orange-100 ${g.isVisible ? "" : "opacity-50"}`}>
            <div className="relative aspect-[4/3]"><Image src={g.src} alt={g.alt} fill sizes="25vw" className="object-cover" /></div>
            <figcaption className="flex items-center justify-between gap-2 p-4">
              <span className="text-sm font-bold">{g.caption}</span>
              <Toggle label={g.isVisible ? "On" : "Off"} checked={g.isVisible} onChange={(v) => { setItems((p) => p.map((x) => x.id === g.id ? { ...x, isVisible: v } : x)); setSaved(true); }} />
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Enquiries ---------------- */

export function EnquiriesPanel() {
  const [items, setItems] = useState<FranchiseEnquiry[]>(sampleEnquiries);
  const [saved, setSaved] = useState(false);
  return (
    <div className="space-y-6">
      <SavedNote show={saved} />
      <p className="rounded-2xl bg-brand-light px-4 py-3 text-sm text-charcoal/65">
        Showing clearly-labelled sample rows for UI review. Real submissions from the franchise form will appear here once Supabase is connected.
      </p>
      <div className="overflow-x-auto rounded-3xl bg-white ring-1 ring-orange-100">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-orange-100 text-xs tracking-wider text-charcoal/50 uppercase">
            <tr><th className="px-5 py-4">Name</th><th className="px-5 py-4">City</th><th className="px-5 py-4">Message</th><th className="px-5 py-4">Status</th></tr>
          </thead>
          <tbody>
            {items.map((e) => (
              <tr key={e.id} className="border-b border-orange-50 align-top">
                <td className="px-5 py-4 font-bold whitespace-nowrap">{e.name}<span className="block text-xs font-normal text-charcoal/45">{e.phone}</span></td>
                <td className="px-5 py-4 whitespace-nowrap">{e.city}</td>
                <td className="max-w-xs px-5 py-4 text-charcoal/65">{e.message}</td>
                <td className="px-5 py-4">
                  <select
                    aria-label={`Status for ${e.name}`}
                    value={e.status}
                    onChange={(ev) => { setItems((p) => p.map((x) => x.id === e.id ? { ...x, status: ev.target.value as FranchiseEnquiry["status"] } : x)); setSaved(true); }}
                    className="rounded-full border border-orange-200 bg-white px-3 py-1.5 text-sm font-semibold outline-none focus:border-brand"
                  >
                    {(["New", "Contacted", "Qualified", "Closed"] as const).map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------- Location & settings ---------------- */

export function LocationPanel() {
  const [saved, setSaved] = useState(false);
  const onSave = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); setSaved(true); };
  return (
    <form onSubmit={onSave} className="space-y-6">
      <SavedNote show={saved} />
      <div className="grid gap-4 rounded-3xl bg-white p-6 ring-1 ring-orange-100 sm:grid-cols-2">
        <div><label className={labelCls} htmlFor="address">Address</label><input id="address" name="address" placeholder={site.address} className={inputCls} /></div>
        <div><label className={labelCls} htmlFor="city">City</label><input id="city" name="city" defaultValue={site.city} className={inputCls} /></div>
        <div><label className={labelCls} htmlFor="phone">Phone</label><input id="phone" name="phone" placeholder="To be updated" className={inputCls} /></div>
        <div><label className={labelCls} htmlFor="whatsapp">WhatsApp</label><input id="whatsapp" name="whatsapp" placeholder="To be updated" className={inputCls} /></div>
        <div className="sm:col-span-2"><label className={labelCls} htmlFor="map">Google Maps embed URL</label><input id="map" name="map" defaultValue={site.googleMapsEmbed} className={inputCls} /></div>
      </div>
      <div className="rounded-3xl bg-white p-6 ring-1 ring-orange-100">
        <h2 className="font-display text-xl font-bold">Opening hours</h2>
        <div className="mt-4 space-y-3">
          {openingHours.map((h) => (
            <div key={h.day} className="grid grid-cols-[110px_1fr_1fr] items-center gap-3">
              <span className="text-sm font-bold">{h.day}</span>
              <input aria-label={`${h.day} opening`} type="time" name={`${h.day}-open`} placeholder="To be updated" className={inputCls} />
              <input aria-label={`${h.day} closing`} type="time" name={`${h.day}-close`} placeholder="To be updated" className={inputCls} />
            </div>
          ))}
        </div>
      </div>
      <button type="submit" className={btnPrimary}>Save location &amp; hours</button>
    </form>
  );
}

export function SettingsPanel() {
  const [saved, setSaved] = useState(false);
  const onSave = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); setSaved(true); };
  const fields: [string, string, string][] = [
    ["Site name", "siteName", site.name],
    ["Tagline", "tagline", site.tagline],
    ["Zomato URL", "zomato", site.zomatoUrl],
    ["Swiggy URL", "swiggy", site.swiggyUrl],
    ["Email", "email", "To be updated"],
    ["Instagram URL", "instagram", site.instagramUrl],
    ["Facebook URL", "facebook", site.facebookUrl],
    ["YouTube URL", "youtube", site.youtubeUrl],
  ];
  return (
    <form onSubmit={onSave} className="space-y-6">
      <SavedNote show={saved} />
      <div className="grid gap-4 rounded-3xl bg-white p-6 ring-1 ring-orange-100 sm:grid-cols-2">
        {fields.map(([label, name, value]) => (
          <div key={name}><label className={labelCls} htmlFor={name}>{label}</label><input id={name} name={name} defaultValue={value} className={inputCls} /></div>
        ))}
      </div>
      <div className="rounded-3xl bg-white p-6 ring-1 ring-orange-100">
        <h2 className="font-display text-xl font-bold">Brand assets</h2>
        <p className="mt-2 text-sm text-charcoal/60">
          Logo uploads arrive with Supabase Storage in Milestone 2. The current logo
          (<code>public/images/logo.jpg</code>) is a placeholder until the owner supplies final artwork.
        </p>
        <Image src="/images/logo.jpg" alt="Current Rama Vadapav logo" width={120} height={120} className="mt-4 rounded-full object-cover ring-2 ring-brand/30" />
      </div>
      <button type="submit" className={btnPrimary}>Save settings</button>
    </form>
  );
}
