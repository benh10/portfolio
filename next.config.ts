import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // SoccerFours coded site: a self-contained static page in
  // public/sites/soccer-fours, served at a clean URL (no layout, no globals).
  async rewrites() {
    return [
      { source: "/sites/soccer-fours", destination: "/sites/soccer-fours/index.html" },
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
