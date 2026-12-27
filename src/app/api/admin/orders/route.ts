import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-guard";
import { sanitizeOrder } from "@/lib/orders";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/client";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const db = createServiceRoleSupabaseClient();
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();

  const [sessionsRes, ordersRes] = await Promise.all([
    db
      .from("menu_sessions")
      .select("id, table_number, customer_name, customer_phone, status, selected_items, estimated_total, last_seen_at, created_at, updated_at")
      .in("status", ["browsing", "selecting", "checkout"])
      .gte("last_seen_at", fiveMinutesAgo)
      .order("last_seen_at", { ascending: false })
      .limit(50),
    db
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  if (sessionsRes.error || ordersRes.error) {
    return NextResponse.json({ error: "Failed to load orders data." }, { status: 500 });
  }

  const orders = ordersRes.data ?? [];
  const orderIds = orders.map((o) => o.id);

  let itemsByOrder: Record<string, unknown[]> = {};
  let eventsByOrder: Record<string, unknown[]> = {};

  if (orderIds.length > 0) {
    const [itemsRes, eventsRes] = await Promise.all([
      db
        .from("order_items")
        .select("*")
        .in("order_id", orderIds)
        .order("created_at", { ascending: true }),
      db
        .from("order_events")
        .select("*")
        .in("order_id", orderIds)
        .order("created_at", { ascending: false })
        .limit(500),
    ]);

    for (const item of itemsRes.data ?? []) {
      (itemsByOrder[item.order_id] ??= []).push(item);
    }
    for (const ev of eventsRes.data ?? []) {
      if (!ev.order_id) continue;
      (eventsByOrder[ev.order_id] ??= []).push(ev);
    }
  }

  // Compute today's KPIs (IST offset +05:30 day boundary or UTC fallback).
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const todayOrders = orders.filter((o) => new Date(o.created_at).getTime() >= startOfDay);

  const stats = {
    activeDiners: (sessionsRes.data ?? []).length,
    pendingPayments: orders.filter(
      (o) =>
        (o.payment_status === "pending" || o.payment_status === "customer_marked_paid") &&
        o.order_status !== "cancelled",
    ).length,
    claimedPayments: orders.filter(
      (o) => o.payment_status === "customer_marked_paid" && o.order_status !== "cancelled",
    ).length,
    activeKitchen: orders.filter(
      (o) => o.order_status === "new" || o.order_status === "preparing" || o.order_status === "ready",
    ).length,
    todayOrders: todayOrders.length,
    todayConfirmedRevenue: todayOrders
      .filter((o) => o.payment_status === "confirmed")
      .reduce((sum, o) => sum + Number(o.total_amount), 0),
  };

  return NextResponse.json({
    activeSessions: (sessionsRes.data ?? []).map((s) => ({
      ...s,
      estimated_total: Number(s.estimated_total),
    })),
    orders: orders.map((o) => ({
      ...sanitizeOrder(o),
      subtotal: Number(o.subtotal),
      total_amount: Number(o.total_amount),
      items: itemsByOrder[o.id] ?? [],
      events: eventsByOrder[o.id] ?? [],
    })),
    stats,
    fetchedAt: now.toISOString(),
  });
}
