"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Logo from "@/components/Logo";
import { formatPrice } from "@/lib/format";
import type { Category, Product } from "@/lib/types";

interface OrderItemDTO {
  id: string;
  product_name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

interface OrderDTO {
  id: string;
  order_code: string;
  table_number: string;
  customer_name: string;
  customer_phone: string | null;
  notes: string | null;
  total_amount: number;
  upi_uri: string | null;
  payment_status: "pending" | "customer_marked_paid" | "confirmed" | "cancelled";
  payment_method: "upi" | "cash";
  order_status: "new" | "preparing" | "ready" | "served" | "cancelled";
  created_at: string;
}

interface OrderStatePayload {
  order: OrderDTO;
  items: OrderItemDTO[];
  qrDataUrl: string;
  upiId: string | null;
  merchantName: string;
}

const SESSION_KEY = "rama_order_session_v1";
const ACTIVE_ORDER_KEY = "rama_active_order_v1";

type ViewStep = "menu" | "checkout" | "payment";

export default function OrderMenuClient({
  categories,
  products,
  initialTable,
}: {
  categories: Category[];
  products: Product[];
  initialTable: string;
}) {
  const [step, setStep] = useState<ViewStep>("menu");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});

  // Customer checkout details (asked AFTER selecting items)
  const [tableNumber, setTableNumber] = useState(initialTable);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [utrNote, setUtrNote] = useState("");

  // Live DB session identity
  const sessionRef = useRef<{ sessionId: string; sessionToken: string } | null>(null);
  const [activeOrder, setActiveOrder] = useState<OrderStatePayload | null>(null);
  const [activeOrderToken, setActiveOrderToken] = useState<string>("");

  const [submitting, setSubmitting] = useState(false);
  const [claimingPaid, setClaimingPaid] = useState(false);
  const [error, setError] = useState<string>("");
  const [copiedUpi, setCopiedUpi] = useState(false);

  const visibleCategories = useMemo(
    () => categories.filter((c) => c.isActive),
    [categories],
  );

  const productMap = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (p.isArchived) return false;
      if (activeCategory !== "all" && p.categoryId !== activeCategory) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [products, activeCategory, search]);

  const cartEntries = useMemo(() => {
    const list: { product: Product; quantity: number; lineTotal: number }[] = [];
    for (const [productId, qty] of Object.entries(cart)) {
      if (qty <= 0) continue;
      const product = productMap.get(productId);
      if (!product || product.price === null || product.price <= 0) continue;
      list.push({ product, quantity: qty, lineTotal: Number(product.price) * qty });
    }
    return list;
  }, [cart, productMap]);

  const totalCount = useMemo(
    () => cartEntries.reduce((sum, e) => sum + e.quantity, 0),
    [cartEntries],
  );
  const cartTotal = useMemo(
    () => cartEntries.reduce((sum, e) => sum + e.lineTotal, 0),
    [cartEntries],
  );

  // Restore saved session or active order on mount.
  useEffect(() => {
    try {
      const savedSession = sessionStorage.getItem(SESSION_KEY);
      if (savedSession) {
        const parsed = JSON.parse(savedSession) as { sessionId: string; sessionToken: string };
        if (parsed.sessionId && parsed.sessionToken) sessionRef.current = parsed;
      }
      const savedOrder = sessionStorage.getItem(ACTIVE_ORDER_KEY);
      if (savedOrder) {
        const parsed = JSON.parse(savedOrder) as { orderId: string; token: string };
        if (parsed.orderId && parsed.token) {
          setActiveOrderToken(parsed.token);
          fetch(`/api/orders/${encodeURIComponent(parsed.orderId)}?token=${encodeURIComponent(parsed.token)}`)
            .then((r) => (r.ok ? r.json() : null))
            .then((data: OrderStatePayload | null) => {
              if (data?.order && data.order.order_status !== "served" && data.order.order_status !== "cancelled") {
                setActiveOrder(data);
                setStep("payment");
              } else {
                sessionStorage.removeItem(ACTIVE_ORDER_KEY);
              }
            })
            .catch(() => {});
        }
      }
    } catch {
      // Ignore sessionStorage errors in private browsing.
    }
  }, []);

  const syncSession = useCallback(
    async (nextStep?: ViewStep) => {
      if ((nextStep ?? step) === "payment") return;
      const status =
        (nextStep ?? step) === "checkout" && cartEntries.length > 0
          ? "checkout"
          : cartEntries.length > 0
            ? "selecting"
            : "browsing";
      try {
        const res = await fetch("/api/order-session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: sessionRef.current?.sessionId,
            sessionToken: sessionRef.current?.sessionToken,
            tableNumber: tableNumber || initialTable || undefined,
            customerName: customerName || undefined,
            customerPhone: customerPhone || undefined,
            status,
            items: cartEntries.map((e) => ({ productId: e.product.id, quantity: e.quantity })),
          }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as { sessionId?: string; sessionToken?: string };
        if (data.sessionId && data.sessionToken) {
          sessionRef.current = { sessionId: data.sessionId, sessionToken: data.sessionToken };
          try {
            sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionRef.current));
          } catch {}
        }
      } catch {
        // Non-fatal background sync.
      }
    },
    [step, cartEntries, tableNumber, initialTable, customerName, customerPhone],
  );

  // Debounced live session sync whenever cart, step or table changes.
  useEffect(() => {
    if (step === "payment") return;
    const t = window.setTimeout(() => {
      void syncSession();
    }, 450);
    return () => window.clearTimeout(t);
  }, [cart, step, tableNumber, syncSession]);

  // Heartbeat every 20s so owner sees who is actively on the menu.
  useEffect(() => {
    if (step === "payment") return;
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void syncSession();
      }
    }, 20000);
    return () => window.clearInterval(interval);
  }, [step, syncSession]);

  // Poll live order status while on the payment screen.
  useEffect(() => {
    if (step !== "payment" || !activeOrder?.order.id || !activeOrderToken) return;
    const orderId = activeOrder.order.id;
    const interval = window.setInterval(async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch(
          `/api/orders/${encodeURIComponent(orderId)}?token=${encodeURIComponent(activeOrderToken)}`,
        );
        if (!res.ok) return;
        const data = (await res.json()) as OrderStatePayload;
        setActiveOrder(data);
      } catch {}
    }, 4000);
    return () => window.clearInterval(interval);
  }, [step, activeOrder?.order.id, activeOrderToken]);

  function updateQty(productId: string, delta: number) {
    setError("");
    setCart((prev) => {
      const next = Math.max(0, Math.min(50, (prev[productId] ?? 0) + delta));
      if (next === 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: next };
    });
  }

  async function handleConfirmOrder(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (cartEntries.length === 0) {
      setError("Please select at least one item.");
      return;
    }
    if (!tableNumber.trim()) {
      setError("Please enter your table number.");
      return;
    }
    if (customerName.trim().length < 2) {
      setError("Please enter your name for the order.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sessionRef.current?.sessionId,
          sessionToken: sessionRef.current?.sessionToken,
          tableNumber: tableNumber.trim(),
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim() || undefined,
          notes: notes.trim() || undefined,
          items: cartEntries.map((e) => ({ productId: e.product.id, quantity: e.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not place your order. Please try again.");
        return;
      }

      const payload: OrderStatePayload = {
        order: data.order,
        items: data.items,
        qrDataUrl: data.qrDataUrl || "",
        upiId: data.upiId || null,
        merchantName: data.merchantName || "Rama Vadapav",
      };
      setActiveOrder(payload);
      setActiveOrderToken(data.sessionToken);
      setStep("payment");
      setCart({});
      try {
        sessionStorage.removeItem(SESSION_KEY);
        sessionStorage.setItem(
          ACTIVE_ORDER_KEY,
          JSON.stringify({ orderId: data.order.id, token: data.sessionToken }),
        );
      } catch {}
      sessionRef.current = null;
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Network error while placing order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleClaimPaid() {
    if (!activeOrder || !activeOrderToken) return;
    setClaimingPaid(true);
    setError("");
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(activeOrder.order.id)}/claim-paid`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: activeOrderToken, utrNote: utrNote.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not notify the counter.");
        return;
      }
      setActiveOrder((prev) => (prev ? { ...prev, order: data.order } : prev));
    } catch {
      setError("Network error. Please let the counter know directly.");
    } finally {
      setClaimingPaid(false);
    }
  }

  function handleCopyUpi() {
    if (!activeOrder?.upiId) return;
    navigator.clipboard?.writeText(activeOrder.upiId).then(() => {
      setCopiedUpi(true);
      window.setTimeout(() => setCopiedUpi(false), 2000);
    });
  }

  function handleStartNewOrder() {
    setActiveOrder(null);
    setActiveOrderToken("");
    setNotes("");
    setUtrNote("");
    setError("");
    setStep("menu");
    try {
      sessionStorage.removeItem(ACTIVE_ORDER_KEY);
      sessionStorage.removeItem(SESSION_KEY);
    } catch {}
    sessionRef.current = null;
  }

  const anyPriced = useMemo(
    () => products.some((p) => !p.isArchived && p.isAvailable && p.price !== null && p.price > 0),
    [products],
  );

  return (
    <div className="min-h-screen bg-cream pb-28">
      {/* Compact sticky mobile header */}
      <header className="sticky top-0 z-30 border-b border-orange-100 bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="shrink-0">
            <Logo />
          </Link>
          <div className="flex items-center gap-2">
            {(tableNumber || initialTable) && (
              <span className="rounded-full bg-brand-light px-3 py-1 text-xs font-bold text-maroon ring-1 ring-orange-200">
                Table {tableNumber || initialTable}
              </span>
            )}
            {step === "checkout" && (
              <button
                type="button"
                onClick={() => setStep("menu")}
                className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-charcoal ring-1 ring-orange-200 hover:bg-brand-light"
              >
                ← Menu
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-5">
        {error && (
          <div className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 ring-1 ring-red-200">
            {error}
          </div>
        )}

        {/* STEP 1: MENU & LIVE ITEM SELECTION */}
        {step === "menu" && (
          <>
            <div className="rounded-3xl bg-gradient-to-br from-brand-light via-white to-white p-5 ring-1 ring-orange-100">
              <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">
                Scan · Order · Pay via UPI
              </p>
              <h1 className="mt-1 font-display text-3xl font-bold leading-tight">
                Fresh off the tawa
              </h1>
              <p className="mt-1 text-sm text-charcoal/65">
                Select your items first — we&apos;ll ask for your table number and name at checkout.
              </p>
            </div>

            {!anyPriced && (
              <div className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
                Menu prices haven&apos;t been published yet. Ask the owner to set item prices in{" "}
                <strong>Admin → Products</strong> to enable ordering.
              </div>
            )}

            {/* Search */}
            <div className="mt-4">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search vada pav, fries, shakes..."
                aria-label="Search menu items"
                className="w-full rounded-2xl border border-orange-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
            </div>

            {/* Category pills */}
            <div className="mt-3 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Menu categories">
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === "all"}
                onClick={() => setActiveCategory("all")}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                  activeCategory === "all"
                    ? "bg-brand text-white"
                    : "bg-white text-charcoal ring-1 ring-orange-200 hover:bg-brand-light"
                }`}
              >
                All
              </button>
              {visibleCategories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === c.id}
                  onClick={() => setActiveCategory(c.id)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                    activeCategory === c.id
                      ? "bg-brand text-white"
                      : "bg-white text-charcoal ring-1 ring-orange-200 hover:bg-brand-light"
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>

            {/* Item list */}
            {filteredProducts.length === 0 ? (
              <div className="mt-6 rounded-3xl bg-white p-10 text-center text-sm text-charcoal/55 ring-1 ring-orange-100">
                No items match your search.
              </div>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {filteredProducts.map((p) => {
                  const qty = cart[p.id] ?? 0;
                  const canOrder = p.isAvailable && p.price !== null && p.price > 0;
                  return (
                    <article
                      key={p.id}
                      className={`flex gap-3 rounded-3xl bg-white p-3 shadow-sm ring-1 transition ${
                        qty > 0 ? "ring-2 ring-brand" : "ring-orange-100"
                      }`}
                    >
                      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-brand-light">
                        <Image
                          src={p.image || "/images/vadapav-brand.png"}
                          alt={p.name}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                        {p.isVeg && (
                          <span
                            className="absolute top-1.5 left-1.5 rounded bg-white/95 px-1.5 py-0.5 text-[10px] font-bold text-green-700 ring-1 ring-green-600/40"
                            title="Vegetarian"
                          >
                            ●
                          </span>
                        )}
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h2 className="font-display text-base font-bold leading-snug">
                              {p.name}
                            </h2>
                            {p.isPopular && (
                              <span className="shrink-0 rounded-full bg-brand-light px-2 py-0.5 text-[10px] font-bold text-brand-dark">
                                Popular
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-xs text-charcoal/60">
                            {p.description}
                          </p>
                        </div>

                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="font-display text-base font-bold text-maroon">
                            {p.price !== null && p.price > 0 ? (
                              formatPrice(p.price)
                            ) : (
                              <span className="text-xs font-semibold text-charcoal/45 italic">
                                Price TBC
                              </span>
                            )}
                          </span>

                          {!p.isAvailable ? (
                            <span className="rounded-full bg-charcoal/10 px-3 py-1 text-xs font-bold text-charcoal/50">
                              Unavailable
                            </span>
                          ) : !canOrder ? (
                            <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-charcoal/50">
                              Ask counter
                            </span>
                          ) : qty === 0 ? (
                            <button
                              type="button"
                              onClick={() => updateQty(p.id, 1)}
                              className="rounded-full bg-brand px-4 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-brand-dark active:scale-95"
                            >
                              + Add
                            </button>
                          ) : (
                            <div className="flex items-center gap-2 rounded-full bg-brand px-1.5 py-1 text-white">
                              <button
                                type="button"
                                onClick={() => updateQty(p.id, -1)}
                                aria-label={`Remove one ${p.name}`}
                                className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-sm font-bold hover:bg-white/30"
                              >
                                −
                              </button>
                              <span className="min-w-[1.25rem] text-center text-xs font-bold">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQty(p.id, 1)}
                                aria-label={`Add one more ${p.name}`}
                                className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-sm font-bold hover:bg-white/30"
                              >
                                +
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Sticky bottom cart bar */}
            {totalCount > 0 && (
              <div className="fixed inset-x-0 bottom-0 z-40 border-t border-orange-200 bg-white/95 px-4 py-3 shadow-2xl backdrop-blur">
                <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-charcoal/60">
                      {totalCount} {totalCount === 1 ? "item" : "items"} selected
                    </p>
                    <p className="font-display text-xl font-bold text-maroon">
                      {formatPrice(cartTotal)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setStep("checkout");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="rounded-full bg-brand px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-brand-dark active:scale-95"
                  >
                    Review &amp; Order →
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* STEP 2: TABLE NUMBER, NAME & OPTIONAL PHONE (ASKED AFTER SELECTING) */}
        {step === "checkout" && (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">Almost done</p>
              <h1 className="mt-1 font-display text-3xl font-bold">Confirm your order</h1>
            </div>

            {/* Cart summary */}
            <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-orange-100">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Your items</h2>
                <button
                  type="button"
                  onClick={() => setStep("menu")}
                  className="text-xs font-bold text-brand hover:underline"
                >
                  + Add more
                </button>
              </div>
              <ul className="mt-3 divide-y divide-orange-100">
                {cartEntries.map(({ product, quantity, lineTotal }) => (
                  <li key={product.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="font-semibold">{product.name}</p>
                      <p className="text-xs text-charcoal/55">
                        {formatPrice(product.price ?? 0)} × {quantity}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 rounded-full bg-brand-light px-1 py-0.5 ring-1 ring-orange-200">
                        <button
                          type="button"
                          onClick={() => updateQty(product.id, -1)}
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-charcoal"
                        >
                          −
                        </button>
                        <span className="min-w-[1.25rem] text-center text-xs font-bold">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(product.id, 1)}
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-charcoal"
                        >
                          +
                        </button>
                      </div>
                      <span className="w-16 text-right font-bold text-maroon">
                        {formatPrice(lineTotal)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex items-center justify-between border-t border-orange-200 pt-3">
                <span className="font-bold">Total to pay via UPI</span>
                <span className="font-display text-2xl font-bold text-maroon">
                  {formatPrice(cartTotal)}
                </span>
              </div>
            </section>

            {/* Order details form */}
            <form
              onSubmit={handleConfirmOrder}
              className="space-y-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-orange-100"
            >
              <h2 className="font-display text-lg font-bold">Where should we serve it?</h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="tableNumber" className="mb-1 block text-xs font-bold text-charcoal/70 uppercase">
                    Table Number *
                  </label>
                  <input
                    id="tableNumber"
                    name="tableNumber"
                    type="text"
                    required
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    placeholder="e.g. 4"
                    className="w-full rounded-2xl border border-orange-200 bg-cream/40 px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                  />
                </div>

                <div>
                  <label htmlFor="customerName" className="mb-1 block text-xs font-bold text-charcoal/70 uppercase">
                    Name for Order *
                  </label>
                  <input
                    id="customerName"
                    name="customerName"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-2xl border border-orange-200 bg-cream/40 px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="customerPhone" className="mb-1 block text-xs font-bold text-charcoal/70 uppercase">
                  Phone Number <span className="font-normal normal-case text-charcoal/45">(optional)</span>
                </label>
                <input
                  id="customerPhone"
                  name="customerPhone"
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Optional — for order updates"
                  className="w-full rounded-2xl border border-orange-200 bg-cream/40 px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
              </div>

              <div>
                <label htmlFor="notes" className="mb-1 block text-xs font-bold text-charcoal/70 uppercase">
                  Kitchen Note <span className="font-normal normal-case text-charcoal/45">(optional)</span>
                </label>
                <input
                  id="notes"
                  name="notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Less spicy, extra green chutney"
                  className="w-full rounded-2xl border border-orange-200 bg-cream/40 px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || cartEntries.length === 0}
                className="w-full rounded-full bg-brand px-6 py-4 text-base font-bold text-white shadow-lg transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting
                  ? "Generating UPI QR..."
                  : `Confirm Order & Pay ${formatPrice(cartTotal)} →`}
              </button>
              <p className="text-center text-xs text-charcoal/50">
                No payment gateway — you&apos;ll get a direct UPI QR for exactly {formatPrice(cartTotal)}.
              </p>
            </form>
          </div>
        )}

        {/* STEP 3: DYNAMIC AMOUNT-INFUSED UPI QR & LIVE STATUS */}
        {step === "payment" && activeOrder && (
          <div className="space-y-5">
            {/* Live status banner */}
            <section
              className={`rounded-3xl p-5 text-white shadow-lg ${
                activeOrder.order.order_status === "cancelled"
                  ? "bg-red-700"
                  : activeOrder.order.order_status === "ready"
                    ? "bg-emerald-600"
                    : activeOrder.order.order_status === "served"
                      ? "bg-charcoal"
                      : activeOrder.order.payment_status === "confirmed"
                        ? "bg-emerald-700"
                        : "bg-charcoal"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold tracking-wider uppercase">
                  Order {activeOrder.order.order_code}
                </span>
                <span className="text-xs font-semibold text-white/80">
                  Table {activeOrder.order.table_number} · {activeOrder.order.customer_name}
                </span>
              </div>
              <h1 className="mt-3 font-display text-2xl font-bold">
                {activeOrder.order.order_status === "cancelled"
                  ? "Order Cancelled"
                  : activeOrder.order.order_status === "served"
                    ? "Served! Enjoy your meal"
                    : activeOrder.order.order_status === "ready"
                      ? "Your order is Ready!"
                      : activeOrder.order.order_status === "preparing"
                        ? "Preparing your food fresh"
                        : activeOrder.order.payment_status === "confirmed"
                          ? "Payment Confirmed!"
                          : activeOrder.order.payment_status === "customer_marked_paid"
                            ? "Waiting for counter to confirm payment"
                            : "Scan QR to Pay Exact Amount"}
              </h1>
              <p className="mt-1 text-sm text-white/75">
                {activeOrder.order.payment_status === "confirmed"
                  ? `Received via ${activeOrder.order.payment_method.toUpperCase()}. We're on it!`
                  : "This screen updates automatically — no need to refresh."}
              </p>
            </section>

            {/* UPI QR payment card */}
            {activeOrder.order.payment_status !== "confirmed" &&
              activeOrder.order.order_status !== "cancelled" && (
                <section className="rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-orange-100">
                  <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">
                    UPI Payment · Zero Fees
                  </p>
                  <p className="mt-1 font-display text-4xl font-bold text-maroon">
                    {formatPrice(Number(activeOrder.order.total_amount))}
                  </p>
                  <p className="mt-1 text-xs text-charcoal/55">
                    Pay to <strong>{activeOrder.merchantName}</strong>
                  </p>

                  {activeOrder.qrDataUrl ? (
                    <>
                      <div className="mx-auto mt-4 inline-block rounded-3xl bg-white p-3 shadow-md ring-1 ring-orange-200">
                        <img
                          src={activeOrder.qrDataUrl}
                          alt={`UPI QR code to pay ${formatPrice(Number(activeOrder.order.total_amount))}`}
                          width={240}
                          height={240}
                          className="h-60 w-60"
                        />
                      </div>
                      <p className="mx-auto mt-3 max-w-xs text-xs text-charcoal/60">
                        Scan with <strong>Paytm, Google Pay, PhonePe or BHIM</strong> — the amount{" "}
                        <strong>{formatPrice(Number(activeOrder.order.total_amount))}</strong> is
                        pre-filled automatically.
                      </p>

                      {activeOrder.order.upi_uri && (
                        <a
                          href={activeOrder.order.upi_uri}
                          className="mt-4 inline-flex w-full max-w-xs items-center justify-center rounded-full bg-brand px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-brand-dark"
                        >
                          Open UPI App ({formatPrice(Number(activeOrder.order.total_amount))}) ↗
                        </a>
                      )}

                      {activeOrder.upiId && (
                        <div className="mt-3 flex items-center justify-center gap-2 text-xs text-charcoal/60">
                          <span>UPI ID:</span>
                          <code className="rounded bg-brand-light px-2 py-1 font-semibold text-charcoal">
                            {activeOrder.upiId}
                          </code>
                          <button
                            type="button"
                            onClick={handleCopyUpi}
                            className="font-bold text-brand hover:underline"
                          >
                            {copiedUpi ? "Copied!" : "Copy"}
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
                      UPI QR isn&apos;t configured yet — please pay{" "}
                      <strong>{formatPrice(Number(activeOrder.order.total_amount))}</strong> directly
                      at the counter (cash or store QR).
                    </div>
                  )}

                  {/* Claim paid button */}
                  <div className="mx-auto mt-6 max-w-sm border-t border-orange-100 pt-5">
                    {activeOrder.order.payment_status === "pending" ? (
                      <div className="space-y-3">
                        <input
                          type="text"
                          value={utrNote}
                          onChange={(e) => setUtrNote(e.target.value)}
                          placeholder="Optional: last 4 digits of UPI Ref / UTR"
                          className="w-full rounded-2xl border border-orange-200 bg-cream/40 px-4 py-2.5 text-center text-xs outline-none focus:border-brand"
                        />
                        <button
                          type="button"
                          onClick={handleClaimPaid}
                          disabled={claimingPaid}
                          className="w-full rounded-full bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow transition hover:bg-emerald-700 disabled:opacity-60"
                        >
                          {claimingPaid ? "Notifying counter..." : "I've Paid — Notify Counter ✓"}
                        </button>
                      </div>
                    ) : (
                      <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200">
                        Counter notified! Show your payment screen if asked.
                      </div>
                    )}
                  </div>
                </section>
              )}

            {/* Order receipt */}
            <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-orange-100">
              <h2 className="font-display text-lg font-bold">Order summary</h2>
              <ul className="mt-3 divide-y divide-orange-100 text-sm">
                {activeOrder.items.map((item) => (
                  <li key={item.id} className="flex items-center justify-between py-2.5">
                    <span>
                      <strong>{item.quantity}×</strong> {item.product_name}
                    </span>
                    <span className="font-semibold text-maroon">
                      {formatPrice(Number(item.line_total))}
                    </span>
                  </li>
                ))}
              </ul>
              {activeOrder.order.notes && (
                <p className="mt-3 rounded-xl bg-brand-light px-3 py-2 text-xs text-charcoal/70">
                  <strong>Note:</strong> {activeOrder.order.notes}
                </p>
              )}
              <div className="mt-3 flex items-center justify-between border-t border-orange-200 pt-3 font-bold">
                <span>Total</span>
                <span className="font-display text-xl text-maroon">
                  {formatPrice(Number(activeOrder.order.total_amount))}
                </span>
              </div>
            </section>

            <div className="text-center">
              <button
                type="button"
                onClick={handleStartNewOrder}
                className="rounded-full bg-white px-6 py-3 text-sm font-bold text-charcoal ring-1 ring-orange-200 hover:bg-brand-light"
              >
                Place another order
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
