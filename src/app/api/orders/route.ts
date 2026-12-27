import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/client";
import {
  getUpiSettings,
  logOrderEvent,
  normalizeCartItems,
  roundMoney,
  sanitizeOrder,
} from "@/lib/orders";
import { buildUpiUri, generateQrDataUrl } from "@/lib/upi";

function cleanRequired(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function cleanOptional(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().slice(0, max);
  return trimmed.length ? trimmed : null;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const tableNumber = cleanRequired(body.tableNumber, 20);
    const customerName = cleanRequired(body.customerName, 80);
    const customerPhone = cleanOptional(body.customerPhone, 20);
    const notes = cleanOptional(body.notes, 250);
    const sessionId = typeof body.sessionId === "string" ? body.sessionId.trim() : "";
    const providedToken = typeof body.sessionToken === "string" ? body.sessionToken.trim() : "";
    const incomingItems = normalizeCartItems(body.items);

    if (!tableNumber) {
      return NextResponse.json({ error: "Please enter your table number." }, { status: 400 });
    }
    if (!customerName || customerName.length < 2) {
      return NextResponse.json({ error: "Please enter your name for the order." }, { status: 400 });
    }
    if (customerPhone && !/^[0-9+\-\s()]{7,20}$/.test(customerPhone)) {
      return NextResponse.json({ error: "Please enter a valid phone number or leave it blank." }, { status: 400 });
    }
    if (incomingItems.length === 0) {
      return NextResponse.json({ error: "Please select at least one item." }, { status: 400 });
    }

    const db = createServiceRoleSupabaseClient();

    // Verify all requested products exist, are available, and have a valid price.
    const productIds = incomingItems.map((i) => i.productId);
    const { data: products, error: prodErr } = await db
      .from("products")
      .select("id, name, price, is_available, is_archived")
      .in("id", productIds);

    if (prodErr || !products) {
      return NextResponse.json({ error: "Could not verify menu items right now." }, { status: 500 });
    }

    const productMap = new Map(products.map((p) => [p.id, p]));
    const validatedItems: {
      product_id: string;
      product_name: string;
      unit_price: number;
      quantity: number;
      line_total: number;
    }[] = [];

    let subtotal = 0;
    for (const item of incomingItems) {
      const product = productMap.get(item.productId);
      if (!product || product.is_archived || !product.is_available) {
        return NextResponse.json(
          { error: "One or more selected items are currently unavailable. Please review your cart." },
          { status: 400 },
        );
      }
      if (product.price === null || Number(product.price) <= 0) {
        return NextResponse.json(
          { error: `"${product.name}" does not have a confirmed price yet.` },
          { status: 400 },
        );
      }
      const unitPrice = roundMoney(Number(product.price));
      const lineTotal = roundMoney(unitPrice * item.quantity);
      subtotal = roundMoney(subtotal + lineTotal);
      validatedItems.push({
        product_id: product.id,
        product_name: product.name,
        unit_price: unitPrice,
        quantity: item.quantity,
        line_total: lineTotal,
      });
    }

    // Confirm linked session belongs to this caller if provided.
    let validSessionId: string | null = null;
    let orderSessionToken = crypto.randomBytes(24).toString("hex");

    if (sessionId && providedToken) {
      const { data: existingSession } = await db
        .from("menu_sessions")
        .select("id, session_token, status")
        .eq("id", sessionId)
        .eq("session_token", providedToken)
        .maybeSingle();

      if (existingSession) {
        validSessionId = existingSession.id;
        orderSessionToken = providedToken;
      }
    }

    const totalAmount = subtotal;

    // Insert order first so PostgreSQL generates the unique human-friendly order_code (RV-101, ...).
    const { data: insertedOrder, error: orderErr } = await db
      .from("orders")
      .insert({
        session_id: validSessionId,
        session_token: orderSessionToken,
        table_number: tableNumber,
        customer_name: customerName,
        customer_phone: customerPhone,
        notes,
        subtotal,
        total_amount: totalAmount,
        payment_status: "pending",
        payment_method: "upi",
        order_status: "new",
      })
      .select("*")
      .single();

    if (orderErr || !insertedOrder) {
      return NextResponse.json({ error: "Failed to place order. Please try again." }, { status: 500 });
    }

    // Build exact amount-infused UPI intent URI using the owner's configured UPI ID.
    const upiSettings = await getUpiSettings();
    const upiUri = buildUpiUri({
      upiId: upiSettings.upiId,
      merchantName: upiSettings.merchantName,
      amount: Number(insertedOrder.total_amount),
      note: `Order ${insertedOrder.order_code} T${tableNumber}`,
    });

    let finalOrder = insertedOrder;
    if (upiUri) {
      const { data: updatedOrder } = await db
        .from("orders")
        .update({ upi_uri: upiUri })
        .eq("id", insertedOrder.id)
        .select("*")
        .single();
      if (updatedOrder) finalOrder = updatedOrder;
    }

    // Insert immutable order item snapshots.
    const { data: insertedItems, error: itemsErr } = await db
      .from("order_items")
      .insert(
        validatedItems.map((i) => ({
          order_id: insertedOrder.id,
          product_id: i.product_id,
          product_name: i.product_name,
          unit_price: i.unit_price,
          quantity: i.quantity,
          line_total: i.line_total,
        })),
      )
      .select("*");

    if (itemsErr) {
      return NextResponse.json({ error: "Order created, but items failed to save." }, { status: 500 });
    }

    // Link & close out the active menu session so it moves out of the live browsing strip.
    if (validSessionId) {
      await db
        .from("menu_sessions")
        .update({
          table_number: tableNumber,
          customer_name: customerName,
          customer_phone: customerPhone,
          status: "ordered",
          order_id: insertedOrder.id,
          estimated_total: totalAmount,
          last_seen_at: new Date().toISOString(),
        })
        .eq("id", validSessionId);
    }

    await logOrderEvent({
      orderId: insertedOrder.id,
      sessionId: validSessionId,
      actor: "customer",
      eventType: "order_placed",
      payload: {
        order_code: insertedOrder.order_code,
        table_number: tableNumber,
        customer_name: customerName,
        customer_phone: customerPhone,
        total_amount: totalAmount,
        item_count: validatedItems.reduce((sum, i) => sum + i.quantity, 0),
        items: validatedItems.map((i) => ({ name: i.product_name, qty: i.quantity, total: i.line_total })),
        has_upi_qr: Boolean(upiUri),
      },
    });

    const qrDataUrl = upiUri ? await generateQrDataUrl(upiUri) : "";

    return NextResponse.json(
      {
        order: sanitizeOrder(finalOrder),
        items: insertedItems ?? [],
        sessionToken: orderSessionToken,
        qrDataUrl,
        upiId: upiSettings.upiId || null,
        merchantName: upiSettings.merchantName,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
