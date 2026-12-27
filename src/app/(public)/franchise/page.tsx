import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import EnquiryForm from "@/components/EnquiryForm";

export const metadata: Metadata = { title: "Franchise" };

const benefits = [
  { title: "A proven street-food brand", text: "Ride on the Rama Vadapav name, recipes and counter format — no guesswork on the menu." },
  { title: "Simple, focused operations", text: "A compact menu and kitchen layout designed for speed, everyday consistency and lean staffing." },
  { title: "Training & setup support", text: "We'll guide you through outlet setup, staff training and day-to-day operations. (Details shared on enquiry.)" },
  { title: "Marketing head start", text: "Launch support through our website, social channels and delivery-app listings (Zomato & Swiggy)." },
];

const steps = [
  { title: "Send an enquiry", text: "Use the form below to tell us your city, available space and timeline." },
  { title: "Intro call", text: "We discuss the model, investment and territory — no obligation." },
  { title: "Site & agreement", text: "We finalise your location and franchise agreement together." },
  { title: "Setup & training", text: "Outlet setup, kitchen training and a supported launch day." },
];

export default function FranchisePage() {
  return (
    <>
      <PageHero
        eyebrow="Franchise"
        title="Own a Rama Vadapav"
        intro="Bring Mumbai's favourite vada pav to your city. Investment, fees and territory details are shared personally on enquiry — no numbers published until there's a conversation."
      />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <h2 className="font-display text-3xl font-bold">Why partner with us?</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((b) => (
            <article key={b.title} className="rounded-3xl bg-white p-7 shadow-sm ring-1 ring-orange-100">
              <h3 className="font-display text-xl font-bold">{b.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal/65">{b.text}</p>
            </article>
          ))}
        </div>

        <h2 className="mt-16 font-display text-3xl font-bold">How it works</h2>
        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-3xl bg-charcoal p-7 text-cream">
              <span className="font-display text-3xl font-bold text-brand">{i + 1}</span>
              <h3 className="mt-3 font-display text-xl font-bold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-cream/65">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-5 lg:px-8">
          <div className="lg:col-span-2">
            <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">Enquiry form</p>
            <h2 className="mt-3 font-display text-3xl font-bold">Tell us about your plans</h2>
            <p className="mt-3 leading-relaxed text-charcoal/65">
              Share your preferred city and any space you already have in mind. We reply to
              every genuine enquiry — currently response details are being finalised with the
              franchise team.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-charcoal/70">
              <li>✓ No obligation — it starts with a conversation</li>
              <li>✓ Investment &amp; fee details shared on call</li>
              <li>✓ Existing cities/territories confirmed personally</li>
            </ul>
          </div>
          <div className="lg:col-span-3">
            <EnquiryForm mode="franchise" />
          </div>
        </div>
      </section>
    </>
  );
}
