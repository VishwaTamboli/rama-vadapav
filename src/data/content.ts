import type { Category, FranchiseEnquiry, GalleryImage, OpeningHours, Product } from "@/lib/types";

/**
 * PLACEHOLDER content for the frontend milestones (UI only, no backend).
 * Names/photos are temporary stand-ins unless noted. No prices, contact
 * details, reviews, hours or business facts are invented — null / "to be
 * updated" marks where the owner must confirm real values.
 *
 * Image sources:
 * - Real owner assets (from the project `Images/` folder + logo):
 *   brand-signboard.png, storefront-profile.png, vadapav-brand.png
 *   (crop of the signboard illustration), storefront-2/-3.png, logo.jpg.
 * - Menu items without owner photography yet (Pizza, Dabeli, Burgers,
 *   Fries, Shakes…) use Unsplash stock placeholders — swap for real dish
 *   photos in `public/images/` before launch, same filenames pattern.
 */

const img = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

export const categories: Category[] = [
  { id: "c1", name: "Vadapav", slug: "vadapav", description: "The classics — spiced potato fritter, chutneys and soft pav.", sortOrder: 1, isActive: true },
  { id: "c2", name: "Pizza", slug: "pizza", description: "Personal pizzas straight from the counter oven. (Placeholder photos & menu details TBC.)", sortOrder: 2, isActive: true },
  { id: "c3", name: "Dabeli", slug: "dabeli", description: "Kutchi-style dabeli with sweet-spicy filling, pomegranate and sev. Details TBC.", sortOrder: 3, isActive: true },
  { id: "c4", name: "Burgers", slug: "burgers", description: "Street-style veg burgers, crispy and loaded. Details TBC.", sortOrder: 4, isActive: true },
  { id: "c5", name: "Fries & Snacks", slug: "fries-snacks", description: "Fries, samosa and combos made for sharing (or not).", sortOrder: 5, isActive: true },
  { id: "c6", name: "Shakes & Beverages", slug: "shakes-beverages", description: "Shakes, cold coffee and chai to cool the spice down.", sortOrder: 6, isActive: true },
];

export const products: Product[] = [
  {
    id: "p1", categoryId: "c1", name: "Classic Vada Pav", slug: "classic-vada-pav",
    description: "Golden spiced potato vada in a soft pav with dry garlic chutney and a fried green chilli — the Mumbai original.",
    price: null, image: "/images/vadapav-brand.png",
    isAvailable: true, isPopular: true, isArchived: false, isVeg: true, sortOrder: 1,
  },
  {
    id: "p2", categoryId: "c1", name: "Masala Vada Pav", slug: "masala-vada-pav",
    description: "Our classic vada pav layered with extra masala spicing for those who like it bold.",
    price: null, image: img("photo-1550547660-d9450f859349"),
    isAvailable: true, isPopular: true, isArchived: false, isVeg: true, sortOrder: 2,
  },
  {
    id: "p3", categoryId: "c2", name: "Cheese Pizza (Personal)", slug: "cheese-pizza",
    description: "A personal-sized pizza with a rich tomato base and generous cheese. Placeholder photo — real shot coming soon.",
    price: null, image: img("photo-1513104890138-7c749659a591"),
    isAvailable: true, isPopular: true, isArchived: false, isVeg: true, sortOrder: 1,
  },
  {
    id: "p4", categoryId: "c3", name: "Kutchi Dabeli", slug: "kutchi-dabeli",
    description: "Sweet-spicy potato filling in a soft roll with pomegranate, masala peanuts and sev. Placeholder photo — real shot coming soon.",
    price: null, image: img("photo-1528735602780-2552fd46c7af"),
    isAvailable: true, isPopular: false, isArchived: false, isVeg: true, sortOrder: 1,
  },
  {
    id: "p5", categoryId: "c4", name: "Veg Burger", slug: "veg-burger",
    description: "Crispy veg patty burger with house chutneys and crunchy veg. Placeholder photo — real shot coming soon.",
    price: null, image: img("photo-1568901346375-23c9450c58cd"),
    isAvailable: true, isPopular: true, isArchived: false, isVeg: true, sortOrder: 1,
  },
  {
    id: "p6", categoryId: "c5", name: "Peri Peri Fries", slug: "peri-peri-fries",
    description: "Crispy fries dusted with peri peri seasoning. Addictive from the first bite.",
    price: null, image: img("photo-1541592106381-b31e9677c0e5"),
    isAvailable: true, isPopular: true, isArchived: false, isVeg: true, sortOrder: 1,
  },
  {
    id: "p7", categoryId: "c5", name: "Samosa Plate", slug: "samosa-plate",
    description: "Flaky, golden samosas served with tangy chutney. Placeholder photo — real shot coming soon.",
    price: null, image: img("photo-1601050690597-df0568f70950"),
    isAvailable: true, isPopular: false, isArchived: false, isVeg: true, sortOrder: 2,
  },
  {
    id: "p8", categoryId: "c5", name: "Vadapav Combo", slug: "vadapav-combo",
    description: "A vada pav paired with fries and a drink. The easiest way to order lunch.",
    price: null, image: img("photo-1573080496219-bb080dd4f877"),
    isAvailable: false, isPopular: false, isArchived: false, isVeg: true, sortOrder: 3,
  },
  {
    id: "p9", categoryId: "c6", name: "Thick Shake", slug: "thick-shake",
    description: "Chilled, thick shakes — the perfect cool-down after a spicy vada pav. Flavours TBC. Placeholder photo.",
    price: null, image: "/images/storefront-2.png",
    isAvailable: true, isPopular: true, isArchived: false, isVeg: true, sortOrder: 1,
  },
  {
    id: "p10", categoryId: "c6", name: "Cutting Chai", slug: "cutting-chai",
    description: "Strong, spiced Mumbai-style chai — the perfect partner for a spicy vada pav.",
    price: null, image: img("photo-1571934811356-5cc061b6821f"),
    isAvailable: true, isPopular: false, isArchived: false, isVeg: true, sortOrder: 2,
  },
  {
    id: "p11", categoryId: "c6", name: "Cold Coffee", slug: "cold-coffee",
    description: "Blended cold coffee — smooth, chilled and not too sweet. Placeholder photo — real shot coming soon.",
    price: null, image: img("photo-1461023058943-07fcbe16d735"),
    isAvailable: true, isPopular: false, isArchived: false, isVeg: true, sortOrder: 3,
  },
  {
    id: "p12", categoryId: "c1", name: "Cheese Vada Pav", slug: "cheese-vada-pav",
    description: "Classic vada pav with a melty cheese slice — a modern twist on a street-food icon. Placeholder photo.",
    price: null, image: img("photo-1553979459-d2229ba7433b"),
    isAvailable: true, isPopular: false, isArchived: false, isVeg: true, sortOrder: 3,
  },
];

export const categoryById = (id: string) => categories.find((c) => c.id === id);
export const popularProducts = products.filter((p) => p.isPopular && !p.isArchived);
export const launchStatus = {
  prices: "Menu prices to be confirmed by the owner and added via the admin dashboard.",
};

export const galleryImages: GalleryImage[] = [
  { id: "g1", src: "/images/storefront-profile.png", alt: "Rama Vadapav storefront with its signboard and yellow seating", caption: "The counter", isVisible: true, sortOrder: 1 },
  { id: "g2", src: "/images/storefront-3.png", alt: "Yellow outdoor seating in front of the Rama Vadapav counter", caption: "Grab a seat", isVisible: true, sortOrder: 2 },
  { id: "g3", src: "/images/vadapav-brand.png", alt: "Illustrated vada pav with green chutney from the Rama Vadapav signboard", caption: "The classic", isVisible: true, sortOrder: 3 },
];

export const openingHours: OpeningHours[] = [
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
].map((day) => ({ day, open: null, close: null }));

/** Clearly-labelled sample rows so the admin UI can be reviewed pre-launch. */
export const sampleEnquiries: FranchiseEnquiry[] = [
  { id: "e1", name: "Sample Enquiry 1", phone: "—", city: "To be replaced", message: "Sample message shown for UI review only.", status: "New", createdAt: "—" },
  { id: "e2", name: "Sample Enquiry 2", phone: "—", city: "To be replaced", message: "Sample message shown for UI review only.", status: "Contacted", createdAt: "—" },
];
