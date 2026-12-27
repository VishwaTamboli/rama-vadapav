/**
 * Hand-maintained mirror of supabase/migrations (no live DB in Milestone 3).
 * Regenerate against a real project with:
 *   npx supabase gen types typescript --project-id <ref> > src/lib/supabase/database.types.ts
 * then review the diff before committing.
 */

export interface AdminUserRow {
  id: string;
  auth_user_id: string | null;
  email: string;
  display_name: string | null;
  role: "admin" | "super_admin";
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface BusinessLocationRow {
  id: string;
  name: string;
  slug: string;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country: string;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  maps_embed_url: string | null;
  maps_url: string | null;
  is_head_office: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CategoryRow {
  id: string;
  location_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductRow {
  id: string;
  category_id: string;
  location_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  price: number | null;
  image_bucket: string;
  image_path: string | null;
  image_url: string | null;
  image_alt: string | null;
  is_veg: boolean;
  is_available: boolean;
  is_featured: boolean;
  is_archived: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface GalleryImageRow {
  id: string;
  location_id: string | null;
  bucket: string;
  storage_path: string | null;
  image_url: string | null;
  alt: string;
  caption: string | null;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export type EnquiryStatus = "new" | "contacted" | "qualified" | "closed";

export interface FranchiseEnquiryRow {
  id: string;
  location_id: string | null;
  name: string;
  phone: string;
  email: string | null;
  city: string | null;
  message: string | null;
  status: EnquiryStatus;
  source: string;
  created_at: string;
  updated_at: string;
}

export interface WebsiteSettingRow {
  id: string;
  location_id: string | null;
  setting_key: string;
  setting_value: unknown;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export type SocialPlatform = "instagram" | "facebook" | "youtube" | "x" | "linkedin";

export interface SocialLinkRow {
  id: string;
  location_id: string | null;
  platform: SocialPlatform;
  url: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SeoMetadataRow {
  id: string;
  location_id: string | null;
  page_path: string;
  title: string | null;
  description: string | null;
  open_graph_image_bucket: string;
  open_graph_image_path: string | null;
  no_index: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuditLogRow {
  id: string;
  actor_admin_id: string | null;
  actor_email: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  ip_address: string | null;
  created_at: string;
}

type Table<T> = {
  Row: T;
  Insert: Omit<T, "id" | "created_at" | "updated_at"> & { id?: string; created_at?: string; updated_at?: string };
  Update: Partial<Omit<T, "id" | "created_at">>;
  Relationships: [];
};

export interface Database {
  public: {
    Tables: {
      admin_users: Table<AdminUserRow>;
      business_locations: Table<BusinessLocationRow>;
      categories: Table<CategoryRow>;
      products: Table<ProductRow>;
      gallery_images: Table<GalleryImageRow>;
      franchise_enquiries: Table<FranchiseEnquiryRow>;
      website_settings: Table<WebsiteSettingRow>;
      social_links: Table<SocialLinkRow>;
      seo_metadata: Table<SeoMetadataRow>;
      audit_logs: {
        Row: AuditLogRow;
        Insert: Omit<AuditLogRow, "id" | "created_at"> & { id?: string };
        Update: Partial<Omit<AuditLogRow, "id" | "created_at">>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
