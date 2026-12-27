import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import { CONTACT_PLACEHOLDER } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy Policy" intro="Last updated: to be confirmed before launch." />
      <article className="prose mx-auto max-w-3xl space-y-8 px-4 pb-24 sm:px-6">
        <section>
          <h2 className="font-display text-2xl font-bold">1. Who we are</h2>
          <p className="mt-2 leading-relaxed text-charcoal/70">
            This website is operated by Rama Vadapav (&ldquo;we&rdquo;, &ldquo;our&rdquo;).
            Contact details: {CONTACT_PLACEHOLDER}.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl font-bold">2. What we collect</h2>
          <p className="mt-2 leading-relaxed text-charcoal/70">
            When you submit the contact or franchise enquiry forms we collect the details you
            provide (name, phone, email, city and message). We collect only what is needed to
            respond to your enquiry. This website does not take payments or run a cart.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl font-bold">3. How we use it</h2>
          <p className="mt-2 leading-relaxed text-charcoal/70">
            Your details are used solely to respond to enquiries and operate our franchise
            process. We do not sell personal information to third parties.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl font-bold">4. Third-party services</h2>
          <p className="mt-2 leading-relaxed text-charcoal/70">
            Ordering buttons link to Zomato and Swiggy. Maps are embedded from Google Maps.
            Interactions on those services are governed by their own privacy policies.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl font-bold">5. Your rights</h2>
          <p className="mt-2 leading-relaxed text-charcoal/70">
            You may ask us to access, correct or delete your personal information at any time
            by contacting us at {CONTACT_PLACEHOLDER}.
          </p>
        </section>
        <p className="rounded-2xl bg-brand-light p-4 text-sm text-charcoal/60">
          Note: this is a placeholder policy for the UI milestone and must be reviewed and
          finalised (with legal/business details) before public launch.
        </p>
      </article>
    </>
  );
}
