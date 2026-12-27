/**
 * Data-access layer for public website content.
 *
 * When NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY are set,
 * content is read from Supabase (RLS restricts anon reads to published rows).
 * Otherwise — and on any query error — it falls back to the local placeholder
 * content in src/data/content.ts so the frontend never breaks in development.
 *
 * Server-only module: imports the server Supabase client. Call from Server
 * Components / Route Handlers, not Client Components.
 */
import type { Category, GalleryImage, Product } from "@/lib/types";
import {
  categories as localCategories,
  galleryImages as localGallery,
  products as localProducts,
} from "@/data/content";
import { createServerSupabaseClient, type TypedSupabaseClient } from "@/lib/supabase/client";
import type { CategoryRow, GalleryImageRow, ProductRow } from "@/lib/supabase/database.types";

export const STORAGE_BUCKETS = {
  products: "product-images",
  gallery: "gallery-images",
  brand: "brand-assets",
} as const;

/** Resolve a DB image (Storage path preferred, legacy URL fallback) to a src for next/image. */
function resolveImage(
  client: TypedSupabaseClient | null,
  bucket: string,
  storagePath: string | null,
  imageUrl: string | null,
): string {
  if (storagePath && client) {
    return client.storage.from(bucket).getPublicUrl(storagePath).data.publicUrl;
  }
  return imageUrl ?? "";
}

function toProduct(client: TypedSupabaseClient | null, row: ProductRow): Product {
  return {
    id: row.id,
    categoryId: row.category_id,
    name: row.name,
    slug: row.slug,
    description: row.description ?? "",
    // numeric comes back as string from PostgREST in some configs — normalize.
    price: row.price === null ? null : Number(row.price),
    image: resolveImage(client, row.image_bucket, row.image_path, row.image_url),
    isAvailable: row.is_available,
    isPopular: row.is_featured,
    isArchived: row.is_archived,
    isVeg: row.is_veg,
    sortOrder: row.sort_order,
  };
}

function toCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description ?? "",
    sortOrder: row.sort_order,
    isActive: row.is_active,
  };
}

function toGalleryImage(client: TypedSupabaseClient | null, row: GalleryImageRow): GalleryImage {
  return {
    id: row.id,
    src: resolveImage(client, row.bucket, row.storage_path, row.image_url),
    alt: row.alt,
    caption: row.caption ?? "",
    isVisible: row.is_visible,
    sortOrder: row.sort_order,
  };
}

export async function getCategories(): Promise<Category[]> {
  const client = createServerSupabaseClient();
  if (!client) return localCategories;
  try {
    const { data, error } = await client
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (error || !data?.length) return localCategories;
    return data.map(toCategory);
  } catch {
    return localCategories;
  }
}

export async function getProducts(): Promise<Product[]> {
  const client = createServerSupabaseClient();
  if (!client) return localProducts.filter((p) => !p.isArchived);
  try {
    const { data, error } = await client
      .from("products")
      .select("*")
      .eq("is_archived", false)
      .order("sort_order", { ascending: true });
    if (error || !data?.length) return localProducts.filter((p) => !p.isArchived);
    return data.map((row) => toProduct(client, row));
  } catch {
    return localProducts.filter((p) => !p.isArchived);
  }
}

export async function getPopularProducts(): Promise<Product[]> {
  const products = await getProducts();
  return products.filter((p) => p.isPopular);
}

export async function getGalleryImages(): Promise<GalleryImage[]> {
  const client = createServerSupabaseClient();
  if (!client) return localGallery;
  try {
    const { data, error } = await client
      .from("gallery_images")
      .select("*")
      .eq("is_visible", true)
      .order("sort_order", { ascending: true });
    if (error || !data?.length) return localGallery;
    return data.map((row) => toGalleryImage(client, row));
  } catch {
    return localGallery;
  }
}
