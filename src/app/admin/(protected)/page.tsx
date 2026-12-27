import Link from "next/link";
import { categories, galleryImages, products, sampleEnquiries } from "@/data/content";
import { CONTACT_PLACEHOLDER } from "@/lib/site";

export const metadata = { title: "Dashboard" };

const stats = [
  { label: "Live products", value: products.filter((p) => !p.isArchived).length, href: "/admin/products" },
  { label: "Categories", value: categories.length, href: "/admin/categories" },
  { label: "Gallery images", value: galleryImages.filter((g) => g.isVisible).length, href: "/admin/gallery" },
  { label: "Franchise enquiries", value: sampleEnquiries.length, note: "sample data", href: "/admin/enquiries" },
  { label: "Unavailable items", value: products.filter((p) => !p.isAvailable).length, href: "/admin/products" },
  { label: "Prices not set", value: products.filter((p) => p.price === null).length, href: "/admin/products" },
];

const checklist = [
  "Confirm real prices for every product (currently “coming soon”)",
  `Confirm address, phone, WhatsApp & opening hours (${CONTACT_PLACEHOLDER})`,
  "Add Zomato & Swiggy store URLs in Settings",
  "Replace placeholder food photos with real dish photography",
  "Connect Supabase (database, storage, auth) to persist changes",
];

export default function DashboardPage() {
  return (
    <div>
      <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">Admin</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Dashboard</h1>
      <p className="mt-2 max-w-2xl text-charcoal/60">
        Site overview for Milestone 1. Panels edit in-browser only until Supabase lands.
      </p>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-3">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="rounded-3xl bg-white p-6 ring-1 ring-orange-100 transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <p className="font-display text-4xl font-bold text-brand">{s.value}</p>
            <p className="mt-1 text-sm font-bold">{s.label}</p>
            {"note" in s && s.note && <p className="text-xs text-charcoal/45 italic">{s.note}</p>}
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl bg-white p-7 ring-1 ring-orange-100">
          <h2 className="font-display text-2xl font-bold">Before launch</h2>
          <ul className="mt-4 space-y-3 text-sm text-charcoal/70">
            {checklist.map((c) => (
              <li key={c} className="flex gap-3"><span className="text-brand" aria-hidden>☐</span>{c}</li>
            ))}
          </ul>
        </section>
        <section className="rounded-3xl bg-charcoal p-7 text-cream">
          <h2 className="font-display text-2xl font-bold">Quick actions</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/admin/products" className="rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-dark">Manage products</Link>
            <Link href="/admin/enquiries" className="rounded-full bg-cream/10 px-5 py-2.5 text-sm font-bold hover:bg-brand">View enquiries</Link>
            <Link href="/admin/settings" className="rounded-full bg-cream/10 px-5 py-2.5 text-sm font-bold hover:bg-brand">Site settings</Link>
            <Link href="/" className="rounded-full bg-cream/10 px-5 py-2.5 text-sm font-bold hover:bg-brand">View website</Link>
          </div>
          <p className="mt-5 text-sm text-cream/55">
            Latest enquiry: <strong className="text-cream">{sampleEnquiries[0].name}</strong> —{" "}
            {sampleEnquiries[0].status}. Sample row shown for UI review.
          </p>
        </section>
      </div>
    </div>
  );
}
