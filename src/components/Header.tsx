"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Logo from "./Logo";
import { site } from "@/lib/site";

const links = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/about", label: "About Us" },
  { href: "/franchise", label: "Franchise" },
  { href: "/location", label: "Location" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  return (
    <header className="sticky top-0 z-50 border-b border-orange-200/70 bg-white/95 shadow-2xs backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-xs font-bold tracking-wider uppercase transition hover:bg-brand-light hover:text-brand-dark ${
                isActive(l.href) ? "bg-brand-light text-brand-dark" : "text-charcoal/80"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2.5 md:flex">
          <a
            href={site.instagramUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Rama Vadapav on Instagram"
            title="Instagram"
            className="rounded-full border border-orange-200 bg-cream p-2.5 text-charcoal transition hover:border-brand hover:text-brand"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
              <circle cx="12" cy="12" r="4.25" />
              <circle cx="17.6" cy="6.4" r="0.6" fill="currentColor" stroke="none" />
            </svg>
          </a>
          <Link
            href="/order"
            className="rounded-full bg-brand px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase shadow-xs transition hover:bg-brand-dark"
          >
            Order Now →
          </Link>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Toggle menu"
          className="rounded-full border border-orange-200 bg-white p-2.5 text-charcoal lg:hidden"
        >
          <span className="block text-lg leading-none">{open ? "✕" : "☰"}</span>
        </button>
      </div>
      {open && (
        <nav className="border-t border-orange-100 bg-cream px-4 py-4 lg:hidden" aria-label="Mobile">
          <ul className="space-y-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-4 py-3 font-semibold hover:bg-brand-light"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-2.5 px-1">
            <Link
              href="/order"
              onClick={() => setOpen(false)}
              className="rounded-full bg-brand px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase"
            >
              Order Now →
            </Link>
            <a
              href={site.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-4 py-2 text-xs font-bold hover:border-brand hover:text-brand"
            >
              Instagram <span aria-hidden>↗</span>
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
