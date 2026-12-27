-- Rama Vadapav — seed placeholder content (Milestone 3)
-- Mirrors the current frontend placeholder data (src/data/content.ts +
-- src/lib/site.ts) so the DB-backed frontend matches when credentials are set.
-- NO prices, addresses, phone numbers or hours are invented here:
-- price stays null and address/contact columns stay null until the owner
-- confirms them. Replaceable by the owner via the admin UI later.

-- Main outlet placeholder (multi-outlet ready; details TBC)
insert into public.business_locations (id, name, slug, city, is_head_office, is_active, sort_order)
values ('11111111-1111-1111-1111-111111111111', 'Rama Vadapav — Main Outlet', 'main-outlet', 'Mumbai', true, true, 1)
on conflict (slug) do nothing;

-- Categories (global, location_id null)
insert into public.categories (name, slug, description, sort_order, is_active) values
  ('Vadapav',           'vadapav',           'The classics — spiced potato fritter, chutneys and soft pav.', 1, true),
  ('Pizza',             'pizza',             'Personal pizzas straight from the counter oven. (Placeholder photos & menu details TBC.)', 2, true),
  ('Dabeli',            'dabeli',            'Kutchi-style dabeli with sweet-spicy filling, pomegranate and sev. Details TBC.', 3, true),
  ('Burgers',           'burgers',           'Street-style veg burgers, crispy and loaded. Details TBC.', 4, true),
  ('Fries & Snacks',    'fries-snacks',      'Fries, samosa and combos made for sharing (or not).', 5, true),
  ('Shakes & Beverages','shakes-beverages',  'Shakes, cold coffee and chai to cool the spice down.', 6, true)
on conflict do nothing;

-- Products (price null = "coming soon"; image_url = current placeholder/local asset)
insert into public.products (category_id, name, slug, description, price, image_url, image_alt, is_veg, is_available, is_featured, sort_order)
select c.id, p.name, p.slug, p.description, null, p.image_url, p.name, true, true, p.is_featured, p.sort_order
from public.categories c
join (values
  ('vadapav',    'Classic Vada Pav',        'classic-vada-pav',    'Golden spiced potato vada in a soft pav with dry garlic chutney and a fried green chilli — the Mumbai original.', '/images/vadapav-brand.png', true,  1),
  ('vadapav',    'Masala Vada Pav',         'masala-vada-pav',     'Our classic vada pav layered with extra masala spicing for those who like it bold.', 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=80', true, 2),
  ('vadapav',    'Cheese Vada Pav',         'cheese-vada-pav',     'Classic vada pav with a melty cheese slice — a modern twist on a street-food icon. Placeholder photo.', 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=900&q=80', false, 3),
  ('pizza',      'Cheese Pizza (Personal)', 'cheese-pizza',        'A personal-sized pizza with a rich tomato base and generous cheese. Placeholder photo — real shot coming soon.', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80', true, 1),
  ('dabeli',     'Kutchi Dabeli',           'kutchi-dabeli',       'Sweet-spicy potato filling in a soft roll with pomegranate, masala peanuts and sev. Placeholder photo — real shot coming soon.', 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=80', false, 1),
  ('burgers',    'Veg Burger',              'veg-burger',          'Crispy veg patty burger with house chutneys and crunchy veg. Placeholder photo — real shot coming soon.', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80', true, 1),
  ('fries-snacks','Peri Peri Fries',        'peri-peri-fries',     'Crispy fries dusted with peri peri seasoning. Addictive from the first bite.', 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=900&q=80', true, 1),
  ('fries-snacks','Samosa Plate',           'samosa-plate',        'Flaky, golden samosas served with tangy chutney. Placeholder photo — real shot coming soon.', 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=80', false, 2),
  ('fries-snacks','Vadapav Combo',          'vadapav-combo',       'A vada pav paired with fries and a drink. The easiest way to order lunch.', 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=80', false, 3),
  ('shakes-beverages','Thick Shake',        'thick-shake',         'Chilled, thick shakes — the perfect cool-down after a spicy vada pav. Flavours TBC. Placeholder photo.', '/images/storefront-2.png', true, 1),
  ('shakes-beverages','Cutting Chai',       'cutting-chai',        'Strong, spiced Mumbai-style chai — the perfect partner for a spicy vada pav.', 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=900&q=80', false, 2),
  ('shakes-beverages','Cold Coffee',        'cold-coffee',         'Blended cold coffee — smooth, chilled and not too sweet. Placeholder photo — real shot coming soon.', 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80', false, 3)
) as p(category_slug, name, slug, description, image_url, is_featured, sort_order)
  on c.slug = p.category_slug
where c.location_id is null
on conflict do nothing;

-- Vadapav Combo is currently unavailable on the site
update public.products set is_available = false
where slug = 'vadapav-combo' and location_id is null;

-- Gallery (local assets served from public/ today; move to Storage later)
insert into public.gallery_images (storage_path, image_url, alt, caption, sort_order, is_visible) values
  (null, '/images/storefront-profile.png', 'Rama Vadapav storefront with its signboard and yellow seating', 'The counter', 1, true),
  (null, '/images/storefront-3.png', 'Yellow outdoor seating in front of the Rama Vadapav counter', 'Grab a seat', 2, true),
  (null, '/images/vadapav-brand.png', 'Illustrated vada pav with green chutney from the Rama Vadapav signboard', 'The classic', 3, true)
on conflict do nothing;

-- Social links (official Instagram confirmed; others are platform placeholders)
insert into public.social_links (platform, url, display_order, is_active) values
  ('instagram', 'https://www.instagram.com/ramavadapav/', 1, true),
  ('facebook',  'https://www.facebook.com/', 2, true),
  ('youtube',   'https://www.youtube.com/', 3, true)
on conflict do nothing;

-- Website settings (public, mirrors src/lib/site.ts placeholders)
insert into public.website_settings (setting_key, setting_value, is_public) values
  ('site_name', '"Rama Vadapav"'::jsonb, true),
  ('tagline', '"Mumbai''s original street-food favourite"'::jsonb, true),
  ('zomato_url', '"https://www.zomato.com/"'::jsonb, true),
  ('swiggy_url', '"https://www.swiggy.com/"'::jsonb, true),
  ('instagram_url', '"https://www.instagram.com/ramavadapav/"'::jsonb, true)
on conflict do nothing;
