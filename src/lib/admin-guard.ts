import { cookies } from "next/headers";
import { ADMIN_COOKIE, isValidToken } from "@/lib/auth";

/** Checks whether the current request carries a valid admin session cookie. */
export async function isAdminRequest(): Promise<boolean> {
  const store = await cookies();
  return isValidToken(store.get(ADMIN_COOKIE)?.value);
}
