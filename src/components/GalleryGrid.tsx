import Image from "next/image";
import { galleryImages } from "@/data/content";
import type { GalleryImage } from "@/lib/types";

export default function GalleryGrid({
  limit,
  images: provided,
}: {
  limit?: number;
  /** From Supabase via repository; falls back to local content. */
  images?: GalleryImage[];
}) {
  const images = (provided ?? galleryImages.filter((g) => g.isVisible)).slice(0, limit);
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
      {images.map((g, i) => (
        <figure
          key={g.id}
          className={`group relative overflow-hidden rounded-3xl ${
            i === 0
              ? "col-span-2 aspect-[16/10] lg:row-span-2 lg:aspect-auto lg:h-full"
              : "aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-44"
          }`}
        >
          <Image
            src={g.src}
            alt={g.alt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-10 text-sm font-bold text-white opacity-0 transition group-hover:opacity-100">
            {g.caption}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
