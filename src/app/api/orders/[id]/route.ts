import { NextResponse } from "next/server";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/client";
import { getUpiSettings, sanitizeOrder } from "@/lib/orders";
import { buildUpiUri, generateQrDataUrl } from "@/lib/upi";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const url = new URL(req.url);
  const token = (url.searchParams.get("token") ?? "").trim();

  if (!id || !token) {
    return NextResponse.json({ error: "Missing order token." }, { status: 400 });
  }

  const db = createServiceRoleSupabaseClient();
  const { data: order, error } = await db
    .from("orders")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  if (order.session_token !== token) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { data: items } = await db
    .from("order_items")
    .select("*")
    .eq("order_id", order.id)
    .order("created_at", { ascending: true });

  const upiSettings = await getUpiSettings();
  const upiUri =
    order.upi_uri ||
    buildUpiUri({
      upiId: upiSettings.upiId,
      merchantName: upiSettings.merchantName,
      amount: Number(order.total_amount),
      note: `Order ${order.order_code} T${order.table_number}`,
    });

  const qrDataUrl = upiUri ? await generateQrDataUrl(upiUri) : "";

  return NextResponse.json({
    order: sanitizeOrder({ ...order, upi_uri: upiUri || null }),
    items: items ?? [],
    qrDataUrl,
    upiId: upiSettings.upiId || null,
    merchantName: upiSettings.merchantName,
  });
}
