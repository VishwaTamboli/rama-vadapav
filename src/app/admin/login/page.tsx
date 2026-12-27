"use client";

import { useActionState } from "react";
import Logo from "@/components/Logo";
import { loginAction } from "./actions";

export default function LoginPage() {
  const [state, action, pending] = useActionState(loginAction, undefined);
  const next =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("next") ?? "/admin"
      : "/admin";

  return (
    <main className="flex min-h-screen items-center justify-center bg-charcoal px-4 py-16">
      <div className="w-full max-w-md rounded-[2rem] bg-cream p-8 shadow-2xl sm:p-10">
        <div className="flex justify-center">
          <Logo />
        </div>
        <h1 className="mt-6 text-center font-display text-3xl font-bold">Admin sign in</h1>
        <p className="mt-2 text-center text-sm text-charcoal/55">
          Protected area — credentials come from ADMIN_EMAIL / ADMIN_PASSWORD
          (see .env.example). Supabase Auth replaces this in Milestone 2.
        </p>

        <form action={action} className="mt-8 space-y-4">
          <input type="hidden" name="next" value={next} />
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-bold">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="username"
              placeholder="admin@example.com"
              className="w-full rounded-2xl border border-orange-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-bold">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              className="w-full rounded-2xl border border-orange-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </div>
          {state?.error && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 ring-1 ring-red-200">
              {state.error}
            </p>
          )}
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-full bg-brand px-6 py-3.5 font-bold text-white transition hover:bg-brand-dark disabled:opacity-60"
          >
            {pending ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}
