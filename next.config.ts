import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Sharp, light images (Ben Dec 16): AVIF first (about half the bytes of
  // WebP at the same look), WebP fallback, one high quality for every image,
  // sizes up to 3840 so retina screens get full detail, long CDN cache
  // (every changed image gets a new file name anyway).
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [90],
    deviceSizes: [640, 828, 1080, 1280, 1600, 1920, 2560, 3840],
    minimumCacheTTL: 2678400,
  },
  // Coded project sites (Soccer Fours, Keen): self-contained static pages in
  // public/sites/<name>, served at a clean URL (no layout, no globals).
  async rewrites() {
    return [
      {
        source: "/sites/soccer-fours",
        destination: "/sites/soccer-fours/index.html",
      },
      { source: "/sites/keen", destination: "/sites/keen/index.html" },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
