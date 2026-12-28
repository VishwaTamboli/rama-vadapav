import type { Metadata } from "next";
import QrManager from "@/components/admin/QrManager";

export const metadata: Metadata = { title: "Menu QR & UPI" };

export default function AdminQrPage() {
  return (
    <div>
      <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">Setup &amp; Payments</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Menu QR &amp; UPI Settings</h1>
      <p className="mt-2 max-w-2xl text-charcoal/60">
        One universal QR code for your entire menu and ordering flow, plus your merchant UPI ID
        (GPay / Paytm / PhonePe) so every order generates an exact-amount payment QR.
      </p>
      <div className="mt-8">
        <QrManager />
      </div>
    </div>
  );
}
