-- Rama Vadapav — Real Menu from Shop Menu Board Photos
-- Replaces placeholder categories/products (location_id is null) with the
-- 8 real categories and 57 real items & exact INR prices from the counter board.

delete from public.products where location_id is null;
delete from public.categories where location_id is null;

-- ---------------------------------------------------------------------------
-- 8 Real Categories
-- ---------------------------------------------------------------------------
insert into public.categories (name, slug, description, sort_order, is_active) values
  ('Vadapav',  'vadapav',  'Prepared with Amul Butter — hot, fresh & spiced to order.', 1, true),
  ('Dabeli',   'dabeli',   'Authentic Kutchi dabeli prepared with Amul Butter, peanuts, pomegranate & sev.', 2, true),
  ('Fries',    'fries',    'Crispy golden fries — salted, peri peri, cheesy, tandoori & Mexican. Cold drinks on MRP.', 3, true),
  ('Pizza',    'pizza',    'Freshly baked personal & jumbo veg pizzas with Amul Cheese.', 4, true),
  ('Burgers',  'burgers',  'Crispy street-style aloo tikki, tandoori & Amul Paneer burgers.', 5, true),
  ('Frankie',  'frankie',  'Loaded rolls prepared with Amul Butter & Amul Paneer.', 6, true),
  ('Shakes',   'shakes',   'Chilled, thick shakes to cool the spice down.', 7, true),
  ('Combos',   'combos',   'Value combos & RAMA''s signature platters.', 8, true);

-- ---------------------------------------------------------------------------
-- 57 Real Menu Items & Exact Board Prices (genuine real-camera photos)
-- ---------------------------------------------------------------------------
insert into public.products (
  category_id, name, slug, description, price, image_url, image_alt,
  is_veg, is_available, is_featured, is_archived, sort_order
)
select
  c.id, p.name, p.slug, p.description, p.price, p.image_url, p.name,
  true, true, p.is_featured, false, p.sort_order
from (values
  -- Vadapav (8)
  ('vadapav', 'Mumbai Vadapav',        'mumbai-vadapav',        'Classic Mumbai-style batata vada in soft pav with garlic chutney and fried green chilli.', 20.00, '/images/menu/vadapav-classic.jpg',       true,  1),
  ('vadapav', 'Butter Vadapav',        'butter-vadapav',        'Prepared with Amul Butter — golden toasted pav with hot batata vada and chutneys.',       25.00, '/images/menu/vadapav-classic.jpg',       true,  2),
  ('vadapav', 'Ulta Vadapav',          'ulta-vadapav',          'Crispy batter-fried ulta vada pav stuffed with spicy chutney filling.',                   25.00, '/images/menu/vadapav-classic.jpg',       false, 3),
  ('vadapav', 'Garlic Vadapav',        'garlic-vadapav',        'Amul Butter toasted pav loaded with fiery dry red garlic chutney.',                       30.00, '/images/menu/vadapav-classic.jpg',       false, 4),
  ('vadapav', 'Schezwan Vadapav',      'schezwan-vadapav',      'Crispy vada pav tossed with bold & spicy Indo-Chinese Schezwan sauce.',                   35.00, '/images/menu/vadapav-masala.jpg',        false, 5),
  ('vadapav', 'Achari Vadapav',        'achari-vadapav',        'Tangy pickled-spice achari masala vada pav prepared with Amul Butter.',                  40.00, '/images/menu/vadapav-masala.jpg',        false, 6),
  ('vadapav', 'Tandoori Vadapav',      'tandoori-vadapav',      'Smoky tandoori mayo drizzle with spiced vada and Amul Butter toasted pav.',               40.00, '/images/menu/vadapav-masala.jpg',        false, 7),
  ('vadapav', 'Cheese Butter Vadapav', 'cheese-butter-vadapav', 'Loaded with Amul Butter and a melty cheese slice over hot batata vada.',                  45.00, '/images/menu/vadapav-cheese-butter.jpg', true,  8),

  -- Dabeli (5)
  ('dabeli', 'Regular Dabeli',       'regular-dabeli',       'Kutchi-style sweet & spicy potato filling with peanuts, pomegranate and sev.', 20.00, '/images/menu/dabeli.jpg', true,  1),
  ('dabeli', 'Butter Dabeli',        'butter-dabeli',        'Traditional Kutchi dabeli generously toasted in Amul Butter.',                 30.00, '/images/menu/dabeli.jpg', false, 2),
  ('dabeli', 'Cheese Butter Dabeli', 'cheese-butter-dabeli', 'Amul Butter toasted dabeli topped with grated cheese, peanuts and sev.',       50.00, '/images/menu/dabeli.jpg', false, 3),
  ('dabeli', 'Chocolate Dabeli',     'chocolate-dabeli',     'Sweet dessert twist — buttered pav loaded with rich chocolate filling.',       50.00, '/images/menu/dabeli.jpg', false, 4),
  ('dabeli', 'Butter Katka Dabeli',  'butter-katka-dabeli',  'Crisp bite-sized katka dabeli loaded with Amul Butter, chutney and sev.',      60.00, '/images/menu/dabeli.jpg', false, 5),

  -- Fries (5) + Extra Cheese add-on (1)
  ('fries', 'Regular Fries',         'regular-fries',      'Crispy golden salted French fries fried fresh to order.',                       49.00, '/images/menu/fries.jpg',        false, 1),
  ('fries', 'Peri Peri Fries',       'peri-peri-fries',    'Crispy fries dusted with zesty red peri peri masala seasoning.',                69.00, '/images/menu/fries.jpg',        true,  2),
  ('fries', 'Cheese Fries',          'cheese-fries',       'Golden fries drizzled generously with warm liquid cheese sauce.',               79.00, '/images/menu/cheese-fries.jpg', false, 3),
  ('fries', 'Mexican Fries',         'mexican-fries',      'Loaded fries with tangy Mexican masala, sauces and crunchy seasoning.',         79.00, '/images/menu/cheese-fries.jpg', false, 4),
  ('fries', 'Tandoori Fries',        'tandoori-fries',     'Crispy fries topped with creamy smoky tandoori dressing and masala.',           89.00, '/images/menu/cheese-fries.jpg', false, 5),
  ('fries', 'Extra Cheese (Add-on)', 'extra-cheese-addon', 'Add extra melted cheese to any Vadapav, Dabeli, Burger, Frankie or Fries.',     30.00, '/images/menu/cheese-fries.jpg', false, 6),

  -- Pizza (5)
  ('pizza', 'Single Topping Pizza (Margherita / Onion / Capsicum / Tomato / Corn)', 'single-topping-pizza',            'Choose any 1: Margherita, Onion, Capsicum, Tomato or Corn (mention choice in note).',  89.00,  '/images/menu/pizza.jpg', false, 1),
  ('pizza', 'Double Topping Pizza (Corn Onion / Capsicum Onion / Tomato Onion)',    'double-topping-pizza',            'Choose any 1: Corn Onion, Capsicum Onion or Tomato Onion (mention choice in note).',   109.00, '/images/menu/pizza.jpg', false, 2),
  ('pizza', 'Farm House / Tandoori Paneer Pizza',                                   'farmhouse-tandoori-paneer-pizza', 'Choose Farm House or Tandoori Paneer made with Amul Paneer (mention choice in note).', 169.00, '/images/menu/pizza.jpg', true,  3),
  ('pizza', 'Paneer Cheese Burst / Farm House Cheese Burst Pizza',                  'cheese-burst-pizza',              'Choose Paneer Cheese Burst or Farm House Cheese Burst (mention choice in note).',      199.00, '/images/menu/pizza.jpg', false, 4),
  ('pizza', 'RAMA Special Jumbo Pizza',                                             'rama-special-jumbo-pizza',        'Our loaded signature RAMA Special Jumbo veg pizza.',                                   299.00, '/images/menu/pizza.jpg', true,  5),

  -- Burgers (6)
  ('burgers', 'Aloo Tikki Burger',        'aloo-tikki-burger',        'Crispy spiced aloo tikki patty in a toasted bun with veggies and chutney.', 49.00,  '/images/menu/burger.jpg', false, 1),
  ('burgers', 'Tandoori Burger',          'tandoori-burger',          'Crispy veg patty burger finished with smoky tandoori mayo.',                59.00,  '/images/menu/burger.jpg', false, 2),
  ('burgers', 'Cheese Aloo Tikki Burger', 'cheese-aloo-tikki-burger', 'Classic crispy aloo tikki burger topped with a melted cheese slice.',       69.00,  '/images/menu/burger.jpg', true,  3),
  ('burgers', 'Tandoori Cheese Burger',   'tandoori-cheese-burger',   'Smoky tandoori dressing and melted cheese layered over a crispy patty.',    79.00,  '/images/menu/burger.jpg', false, 4),
  ('burgers', 'Paneer Burger',            'paneer-burger',            'Made with fresh Amul Paneer patty, crisp veggies and house sauces.',        89.00,  '/images/menu/burger.jpg', false, 5),
  ('burgers', 'Cheese Paneer Burger',     'cheese-paneer-burger',     'Loaded cheese & Amul Paneer burger — rich, filling and fresh.',             109.00, '/images/menu/burger.jpg', false, 6),

  -- Frankie (5)
  ('frankie', 'Veg Frankie',             'veg-frankie',             'Classic street-style toasted roti roll stuffed with spiced veg and chutneys.', 49.00, '/images/menu/frankie.jpg', false, 1),
  ('frankie', 'Tandoori Frankie',        'tandoori-frankie',        'Loaded veg frankie finished with smoky tandoori dressing.',                    69.00, '/images/menu/frankie.jpg', false, 2),
  ('frankie', 'Veg Cheese Frankie',      'veg-cheese-frankie',      'Classic veg frankie packed with melted cheese and tangy chutney.',             79.00, '/images/menu/frankie.jpg', false, 3),
  ('frankie', 'Tandoori Cheese Frankie', 'tandoori-cheese-frankie', 'Smoky tandoori veg frankie generously loaded with cheese.',                  89.00, '/images/menu/frankie.jpg', false, 4),
  ('frankie', 'Cheese Paneer Frankie',   'cheese-paneer-frankie',   'Stuffed with Amul Paneer & melted cheese.',                                    99.00, '/images/menu/frankie.jpg', true,  5),

  -- Shakes (7)
  ('shakes', 'Mango Shake',      'mango-shake',      'Thick, chilled mango milkshake — sweet and refreshing.',   59.00, '/images/menu/shakes.jpg',  false, 1),
  ('shakes', 'Strawberry Shake', 'strawberry-shake', 'Creamy chilled strawberry shake.',                         59.00, '/images/menu/shakes.jpg',  false, 2),
  ('shakes', 'Blueberry Shake',  'blueberry-shake',  'Rich fruity blueberry thick shake.',                       69.00, '/images/menu/shakes.jpg',  false, 3),
  ('shakes', 'Hazelnut Shake',   'hazelnut-shake',   'Smooth roasted hazelnut thick shake.',                     69.00, '/images/menu/shakes.jpg',  false, 4),
  ('shakes', 'Chocolate Shake',  'chocolate-shake',  'Classic thick chocolate shake drizzled with cocoa syrup.', 79.00, '/images/storefront-2.png', false, 5),
  ('shakes', 'KitKat Shake',     'kitkat-shake',     'Blended KitKat wafer chocolate thick shake.',              79.00, '/images/storefront-2.png', false, 6),
  ('shakes', 'Oreo Shake',       'oreo-shake',       'Creamy cookies-and-cream Oreo thick shake.',               79.00, '/images/storefront-2.png', true,  7),

  -- Combos (19)
  ('combos', 'Combo 1 — 3 Vadapavs + Mexican Fries',                                     'combo-1',  'Cheese Butter + Schezwan + Achari Vadapav + Mexican Fries',                                   169.00, '/images/menu/vadapav-cheese-butter.jpg', false, 1),
  ('combos', 'Combo 2 — 2 Vadapavs + Tandoori Fries',                                    'combo-2',  'Garlic + Cheese Butter Vadapav + Tandoori Fries',                                             149.00, '/images/menu/vadapav-cheese-butter.jpg', false, 2),
  ('combos', 'Combo 3 — Cheese Butter Vadapav + Cheese Fries',                           'combo-3',  'Cheese Butter Vadapav + Cheese Fries',                                                        109.00, '/images/menu/vadapav-cheese-butter.jpg', false, 3),
  ('combos', 'Combo 4 — Trio Vadapav Combo',                                             'combo-4',  'Mumbai + Cheese Butter + Tandoori Vadapav',                                                   89.00,  '/images/menu/vadapav-cheese-butter.jpg', false, 4),
  ('combos', 'Combo 5 — Butter Vadapav + Regular Fries',                                 'combo-5',  'Butter Vadapav + Regular Fries',                                                              69.00,  '/images/menu/vadapav-cheese-butter.jpg', false, 5),
  ('combos', 'Combo 6 — Butter + Garlic Vadapav',                                        'combo-6',  'Butter Vadapav + Garlic Vadapav',                                                             49.00,  '/images/menu/vadapav-cheese-butter.jpg', false, 6),
  ('combos', 'Combo 7 — Pizza Mania + Veg Pizza + Regular Fries',                        'combo-7',  'Pizza Mania + Veg. Pizza + Regular Fries',                                                    229.00, '/images/menu/pizza.jpg',                 false, 7),
  ('combos', 'Combo 8 — Pizza Mania + Regular Fries',                                    'combo-8',  'Pizza Mania + Regular Fries',                                                                 123.00, '/images/menu/pizza.jpg',                 false, 8),
  ('combos', 'Combo 9 — Veg Pizza + Peri Peri Fries',                                    'combo-9',  'Veg. Pizza + Peri Peri Fries',                                                                159.00, '/images/menu/pizza.jpg',                 false, 9),
  ('combos', 'Combo 10 — Pizza Mania + Veg Pizza + Cheese Fries',                        'combo-10', 'Pizza Mania + Veg. Pizza + Cheese Fries',                                                     249.00, '/images/menu/pizza.jpg',                 false, 10),
  ('combos', 'Combo 11 — Dabeli + Achari Vadapav + Regular Fries',                       'combo-11', 'Regular Dabeli + Achari Vadapav + Regular Fries',                                             99.00,  '/images/menu/dabeli.jpg',                false, 11),
  ('combos', 'Combo 12 — Cheese Dabeli + Peri Peri Fries',                               'combo-12', 'Cheese Dabeli + Peri Peri Fries',                                                             109.00, '/images/menu/dabeli.jpg',                false, 12),
  ('combos', 'Combo 13 — Aloo Tikki Burger + Veg Frankie + Salted Fries',                'combo-13', 'Aloo Tikki Burger + Veg Frankie + Salted Fries',                                              129.00, '/images/menu/frankie.jpg',               false, 13),
  ('combos', 'Combo 14 — Mango Shake + Veg Frankie + Regular Fries',                     'combo-14', 'Mango Shake + Veg Frankie + Regular Fries',                                                   139.00, '/images/menu/frankie.jpg',               false, 14),
  ('combos', 'Combo 15 — Cheese Paneer Frankie + Peri Peri Fries',                       'combo-15', 'Cheese Paneer Frankie + Peri Peri Fries',                                                     149.00, '/images/menu/frankie.jpg',               false, 15),
  ('combos', 'Combo 16 — Tandoori Cheese Burger + Veg Cheese Frankie + Peri Peri Fries', 'combo-16', 'Tandoori Cheese Burger + Veg Cheese Frankie + Peri Peri Fries',                               199.00, '/images/menu/burger.jpg',                false, 16),
  ('combos', 'RAMA''s Combo 17 — Burger, Pizza, Fries & Mango Shake',                    'combo-17', 'Cheese Aloo Tikki Burger + Capsicum Onion Pizza + Regular Fries + Mango Shake',               249.00, '/images/menu/burger.jpg',                true,  17),
  ('combos', 'RAMA''s Combo 18 — Mega Feast for Two',                                    'combo-18', 'Tandoori Cheese Burger + Pizza Mania + Veg Cheese Frankie + Regular Fries + Blueberry Shake', 319.00, '/images/menu/burger.jpg',                false, 18),
  ('combos', 'RAMA''s Combo 19 — Group Party Combo',                                     'combo-19', '2 Cheese Aloo Tikki Burgers + 1 Pizza Mania + 1 Veg Pizza + 2 Regular Fries + 2 Mango Shakes', 539.00, '/images/menu/burger.jpg',                false, 19)
) as p(category_slug, name, slug, description, price, image_url, is_featured, sort_order)
join public.categories c on c.slug = p.category_slug and c.location_id is null;
