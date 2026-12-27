"use client";

import { useState, type FormEvent } from "react";

const inputCls =
  "w-full rounded-2xl border border-orange-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20";

/**
 * UI-only form (Milestone 1). On submit it shows a confirmation;
 * wire to Supabase `franchise_enquiries` / contact endpoint in Milestone 2.
 */
export default function EnquiryForm({
  mode,
}: {
  mode: "franchise" | "contact";
}) {
  const [sent, setSent] = useState(false);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(true);
  };

  if (sent) {
    return (
      <div className="rounded-3xl bg-green-50 p-8 text-center ring-1 ring-green-200" role="status">
        <p className="text-4xl" aria-hidden>✓</p>
        <h3 className="mt-3 font-display text-2xl font-bold">Thank you!</h3>
        <p className="mt-2 text-sm text-charcoal/65">
          Your {mode === "franchise" ? "franchise enquiry" : "message"} has been noted.
          We&apos;ll get back to you once contact details are live on this site.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-5 rounded-full bg-white px-5 py-2 text-sm font-bold text-brand ring-1 ring-brand/40 hover:bg-brand-light"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form id="enquiry-form" onSubmit={onSubmit} className="scroll-mt-28 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-bold">Name</label>
          <input id="name" name="name" required placeholder="Your name" className={inputCls} />
        </div>
        <div>
          <label htmlFor="phone" className="mb-1.5 block text-sm font-bold">Phone</label>
          <input id="phone" name="phone" type="tel" required placeholder="Phone number" className={inputCls} />
        </div>
      </div>
      {mode === "franchise" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="city" className="mb-1.5 block text-sm font-bold">Preferred city / area</label>
            <input id="city" name="city" required placeholder="City or area" className={inputCls} />
          </div>
          <div>
            <label htmlFor="budget" className="mb-1.5 block text-sm font-bold">Investment readiness</label>
            <select id="budget" name="budget" className={inputCls} defaultValue="Discuss">
              <option value="Discuss">To be discussed</option>
              <option value="Exploring">Just exploring</option>
              <option value="Ready">Ready to discuss timelines</option>
            </select>
          </div>
        </div>
      )}
      {mode === "contact" && (
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-bold">Email (optional)</label>
          <input id="email" name="email" type="email" placeholder="you@example.com" className={inputCls} />
        </div>
      )}
      <div>
        <label htmlFor="message" className="mb-1.5 block text-sm font-bold">
          {mode === "franchise" ? "Tell us about your plan" : "Message"}
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          placeholder={mode === "franchise" ? "e.g. I have a shop space in mind…" : "How can we help?"}
          className={inputCls}
        />
      </div>
      <button
        type="submit"
        className="w-full rounded-full bg-brand px-6 py-3.5 font-bold text-white shadow-sm transition hover:bg-brand-dark sm:w-auto"
      >
        {mode === "franchise" ? "Send Franchise Enquiry" : "Send Message"}
      </button>
      <p className="text-xs text-charcoal/45">
        Form submissions are not stored yet (Milestone 1 UI). Backend arrives with Supabase.
      </p>
    </form>
  );
}
