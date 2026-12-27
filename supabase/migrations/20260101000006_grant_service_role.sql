-- Grant table and sequence privileges to service_role for server-only API routes
-- (Newer Supabase Postgres projects restrict default grants to service_role.)

grant usage on schema public to service_role;

grant select, insert, update, delete on table
  public.categories,
  public.products,
  public.gallery_images,
  public.website_settings,
  public.menu_sessions,
  public.orders,
  public.order_items,
  public.order_events
to service_role;

grant usage, select on sequence public.order_code_seq to service_role;
