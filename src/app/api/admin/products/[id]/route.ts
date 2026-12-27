import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-guard";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/client";

import type { TablesUpdate } from "@/lib/supabase/database.types";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await req.json()) as Record<string, unknown>;
    const patch: TablesUpdate<"products"> = {};

    if ("price" in body) {
      if (body.price === null || String(body.price).trim() === "") {
        patch.price = null;
      } else {
        const parsed = Number(body.price);
        if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100000) {
          return NextResponse.json({ error: "Price must be a valid non-negative number." }, { status: 400 });
        }
        patch.price = Math.round(parsed * 100) / 100;
      }
    }
    if (typeof body.name === "string" && body.name.trim()) {
      patch.name = body.name.trim().slice(0, 100);
    }
    if (typeof body.description === "string") {
      patch.description = body.description.trim().slice(0, 400) || null;
    }
    if (typeof body.isAvailable === "boolean") patch.is_available = body.isAvailable;
    if (typeof body.isFeatured === "boolean") patch.is_featured = body.isFeatured;
    if (typeof body.isArchived === "boolean") patch.is_archived = body.isArchived;

    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "No valid fields provided." }, { status: 400 });
    }

    const db = createServiceRoleSupabaseClient();
    const { data, error } = await db
      .from("products")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Failed to update product." }, { status: 500 });
    }

    revalidatePath("/");
    revalidatePath("/menu");
    revalidatePath("/order");

    return NextResponse.json({
      product: { ...data, price: data.price === null ? null : Number(data.price) },
    });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
