-- Rama Vadapav — Storage buckets (Milestone 3)
-- Uploaded images live in Storage, never in PostgreSQL.
-- Buckets are public-read (CDN URLs); writes are admin-only.

insert into storage.buckets (id, name, public)
values
  ('product-images', 'product-images', true),
  ('gallery-images', 'gallery-images', true),
  ('brand-assets',   'brand-assets',   true)
on conflict (id) do nothing;

-- Public read for objects in our buckets (bucket is public, but an explicit
-- policy keeps access correct if a bucket is ever made private).
create policy "product_images_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-images');

create policy "gallery_images_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'gallery-images');

create policy "brand_assets_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'brand-assets');

-- Admin-only writes (insert / update / delete) across our buckets.
create policy "our_buckets_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('product-images', 'gallery-images', 'brand-assets')
    and public.is_admin()
  );

create policy "our_buckets_admin_update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('product-images', 'gallery-images', 'brand-assets')
    and public.is_admin()
  )
  with check (
    bucket_id in ('product-images', 'gallery-images', 'brand-assets')
    and public.is_admin()
  );

create policy "our_buckets_admin_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('product-images', 'gallery-images', 'brand-assets')
    and public.is_admin()
  );
