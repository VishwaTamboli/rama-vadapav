-- Rama Vadapav — initial schema (Milestone 3)
-- PostgreSQL via Supabase. Apply with: supabase db push  (never edit applied migrations)

create extension if not exists pgcrypto;

-- Keep updated_at current on every table that has it.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- admin_users (identity rows linked to Supabase Auth in the auth milestone)
-- ---------------------------------------------------------------------------
create table public.admin_users (
  id            uuid primary key default gen_random_uuid(),
  auth_user_id  uuid unique references auth.users (id) on delete cascade,
  email         text not null unique check (email = lower(email) and position('@' in email) > 1),
  display_name  text,
  role          text not null default 'admin' check (role in ('admin', 'super_admin')),
  is_active     boolean not null default true,
  last_login_at timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger admin_users_set_updated_at
  before update on public.admin_users
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- business_locations (multi-outlet ready: products/categories/etc. may be
-- scoped to one location, or null = applies to all locations)
-- ---------------------------------------------------------------------------
create table public.business_locations (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  slug          text not null unique check (slug ~ '^[a-z0-9-]+$'),
  address_line1 text,
  address_line2 text,
  city          text,
  state         text,
  postal_code   text,
  country       text not null default 'IN',
  phone         text,
  whatsapp      text,
  email         text,
  maps_embed_url text,
  maps_url      text,
  is_head_office boolean not null default false,
  is_active     boolean not null default true,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger business_locations_set_updated_at
  before update on public.business_locations
  for each row execute function public.set_updated_at();
create index business_locations_active_idx
  on public.business_locations (is_active, sort_order);

-- ---------------------------------------------------------------------------
-- categories
-- ---------------------------------------------------------------------------
create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  location_id uuid references public.business_locations (id) on delete set null,
  name        text not null,
  slug        text not null check (slug ~ '^[a-z0-9-]+$'),
  description text,
  sort_order  integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();
-- Slug unique per scope (global rows have location_id null -> global sentinel)
create unique index categories_slug_scope_uidx
  on public.categories (coalesce(location_id, '00000000-0000-0000-0000-000000000000'::uuid), slug);
create index categories_location_sort_idx
  on public.categories (location_id, is_active, sort_order);

-- ---------------------------------------------------------------------------
-- products (archive, don't delete: is_archived flag)
-- Images live in Supabase Storage: image_bucket + image_path.
-- image_url is a legacy/external fallback (placeholder stock, local assets).
-- ---------------------------------------------------------------------------
create table public.products (
  id            uuid primary key default gen_random_uuid(),
  category_id   uuid not null references public.categories (id) on delete restrict,
  location_id   uuid references public.business_locations (id) on delete set null,
  name          text not null,
  slug          text not null check (slug ~ '^[a-z0-9-]+$'),
  description   text,
  price         numeric(10, 2) check (price is null or price >= 0),
  image_bucket  text not null default 'product-images',
  image_path    text,
  image_url     text,
  image_alt     text,
  is_veg        boolean not null default true,
  is_available  boolean not null default true,
  is_featured   boolean not null default false,
  is_archived   boolean not null default false,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint products_image_source_chk
    check (image_path is not null or image_url is not null)
);
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();
create unique index products_slug_scope_uidx
  on public.products (coalesce(location_id, '00000000-0000-0000-0000-000000000000'::uuid), slug);
create index products_category_sort_idx
  on public.products (category_id, sort_order);
create index products_public_menu_idx
  on public.products (is_archived, is_available, is_featured, sort_order);

-- ---------------------------------------------------------------------------
-- gallery_images
-- ---------------------------------------------------------------------------
create table public.gallery_images (
  id            uuid primary key default gen_random_uuid(),
  location_id   uuid references public.business_locations (id) on delete set null,
  bucket        text not null default 'gallery-images',
  storage_path  text,
  image_url     text,
  alt           text not null default '',
  caption       text,
  sort_order    integer not null default 0,
  is_visible    boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint gallery_images_source_chk
    check (storage_path is not null or image_url is not null)
);
create trigger gallery_images_set_updated_at
  before update on public.gallery_images
  for each row execute function public.set_updated_at();
create index gallery_images_public_idx
  on public.gallery_images (is_visible, sort_order);

-- ---------------------------------------------------------------------------
-- franchise_enquiries (PRIVATE — no public read policy, ever)
-- ---------------------------------------------------------------------------
create table public.franchise_enquiries (
  id            uuid primary key default gen_random_uuid(),
  location_id   uuid references public.business_locations (id) on delete set null,
  name          text not null,
  phone         text not null,
  email         text,
  city          text,
  message       text,
  status        text not null default 'new'
                  check (status in ('new', 'contacted', 'qualified', 'closed')),
  source        text not null default 'website',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger franchise_enquiries_set_updated_at
  before update on public.franchise_enquiries
  for each row execute function public.set_updated_at();
create index franchise_enquiries_status_created_idx
  on public.franchise_enquiries (status, created_at desc);

-- ---------------------------------------------------------------------------
-- website_settings (key/value, globally or per location; jsonb values)
-- ---------------------------------------------------------------------------
create table public.website_settings (
  id            uuid primary key default gen_random_uuid(),
  location_id   uuid references public.business_locations (id) on delete cascade,
  setting_key   text not null,
  setting_value jsonb not null default 'null'::jsonb,
  is_public     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger website_settings_set_updated_at
  before update on public.website_settings
  for each row execute function public.set_updated_at();
create unique index website_settings_key_scope_uidx
  on public.website_settings (coalesce(location_id, '00000000-0000-0000-0000-000000000000'::uuid), setting_key);

-- ---------------------------------------------------------------------------
-- social_links
-- ---------------------------------------------------------------------------
create table public.social_links (
  id          uuid primary key default gen_random_uuid(),
  location_id uuid references public.business_locations (id) on delete cascade,
  platform    text not null check (platform in ('instagram', 'facebook', 'youtube', 'x', 'linkedin')),
  url         text not null,
  display_order integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger social_links_set_updated_at
  before update on public.social_links
  for each row execute function public.set_updated_at();
create unique index social_links_platform_scope_uidx
  on public.social_links (coalesce(location_id, '00000000-0000-0000-0000-000000000000'::uuid), platform);

-- ---------------------------------------------------------------------------
-- seo_metadata
-- ---------------------------------------------------------------------------
create table public.seo_metadata (
  id                 uuid primary key default gen_random_uuid(),
  location_id        uuid references public.business_locations (id) on delete cascade,
  page_path          text not null,
  title              text,
  description        text,
  open_graph_image_bucket text not null default 'brand-assets',
  open_graph_image_path   text,
  no_index           boolean not null default false,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create trigger seo_metadata_set_updated_at
  before update on public.seo_metadata
  for each row execute function public.set_updated_at();
create unique index seo_metadata_path_scope_uidx
  on public.seo_metadata (coalesce(location_id, '00000000-0000-0000-0000-000000000000'::uuid), page_path);

-- ---------------------------------------------------------------------------
-- audit_logs (append-only; actor FK is set-null so history survives user removal)
-- ---------------------------------------------------------------------------
create table public.audit_logs (
  id            uuid primary key default gen_random_uuid(),
  actor_admin_id uuid references public.admin_users (id) on delete set null,
  actor_email   text,
  action        text not null,
  entity_type   text not null,
  entity_id     uuid,
  metadata      jsonb not null default '{}'::jsonb,
  ip_address    inet,
  created_at    timestamptz not null default now()
);
create index audit_logs_entity_idx
  on public.audit_logs (entity_type, entity_id, created_at desc);
create index audit_logs_actor_created_idx
  on public.audit_logs (actor_admin_id, created_at desc);
