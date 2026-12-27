import type { Metadata } from "next";
import { GalleryPanel } from "@/components/admin/panels";

export const metadata: Metadata = { title: "Gallery" };

export default function AdminGalleryPage() {
  return (
    <div>
      <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">Admin</p>
      <h1 className="mt-2 font-display text-4xl font-bold">Gallery</h1>
      <p className="mt-2 max-w-2xl text-charcoal/60">Control which photos appear on the website gallery.</p>
      <div className="mt-8"><GalleryPanel /></div>
    </div>
  );
}
