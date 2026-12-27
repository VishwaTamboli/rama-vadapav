import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-guard";
import { getUpiSettings } from "@/lib/orders";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/client";
import type { Json } from "@/lib/supabase/database.types";
import { isValidUpiId } from "@/lib/upi";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const settings = await getUpiSettings();
  return NextResponse.json(settings);
}

async function upsertSetting(
  key: string,
  value: NonNullable<Json>,
  isPublic: boolean,
) {
  const db = createServiceRoleSupabaseClient();
  const { data: existing } = await db
    .from("website_settings")
    .select("id")
    .is("location_id", null)
    .eq("setting_key", key)
    .maybeSingle();

  if (existing) {
    const { error } = await db
      .from("website_settings")
      .update({ setting_value: value, is_public: isPublic })
      .eq("id", existing.id);
    if (error) throw error;
  } else {
    const { error } = await db
      .from("website_settings")
      .insert({
        location_id: null,
        setting_key: key,
        setting_value: value,
        is_public: isPublic,
      });
    if (error) throw error;
  }
}

export async function PATCH(req: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const upiId = typeof body.upiId === "string" ? body.upiId.trim() : "";
    const merchantName =
      typeof body.merchantName === "string" ? body.merchantName.trim().slice(0, 60) : "Rama Vadapav";
    const tableCountRaw = Number(body.tableCount);
    const tableCount = Number.isFinite(tableCountRaw)
      ? Math.max(1, Math.min(100, Math.floor(tableCountRaw)))
      : 10;

    if (upiId && !isValidUpiId(upiId)) {
      return NextResponse.json(
        { error: "Enter a valid UPI ID (for example: ramavadapav@paytm or name@okaxis)." },
        { status: 400 },
      );
    }

    await Promise.all([
      upsertSetting("upi_id", upiId, false),
      upsertSetting("upi_merchant_name", merchantName || "Rama Vadapav", true),
      upsertSetting("table_count", tableCount, true),
    ]);

    return NextResponse.json({
      upiId,
      merchantName: merchantName || "Rama Vadapav",
      tableCount,
    });
  } catch {
    return NextResponse.json({ error: "Failed to save UPI settings." }, { status: 500 });
  }
}
