import type { Category, FranchiseEnquiry, GalleryImage, OpeningHours, Product } from "@/lib/types";

/**
 * Real Rama Vadapav menu transcribed directly from the shop's counter board
 * photos (Prepared with Amul Butter & Amul Paneer · Cold drink on MRP).
 * Also mirrored in Supabase via `20260101000008_real_menu_from_board.sql`.
 */

export const categories: Category[] = [
  { id: "c1", name: "Vadapav", slug: "vadapav", description: "Prepared with Amul Butter — hot, fresh & spiced to order.", sortOrder: 1, isActive: true },
  { id: "c2", name: "Dabeli", slug: "dabeli", description: "Authentic Kutchi dabeli prepared with Amul Butter, peanuts, pomegranate & sev.", sortOrder: 2, isActive: true },
  { id: "c3", name: "Fries", slug: "fries", description: "Crispy golden fries — salted, peri peri, cheesy, tandoori & Mexican. Cold drinks on MRP.", sortOrder: 3, isActive: true },
  { id: "c4", name: "Pizza", slug: "pizza", description: "Freshly baked personal & jumbo veg pizzas with Amul Cheese.", sortOrder: 4, isActive: true },
  { id: "c5", name: "Burgers", slug: "burgers", description: "Crispy street-style aloo tikki, tandoori & Amul Paneer burgers.", sortOrder: 5, isActive: true },
  { id: "c6", name: "Frankie", slug: "frankie", description: "Loaded rolls prepared with Amul Butter & Amul Paneer.", sortOrder: 6, isActive: true },
  { id: "c7", name: "Shakes", slug: "shakes", description: "Chilled, thick shakes to cool the spice down.", sortOrder: 7, isActive: true },
  { id: "c8", name: "Combos", slug: "combos", description: "Value combos & RAMA's signature platters.", sortOrder: 8, isActive: true },
];

type SeedProduct = [
  categoryId: string,
  name: string,
  slug: string,
  description: string,
  price: number,
  image: string,
  isPopular: boolean,
  sortOrder: number,
];

const seedProducts: SeedProduct[] = [
  // Vadapav (8)
  ["c1", "Mumbai Vadapav", "mumbai-vadapav", "Classic Mumbai-style batata vada in soft pav with garlic chutney and fried green chilli.", 20, "/images/menu/vadapav-classic.jpg", true, 1],
  ["c1", "Butter Vadapav", "butter-vadapav", "Prepared with Amul Butter — golden toasted pav with hot batata vada and chutneys.", 25, "/images/menu/vadapav-classic.jpg", true, 2],
  ["c1", "Ulta Vadapav", "ulta-vadapav", "Crispy batter-fried ulta vada pav stuffed with spicy chutney filling.", 25, "/images/menu/vadapav-classic.jpg", false, 3],
  ["c1", "Garlic Vadapav", "garlic-vadapav", "Amul Butter toasted pav loaded with fiery dry red garlic chutney.", 30, "/images/menu/vadapav-classic.jpg", false, 4],
  ["c1", "Schezwan Vadapav", "schezwan-vadapav", "Crispy vada pav tossed with bold & spicy Indo-Chinese Schezwan sauce.", 35, "/images/menu/vadapav-masala.jpg", false, 5],
  ["c1", "Achari Vadapav", "achari-vadapav", "Tangy pickled-spice achari masala vada pav prepared with Amul Butter.", 40, "/images/menu/vadapav-masala.jpg", false, 6],
  ["c1", "Tandoori Vadapav", "tandoori-vadapav", "Smoky tandoori mayo drizzle with spiced vada and Amul Butter toasted pav.", 40, "/images/menu/vadapav-masala.jpg", false, 7],
  ["c1", "Cheese Butter Vadapav", "cheese-butter-vadapav", "Loaded with Amul Butter and a melty cheese slice over hot batata vada.", 45, "/images/menu/vadapav-cheese-butter.jpg", true, 8],

  // Dabeli (5)
  ["c2", "Regular Dabeli", "regular-dabeli", "Kutchi-style sweet & spicy potato filling with peanuts, pomegranate and sev.", 20, "/images/menu/dabeli.jpg", true, 1],
  ["c2", "Butter Dabeli", "butter-dabeli", "Traditional Kutchi dabeli generously toasted in Amul Butter.", 30, "/images/menu/dabeli.jpg", false, 2],
  ["c2", "Cheese Butter Dabeli", "cheese-butter-dabeli", "Amul Butter toasted dabeli topped with grated cheese, peanuts and sev.", 50, "/images/menu/dabeli.jpg", false, 3],
  ["c2", "Chocolate Dabeli", "chocolate-dabeli", "Sweet dessert twist — buttered pav loaded with rich chocolate filling.", 50, "/images/menu/dabeli.jpg", false, 4],
  ["c2", "Butter Katka Dabeli", "butter-katka-dabeli", "Crisp bite-sized katka dabeli loaded with Amul Butter, chutney and sev.", 60, "/images/menu/dabeli.jpg", false, 5],

  // Fries (5) + Extra Cheese add-on
  ["c3", "Regular Fries", "regular-fries", "Crispy golden salted French fries fried fresh to order.", 49, "/images/menu/fries.jpg", false, 1],
  ["c3", "Peri Peri Fries", "peri-peri-fries", "Crispy fries dusted with zesty red peri peri masala seasoning.", 69, "/images/menu/fries.jpg", true, 2],
  ["c3", "Cheese Fries", "cheese-fries", "Golden fries drizzled generously with warm liquid cheese sauce.", 79, "/images/menu/cheese-fries.jpg", false, 3],
  ["c3", "Mexican Fries", "mexican-fries", "Loaded fries with tangy Mexican masala, sauces and crunchy seasoning.", 79, "/images/menu/cheese-fries.jpg", false, 4],
  ["c3", "Tandoori Fries", "tandoori-fries", "Crispy fries topped with creamy smoky tandoori dressing and masala.", 89, "/images/menu/cheese-fries.jpg", false, 5],
  ["c3", "Extra Cheese (Add-on)", "extra-cheese-addon", "Add extra melted cheese to any Vadapav, Dabeli, Burger, Frankie or Fries.", 30, "/images/menu/cheese-fries.jpg", false, 6],

  // Pizza (5)
  ["c4", "Single Topping Pizza (Margherita / Onion / Capsicum / Tomato / Corn)", "single-topping-pizza", "Choose any 1: Margherita, Onion, Capsicum, Tomato or Corn (mention choice in note).", 89, "/images/menu/pizza.jpg", false, 1],
  ["c4", "Double Topping Pizza (Corn Onion / Capsicum Onion / Tomato Onion)", "double-topping-pizza", "Choose any 1: Corn Onion, Capsicum Onion or Tomato Onion (mention choice in note).", 109, "/images/menu/pizza.jpg", false, 2],
  ["c4", "Farm House / Tandoori Paneer Pizza", "farmhouse-tandoori-paneer-pizza", "Choose Farm House or Tandoori Paneer made with Amul Paneer (mention choice in note).", 169, "/images/menu/pizza.jpg", true, 3],
  ["c4", "Paneer Cheese Burst / Farm House Cheese Burst Pizza", "cheese-burst-pizza", "Choose Paneer Cheese Burst or Farm House Cheese Burst (mention choice in note).", 199, "/images/menu/pizza.jpg", false, 4],
  ["c4", "RAMA Special Jumbo Pizza", "rama-special-jumbo-pizza", "Our loaded signature RAMA Special Jumbo veg pizza.", 299, "/images/menu/pizza.jpg", true, 5],

  // Burgers (6)
  ["c5", "Aloo Tikki Burger", "aloo-tikki-burger", "Crispy spiced aloo tikki patty in a toasted bun with veggies and chutney.", 49, "/images/menu/burger.jpg", false, 1],
  ["c5", "Tandoori Burger", "tandoori-burger", "Crispy veg patty burger finished with smoky tandoori mayo.", 59, "/images/menu/burger.jpg", false, 2],
  ["c5", "Cheese Aloo Tikki Burger", "cheese-aloo-tikki-burger", "Classic crispy aloo tikki burger topped with a melted cheese slice.", 69, "/images/menu/burger.jpg", true, 3],
  ["c5", "Tandoori Cheese Burger", "tandoori-cheese-burger", "Smoky tandoori dressing and melted cheese layered over a crispy patty.", 79, "/images/menu/burger.jpg", false, 4],
  ["c5", "Paneer Burger", "paneer-burger", "Made with fresh Amul Paneer patty, crisp veggies and house sauces.", 89, "/images/menu/burger.jpg", false, 5],
  ["c5", "Cheese Paneer Burger", "cheese-paneer-burger", "Loaded cheese & Amul Paneer burger — rich, filling and fresh.", 109, "/images/menu/burger.jpg", false, 6],

  // Frankie (5)
  ["c6", "Veg Frankie", "veg-frankie", "Classic street-style toasted roti roll stuffed with spiced veg and chutneys.", 49, "/images/menu/frankie.jpg", false, 1],
  ["c6", "Tandoori Frankie", "tandoori-frankie", "Loaded veg frankie finished with smoky tandoori dressing.", 69, "/images/menu/frankie.jpg", false, 2],
  ["c6", "Veg Cheese Frankie", "veg-cheese-frankie", "Classic veg frankie packed with melted cheese and tangy chutney.", 79, "/images/menu/frankie.jpg", false, 3],
  ["c6", "Tandoori Cheese Frankie", "tandoori-cheese-frankie", "Smoky tandoori veg frankie generously loaded with cheese.", 89, "/images/menu/frankie.jpg", false, 4],
  ["c6", "Cheese Paneer Frankie", "cheese-paneer-frankie", "Stuffed with Amul Paneer & melted cheese.", 99, "/images/menu/frankie.jpg", true, 5],

  // Shakes (7)
  ["c7", "Mango Shake", "mango-shake", "Thick, chilled mango milkshake — sweet and refreshing.", 59, "/images/menu/shakes.jpg", false, 1],
  ["c7", "Strawberry Shake", "strawberry-shake", "Creamy chilled strawberry shake.", 59, "/images/menu/shakes.jpg", false, 2],
  ["c7", "Blueberry Shake", "blueberry-shake", "Rich fruity blueberry thick shake.", 69, "/images/menu/shakes.jpg", false, 3],
  ["c7", "Hazelnut Shake", "hazelnut-shake", "Smooth roasted hazelnut thick shake.", 69, "/images/menu/shakes.jpg", false, 4],
  ["c7", "Chocolate Shake", "chocolate-shake", "Classic thick chocolate shake drizzled with cocoa syrup.", 79, "/images/storefront-2.png", false, 5],
  ["c7", "KitKat Shake", "kitkat-shake", "Blended KitKat wafer chocolate thick shake.", 79, "/images/storefront-2.png", false, 6],
  ["c7", "Oreo Shake", "oreo-shake", "Creamy cookies-and-cream Oreo thick shake.", 79, "/images/storefront-2.png", true, 7],

  // Combos (19)
  ["c8", "Combo 1 — 3 Vadapavs + Mexican Fries", "combo-1", "Cheese Butter + Schezwan + Achari Vadapav + Mexican Fries", 169, "/images/menu/vadapav-cheese-butter.jpg", false, 1],
  ["c8", "Combo 2 — 2 Vadapavs + Tandoori Fries", "combo-2", "Garlic + Cheese Butter Vadapav + Tandoori Fries", 149, "/images/menu/vadapav-cheese-butter.jpg", false, 2],
  ["c8", "Combo 3 — Cheese Butter Vadapav + Cheese Fries", "combo-3", "Cheese Butter Vadapav + Cheese Fries", 109, "/images/menu/vadapav-cheese-butter.jpg", false, 3],
  ["c8", "Combo 4 — Trio Vadapav Combo", "combo-4", "Mumbai + Cheese Butter + Tandoori Vadapav", 89, "/images/menu/vadapav-cheese-butter.jpg", false, 4],
  ["c8", "Combo 5 — Butter Vadapav + Regular Fries", "combo-5", "Butter Vadapav + Regular Fries", 69, "/images/menu/vadapav-cheese-butter.jpg", false, 5],
  ["c8", "Combo 6 — Butter + Garlic Vadapav", "combo-6", "Butter Vadapav + Garlic Vadapav", 49, "/images/menu/vadapav-cheese-butter.jpg", false, 6],
  ["c8", "Combo 7 — Pizza Mania + Veg Pizza + Regular Fries", "combo-7", "Pizza Mania + Veg. Pizza + Regular Fries", 229, "/images/menu/pizza.jpg", false, 7],
  ["c8", "Combo 8 — Pizza Mania + Regular Fries", "combo-8", "Pizza Mania + Regular Fries", 123, "/images/menu/pizza.jpg", false, 8],
  ["c8", "Combo 9 — Veg Pizza + Peri Peri Fries", "combo-9", "Veg. Pizza + Peri Peri Fries", 159, "/images/menu/pizza.jpg", false, 9],
  ["c8", "Combo 10 — Pizza Mania + Veg Pizza + Cheese Fries", "combo-10", "Pizza Mania + Veg. Pizza + Cheese Fries", 249, "/images/menu/pizza.jpg", false, 10],
  ["c8", "Combo 11 — Dabeli + Achari Vadapav + Regular Fries", "combo-11", "Regular Dabeli + Achari Vadapav + Regular Fries", 99, "/images/menu/dabeli.jpg", false, 11],
  ["c8", "Combo 12 — Cheese Dabeli + Peri Peri Fries", "combo-12", "Cheese Dabeli + Peri Peri Fries", 109, "/images/menu/dabeli.jpg", false, 12],
  ["c8", "Combo 13 — Aloo Tikki Burger + Veg Frankie + Salted Fries", "combo-13", "Aloo Tikki Burger + Veg Frankie + Salted Fries", 129, "/images/menu/frankie.jpg", false, 13],
  ["c8", "Combo 14 — Mango Shake + Veg Frankie + Regular Fries", "combo-14", "Mango Shake + Veg Frankie + Regular Fries", 139, "/images/menu/frankie.jpg", false, 14],
  ["c8", "Combo 15 — Cheese Paneer Frankie + Peri Peri Fries", "combo-15", "Cheese Paneer Frankie + Peri Peri Fries", 149, "/images/menu/frankie.jpg", false, 15],
  ["c8", "Combo 16 — Tandoori Cheese Burger + Veg Cheese Frankie + Peri Peri Fries", "combo-16", "Tandoori Cheese Burger + Veg Cheese Frankie + Peri Peri Fries", 199, "/images/menu/burger.jpg", false, 16],
  ["c8", "RAMA's Combo 17 — Burger, Pizza, Fries & Mango Shake", "combo-17", "Cheese Aloo Tikki Burger + Capsicum Onion Pizza + Regular Fries + Mango Shake", 249, "/images/menu/burger.jpg", true, 17],
  ["c8", "RAMA's Combo 18 — Mega Feast for Two", "combo-18", "Tandoori Cheese Burger + Pizza Mania + Veg Cheese Frankie + Regular Fries + Blueberry Shake", 319, "/images/menu/burger.jpg", false, 18],
  ["c8", "RAMA's Combo 19 — Group Party Combo", "combo-19", "2 Cheese Aloo Tikki Burgers + 1 Pizza Mania + 1 Veg Pizza + 2 Regular Fries + 2 Mango Shakes", 539, "/images/menu/burger.jpg", false, 19],
];

export const products: Product[] = seedProducts.map(
  ([categoryId, name, slug, description, price, image, isPopular, sortOrder], idx) => ({
    id: `p${idx + 1}`,
    categoryId,
    name,
    slug,
    description,
    price,
    image,
    isAvailable: true,
    isPopular,
    isArchived: false,
    isVeg: true,
    sortOrder,
  }),
);

export const categoryById = (id: string) => categories.find((c) => c.id === id);
export const popularProducts = products.filter((p) => p.isPopular && !p.isArchived);
export const launchStatus = {
  prices: "Live prices loaded from the Rama Vadapav counter menu board.",
};

export const galleryImages: GalleryImage[] = [
  { id: "g1", src: "/images/storefront-profile.png", alt: "Rama Vadapav storefront with its signboard and yellow seating", caption: "The counter", isVisible: true, sortOrder: 1 },
  { id: "g2", src: "/images/storefront-3.png", alt: "Yellow outdoor seating in front of the Rama Vadapav counter", caption: "Grab a seat", isVisible: true, sortOrder: 2 },
  { id: "g3", src: "/images/vadapav-brand.png", alt: "Illustrated vada pav with green chutney from the Rama Vadapav signboard", caption: "The classic", isVisible: true, sortOrder: 3 },
];

export const openingHours: OpeningHours[] = [
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
].map((day) => ({ day, open: "11:00 AM", close: "11:00 PM" }));

/** Clearly-labelled sample rows so the admin UI can be reviewed pre-launch. */
export const sampleEnquiries: FranchiseEnquiry[] = [
  { id: "e1", name: "Sample Enquiry 1", phone: "—", city: "To be replaced", message: "Sample message shown for UI review only.", status: "New", createdAt: "—" },
  { id: "e2", name: "Sample Enquiry 2", phone: "—", city: "To be replaced", message: "Sample message shown for UI review only.", status: "Contacted", createdAt: "—" },
];
