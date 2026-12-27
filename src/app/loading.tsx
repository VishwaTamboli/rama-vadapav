export default function Loading() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" aria-busy="true" aria-label="Loading">
      <div className="h-10 w-56 animate-pulse rounded-full bg-orange-100" />
      <div className="mt-4 h-14 w-2/3 animate-pulse rounded-3xl bg-orange-100" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="overflow-hidden rounded-3xl bg-white ring-1 ring-orange-100">
            <div className="aspect-[4/3] animate-pulse bg-orange-100" />
            <div className="space-y-3 p-5">
              <div className="h-4 w-24 animate-pulse rounded bg-orange-100" />
              <div className="h-6 w-3/4 animate-pulse rounded bg-orange-100" />
              <div className="h-4 w-full animate-pulse rounded bg-orange-100" />
            </div>
          </div>
        ))}
      </div>
      <p className="sr-only">Loading page…</p>
    </main>
  );
}
