-- Rama Vadapav — Row Level Security (Milestone 3)
-- Rule: the public (anon) can READ published content only.
-- Franchise enquiries are private. Writes require an active admin_users row
-- linked to the signed-in Supabase Auth user (auth arrives next milestone —
-- until then these policies simply deny all writes from the API).

alter table public.admin_users         enable row level security;
alter table public.business_locations  enable row level security;
alter table public.categories          enable row level security;
alter table public.products            enable row level security;
alter table public.gallery_images      enable row level security;
alter table public.franchise_enquiries enable row level security;
alter table public.website_settings    enable row level security;
alter table public.social_links        enable row level security;
alter table public.seo_metadata        enable row level security;
alter table public.audit_logs          enable row level security;

-- True when the caller is signed in as an active admin.
-- SECURITY DEFINER so policy checks on admin_users don't recurse.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where auth_user_id = auth.uid() and is_active
  );
$$;

-- ---------------------------------------------------------------------------
-- Published-content reads for anon + authenticated
-- ---------------------------------------------------------------------------
create policy "locations_public_read"
  on public.business_locations for select
  to anon, authenticated
  using (is_active);

create policy "categories_public_read"
  on public.categories for select
  to anon, authenticated
  using (is_active);

create policy "products_public_read"
  on public.products for select
  to anon, authenticated
  using (not is_archived);

create policy "gallery_public_read"
  on public.gallery_images for select
  to anon, authenticated
  using (is_visible);

create policy "settings_public_read"
  on public.website_settings for select
  to anon, authenticated
  using (is_public);

create policy "social_links_public_read"
  on public.social_links for select
  to anon, authenticated
  using (is_active);

create policy "seo_public_read"
  on public.seo_metadata for select
  to anon, authenticated
  using (not no_index);

-- ---------------------------------------------------------------------------
-- Franchise enquiries: anyone may SUBMIT (insert-only, forced status),
-- but only admins may read or update them. No public SELECT policy exists.
-- ---------------------------------------------------------------------------
create policy "enquiries_public_insert"
  on public.franchise_enquiries for insert
  to anon, authenticated
  with check (status = 'new');

-- ---------------------------------------------------------------------------
-- Admin full access (all tables). Policies are permissive per-role, so
-- combining these with the public reads above yields: public = published
-- reads (+ enquiry insert), admin = everything.
-- ---------------------------------------------------------------------------
create policy "admin_users_admin_all"
  on public.admin_users for all
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "locations_admin_all"
  on public.business_locations for all
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "categories_admin_all"
  on public.categories for all
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "products_admin_all"
  on public.products for all
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "gallery_admin_all"
  on public.gallery_images for all
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "enquiries_admin_all"
  on public.franchise_enquiries for all
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "settings_admin_all"
  on public.website_settings for all
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "social_links_admin_all"
  on public.social_links for all
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "seo_admin_all"
  on public.seo_metadata for all
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Audit logs: append + read for admins; deliberately NO update/delete policy.
create policy "audit_logs_admin_insert"
  on public.audit_logs for insert
  to authenticated
  with check (public.is_admin());

create policy "audit_logs_admin_select"
  on public.audit_logs for select
  to authenticated
  using (public.is_admin());
