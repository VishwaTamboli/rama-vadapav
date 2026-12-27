/**
 * Milestone 1 admin gate (UI only, edge-compatible — no node:crypto).
 * Credentials come from ADMIN_EMAIL / ADMIN_PASSWORD env vars
 * (see .env.example). Replace with Supabase Auth in Milestone 2.
 * The token is a simple deterministic hash — NOT production security.
 */
export const ADMIN_COOKIE = "rama_admin";

function hash(input: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
}

function expectedToken(): string {
  const secret = process.env.ADMIN_COOKIE_SECRET || "dev-only-secret-change-me";
  const email = process.env.ADMIN_EMAIL || "admin@example.com";
  return hash(`${secret}:${email}`);
}

export function checkCredentials(email: string, password: string): boolean {
  const validEmail = email.trim().toLowerCase() === (process.env.ADMIN_EMAIL || "admin@example.com").toLowerCase();
  const validPassword = password === (process.env.ADMIN_PASSWORD || "change-me");
  return validEmail && validPassword;
}

export function adminToken(): string {
  return expectedToken();
}

export function isValidToken(token: string | undefined): boolean {
  return !!token && token === expectedToken();
}
