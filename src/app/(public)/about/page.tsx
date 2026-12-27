import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";
import GalleryGrid from "@/components/GalleryGrid";

export const metadata: Metadata = { title: "About Us" };

const values = [
  { title: "Fresh, every batch", text: "Batata vadas fried in small batches so they land at the counter hot and crisp — never reheated, never tired." },
  { title: "Chutney is sacred", text: "Green chutney, garlic chutney and that fried chilli on the side. The details are the dish." },
  { title: "Honest prices, big flavour", text: "Street food should stay street food: generous portions at prices anyone can pay, every day." },
  { title: "Everyone's counter", text: "Students, office-goers, families — the queue at Rama Vadapav is Mumbai in miniature, and everyone gets the same warm welcome." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About us"
        title="A little counter with a big heart"
        intro="Rama Vadapav is built on a simple belief: one great vada pav, made properly, can make a whole day better."
      />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Image
            src="/images/brand-signboard.png"
            alt="Rama Vadapav signboard with illustrated vada pav and green chutney"
            width={1376}
            height={731}
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="aspect-[1376/731] w-full rounded-[2.5rem] object-cover shadow-xl"
          />
          <div>
            <SectionHeading align="left" eyebrow="Our story" title="Swad jo dil ko chhu jaye" />
            <div className="mt-5 space-y-4 leading-relaxed text-charcoal/70">
              <p>
                Our signboard carries the words we try to live up to every day —
                <em> &ldquo;swad jo dil ko chhu jaye&rdquo;</em> (a taste that touches the heart).
                Behind the counter, that means potatoes spiced the Mumbai way, pavs that stay
                soft, and chutneys ground fresh rather than poured from a jar.
              </p>
              <p>
                We keep our kitchen straightforward on purpose: a short menu, done exceptionally
                well, at a pace the lunch queue demands. From the first order of the morning to
                the last cutting chai of the evening, it&apos;s the same recipe and the same care.
              </p>
              <p>
                <span className="text-sm text-charcoal/45 italic">
                  (Brand history, founding year and milestones will be published here once
                  confirmed by the owner — this space will not be filled with invented facts.)
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="What we stand for" title="The Rama Vadapav way" />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => (
              <article key={v.title} className="rounded-3xl bg-cream p-7 ring-1 ring-orange-100">
                <span className="font-display text-3xl font-bold text-brand">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 font-display text-xl font-bold">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/65">{v.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <SectionHeading eyebrow="Gallery" title="Moments at the counter" />
        <div className="mt-10">
          <GalleryGrid limit={3} />
        </div>
        <p className="mt-10 text-center">
          <Link href="/menu" className="rounded-full bg-brand px-6 py-3 text-sm font-bold text-white hover:bg-brand-dark">
            See what&apos;s on the menu →
          </Link>
        </p>
      </section>
    </>
  );
}
