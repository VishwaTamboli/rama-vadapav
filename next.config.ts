import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      // Supabase Storage public URLs: https://<ref>.supabase.co/storage/v1/object/public/<bucket>/...
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
};

export default nextConfig;
