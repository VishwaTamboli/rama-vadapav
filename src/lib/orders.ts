import { createServiceRoleSupabaseClient } from "@/lib/supabase/client";
import type { Json, OrderEventActor, SelectedCartItemSnapshot } from "@/lib/supabase/database.types";

export interface UpiSettings {
  upiId: string;
  merchantName: string;
  tableCount: number;
}

const DEFAULT_UPI_SETTINGS: UpiSettings = {
  upiId: "",
  merchantName: "Rama Vadapav",
  tableCount: 10,
};

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

function asPositiveInt(value: unknown, fallback: number): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return Math.min(Math.floor(n), 100);
}

/** Reads global UPI & table QR settings from website_settings (server-only). */
export async function getUpiSettings(): Promise<UpiSettings> {
  const db = createServiceRoleSupabaseClient();
  const { data, error } = await db
    .from("website_settings")
    .select("setting_key, setting_value")
    .is("location_id", null)
    .in("setting_key", ["upi_id", "upi_merchant_name", "table_count"]);

  if (error || !data) return DEFAULT_UPI_SETTINGS;

  const map = new Map<string, unknown>();
  for (const row of data) {
    map.set(row.setting_key, row.setting_value);
  }

  return {
    upiId: asString(map.get("upi_id"), ""),
    merchantName: asString(map.get("upi_merchant_name"), "Rama Vadapav") || "Rama Vadapav",
    tableCount: asPositiveInt(map.get("table_count"), 10),
  };
}

export async function logOrderEvent(input: {
  orderId?: string | null;
  sessionId?: string | null;
  actor: OrderEventActor;
  eventType: string;
  payload?: Record<string, unknown>;
}): Promise<void> {
  try {
    const db = createServiceRoleSupabaseClient();
    await db.from("order_events").insert({
      order_id: input.orderId ?? null,
      session_id: input.sessionId ?? null,
      actor: input.actor,
      event_type: input.eventType,
      payload: (input.payload ?? {}) as unknown as NonNullable<Json>,
    });
  } catch {
    // Non-fatal: event logging should never crash an active customer order flow.
  }
}

export interface IncomingCartItem {
  productId: string;
  quantity: number;
}

/** Normalizes and bounds incoming cart line items from untrusted clients. */
export function normalizeCartItems(raw: unknown): IncomingCartItem[] {
  if (!Array.isArray(raw)) return [];
  const merged = new Map<string, number>();
  for (const entry of raw.slice(0, 60)) {
    if (!entry || typeof entry !== "object") continue;
    const productId = typeof (entry as { productId?: unknown }).productId === "string"
      ? (entry as { productId: string }).productId.trim()
      : "";
    const qtyRaw = Number((entry as { quantity?: unknown }).quantity);
    if (!productId || !Number.isFinite(qtyRaw) || qtyRaw <= 0) continue;
    const qty = Math.min(Math.floor(qtyRaw), 50);
    merged.set(productId, Math.min((merged.get(productId) ?? 0) + qty, 50));
  }
  return Array.from(merged.entries()).map(([productId, quantity]) => ({ productId, quantity }));
}

export function roundMoney(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function sameCartSnapshot(
  prev: SelectedCartItemSnapshot[] | null | undefined,
  next: SelectedCartItemSnapshot[],
): boolean {
  if (!prev || prev.length !== next.length) return false;
  const sig = (items: SelectedCartItemSnapshot[]) =>
    items
      .map((i) => `${i.product_id}:${i.quantity}:${i.unit_price}`)
      .sort()
      .join("|");
  return sig(prev) === sig(next);
}

/** Returns public-safe order shape (never leaks session_token). */
export function sanitizeOrder<T extends { session_token?: string }>(row: T): Omit<T, "session_token"> {
  const { session_token: _omit, ...rest } = row;
  void _omit;
  return rest;
}
