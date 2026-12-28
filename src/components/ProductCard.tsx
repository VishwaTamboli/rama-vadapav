import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { categoryById } from "@/data/content";
import { formatPrice } from "@/lib/format";

export default function ProductCard({
  product,
  categoryName,
}: {
  product: Product;
  /** Prefer the category passed by the data layer (Supabase or local). */
  categoryName?: string;
}) {
  const category = categoryName ? { name: categoryName } : categoryById(product.categoryId);
  return (
    <article className="animate-rise group overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-orange-100 transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 flex gap-2">
          {product.isVeg && (
            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-green-700 ring-1 ring-green-600">
              ● Veg
            </span>
          )}
          {product.isPopular && (
            <span className="rounded-full bg-brand px-2.5 py-1 text-xs font-bold text-white">
              Popular
            </span>
          )}
          {!product.isAvailable && (
            <span className="rounded-full bg-charcoal px-2.5 py-1 text-xs font-bold text-white">
              Currently unavailable
            </span>
          )}
        </div>
      </div>
      <div className="p-5">
        <p className="text-xs font-bold tracking-widest text-brand uppercase">{category?.name}</p>
        <h3 className="mt-1 font-display text-xl font-bold">{product.name}</h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-charcoal/65">{product.description}</p>
        <div className="mt-4 flex items-center justify-between">
          <span className="font-display text-lg font-bold text-maroon">
            {product.price === null ? (
              <span className="text-sm font-semibold text-charcoal/50 italic">Price coming soon</span>
            ) : (
              formatPrice(product.price)
            )}
          </span>
          <Link href="/order" className="text-sm font-bold text-brand hover:text-brand-dark">
            Order →
          </Link>
        </div>
      </div>
    </article>
  );
}
