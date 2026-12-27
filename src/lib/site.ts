/**
 * Single source of truth for public site settings (header, footer, contact).
 * Instagram below is the official profile. Other values are placeholders
 * until the owner confirms them; DB-backed equivalents live in the
 * Supabase `website_settings` / `social_links` tables (see supabase/).
 */
export const site = {
  name: "Rama Vadapav",
  tagline: "Mumbai's original street-food favourite",
  // TODO(owner): confirm address, phone, WhatsApp, email and opening hours.
  address: "Address to be updated",
  city: "Mumbai",
  phone: null as string | null,
  whatsapp: null as string | null,
  email: null as string | null,
  // Platform homepages until the owner's store/profile URLs are confirmed.
  zomatoUrl: "https://www.zomato.com/",
  swiggyUrl: "https://www.swiggy.com/",
  instagramUrl: "https://www.instagram.com/ramavadapav/",
  facebookUrl: "https://www.facebook.com/",
  youtubeUrl: "https://www.youtube.com/",
  googleMapsEmbed:
    "https://www.google.com/maps?q=Mumbai,+Maharashtra&output=embed",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Mumbai",
} as const;

export const CONTACT_PLACEHOLDER = "To be updated";
