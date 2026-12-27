import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import OrderButtons from "@/components/OrderButtons";
import { openingHours } from "@/data/content";
import { site, CONTACT_PLACEHOLDER } from "@/lib/site";

export const metadata: Metadata = { title: "Location & Hours" };

export default function LocationPage() {
  return (
    <>
      <PageHero
        eyebrow="Location"
        title="Come say hi at the counter"
        intro="Find us on the map below. Exact address and opening hours are being confirmed and will be pinned here shortly."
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
            <p className="mt-3 text-sm text-charcoal/50">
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

          <div className="rounded-3xl bg-charcoal p-8 text-cream">
            <h2 className="font-display text-2xl font-bold">Opening hours</h2>
            <ul className="mt-4 divide-y divide-cream/10">
              {openingHours.map((h) => (
                <li key={h.day} className="flex items-center justify-between py-3 text-sm">
                  <span className="font-semibold">{h.day}</span>
                  <span className="text-cream/55">
                    {h.open ? `${h.open} – ${h.close}` : CONTACT_PLACEHOLDER}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-cream/45">
              Hours may change on holidays — follow us on Instagram for the latest.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
