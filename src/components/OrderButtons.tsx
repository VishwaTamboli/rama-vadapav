import { site } from "@/lib/site";

/** Zomato / Swiggy deep-links only — no cart, checkout or payments. */
export default function OrderButtons({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex flex-wrap gap-3">
      <a
        href={site.zomatoUrl}
        target="_blank"
        rel="noreferrer"
        className={`inline-flex items-center gap-2 rounded-full bg-[#e23744] font-semibold text-white shadow-sm transition hover:brightness-110 ${compact ? "px-4 py-2 text-sm" : "px-6 py-3"}`}
      >
        Order on Zomato
        <span aria-hidden>↗</span>
      </a>
      <a
        href={site.swiggyUrl}
        target="_blank"
        rel="noreferrer"
        className={`inline-flex items-center gap-2 rounded-full bg-[#fc8019] font-semibold text-white shadow-sm transition hover:brightness-110 ${compact ? "px-4 py-2 text-sm" : "px-6 py-3"}`}
      >
        Order on Swiggy
        <span aria-hidden>↗</span>
      </a>
    </div>
  );
}
