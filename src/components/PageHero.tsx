export default function PageHero({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
}) {
  return (
    <section className="bg-gradient-to-b from-brand-light to-cream">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold sm:text-5xl">{title}</h1>
        {intro && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-charcoal/65">{intro}</p>}
      </div>
    </section>
  );
}
