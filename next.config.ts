import type { NextConfig } from "next";
import ASSETS from "./src/content/assets.json";
import LEGACY from "./src/content/assets-legacy.json";

// Old image/video URLs (pre-pipeline -vN names and replaced hashed files)
// keep working for tabs and caches opened before a deploy: each one serves
// the asset's CURRENT file. publish.py adds a line to assets-legacy.json
// whenever it replaces a file (Ben Dec 16: open tabs showed empty panels).
const assetSrc: Record<string, { src: string }> = ASSETS;
const legacyRewrites = Object.entries(LEGACY as Record<string, string>)
  .filter(([, id]) => assetSrc[id])
  .map(([source, id]) => ({ source, destination: assetSrc[id].src }));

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
  // About + Contact became one Connect page (Ben Dec 16); old links still work
  // (a #contact fragment carries over the redirect).
  async redirects() {
    return [
      { source: "/about", destination: "/contact", permanent: true },
      // Connect was renamed Contact (Ben Dec 17).
      { source: "/connect", destination: "/contact", permanent: true },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/sites/soccer-fours",
        destination: "/sites/soccer-fours/index.html",
      },
      { source: "/sites/keen", destination: "/sites/keen/index.html" },
      ...legacyRewrites,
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
