import QRCode from "qrcode";

export interface UpiPayload {
  upiId: string;
  merchantName: string;
  amount: number;
  note?: string;
}

/**
 * Builds a standard NPCI UPI intent URI with the exact amount infused.
 * Scanning this QR in Paytm, GPay, PhonePe or BHIM opens the app with the
 * payee, exact amount (INR) and order note pre-filled.
 */
export function buildUpiUri({ upiId, merchantName, amount, note }: UpiPayload): string {
  const pa = upiId.trim();
  const pn = merchantName.trim() || "Rama Vadapav";
  if (!pa || !Number.isFinite(amount) || amount <= 0) return "";

  const parts = [
    `pa=${encodeURIComponent(pa).replace(/%40/g, "@")}`,
    `pn=${encodeURIComponent(pn)}`,
    `am=${amount.toFixed(2)}`,
    `cu=INR`,
  ];
  if (note && note.trim()) {
    parts.push(`tn=${encodeURIComponent(note.trim().slice(0, 80))}`);
  }
  return `upi://pay?${parts.join("&")}`;
}

/** Renders a local PNG data URL for any URI/URL without third-party APIs. */
export async function generateQrDataUrl(text: string): Promise<string> {
  if (!text) return "";
  return QRCode.toDataURL(text, {
    width: 320,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: "#201715",
      light: "#FFFFFF",
    },
  });
}

export function isValidUpiId(value: string): boolean {
  const v = value.trim();
  return /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/.test(v);
}
