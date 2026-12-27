"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-24 text-center">
      <p className="text-5xl" aria-hidden>🍔</p>
      <h1 className="mt-4 font-display text-3xl font-bold">Something went wrong</h1>
      <p className="mt-3 text-charcoal/60">
        Sorry — this plate didn&apos;t come out right. Please try again.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-full bg-brand px-6 py-3 text-sm font-bold text-white hover:bg-brand-dark"
      >
        Try again
      </button>
    </main>
  );
}
