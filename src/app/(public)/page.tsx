import Image from "next/image";
import Link from "next/link";
import OrderButtons from "@/components/OrderButtons";
import ProductCard from "@/components/ProductCard";
import SectionHeading from "@/components/SectionHeading";
import GalleryGrid from "@/components/GalleryGrid";
import { openingHours } from "@/data/content";
import { site, CONTACT_PLACEHOLDER } from "@/lib/site";
import {
  getCategories,
  getGalleryImages,
  getPopularProducts,
  getProducts,
} from "@/lib/repositories/content";

// Revalidate periodically so Supabase content changes appear without a rebuild.
export const revalidate = 60;

export default async function HomePage() {
  const [categories, popularProducts, products, gallery] = await Promise.all([
    getCategories(),
    getPopularProducts(),
    getProducts(),
    getGalleryImages(),
  ]);
  const preview = products.slice(0, 4);
  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name;

  return (
    <>
      {/* HERO */}
      <section className="overflow-hidden bg-gradient-to-b from-brand-light via-cream to-cream">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-bold tracking-widest text-brand-dark uppercase ring-1 ring-orange-200">
              ★ Mumbai&apos;s Original
            </span>
            <h1 className="mt-5 font-display text-5xl leading-[1.05] font-bold sm:text-6xl lg:text-7xl">
              The Vada Pav Mumbai <span className="text-brand italic">grew up on.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-charcoal/65">
              Golden, spiced and straight off the tawa — soft pav, fiery chutneys and that
              first bite that never gets old. Made fresh, served hot.
            </p>
            <div id="order" className="mt-8">
              <OrderButtons />
              <p className="mt-3 text-sm text-charcoal/50">
                Ordering via Zomato &amp; Swiggy. Walk-ins welcome too!
              </p>
            </div>
            <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-4">
              {[
                ["Fresh off the tawa", "Made to order"],
                ["100% Veg options", "Something for everyone"],
                ["Franchise open", "Grow with us"],
              ].map(([t, s]) => (
                <div key={t}>
                  <dt className="font-display text-base font-bold">{t}</dt>
                  <dd className="text-sm text-charcoal/55">{s}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 rounded-[2.5rem] bg-brand/10 blur-2xl" aria-hidden />
            <Image
              src="/images/brand-signboard.png"
              alt="Rama Vadapav signboard with illustrated vada pav and green chutney"
              width={1376}
              height={731}
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="animate-rise relative aspect-[1376/731] w-full rounded-[2.5rem] object-cover shadow-2xl ring-1 ring-orange-100"
            />
            <div className="absolute -bottom-5 left-5 rounded-2xl bg-charcoal px-5 py-3 text-cream shadow-xl">
              <p className="font-display text-lg font-bold">Swad jo dil ko chhu jaye</p>
              <p className="text-xs text-cream/60">— from our signboard, with love</p>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR PRODUCTS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <SectionHeading
          eyebrow="Crowd favourites"
          title="Popular right now"
          intro="The plates people come back for, again and again. Prices will appear here once confirmed."
        />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {popularProducts.map((p) => (
            <ProductCard key={p.id} product={p} categoryName={categoryName(p.categoryId)} />
          ))}
        </div>
      </section>

      {/* MENU PREVIEW */}
      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              align="left"
              eyebrow="From the menu"
              title="A taste of what's cooking"
            />
            <Link
              href="/menu"
              className="rounded-full bg-charcoal px-6 py-3 text-sm font-bold text-cream transition hover:bg-brand"
            >
              View full menu →
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/menu#${c.slug}`}
                className="rounded-full bg-brand-light px-4 py-2 text-sm font-bold text-maroon transition hover:bg-brand hover:text-white"
              >
                {c.name}
              </Link>
            ))}
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {preview.map((p) => (
              <ProductCard key={p.id} product={p} categoryName={categoryName(p.categoryId)} />
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT TEASER */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative order-2 lg:order-1">
            <Image
              src="/images/storefront-2.png"
              alt="A customer shake in front of the Rama Vadapav counter"
              width={900}
              height={680}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="aspect-[4/3] w-full rounded-[2.5rem] object-cover shadow-xl"
            />
          </div>
          <div className="order-1 lg:order-2">
            <SectionHeading
              align="left"
              eyebrow="Our story"
              title="Simple food, made with pride"
              intro="Rama Vadapav started with one idea: do the vada pav properly, every single time. Fresh batata vada, chutneys made in-house, and a counter where everyone is treated like a regular."
            />
            <Link
              href="/about"
              className="mt-6 inline-block rounded-full bg-brand px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-dark"
            >
              Read our story →
            </Link>
          </div>
        </div>
      </section>

      {/* FRANCHISE CTA */}
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl rounded-[2.5rem] bg-charcoal px-6 py-14 text-center text-cream sm:px-12 lg:py-20">
          <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">Franchise opportunity</p>
          <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-bold sm:text-4xl">
            Bring Rama Vadapav to your neighbourhood
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-cream/65">
            Interested in owning a Rama Vadapav outlet? Tell us about your city and space —
            our team will get back to you. Investment details are shared on enquiry.
          </p>
          <Link
            href="/franchise"
            className="mt-8 inline-block rounded-full bg-brand px-8 py-3.5 font-bold text-white transition hover:bg-brand-dark"
          >
            Enquire about franchise →
          </Link>
        </div>
      </section>

      {/* GALLERY */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <SectionHeading eyebrow="Gallery" title="Life at the counter" />
        <div className="mt-10">
          <GalleryGrid limit={3} images={gallery} />
        </div>
      </section>

      {/* LOCATION + REVIEWS */}
      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <SectionHeading align="left" eyebrow="Visit us" title="Find your way to flavour" />
            <p className="mt-4 text-charcoal/65">
              {site.address} · {site.city}
            </p>
            <ul className="mt-6 space-y-2 text-sm">
              {openingHours.slice(0, 7).map((h) => (
                <li key={h.day} className="flex justify-between border-b border-orange-100 py-2">
                  <span className="font-semibold">{h.day}</span>
                  <span className="text-charcoal/55">
                    {h.open ? `${h.open} – ${h.close}` : CONTACT_PLACEHOLDER}
                  </span>
                </li>
              ))}
            </ul>
            <Link
              href="/location"
              className="mt-6 inline-block rounded-full bg-charcoal px-6 py-3 text-sm font-bold text-cream transition hover:bg-brand"
            >
              Location &amp; hours →
            </Link>
          </div>
          <div>
            <SectionHeading align="left" eyebrow="Reviews" title="Loved by Mumbai" />
            <div className="mt-6 rounded-3xl border-2 border-dashed border-orange-200 bg-brand-light/50 p-8 text-center">
              <p className="text-4xl" aria-hidden>★ ★ ★ ★ ★</p>
              <h3 className="mt-3 font-display text-xl font-bold">Customer reviews coming soon</h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-charcoal/60">
                We&apos;re collecting real reviews from our customers. Once live, you&apos;ll
                see them right here — no made-up stars, promise.
              </p>
              <a
                href={site.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-block rounded-full bg-white px-5 py-2.5 text-sm font-bold text-brand ring-1 ring-brand/40 hover:bg-brand-light"
              >
                Find us on Google Maps ↗
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
