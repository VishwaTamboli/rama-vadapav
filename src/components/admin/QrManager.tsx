"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { buildUpiUri } from "@/lib/upi";

interface QrCard {
  label: string;
  subtitle: string;
  url: string;
  dataUrl: string;
}

export default function QrManager() {
  const [upiId, setUpiId] = useState("");
  const [merchantName, setMerchantName] = useState("Rama Vadapav");
  const [tableCount, setTableCount] = useState(10);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [baseUrl, setBaseUrl] = useState("");
  const [sampleQr, setSampleQr] = useState("");
  const [qrCards, setQrCards] = useState<QrCard[]>([]);

  useEffect(() => {
    setBaseUrl(window.location.origin);
    fetch("/api/admin/settings/upi", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setUpiId(data.upiId || "");
          setMerchantName(data.merchantName || "Rama Vadapav");
          setTableCount(Number(data.tableCount) || 10);
        }
      })
      .catch(() => setError("Could not load UPI settings."))
      .finally(() => setLoading(false));
  }, []);

  // Generate sample ₹120 UPI QR whenever UPI ID or merchant name changes.
  useEffect(() => {
    const uri = buildUpiUri({
      upiId,
      merchantName,
      amount: 120,
      note: "Sample Order RV-101 T4",
    });
    if (!uri) {
      setSampleQr("");
      return;
    }
    QRCode.toDataURL(uri, { width: 220, margin: 2 })
      .then(setSampleQr)
      .catch(() => setSampleQr(""));
  }, [upiId, merchantName]);

  // Generate printable QR cards for the general menu + Table 1..N.
  useEffect(() => {
    if (!baseUrl) return;
    let cancelled = false;
    const targets = [
      { label: "Counter / General Menu", subtitle: "Scan to order & pay via UPI", url: `${baseUrl}/order` },
      ...Array.from({ length: Math.max(1, Math.min(tableCount, 50)) }, (_, idx) => ({
        label: `Table ${idx + 1}`,
        subtitle: "Scan to order from this table",
        url: `${baseUrl}/order?table=${idx + 1}`,
      })),
    ];

    Promise.all(
      targets.map(async (t) => ({
        ...t,
        dataUrl: await QRCode.toDataURL(t.url, { width: 260, margin: 2 }),
      })),
    ).then((cards) => {
      if (!cancelled) setQrCards(cards);
    });
    return () => {
      cancelled = true;
    };
  }, [baseUrl, tableCount]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/admin/settings/upi", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ upiId, merchantName, tableCount }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save settings.");
        return;
      }
      setUpiId(data.upiId);
      setMerchantName(data.merchantName);
      setTableCount(data.tableCount);
      setMessage("Saved! New orders will now generate dynamic UPI QR codes with this ID.");
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* UPI Configuration */}
      <section className="grid gap-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-orange-100 lg:grid-cols-3">
        <form onSubmit={handleSave} className="space-y-4 lg:col-span-2">
          <div>
            <h2 className="font-display text-2xl font-bold">Merchant UPI Configuration</h2>
            <p className="mt-1 text-sm text-charcoal/60">
              No payment gateway needed. Every order creates a direct <code>upi://pay</code> QR
              with the exact order total pre-filled.
            </p>
          </div>

          {error && (
            <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 ring-1 ring-red-200">
              {error}
            </p>
          )}
          {message && (
            <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200">
              {message}
            </p>
          )}

          {loading ? (
            <p className="text-sm text-charcoal/50">Loading settings...</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="upiId" className="mb-1 block text-xs font-bold text-charcoal/70 uppercase">
                  UPI ID (Paytm / GPay / PhonePe)
                </label>
                <input
                  id="upiId"
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="e.g. ramavadapav@paytm"
                  className="w-full rounded-2xl border border-orange-200 bg-cream/40 px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
              </div>

              <div>
                <label htmlFor="merchantName" className="mb-1 block text-xs font-bold text-charcoal/70 uppercase">
                  Payee / Business Name
                </label>
                <input
                  id="merchantName"
                  type="text"
                  value={merchantName}
                  onChange={(e) => setMerchantName(e.target.value)}
                  placeholder="Rama Vadapav"
                  className="w-full rounded-2xl border border-orange-200 bg-cream/40 px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
              </div>

              <div>
                <label htmlFor="tableCount" className="mb-1 block text-xs font-bold text-charcoal/70 uppercase">
                  Number of Table QRs
                </label>
                <input
                  id="tableCount"
                  type="number"
                  min={1}
                  max={50}
                  value={tableCount}
                  onChange={(e) => setTableCount(Number(e.target.value) || 1)}
                  className="w-full rounded-2xl border border-orange-200 bg-cream/40 px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={saving || loading}
            className="rounded-full bg-brand px-7 py-3 text-sm font-bold text-white shadow transition hover:bg-brand-dark disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save UPI & Table Settings"}
          </button>
        </form>

        {/* Live test preview */}
        <div className="flex flex-col items-center justify-center rounded-2xl bg-brand-light/60 p-5 text-center ring-1 ring-orange-200">
          <p className="text-xs font-bold tracking-wider text-brand uppercase">
            Sample ₹120 QR Preview
          </p>
          {sampleQr ? (
            <>
              <img
                src={sampleQr}
                alt="Sample ₹120 UPI QR code"
                width={180}
                height={180}
                className="mt-3 h-44 w-44 rounded-2xl bg-white p-2 shadow-sm"
              />
              <p className="mt-3 text-xs text-charcoal/65">
                Scanning opens Paytm / GPay / PhonePe with <strong>₹120.00</strong> pre-filled for{" "}
                <strong>{merchantName || "Rama Vadapav"}</strong>.
              </p>
            </>
          ) : (
            <p className="mt-3 text-xs text-charcoal/55">
              Enter your UPI ID on the left to preview an amount-infused QR code.
            </p>
          )}
        </div>
      </section>

      {/* Printable Table QRs */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold">Printable Table QR Codes</h2>
            <p className="text-sm text-charcoal/60">
              Each QR opens <code>/order?table=N</code> with the table number pre-filled.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-full bg-charcoal px-6 py-2.5 text-sm font-bold text-white transition hover:bg-brand print:hidden"
          >
            Print QR Sheet ⎙
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {qrCards.map((card) => (
            <div
              key={card.url}
              className="flex flex-col items-center rounded-3xl bg-white p-5 text-center shadow-sm ring-1 ring-orange-100 break-inside-avoid"
            >
              <p className="text-[11px] font-bold tracking-[0.2em] text-brand uppercase">
                Rama Vadapav
              </p>
              <h3 className="mt-1 font-display text-xl font-bold">{card.label}</h3>
              <img
                src={card.dataUrl}
                alt={`QR code for ${card.label}`}
                width={180}
                height={180}
                className="mt-3 h-44 w-44 rounded-2xl border border-orange-100 p-2"
              />
              <p className="mt-2 text-xs text-charcoal/60">{card.subtitle}</p>
              <a
                href={card.url}
                target="_blank"
                rel="noreferrer"
                className="mt-2 text-[11px] font-bold text-brand hover:underline print:hidden"
              >
                Open link ↗
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
