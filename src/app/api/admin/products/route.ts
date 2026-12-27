import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-guard";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/client";

export const dynamic = "force-dynamic";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

export async function GET() {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const db = createServiceRoleSupabaseClient();
  const [catRes, prodRes] = await Promise.all([
    db.from("categories").select("*").order("sort_order", { ascending: true }),
    db.from("products").select("*").order("sort_order", { ascending: true }),
  ]);

  if (catRes.error || prodRes.error) {
    return NextResponse.json({ error: "Failed to load products." }, { status: 500 });
  }

  return NextResponse.json({
    categories: catRes.data ?? [],
    products: (prodRes.data ?? []).map((p) => ({
      ...p,
      price: p.price === null ? null : Number(p.price),
    })),
  });
}

export async function POST(req: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 100) : "";
    const categoryId = typeof body.categoryId === "string" ? body.categoryId.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim().slice(0, 400) : "";
    const imageUrl =
      typeof body.imageUrl === "string" && body.imageUrl.trim()
        ? body.imageUrl.trim()
        : "/images/vadapav-brand.png";
    const isVeg = body.isVeg !== false;
    const isAvailable = body.isAvailable !== false;
    const isFeatured = body.isFeatured === true;

    let price: number | null = null;
    if (body.price !== null && body.price !== undefined && String(body.price).trim() !== "") {
      const parsed = Number(body.price);
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100000) {
        return NextResponse.json({ error: "Price must be a valid non-negative number." }, { status: 400 });
      }
      price = Math.round(parsed * 100) / 100;
    }

    if (!name) {
      return NextResponse.json({ error: "Product name is required." }, { status: 400 });
    }
    if (!categoryId) {
      return NextResponse.json({ error: "Please select a category." }, { status: 400 });
    }

    const baseSlug = slugify(name) || `item-${Date.now()}`;
    const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;

    const db = createServiceRoleSupabaseClient();
    const { data, error } = await db
      .from("products")
      .insert({
        category_id: categoryId,
        location_id: null,
        name,
        slug,
        description: description || null,
        price,
        image_bucket: "product-images",
        image_path: null,
        image_url: imageUrl,
        image_alt: name,
        is_veg: isVeg,
        is_available: isAvailable,
        is_featured: isFeatured,
        is_archived: false,
        sort_order: 99,
      })
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Failed to create product." }, { status: 500 });
    }

    revalidatePath("/");
    revalidatePath("/menu");
    revalidatePath("/order");

    return NextResponse.json(
      { product: { ...data, price: data.price === null ? null : Number(data.price) } },
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
