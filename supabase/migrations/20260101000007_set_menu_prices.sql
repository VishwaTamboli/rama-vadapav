-- Set realistic Indian street-food café (INR) prices for initial menu items.
-- Only updates rows where price is still null so owner edits are preserved.

update public.products as p
set price = v.price
from (values
  ('classic-vada-pav', 25.00),
  ('masala-vada-pav',  35.00),
  ('cheese-vada-pav',  45.00),
  ('kutchi-dabeli',    30.00),
  ('veg-burger',       69.00),
  ('cheese-pizza',    119.00),
  ('peri-peri-fries',  79.00),
  ('samosa-plate',     40.00),
  ('vadapav-combo',    99.00),
  ('cutting-chai',     20.00),
  ('cold-coffee',      79.00),
  ('thick-shake',      99.00)
) as v(slug, price)
where p.slug = v.slug
  and p.location_id is null
  and p.price is null;
