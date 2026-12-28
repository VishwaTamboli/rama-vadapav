import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import OrderButtons from "@/components/OrderButtons";
import { site, CONTACT_PLACEHOLDER } from "@/lib/site";

export const metadata: Metadata = { title: "Location" };

export default function LocationPage() {
  return (
    <>
      <PageHero
        eyebrow="Location"
        title="Come say hi at the counter"
        intro="Find us at Sun Avenue, Manjalpur, Vadodara. Drop by the counter or get directions below."
      />
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] shadow-lg ring-1 ring-orange-100">
          <iframe
            title="Rama Vadapav location map"
            src={site.googleMapsEmbed}
            className="h-[380px] w-full border-0 sm:h-[460px]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <div className="rounded-3xl bg-white p-8 ring-1 ring-orange-100">
            <h2 className="font-display text-2xl font-bold">Address</h2>
            <address className="mt-3 leading-relaxed text-charcoal/70 not-italic">
              {site.address}
              <br />
              {site.city}
            </address>
            <p className="mt-3 text-sm text-charcoal/55">
              Phone: {site.phone ?? CONTACT_PLACEHOLDER} · WhatsApp:{" "}
              {site.whatsapp ?? CONTACT_PLACEHOLDER}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={site.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-brand px-6 py-3 text-sm font-bold text-white hover:bg-brand-dark"
              >
                Get directions ↗
              </a>
              <OrderButtons compact />
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl bg-charcoal p-8 text-cream">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">Quick Order</p>
              <h2 className="mt-2 font-display text-2xl font-bold">Skip the wait at the counter</h2>
              <p className="mt-3 text-sm leading-relaxed text-cream/70">
                Browse our complete Amul Butter &amp; Amul Paneer menu, pick your items and pay the
                exact amount directly via UPI QR.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/order"
                className="rounded-full bg-brand px-6 py-3 text-sm font-bold text-white hover:bg-brand-dark"
              >
                Open QR Menu →
              </Link>
              <a
                href={site.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-cream/25 px-5 py-3 text-sm font-bold text-cream hover:border-brand hover:text-brand"
              >
                Instagram ↗
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
