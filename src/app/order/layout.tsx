import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Order at Table",
  description: "Scan, pick your vada pav & snacks, and pay directly via UPI QR.",
};

export default function OrderLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-cream text-charcoal">{children}</div>;
}
