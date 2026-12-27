import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import EnquiryForm from "@/components/EnquiryForm";
import OrderButtons from "@/components/OrderButtons";
import { site, CONTACT_PLACEHOLDER } from "@/lib/site";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  const channels = [
    {
      title: "Call us",
      value: site.phone ?? CONTACT_PLACEHOLDER,
      href: site.phone ? `tel:${site.phone}` : "#enquiry-form",
      note: "Phone number goes live here once confirmed.",
    },
    {
      title: "WhatsApp",
      value: site.whatsapp ?? CONTACT_PLACEHOLDER,
      href: site.whatsapp ? `https://wa.me/${site.whatsapp.replace(/\D/g, "")}` : "#enquiry-form",
      note: "Chat with the counter for takeaway & bulk orders.",
    },
    {
      title: "Email",
      value: site.email ?? CONTACT_PLACEHOLDER,
      href: site.email ? `mailto:${site.email}` : "#enquiry-form",
      note: "For franchise, catering and everything else.",
    },
  ];

  const socials = [
    ["Instagram", site.instagramUrl],
    ["Facebook", site.facebookUrl],
    ["YouTube", site.youtubeUrl],
  ];

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="We'd love to hear from you"
        intro="Bulk orders, feedback, franchise questions or just to say hello — reach out any way you like."
      />

      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-3">
          {channels.map((c) => (
            <a
              key={c.title}
              href={c.href}
              className="group rounded-3xl bg-white p-7 shadow-sm ring-1 ring-orange-100 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <h2 className="font-display text-xl font-bold">{c.title}</h2>
              <p className="mt-2 font-bold text-brand">{c.value}</p>
              <p className="mt-1 text-sm text-charcoal/55">{c.note}</p>
            </a>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-brand-light p-7">
          <div>
            <h2 className="font-display text-xl font-bold">Ordering online?</h2>
            <p className="text-sm text-charcoal/60">Find us on Zomato &amp; Swiggy for delivery and offers.</p>
          </div>
          <OrderButtons compact />
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {socials.map(([label, href]) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-charcoal px-5 py-2.5 text-sm font-bold text-cream transition hover:bg-brand"
            >
              {label} ↗
            </a>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">Send a message</p>
            <h2 className="mt-3 font-display text-3xl font-bold">Write to us</h2>
            <p className="mt-3 leading-relaxed text-charcoal/65">
              Our counter&apos;s address and phone lines are being finalised — the form below
              will connect to our inbox as soon as the backend (Supabase) goes live.
            </p>
          </div>
          <div className="lg:col-span-3">
            <EnquiryForm mode="contact" />
          </div>
        </div>
      </section>
    </>
  );
}
