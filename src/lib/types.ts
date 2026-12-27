/** Types mirror the planned Supabase tables (products, categories, gallery_images, franchise_enquiries). */

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Product {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  description: string;
  /** Null until the owner confirms real prices — never invented. */
  price: number | null;
  image: string;
  isAvailable: boolean;
  isPopular: boolean;
  isArchived: boolean;
  isVeg: boolean;
  sortOrder: number;
}

export interface GalleryImage {
  id: string;
  src: string;
  alt: string;
  caption: string;
  isVisible: boolean;
  sortOrder: number;
}

export interface FranchiseEnquiry {
  id: string;
  name: string;
  phone: string;
  city: string;
  message: string;
  status: "New" | "Contacted" | "Qualified" | "Closed";
  createdAt: string;
}

export interface OpeningHours {
  day: string;
  open: string | null; // null = to be confirmed by owner
  close: string | null;
}
