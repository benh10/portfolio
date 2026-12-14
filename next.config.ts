import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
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
