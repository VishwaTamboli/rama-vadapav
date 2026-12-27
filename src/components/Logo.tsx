import Image from "next/image";
import Link from "next/link";

export default function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3" aria-label="Rama Vadapav — home">
      <Image
        src="/images/logo.jpg"
        alt="Rama Vadapav logo"
        width={48}
        height={48}
        className="h-11 w-11 rounded-full object-cover ring-2 ring-brand/30"
      />
      <span className="leading-tight">
        <span className={`block font-display text-xl font-bold ${dark ? "text-cream" : "text-charcoal"}`}>
          Rama <span className="text-brand">Vadapav</span>
        </span>
        <span className={`block text-[11px] font-semibold tracking-widest uppercase ${dark ? "text-cream/60" : "text-charcoal/50"}`}>
          Mumbai&apos;s Original
        </span>
      </span>
    </Link>
  );
}
