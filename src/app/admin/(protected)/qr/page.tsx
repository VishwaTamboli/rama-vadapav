import type { Metadata } from "next";
import QrManager from "@/components/admin/QrManager";

export const metadata: Metadata = { title: "Table QRs & UPI" };

export default function AdminQrPage() {
  return (
    <div>
      <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">Setup &amp; Payments</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Table QRs &amp; UPI Settings</h1>
      <p className="mt-2 max-w-2xl text-charcoal/60">
        Set your merchant UPI ID (Paytm / GPay / PhonePe) so every customer order generates an
        amount-infused payment QR, then print QR standees for your tables.
      </p>
      <div className="mt-8">
        <QrManager />
      </div>
    </div>
  );
}
