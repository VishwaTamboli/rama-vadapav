# Rama Vadapav — Website (Milestone 1: UI/UX)

Next.js (App Router) + TypeScript + Tailwind CSS v4. No backend yet.

## Run

```bash
npm install
cp .env.example .env.local   # set ADMIN_EMAIL / ADMIN_PASSWORD / ADMIN_COOKIE_SECRET
npm run dev                  # http://localhost:3000  ·  admin at /admin/login
```

## Pages

Public: `/` (hero, popular, menu preview, about, franchise CTA, gallery,
location, reviews placeholder, footer), `/menu`, `/about`, `/franchise`,
`/location`, `/contact`, `/privacy-policy`, `/terms`.
Admin (protected by middleware + cookie login): `/admin`, `/admin/products`,
`/admin/categories`, `/admin/gallery`, `/admin/enquiries`, `/admin/location`,
`/admin/settings`. Admin panels edit **in-browser state only** in this milestone.

## Structure

```
src/
  app/(public)/        public pages + header/footer layout
  app/admin/           login + (protected)/ dashboard & panels
  components/          Header, Footer, ProductCard, OrderButtons, forms…
  components/admin/    admin CRUD panels (UI state)
  data/content.ts      placeholder content (swap for Supabase queries)
  lib/                 site.ts (placeholder settings), types.ts, auth.ts, format.ts
  middleware.ts        guards /admin/*
public/images/         owner-supplied logo & storefront photos
```

## Placeholder policy

No prices, phone/WhatsApp/email, address, hours, reviews or business facts are
invented — they render as “coming soon / to be updated” and are marked for the
owner in `src/lib/site.ts` and `src/data/content.ts`. Food photos in the menu
are Unsplash placeholders; gallery/hero use the owner&apos;s real photos.
Ordering is Zomato/Swiggy links only — no cart or payments.

## Supabase (Milestone 3)

Schema, RLS and Storage are defined as migrations in `supabase/migrations/`
(apply with `supabase link --project-ref <ref> && supabase db push`):
`admin_users`, `business_locations` (multi-outlet), `categories`, `products`
(price nullable, `is_archived` instead of hard deletes, Storage image paths),
`gallery_images`, `franchise_enquiries` (private; anon insert-only),
`website_settings`, `social_links`, `seo_metadata`, `audit_logs` (append-only).
Public buckets: `product-images`, `gallery-images`, `brand-assets`.

Code: `src/lib/supabase/` (env, browser/server clients, DB types in
`database.types.ts`) and `src/lib/repositories/content.ts` — Home/Menu fetch
categories/products/gallery through the repository and fall back to
`src/data/content.ts` when `NEXT_PUBLIC_SUPABASE_URL` /
`NEXT_PUBLIC_SUPABASE_ANON_KEY` are unset. The service-role key is server-only
and unused by the frontend. Admin auth is **not** implemented yet (next
milestone); the legacy cookie login remains in place until then.
