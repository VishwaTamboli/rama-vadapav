-- Rama Vadapav — Dine-in QR Order Management System
-- Additive migration: menu_sessions, orders, order_items, order_events
-- Apply with: npx supabase db push

create sequence if not exists public.order_code_seq start with 101;

-- ---------------------------------------------------------------------------
-- menu_sessions (tracks active & past customers on the QR ordering screen)
-- ---------------------------------------------------------------------------
create table public.menu_sessions (
  id              uuid primary key default gen_random_uuid(),
  session_token   text not null unique,
  table_number    text,
  customer_name   text,
  customer_phone  text,
  status          text not null default 'browsing'
                    check (status in ('browsing', 'selecting', 'checkout', 'ordered', 'abandoned')),
  selected_items  jsonb not null default '[]'::jsonb,
  estimated_total numeric(10, 2) not null default 0 check (estimated_total >= 0),
  order_id        uuid,
  last_seen_at    timestamptz not null default now(),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create trigger menu_sessions_set_updated_at
  before update on public.menu_sessions
  for each row execute function public.set_updated_at();
create index menu_sessions_active_idx
  on public.menu_sessions (status, last_seen_at desc);

-- ---------------------------------------------------------------------------
-- orders (confirmed dine-in orders with server-calculated total & UPI URI)
-- ---------------------------------------------------------------------------
create table public.orders (
  id                      uuid primary key default gen_random_uuid(),
  order_code              text not null unique default ('RV-' || nextval('public.order_code_seq')::text),
  session_id              uuid references public.menu_sessions (id) on delete set null,
  session_token           text not null,
  table_number            text not null,
  customer_name           text not null,
  customer_phone          text,
  notes                   text,
  subtotal                numeric(10, 2) not null check (subtotal >= 0),
  total_amount            numeric(10, 2) not null check (total_amount >= 0),
  upi_uri                 text,
  payment_status          text not null default 'pending'
                            check (payment_status in ('pending', 'customer_marked_paid', 'confirmed', 'cancelled')),
  payment_method          text not null default 'upi'
                            check (payment_method in ('upi', 'cash')),
  customer_paid_claimed_at timestamptz,
  payment_confirmed_at    timestamptz,
  order_status            text not null default 'new'
                            check (order_status in ('new', 'preparing', 'ready', 'served', 'cancelled')),
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);
create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();
create index orders_created_idx
  on public.orders (created_at desc);
create index orders_status_created_idx
  on public.orders (order_status, created_at desc);
create index orders_payment_status_created_idx
  on public.orders (payment_status, created_at desc);

alter table public.menu_sessions
  add constraint menu_sessions_order_id_fkey
  foreign key (order_id) references public.orders (id) on delete set null;

-- ---------------------------------------------------------------------------
-- order_items (immutable line-item snapshot at order time)
-- ---------------------------------------------------------------------------
create table public.order_items (
  id           uuid primary key default gen_random_uuid(),
  order_id     uuid not null references public.orders (id) on delete cascade,
  product_id   uuid references public.products (id) on delete set null,
  product_name text not null,
  unit_price   numeric(10, 2) not null check (unit_price >= 0),
  quantity     integer not null check (quantity > 0),
  line_total   numeric(10, 2) not null check (line_total >= 0),
  created_at   timestamptz not null default now()
);
create index order_items_order_idx
  on public.order_items (order_id);

-- ---------------------------------------------------------------------------
-- order_events (append-only lifecycle audit log)
-- ---------------------------------------------------------------------------
create table public.order_events (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid references public.orders (id) on delete cascade,
  session_id uuid references public.menu_sessions (id) on delete set null,
  actor      text not null check (actor in ('customer', 'owner', 'system')),
  event_type text not null,
  payload    jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index order_events_order_idx
  on public.order_events (order_id, created_at desc);
create index order_events_created_idx
  on public.order_events (created_at desc);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- No anon policies: all customer interactions go through token-scoped server
-- API routes. Admins have full access via Supabase Auth + is_admin().
-- ---------------------------------------------------------------------------
alter table public.menu_sessions enable row level security;
alter table public.orders        enable row level security;
alter table public.order_items   enable row level security;
alter table public.order_events  enable row level security;

create policy "menu_sessions_admin_all"
  on public.menu_sessions for all
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "orders_admin_all"
  on public.orders for all
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "order_items_admin_all"
  on public.order_items for all
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "order_events_admin_select"
  on public.order_events for select
  to authenticated
  using (public.is_admin());

create policy "order_events_admin_insert"
  on public.order_events for insert
  to authenticated
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Default UPI & QR table settings in website_settings
-- ---------------------------------------------------------------------------
insert into public.website_settings (setting_key, setting_value, is_public) values
  ('upi_id', '""'::jsonb, false),
  ('upi_merchant_name', '"Rama Vadapav"'::jsonb, true),
  ('table_count', '10'::jsonb, true)
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- Realtime publication for live owner board (safe if already added)
-- ---------------------------------------------------------------------------
do $$
begin
  alter publication supabase_realtime add table public.menu_sessions;
exception when others then
  null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.orders;
exception when others then
  null;
end $$;
