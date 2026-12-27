import Link from "next/link";
import Logo from "./Logo";
import { site, CONTACT_PLACEHOLDER } from "@/lib/site";
import { openingHours } from "@/data/content";

const nav = [
  { href: "/menu", label: "Menu" },
  { href: "/about", label: "About Us" },
  { href: "/franchise", label: "Franchise" },
  { href: "/location", label: "Location" },
  { href: "/contact", label: "Contact" },
];

export default function Footer() {
  return (
    <footer className="bg-charcoal text-cream">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Logo dark />
          <p className="mt-4 text-sm leading-relaxed text-cream/70">
            {site.tagline}. Hot, fresh and made to order — the way Mumbai likes it.
          </p>
          <div className="mt-5 flex gap-3">
            {[
              ["Instagram", site.instagramUrl],
              ["Facebook", site.facebookUrl],
              ["YouTube", site.youtubeUrl],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="rounded-full border border-cream/20 px-3 py-1.5 text-xs font-semibold hover:border-brand hover:text-brand"
              >
                {label}
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Footer">
          <h3 className="font-display text-lg font-bold">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-cream/70">
            {nav.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-brand">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/admin" className="hover:text-brand">
                Admin
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h3 className="font-display text-lg font-bold">Find Us</h3>
          <address className="mt-4 space-y-2.5 text-sm text-cream/70 not-italic">
            <p>{site.address}, {site.city}</p>
            <p>
              Phone: {site.phone ?? CONTACT_PLACEHOLDER}
            </p>
            <p>
              WhatsApp: {site.whatsapp ?? CONTACT_PLACEHOLDER}
            </p>
            <p>
              Email: {site.email ?? CONTACT_PLACEHOLDER}
            </p>
          </address>
        </div>

        <div>
          <h3 className="font-display text-lg font-bold">Opening Hours</h3>
          <ul className="mt-4 space-y-1.5 text-sm text-cream/70">
            {openingHours.map((h) => (
              <li key={h.day} className="flex justify-between gap-4">
                <span>{h.day}</span>
                <span>{h.open ? `${h.open} – ${h.close}` : CONTACT_PLACEHOLDER}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-cream/50 sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <p className="flex gap-5">
            <Link href="/privacy-policy" className="hover:text-brand">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-brand">Terms</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
