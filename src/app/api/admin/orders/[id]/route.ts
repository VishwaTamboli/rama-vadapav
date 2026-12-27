import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-guard";
import { logOrderEvent, sanitizeOrder } from "@/lib/orders";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/client";
import type { OrderPaymentMethod, OrderStatus } from "@/lib/supabase/database.types";

const ALLOWED_ORDER_STATUSES = new Set<OrderStatus>([
  "new",
  "preparing",
  "ready",
  "served",
  "cancelled",
]);

const ALLOWED_PAYMENT_METHODS = new Set<OrderPaymentMethod>(["upi", "cash"]);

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
    const action = typeof body.action === "string" ? body.action : "";

    const db = createServiceRoleSupabaseClient();
    const { data: order, error: fetchErr } = await db
      .from("orders")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr || !order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (action === "confirm_payment") {
      const methodRaw = typeof body.paymentMethod === "string" ? body.paymentMethod : "upi";
      const paymentMethod: OrderPaymentMethod = ALLOWED_PAYMENT_METHODS.has(
        methodRaw as OrderPaymentMethod,
      )
        ? (methodRaw as OrderPaymentMethod)
        : "upi";

      const nowIso = new Date().toISOString();
      const nextOrderStatus: OrderStatus =
        order.order_status === "new" ? "preparing" : (order.order_status as OrderStatus);

      const { data: updated, error: updErr } = await db
        .from("orders")
        .update({
          payment_status: "confirmed",
          payment_method: paymentMethod,
          payment_confirmed_at: nowIso,
          order_status: nextOrderStatus,
        })
        .eq("id", order.id)
        .select("*")
        .single();

      if (updErr || !updated) {
        return NextResponse.json({ error: "Failed to confirm payment." }, { status: 500 });
      }

      await logOrderEvent({
        orderId: order.id,
        sessionId: order.session_id,
        actor: "owner",
        eventType: "payment_confirmed",
        payload: {
          order_code: order.order_code,
          payment_method: paymentMethod,
          total_amount: Number(order.total_amount),
          next_order_status: nextOrderStatus,
        },
      });

      return NextResponse.json({ order: sanitizeOrder(updated) });
    }

    if (action === "update_status") {
      const statusRaw = typeof body.orderStatus === "string" ? body.orderStatus : "";
      if (!ALLOWED_ORDER_STATUSES.has(statusRaw as OrderStatus)) {
        return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
      }
      const nextStatus = statusRaw as OrderStatus;
      const patch: {
        order_status: OrderStatus;
        payment_status?: "cancelled";
      } = { order_status: nextStatus };

      if (nextStatus === "cancelled" && order.payment_status !== "confirmed") {
        patch.payment_status = "cancelled";
      }

      const { data: updated, error: updErr } = await db
        .from("orders")
        .update(patch)
        .eq("id", order.id)
        .select("*")
        .single();

      if (updErr || !updated) {
        return NextResponse.json({ error: "Failed to update order status." }, { status: 500 });
      }

      await logOrderEvent({
        orderId: order.id,
        sessionId: order.session_id,
        actor: "owner",
        eventType: "status_changed",
        payload: {
          order_code: order.order_code,
          from_status: order.order_status,
          to_status: nextStatus,
        },
      });

      return NextResponse.json({ order: sanitizeOrder(updated) });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
