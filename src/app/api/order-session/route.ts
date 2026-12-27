import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/client";
import type { Json, MenuSessionStatus, SelectedCartItemSnapshot } from "@/lib/supabase/database.types";
import { logOrderEvent, normalizeCartItems, roundMoney, sameCartSnapshot } from "@/lib/orders";

const ALLOWED_CLIENT_STATUSES = new Set<MenuSessionStatus>(["browsing", "selecting", "checkout"]);

function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().slice(0, max);
  return trimmed.length ? trimmed : null;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const sessionId = typeof body.sessionId === "string" ? body.sessionId.trim() : "";
    const sessionToken = typeof body.sessionToken === "string" ? body.sessionToken.trim() : "";
    const tableNumber = cleanText(body.tableNumber, 20);
    const customerName = cleanText(body.customerName, 80);
    const customerPhone = cleanText(body.customerPhone, 20);
    const incomingItems = normalizeCartItems(body.items);

    const requestedStatusRaw = typeof body.status === "string" ? body.status : "";
    const requestedStatus: MenuSessionStatus = ALLOWED_CLIENT_STATUSES.has(
      requestedStatusRaw as MenuSessionStatus,
    )
      ? (requestedStatusRaw as MenuSessionStatus)
      : incomingItems.length > 0
        ? "selecting"
        : "browsing";

    const db = createServiceRoleSupabaseClient();

    // Build a server-trusted snapshot of selected items from live products.
    let selectedItems: SelectedCartItemSnapshot[] = [];
    let estimatedTotal = 0;

    if (incomingItems.length > 0) {
      const ids = incomingItems.map((i) => i.productId);
      const { data: products } = await db
        .from("products")
        .select("id, name, price, is_available, is_archived")
        .in("id", ids);

      const productMap = new Map((products ?? []).map((p) => [p.id, p]));
      for (const item of incomingItems) {
        const product = productMap.get(item.productId);
        if (!product || product.is_archived || !product.is_available || product.price === null) {
          continue;
        }
        const unitPrice = Number(product.price);
        if (!Number.isFinite(unitPrice) || unitPrice <= 0) continue;
        const lineTotal = roundMoney(unitPrice * item.quantity);
        selectedItems.push({
          product_id: product.id,
          name: product.name,
          unit_price: unitPrice,
          quantity: item.quantity,
          line_total: lineTotal,
        });
        estimatedTotal = roundMoney(estimatedTotal + lineTotal);
      }
    }

    const effectiveStatus: MenuSessionStatus =
      requestedStatus === "checkout" && selectedItems.length > 0
        ? "checkout"
        : selectedItems.length > 0
          ? "selecting"
          : "browsing";

    const nowIso = new Date().toISOString();

    if (sessionId && sessionToken) {
      const { data: existing } = await db
        .from("menu_sessions")
        .select("id, session_token, status, selected_items, table_number, customer_name, customer_phone")
        .eq("id", sessionId)
        .eq("session_token", sessionToken)
        .maybeSingle();

      if (existing && existing.status !== "ordered") {
        const existingItems = Array.isArray(existing.selected_items)
          ? (existing.selected_items as unknown as SelectedCartItemSnapshot[])
          : [];
        const cartChanged = !sameCartSnapshot(existingItems, selectedItems);
        const enteredCheckout = existing.status !== "checkout" && effectiveStatus === "checkout";

        const { error: updateErr } = await db
          .from("menu_sessions")
          .update({
            table_number: tableNumber ?? existing.table_number,
            customer_name: customerName ?? existing.customer_name,
            customer_phone: customerPhone ?? existing.customer_phone,
            status: effectiveStatus,
            selected_items: selectedItems as unknown as NonNullable<Json>,
            estimated_total: estimatedTotal,
            last_seen_at: nowIso,
          })
          .eq("id", existing.id);

        if (updateErr) {
          return NextResponse.json({ error: "Failed to update session." }, { status: 500 });
        }

        if (cartChanged) {
          await logOrderEvent({
            sessionId: existing.id,
            actor: "customer",
            eventType: "cart_updated",
            payload: {
              table_number: tableNumber ?? existing.table_number,
              item_count: selectedItems.reduce((sum, i) => sum + i.quantity, 0),
              estimated_total: estimatedTotal,
              items: selectedItems.map((i) => ({ name: i.name, qty: i.quantity, total: i.line_total })),
            },
          });
        }
        if (enteredCheckout) {
          await logOrderEvent({
            sessionId: existing.id,
            actor: "customer",
            eventType: "checkout_opened",
            payload: {
              table_number: tableNumber ?? existing.table_number,
              estimated_total: estimatedTotal,
            },
          });
        }

        return NextResponse.json({
          sessionId: existing.id,
          sessionToken: existing.session_token,
          estimatedTotal,
          status: effectiveStatus,
        });
      }
    }

    // Create a fresh menu session.
    const newToken = crypto.randomBytes(24).toString("hex");
    const { data: created, error: insertErr } = await db
      .from("menu_sessions")
      .insert({
        session_token: newToken,
        table_number: tableNumber,
        customer_name: customerName,
        customer_phone: customerPhone,
        status: effectiveStatus,
        selected_items: selectedItems as unknown as NonNullable<Json>,
        estimated_total: estimatedTotal,
        last_seen_at: nowIso,
      })
      .select("id, session_token")
      .single();

    if (insertErr || !created) {
      return NextResponse.json({ error: "Failed to start menu session." }, { status: 500 });
    }

    await logOrderEvent({
      sessionId: created.id,
      actor: "customer",
      eventType: "session_started",
      payload: { table_number: tableNumber },
    });

    if (selectedItems.length > 0) {
      await logOrderEvent({
        sessionId: created.id,
        actor: "customer",
        eventType: "cart_updated",
        payload: {
          table_number: tableNumber,
          item_count: selectedItems.reduce((sum, i) => sum + i.quantity, 0),
          estimated_total: estimatedTotal,
        },
      });
    }

    return NextResponse.json({
      sessionId: created.id,
      sessionToken: created.session_token,
      estimatedTotal,
      status: effectiveStatus,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
