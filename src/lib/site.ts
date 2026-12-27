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
  address: "Shop no -4, Sun Avenue, Ambe School Rd, Shakti Nagar, Manjalpur",
  city: "Vadodara, Gujarat 390011, India",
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
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3692.1!2d73.1817689!3d22.264793!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395fc70064273b07%3A0x68aa7d1dcc3de53!2sRAMA%20VADAPAV!5e0!3m2!1sen!2sin!4v1700000000000",
  mapsUrl:
    "https://www.google.com/maps/place/RAMA+VADAPAV/@22.2646383,73.1817301,118m/data=!3m1!1e3!4m6!3m5!1s0x395fc70064273b07:0x68aa7d1dcc3de53!8m2!3d22.264793!4d73.1817689!16s%2Fg%2F11z9qjf3_q?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D",
} as const;

export const CONTACT_PLACEHOLDER = "To be updated";
