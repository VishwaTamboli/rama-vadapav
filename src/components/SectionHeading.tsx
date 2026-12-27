export default function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  align?: "left" | "center";
}) {
  const alignCls = align === "center" ? "items-center text-center mx-auto" : "items-start text-left";
  return (
    <div className={`flex max-w-2xl flex-col ${alignCls}`}>
      <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">{title}</h2>
      {intro && <p className="mt-3 leading-relaxed text-charcoal/65">{intro}</p>}
    </div>
  );
}
