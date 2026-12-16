/**
 * Site images and videos by asset id (e.g. "keen/jolt"), from the shared HD
 * pipeline (Ben, Dec 16). assets.json is written by scripts/assets/publish.py:
 * never edit it by hand. Each file name carries a content hash, so a changed
 * image always gets a new URL and no cache can show the old one.
 */
import ASSETS from "./assets.json";

export type Asset = { src: string; w?: number; h?: number };

const MAP: Record<string, Asset> = ASSETS;

export function asset(id: string): Asset {
  const a = MAP[id];
  if (!a)
    throw new Error(
      `No asset "${id}" in src/content/assets.json: publish it with scripts/assets/publish.py`,
    );
  return a;
}

export const assetSrc = (id: string) => asset(id).src;
