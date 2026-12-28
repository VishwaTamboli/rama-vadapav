import Image from "next/image";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import SectionHeading from "@/components/SectionHeading";
import GalleryGrid from "@/components/GalleryGrid";
import { site } from "@/lib/site";
import {
  getCategories,
  getGalleryImages,
  getProducts,
} from "@/lib/repositories/content";

// Revalidate periodically so Supabase content changes appear without a rebuild.
export const revalidate = 60;

export default async function HomePage() {
  const [categories, products, gallery] = await Promise.all([
    getCategories(),
    getProducts(),
    getGalleryImages(),
  ]);

  // Pick 4 distinct category highlights so the photo grid shows variety.
  const seenCats = new Set<string>();
  const highlights = products.filter((p) => {
    if (!p.isAvailable || seenCats.has(p.categoryId)) return false;
    seenCats.add(p.categoryId);
    return true;
  }).slice(0, 4);
  const preview = highlights.length >= 4 ? highlights : products.slice(0, 4);
  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name;

  return (
    <>
      {/* TEA-POST-INSPIRED HERO */}
      <section className="overflow-hidden border-b border-orange-200/60 bg-gradient-to-b from-brand-light/70 via-cream to-cream">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-bold tracking-wider text-leaf uppercase shadow-xs ring-1 ring-leaf/25">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-leaf" aria-hidden />
              100% Pure Veg · Prepared with Amul Butter &amp; Amul Paneer
            </div>
            <h1 className="mt-5 font-display text-4xl leading-[1.12] font-extrabold tracking-tight text-charcoal sm:text-5xl lg:text-6xl">
              Your Neighbourhood Adda for{" "}
              <span className="text-brand">Garma-Garam Vada Pav</span> &amp;{" "}
              <span className="font-serif font-bold italic text-maroon">Desi Bites.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-charcoal/70 sm:text-lg">
              Hot off the tawa in Manjalpur, Vadodara — buttery Mumbai vada pav, Kutchi dabeli,
              loaded fries, fresh veg pizzas, frankie rolls and thick shakes made fresh to order.
            </p>
            <div id="order" className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/order"
                className="rounded-full bg-brand px-7 py-3.5 text-sm font-bold tracking-wide text-white uppercase shadow-md transition hover:bg-brand-dark"
              >
                Order Now (QR Menu) →
              </Link>
              <a
                href="#full-menu"
                className="rounded-full bg-white px-6 py-3.5 text-sm font-bold text-charcoal ring-1 ring-orange-200 transition hover:border-brand hover:text-brand"
              >
                View Full Menu Card
              </a>
              <Link
                href="/franchise"
                className="rounded-full bg-charcoal px-6 py-3.5 text-sm font-bold text-cream transition hover:bg-maroon"
              >
                Franchise Enquiry
              </Link>
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <div className="absolute -inset-3 rounded-[2rem] bg-brand/10 blur-2xl" aria-hidden />
            <Image
              src="/images/brand-signboard.png"
              alt="Rama Vadapav signboard with vada pav and chutney"
              width={1376}
              height={731}
              priority
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="animate-rise relative aspect-[4/3] w-full rounded-[2rem] object-cover shadow-xl ring-1 ring-orange-200"
            />
            <div className="mt-4 flex items-center justify-between rounded-2xl bg-charcoal px-5 py-3.5 text-cream shadow-lg">
              <div>
                <p className="font-serif text-base font-bold italic">“Swad jo dil ko chhu jaye”</p>
                <p className="text-xs text-cream/65">Sun Avenue, Manjalpur · Vadodara</p>
              </div>
              <span className="rounded-full bg-leaf px-3 py-1 text-xs font-bold text-white">
                100% Pure Veg
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* FULL MENU POSTER IMAGE (Replaces "Popular right now") */}
      <section id="full-menu" className="scroll-mt-20 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
        <SectionHeading
          eyebrow="Our Menu"
          title="Complete Menu & Prices"
          intro="Everything we serve at Rama Vadapav in one clean menu card — tap the menu image to zoom in full screen, or jump straight to quick ordering."
        />

        <div className="mt-10 overflow-hidden rounded-[2rem] bg-white p-3 shadow-xl ring-1 ring-orange-200 sm:p-5">
          <a
            href="/images/rama-full-menu.svg"
            target="_blank"
            rel="noreferrer"
            title="Open full-resolution menu card in a new tab"
            className="group block overflow-hidden rounded-2xl"
          >
            <img
              src="/images/rama-full-menu.svg"
              alt="Rama Vadapav complete menu card — Vadapav, Kutchi Dabeli, Crispy Burgers, Fries, Frankie, Fresh Veg Pizza, Thick Shakes and Value Combos 1 to 19 with prices"
              width={1600}
              height={1140}
              className="h-auto w-full transition duration-300 group-hover:scale-[1.005]"
            />
          </a>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-orange-100 px-2 pt-4">
            <p className="text-xs font-medium text-charcoal/60">
              Tip: Pinch to zoom on mobile or{" "}
              <a
                href="/images/rama-full-menu.png"
                target="_blank"
                rel="noreferrer"
                className="font-bold text-brand underline"
              >
                download the PNG menu card
              </a>
              .
            </p>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/menu"
                className="rounded-full bg-brand-light px-5 py-2.5 text-xs font-bold text-maroon transition hover:bg-orange-200/70"
              >
                Browse with Photos →
              </Link>
              <Link
                href="/order"
                className="rounded-full bg-brand px-6 py-2.5 text-xs font-bold tracking-wide text-white uppercase shadow-sm transition hover:bg-brand-dark"
              >
                Order &amp; Pay via UPI →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* DELICIOUS DESI SNACKS — PHOTO SHOWCASE */}
      <section className="bg-white py-16 lg:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              align="left"
              eyebrow="Delicious Desi Snacks"
              title="Fresh from our counter"
            />
            <Link
              href="/menu"
              className="rounded-full bg-charcoal px-6 py-3 text-sm font-bold text-cream transition hover:bg-brand"
            >
              Explore all dishes →
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/menu#${c.slug}`}
                className="rounded-full bg-brand-light/80 px-4 py-2 text-xs font-bold tracking-wide text-charcoal uppercase transition hover:bg-brand hover:text-white"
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

      {/* OUR STORY (Tea Post two-column café narrative) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative order-2 lg:order-1">
            <Image
              src="/images/storefront-profile.png"
              alt="Rama Vadapav storefront and counter with yellow seating"
              width={900}
              height={680}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="aspect-[4/3] w-full rounded-[2rem] object-cover shadow-xl ring-1 ring-orange-200"
            />
          </div>
          <div className="order-1 lg:order-2">
            <SectionHeading
              align="left"
              eyebrow="About Rama Vadapav"
              title="Simple street food, served with café warmth"
              intro="Rama Vadapav started with one promise: serve every vada pav, dabeli and frankie hot off the tawa using real Amul Butter, fresh Amul Paneer and in-house chutneys — at everyday pocket-friendly prices."
            />
            <ul className="mt-6 grid grid-cols-2 gap-3 text-sm font-semibold text-charcoal/80">
              <li className="rounded-2xl bg-white px-4 py-3 ring-1 ring-orange-200/80">✓ Prepared with Amul Butter</li>
              <li className="rounded-2xl bg-white px-4 py-3 ring-1 ring-orange-200/80">✓ Fresh Amul Paneer</li>
              <li className="rounded-2xl bg-white px-4 py-3 ring-1 ring-orange-200/80">✓ Value Combos ₹49 – ₹539</li>
              <li className="rounded-2xl bg-white px-4 py-3 ring-1 ring-orange-200/80">✓ Cold Drinks on MRP</li>
            </ul>
            <Link
              href="/about"
              className="mt-7 inline-block rounded-full bg-brand px-7 py-3 text-sm font-bold text-white transition hover:bg-brand-dark"
            >
              Read our story →
            </Link>
          </div>
        </div>
      </section>

      {/* TEA-POST-INSPIRED FRANCHISE FORMATS */}
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl rounded-[2.25rem] bg-charcoal px-6 py-14 text-cream sm:px-12 lg:py-18">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">
                Franchise Opportunity
              </p>
              <h2 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
                Grow with Rama Vadapav in your city
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-cream/70 sm:text-base">
                High-footfall quick-service menu, standardized recipes, lean kitchen operations
                and strong everyday repeat demand across students, families and office crowds.
              </p>
              <Link
                href="/franchise"
                className="mt-7 inline-block rounded-full bg-brand px-8 py-3.5 text-sm font-bold tracking-wide text-white uppercase transition hover:bg-brand-dark"
              >
                Enquire for Franchise →
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
              <div className="rounded-2xl bg-white/10 p-5 ring-1 ring-white/15">
                <span className="text-xs font-bold tracking-wider text-brand uppercase">Format 01</span>
                <h3 className="mt-1 font-display text-lg font-bold">Express Counter</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-cream/70">
                  Compact takeaway &amp; quick-bite counter ideal for markets, colleges &amp; busy main roads.
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 p-5 ring-1 ring-white/15">
                <span className="text-xs font-bold tracking-wider text-leaf uppercase">Format 02</span>
                <h3 className="mt-1 font-display text-lg font-bold">Hangout Café</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-cream/70">
                  Full 60+ item menu with pizzas, shakes &amp; combos plus comfortable casual seating.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MOMENTS @ RAMA VADAPAV (GALLERY) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
        <SectionHeading eyebrow="Moments @ Rama Vadapav" title="Life at our counter" />
        <div className="mt-10">
          <GalleryGrid limit={3} images={gallery} />
        </div>
      </section>

      {/* OUR PRESENCE / VISIT US */}
      <section className="border-t border-orange-200/60 bg-white py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <SectionHeading align="left" eyebrow="Our Presence" title="Come visit our Vadodara counter" />
            <p className="mt-4 text-base leading-relaxed text-charcoal/75">
              {site.address}, {site.city}
            </p>
            <div className="mt-5 flex flex-wrap gap-3 text-sm font-semibold">
              {site.phone && (
                <a
                  href={`tel:${site.phone.replace(/\s+/g, "")}`}
                  className="rounded-full bg-cream px-4 py-2 text-charcoal ring-1 ring-orange-200 hover:border-brand hover:text-brand"
                >
                  Call: {site.phone}
                </a>
              )}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/location"
                className="rounded-full bg-charcoal px-6 py-3 text-sm font-bold text-cream transition hover:bg-brand"
              >
                Map &amp; Directions →
              </Link>
              <a
                href={site.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-white px-6 py-3 text-sm font-bold text-brand ring-1 ring-brand/40 hover:bg-brand-light"
              >
                Open in Google Maps ↗
              </a>
            </div>
          </div>

          <div className="rounded-3xl bg-cream p-8 text-center ring-1 ring-orange-200">
            <p className="text-xs font-bold tracking-[0.2em] text-leaf uppercase">Follow Our Journey</p>
            <h3 className="mt-2 font-display text-2xl font-bold">@ramavadapav</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-charcoal/65">
              Fresh batches off the tawa, new combos and counter updates from Manjalpur, Vadodara.
            </p>
            <a
              href={site.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-block rounded-full bg-brand px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-dark"
            >
              Follow on Instagram ↗
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
