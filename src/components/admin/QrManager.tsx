"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { buildUpiUri } from "@/lib/upi";

export default function QrManager() {
  const [upiId, setUpiId] = useState("");
  const [merchantName, setMerchantName] = useState("Rama Vadapav");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [baseUrl, setBaseUrl] = useState("");
  const [sampleQr, setSampleQr] = useState("");
  const [menuQr, setMenuQr] = useState("");

  useEffect(() => {
    setBaseUrl(window.location.origin);
    fetch("/api/admin/settings/upi", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setUpiId(data.upiId || "");
          setMerchantName(data.merchantName || "Rama Vadapav");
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
      note: "Sample Order RV-101",
    });
    if (!uri) {
      setSampleQr("");
      return;
    }
    QRCode.toDataURL(uri, { width: 220, margin: 2 })
      .then(setSampleQr)
      .catch(() => setSampleQr(""));
  }, [upiId, merchantName]);

  // Generate the ONE universal Menu QR code pointing to /order.
  useEffect(() => {
    if (!baseUrl) return;
    QRCode.toDataURL(`${baseUrl}/order`, { width: 420, margin: 2, errorCorrectionLevel: "M" })
      .then(setMenuQr)
      .catch(() => setMenuQr(""));
  }, [baseUrl]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/admin/settings/upi", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ upiId, merchantName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save settings.");
        return;
      }
      setUpiId(data.upiId);
      setMerchantName(data.merchantName);
      setMessage("Saved! New orders will now generate dynamic UPI QR codes with this ID.");
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  const menuUrl = baseUrl ? `${baseUrl}/order` : "/order";

  return (
    <div className="space-y-8">
      {/* Universal Menu QR Standee */}
      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-orange-100 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">Universal QR</p>
            <h2 className="mt-1 font-display text-2xl font-bold">One QR for the entire menu</h2>
            <p className="mt-1 text-sm text-charcoal/60">
              Print and stick this at your counter — customers scan it to browse all items, prices,
              and pay directly via UPI QR.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={menuUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-cream px-5 py-2.5 text-sm font-bold text-charcoal ring-1 ring-orange-200 transition hover:bg-brand-light"
            >
              Open Menu Link ↗
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-full bg-charcoal px-6 py-2.5 text-sm font-bold text-white transition hover:bg-brand"
            >
              Print Menu QR ⎙
            </button>
          </div>
        </div>

        <div className="mx-auto mt-8 flex max-w-sm flex-col items-center rounded-[2rem] border-2 border-brand/30 bg-cream/60 p-8 text-center shadow-md">
          <p className="text-xs font-bold tracking-[0.25em] text-brand uppercase">
            Rama Vadapav
          </p>
          <h3 className="mt-2 font-display text-3xl font-bold text-charcoal">
            Scan for Menu
          </h3>
          <p className="mt-1 text-sm text-charcoal/65">
            Browse prices, order &amp; pay via UPI
          </p>
          {menuQr ? (
            <img
              src={menuQr}
              alt="Universal Rama Vadapav Menu QR code"
              width={260}
              height={260}
              className="mt-5 h-64 w-64 rounded-3xl bg-white p-3 shadow-sm ring-1 ring-orange-200"
            />
          ) : (
            <div className="mt-5 flex h-64 w-64 items-center justify-center rounded-3xl bg-white text-sm text-charcoal/45 ring-1 ring-orange-200">
              Generating QR...
            </div>
          )}
          <p className="mt-4 text-xs font-semibold text-maroon">
            Prepared with Amul Butter &amp; Amul Paneer
          </p>
          <p className="mt-1 text-[11px] text-charcoal/50 break-all">{menuUrl}</p>
        </div>
      </section>

      {/* UPI Configuration */}
      <section className="grid gap-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-orange-100 lg:grid-cols-3 print:hidden">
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
                  UPI ID (GPay / Paytm / PhonePe)
                </label>
                <input
                  id="upiId"
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="e.g. ramavadapav@okhdfcbank"
                  className="w-full rounded-2xl border border-orange-200 bg-cream/40 px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
              </div>

              <div className="sm:col-span-2">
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
            </div>
          )}

          <button
            type="submit"
            disabled={saving || loading}
            className="rounded-full bg-brand px-7 py-3 text-sm font-bold text-white shadow transition hover:bg-brand-dark disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save UPI Settings"}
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
                Scanning opens GPay / Paytm / PhonePe with <strong>₹120.00</strong> pre-filled for{" "}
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
    </div>
  );
}
