import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Ben Dec 16: images looked soft. Next re-encodes every image at quality 75
  // by default; allow only 90 so every <Image> snaps to it.
  images: {
    qualities: [90],
  },
  // Coded project sites (Soccer Fours, Keen): self-contained static pages in
  // public/sites/<name>, served at a clean URL (no layout, no globals).
  async rewrites() {
    return [
      { source: "/sites/soccer-fours", destination: "/sites/soccer-fours/index.html" },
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
