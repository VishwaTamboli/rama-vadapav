import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-24 text-center">
      <p className="font-display text-7xl font-bold text-brand">404</p>
      <h1 className="mt-4 font-display text-3xl font-bold">This page is off the menu</h1>
      <p className="mt-3 text-charcoal/60">
        The page you&apos;re looking for doesn&apos;t exist (or moved). Let&apos;s get you back to the good stuff.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="rounded-full bg-brand px-6 py-3 text-sm font-bold text-white hover:bg-brand-dark">
          Back home
        </Link>
        <Link href="/menu" className="rounded-full bg-white px-6 py-3 text-sm font-bold ring-1 ring-orange-200 hover:bg-brand-light">
          See the menu
        </Link>
      </div>
    </main>
  );
}
