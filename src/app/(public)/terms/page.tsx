import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import { CONTACT_PLACEHOLDER } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of Use" };

export default function TermsPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Terms of Use" intro="Last updated: to be confirmed before launch." />
      <article className="mx-auto max-w-3xl space-y-8 px-4 pb-24 sm:px-6">
        <section>
          <h2 className="font-display text-2xl font-bold">1. Using this website</h2>
          <p className="mt-2 leading-relaxed text-charcoal/70">
            By using this site you agree to these terms. Content is provided by Rama Vadapav
            for general information about our menu, locations and franchise opportunities.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl font-bold">2. Menu, prices &amp; availability</h2>
          <p className="mt-2 leading-relaxed text-charcoal/70">
            Menu items, photos and prices shown here are indicative and may change. Final
            prices and availability are confirmed at the counter or on Zomato/Swiggy at the
            time of ordering. We do not sell food, take payments or operate a cart on this
            website.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl font-bold">3. Third-party links</h2>
          <p className="mt-2 leading-relaxed text-charcoal/70">
            Links to Zomato, Swiggy, Google Maps and social platforms leave this website.
            We are not responsible for their contents, availability or terms.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl font-bold">4. Franchise enquiries</h2>
          <p className="mt-2 leading-relaxed text-charcoal/70">
            Franchise information on this site is a general overview and not an offer.
            Investment, fees and terms are discussed personally and finalised only through a
            formal agreement after due diligence.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl font-bold">5. Contact</h2>
          <p className="mt-2 leading-relaxed text-charcoal/70">
            Questions about these terms: {CONTACT_PLACEHOLDER}.
          </p>
        </section>
        <p className="rounded-2xl bg-brand-light p-4 text-sm text-charcoal/60">
          Note: placeholder terms for the UI milestone — finalise with the owner (and legal
          review if needed) before public launch.
        </p>
      </article>
    </>
  );
}
