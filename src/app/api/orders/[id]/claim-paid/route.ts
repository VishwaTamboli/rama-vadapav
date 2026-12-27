import { NextResponse } from "next/server";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/client";
import { logOrderEvent, sanitizeOrder } from "@/lib/orders";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = (await req.json()) as Record<string, unknown>;
    const token = typeof body.token === "string" ? body.token.trim() : "";
    const utrNote = typeof body.utrNote === "string" ? body.utrNote.trim().slice(0, 40) : "";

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
    if (order.payment_status === "confirmed") {
      return NextResponse.json({ order: sanitizeOrder(order) });
    }
    if (order.payment_status === "cancelled" || order.order_status === "cancelled") {
      return NextResponse.json({ error: "This order was cancelled." }, { status: 409 });
    }

    const claimedAt = new Date().toISOString();
    const { data: updated, error: updErr } = await db
      .from("orders")
      .update({
        payment_status: "customer_marked_paid",
        customer_paid_claimed_at: claimedAt,
      })
      .eq("id", order.id)
      .select("*")
      .single();

    if (updErr || !updated) {
      return NextResponse.json({ error: "Could not update payment notification." }, { status: 500 });
    }

    await logOrderEvent({
      orderId: order.id,
      sessionId: order.session_id,
      actor: "customer",
      eventType: "customer_marked_paid",
      payload: {
        order_code: order.order_code,
        total_amount: Number(order.total_amount),
        utr_note: utrNote || null,
      },
    });

    return NextResponse.json({ order: sanitizeOrder(updated) });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
