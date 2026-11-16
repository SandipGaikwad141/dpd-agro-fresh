import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'yigsufuqwmetuyjeglmy.supabase.co', // <-- Your Supabase URL
      },
    ],
  },
};

export default nextConfig;