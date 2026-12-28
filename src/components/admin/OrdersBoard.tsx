"use client";

import { useCallback, useEffect, useState } from "react";
import { formatPrice } from "@/lib/format";
import type { SelectedCartItemSnapshot } from "@/lib/supabase/database.types";

interface ActiveSessionDTO {
  id: string;
  table_number: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  status: "browsing" | "selecting" | "checkout";
  selected_items: SelectedCartItemSnapshot[];
  estimated_total: number;
  last_seen_at: string;
}

interface OrderItemDTO {
  id: string;
  product_name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

interface OrderEventDTO {
  id: string;
  actor: "customer" | "owner" | "system";
  event_type: string;
  payload: Record<string, unknown>;
  created_at: string;
}

interface OrderDTO {
  id: string;
  order_code: string;
  table_number: string;
  customer_name: string;
  customer_phone: string | null;
  notes: string | null;
  total_amount: number;
  payment_status: "pending" | "customer_marked_paid" | "confirmed" | "cancelled";
  payment_method: "upi" | "cash";
  order_status: "new" | "preparing" | "ready" | "served" | "cancelled";
  customer_paid_claimed_at: string | null;
  payment_confirmed_at: string | null;
  created_at: string;
  items: OrderItemDTO[];
  events: OrderEventDTO[];
}

interface DashboardPayload {
  activeSessions: ActiveSessionDTO[];
  orders: OrderDTO[];
  stats: {
    activeDiners: number;
    pendingPayments: number;
    claimedPayments: number;
    activeKitchen: number;
    todayOrders: number;
    todayConfirmedRevenue: number;
  };
  fetchedAt: string;
}

function relativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function OrdersBoard() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"active" | "history">("active");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const fetchBoard = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/orders", { cache: "no-store" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error || "Could not load live orders.");
        return;
      }
      const json = (await res.json()) as DashboardPayload;
      setData(json);
      setError("");
    } catch {
      setError("Network error while refreshing orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchBoard();
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchBoard();
      }
    }, 3000);
    return () => window.clearInterval(interval);
  }, [fetchBoard]);

  async function mutateOrder(
    orderId: string,
    payload:
      | { action: "confirm_payment"; paymentMethod: "upi" | "cash" }
      | { action: "update_status"; orderStatus: "new" | "preparing" | "ready" | "served" | "cancelled" },
  ) {
    setBusyId(orderId);
    setError("");
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error || "Action failed.");
        return;
      }
      await fetchBoard();
    } catch {
      setError("Network error updating order.");
    } finally {
      setBusyId(null);
    }
  }

  const activeOrders = (data?.orders ?? []).filter(
    (o) => o.order_status !== "served" && o.order_status !== "cancelled",
  );
  const historyOrders = (data?.orders ?? []).filter(
    (o) => o.order_status === "served" || o.order_status === "cancelled",
  );
  const displayedOrders = tab === "active" ? activeOrders : historyOrders;

  return (
    <div className="space-y-8">
      {/* Live status bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" aria-hidden />
          Live auto-refresh (every 3s)
          {data?.fetchedAt && (
            <span className="font-normal text-emerald-700/70">
              · updated {relativeTime(data.fetchedAt)}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => void fetchBoard()}
          className="rounded-full bg-white px-4 py-1.5 text-xs font-bold text-charcoal ring-1 ring-orange-200 hover:bg-brand-light"
        >
          Refresh now
        </button>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 ring-1 ring-red-200">
          {error}
        </div>
      )}

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-orange-100">
          <p className="text-xs font-bold tracking-wider text-charcoal/50 uppercase">Active on Menu</p>
          <p className="mt-2 font-display text-3xl font-bold text-charcoal">
            {data?.stats.activeDiners ?? "—"}
          </p>
          <p className="mt-1 text-xs text-charcoal/50">Browsing / selecting right now</p>
        </div>
        <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-orange-100">
          <p className="text-xs font-bold tracking-wider text-charcoal/50 uppercase">Pending Payment</p>
          <p className="mt-2 font-display text-3xl font-bold text-brand">
            {data?.stats.pendingPayments ?? "—"}
          </p>
          <p className="mt-1 text-xs text-charcoal/50">
            {data?.stats.claimedPayments
              ? `${data.stats.claimedPayments} marked paid by customer`
              : "Awaiting confirmation"}
          </p>
        </div>
        <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-orange-100">
          <p className="text-xs font-bold tracking-wider text-charcoal/50 uppercase">In Kitchen</p>
          <p className="mt-2 font-display text-3xl font-bold text-charcoal">
            {data?.stats.activeKitchen ?? "—"}
          </p>
          <p className="mt-1 text-xs text-charcoal/50">New, preparing or ready</p>
        </div>
        <div className="rounded-3xl bg-charcoal p-5 text-cream shadow-sm">
          <p className="text-xs font-bold tracking-wider text-cream/60 uppercase">Confirmed Revenue</p>
          <p className="mt-2 font-display text-3xl font-bold text-white">
            {data ? formatPrice(data.stats.todayConfirmedRevenue) : "—"}
          </p>
          <p className="mt-1 text-xs text-cream/60">
            Today ({data?.stats.todayOrders ?? 0} orders)
          </p>
        </div>
      </div>

      {/* LIVE ACTIVE DINERS */}
      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-orange-100">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold">Who is active on the menu</h2>
            <p className="text-sm text-charcoal/55">
              Customers seen in the last 5 minutes with their live selections.
            </p>
          </div>
          <span className="rounded-full bg-brand-light px-3 py-1 text-xs font-bold text-maroon">
            {data?.activeSessions.length ?? 0} live
          </span>
        </div>

        {loading ? (
          <p className="mt-4 text-sm text-charcoal/50">Loading active diners...</p>
        ) : (data?.activeSessions.length ?? 0) === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-orange-200 bg-brand-light/40 p-6 text-center text-sm text-charcoal/55">
            No one is currently browsing the QR menu. Open <strong>Menu QR &amp; UPI</strong> or visit <code>/order</code> to test.
          </div>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data!.activeSessions.map((s) => (
              <div
                key={s.id}
                className="rounded-2xl border border-orange-100 bg-cream/40 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-base font-bold">
                    {s.table_number && s.table_number !== "Counter"
                      ? `Table ${s.table_number}`
                      : "Active on Menu"}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      s.status === "checkout"
                        ? "bg-amber-100 text-amber-800"
                        : s.status === "selecting"
                          ? "bg-brand-light text-brand-dark"
                          : "bg-charcoal/10 text-charcoal/70"
                    }`}
                  >
                    {s.status}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-charcoal/50">
                  {s.customer_name || "Guest"} · active {relativeTime(s.last_seen_at)}
                </p>

                {s.selected_items.length === 0 ? (
                  <p className="mt-3 text-xs text-charcoal/45 italic">Browsing menu items...</p>
                ) : (
                  <ul className="mt-3 space-y-1 text-xs">
                    {s.selected_items.map((item) => (
                      <li key={`${s.id}-${item.product_id}`} className="flex justify-between gap-2">
                        <span className="truncate">
                          <strong>{item.quantity}×</strong> {item.name}
                        </span>
                        <span className="font-semibold text-maroon">
                          {formatPrice(Number(item.line_total))}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {s.estimated_total > 0 && (
                  <div className="mt-3 flex justify-between border-t border-orange-200 pt-2 text-xs font-bold">
                    <span>Est. Total</span>
                    <span className="text-maroon">{formatPrice(s.estimated_total)}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ORDERS SECTION */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab("active")}
              className={`rounded-full px-5 py-2 text-sm font-bold transition ${
                tab === "active"
                  ? "bg-charcoal text-white"
                  : "bg-white text-charcoal ring-1 ring-orange-200 hover:bg-brand-light"
              }`}
            >
              Active Orders ({activeOrders.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("history")}
              className={`rounded-full px-5 py-2 text-sm font-bold transition ${
                tab === "history"
                  ? "bg-charcoal text-white"
                  : "bg-white text-charcoal ring-1 ring-orange-200 hover:bg-brand-light"
              }`}
            >
              History ({historyOrders.length})
            </button>
          </div>
        </div>

        {displayedOrders.length === 0 ? (
          <div className="rounded-3xl bg-white p-10 text-center text-sm text-charcoal/55 ring-1 ring-orange-100">
            {tab === "active"
              ? "No active orders right now. New QR orders will pop in automatically."
              : "No completed or cancelled orders yet."}
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {displayedOrders.map((order) => {
              const isBusy = busyId === order.id;
              const isExpanded = expandedLogId === order.id;
              const claimed = order.payment_status === "customer_marked_paid";
              const confirmed = order.payment_status === "confirmed";

              return (
                <article
                  key={order.id}
                  className={`rounded-3xl bg-white p-5 shadow-sm ring-1 ${
                    claimed ? "ring-2 ring-amber-400" : "ring-orange-100"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-charcoal px-3 py-1 text-xs font-bold text-white">
                          {order.order_code}
                        </span>
                        <span className="rounded-full bg-brand-light px-3 py-1 text-xs font-bold text-maroon">
                          {order.table_number && order.table_number !== "Counter"
                            ? `Table ${order.table_number}`
                            : "Counter Order"}
                        </span>
                        <span className="text-xs text-charcoal/50">
                          {relativeTime(order.created_at)}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-xl font-bold">
                        {order.customer_name}
                        {order.customer_phone && (
                          <span className="ml-2 font-sans text-xs font-normal text-charcoal/55">
                            · {order.customer_phone}
                          </span>
                        )}
                      </h3>
                    </div>

                    <div className="text-right">
                      <p className="font-display text-2xl font-bold text-maroon">
                        {formatPrice(order.total_amount)}
                      </p>
                      <span
                        className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          confirmed
                            ? "bg-emerald-100 text-emerald-800"
                            : claimed
                              ? "bg-amber-100 text-amber-900"
                              : order.payment_status === "cancelled"
                                ? "bg-red-100 text-red-700"
                                : "bg-orange-100 text-orange-800"
                        }`}
                      >
                        {confirmed
                          ? `Paid (${order.payment_method.toUpperCase()})`
                          : claimed
                            ? "Customer Marked Paid!"
                            : order.payment_status === "cancelled"
                              ? "Cancelled"
                              : "Payment Pending"}
                      </span>
                    </div>
                  </div>

                  {/* Line items */}
                  <ul className="mt-4 divide-y divide-orange-100 rounded-2xl bg-cream/40 px-4 py-1 text-sm">
                    {order.items.map((item) => (
                      <li key={item.id} className="flex items-center justify-between py-2">
                        <span>
                          <strong>{item.quantity}×</strong> {item.product_name}
                        </span>
                        <span className="font-semibold text-charcoal/80">
                          {formatPrice(Number(item.line_total))}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {order.notes && (
                    <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900 ring-1 ring-amber-200">
                      <strong>Kitchen Note:</strong> {order.notes}
                    </p>
                  )}

                  {/* Payment confirmation actions */}
                  {!confirmed && order.order_status !== "cancelled" && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          void mutateOrder(order.id, { action: "confirm_payment", paymentMethod: "upi" })
                        }
                        className="flex-1 rounded-full bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                      >
                        Confirm UPI Paid ✓
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          void mutateOrder(order.id, { action: "confirm_payment", paymentMethod: "cash" })
                        }
                        className="rounded-full bg-white px-4 py-2.5 text-xs font-bold text-charcoal ring-1 ring-orange-200 transition hover:bg-brand-light disabled:opacity-50"
                      >
                        Confirm Cash
                      </button>
                    </div>
                  )}

                  {/* Kitchen status actions */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-orange-100 pt-3">
                    <div className="flex flex-wrap gap-1.5">
                      {(["new", "preparing", "ready", "served", "cancelled"] as const).map((st) => {
                        const active = order.order_status === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            disabled={isBusy || active}
                            onClick={() =>
                              void mutateOrder(order.id, { action: "update_status", orderStatus: st })
                            }
                            className={`rounded-full px-3 py-1 text-[11px] font-bold capitalize transition ${
                              active
                                ? st === "cancelled"
                                  ? "bg-red-600 text-white"
                                  : "bg-brand text-white"
                                : "bg-cream text-charcoal/70 hover:bg-orange-100 disabled:opacity-60"
                            }`}
                          >
                            {st}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedLogId(isExpanded ? null : order.id)}
                      className="text-xs font-bold text-brand hover:underline"
                    >
                      {isExpanded ? "Hide Log" : `DB Log (${order.events.length})`}
                    </button>
                  </div>

                  {/* Expandable DB event log */}
                  {isExpanded && (
                    <div className="mt-3 rounded-2xl bg-charcoal p-3 text-xs text-cream">
                      <p className="mb-2 font-bold text-brand uppercase">Order Event Log</p>
                      {order.events.length === 0 ? (
                        <p className="text-cream/60">No events logged yet.</p>
                      ) : (
                        <ul className="space-y-1.5">
                          {order.events.map((ev) => (
                            <li key={ev.id} className="flex flex-wrap justify-between gap-2 border-b border-cream/10 pb-1">
                              <span>
                                <strong className="text-brand">{ev.actor}</strong> ·{" "}
                                <code>{ev.event_type}</code>
                              </span>
                              <span className="text-cream/55">
                                {new Date(ev.created_at).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  second: "2-digit",
                                })}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
