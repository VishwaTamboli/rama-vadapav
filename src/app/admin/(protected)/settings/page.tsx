import type { Metadata } from "next";
import { SettingsPanel } from "@/components/admin/panels";

export const metadata: Metadata = { title: "Website Settings" };

export default function AdminSettingsPage() {
  return (
    <div>
      <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">Admin</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Website Settings</h1>
      <p className="mt-2 max-w-2xl text-charcoal/60">Site name, ordering links and social profiles used across the website.</p>
      <div className="mt-8"><SettingsPanel /></div>
    </div>
  );
}
