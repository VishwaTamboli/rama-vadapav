import Link from "next/link";
import Logo from "@/components/Logo";
import { logoutAction } from "../login/actions";

const nav = [
  { href: "/admin", label: "Dashboard", icon: "◈" },
  { href: "/admin/orders", label: "Live Orders", icon: "⚡" },
  { href: "/admin/qr", label: "Table QRs & UPI", icon: "▣" },
  { href: "/admin/products", label: "Products", icon: "🍔" },
  { href: "/admin/categories", label: "Categories", icon: "☰" },
  { href: "/admin/gallery", label: "Gallery", icon: "▤" },
  { href: "/admin/enquiries", label: "Franchise Enquiries", icon: "✉" },
  { href: "/admin/location", label: "Location & Hours", icon: "◎" },
  { href: "/admin/settings", label: "Website Settings", icon: "⚙" },
];

export default function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-brand-light/40 lg:flex">
      {/* Sidebar (desktop) / top bar (mobile) */}
      <aside className="bg-charcoal text-cream lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-72 lg:shrink-0 lg:flex-col">
        <div className="flex items-center justify-between px-5 py-5">
          <Logo dark />
          <form action={logoutAction} className="lg:hidden">
            <button type="submit" className="rounded-full bg-cream/10 px-4 py-2 text-sm font-bold hover:bg-brand">
              Log out
            </button>
          </form>
        </div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-4 pb-4 lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold whitespace-nowrap text-cream/75 transition hover:bg-brand hover:text-white"
            >
              <span aria-hidden>{n.icon}</span> {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden border-t border-cream/10 p-5 lg:block">
          <Link href="/" className="text-sm font-semibold text-cream/60 hover:text-brand">
            ← Back to website
          </Link>
          <form action={logoutAction} className="mt-3">
            <button type="submit" className="w-full rounded-full bg-cream/10 px-4 py-2.5 text-sm font-bold hover:bg-brand">
              Log out
            </button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}
