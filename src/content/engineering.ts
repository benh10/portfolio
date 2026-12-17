/**
 * Past engineering work (Ben Dec 17): one page per company (/roblox, /meta,
 * /oculus), all behind the NDA lock (src/nda.ts). Each page is a cover on the
 * company's color, then one silent looping demo per topic. The demos come
 * through the HD asset pipeline by id (scripts/assets/publish.py, with
 * "poster": "auto"), never as loose files in public/.
 *
 * Copy rules: Ben's words only, no internal codenames, colleague names or
 * internal metrics.
 */
import { asset, assetSrc } from "@/content/assets";

export type EngSection = {
  title: string;
  /** Asset id of the video; its poster is "<id>-poster". */
  video: string;
  /** Short grey line under the video, e.g. a stand-in warning. */
  note?: string;
  /** License credit for art in the video (e.g. CC BY). */
  credit?: { text: string; href?: string };
};

export type EngCompany = {
  slug: string;
  name: string;
  years: string;
  role: string;
  /** Cover field color and its text color (the deck covers). */
  color: string;
  ink: string;
  /** Role line opacity on the cover (deck: 55% white on Roblox). */
  roleOpacity?: number;
  sections: EngSection[];
};

export const ENG_COMPANIES: EngCompany[] = [
  {
    slug: "roblox",
    name: "Roblox",
    years: "2025–2026",
    role: "Senior Front End Engineer, Discovery UX",
    color: "#335FFF",
    ink: "#ffffff",
    roleOpacity: 0.55,
    sections: [
      {
        title: "Server-driven UI",
        video: "engineering/roblox/server-driven-ui",
        note: "Stand-in UI: the iPad and TV screens are placeholders, not the shipped layouts.",
      },
      {
        title: "Badges and events",
        video: "engineering/roblox/badges-events",
      },
      {
        title: "Home and game page videos",
        video: "engineering/roblox/home-game-videos",
      },
    ],
  },
  {
    slug: "meta",
    name: "Meta",
    years: "2021–2024",
    role: "Senior Front End Engineer, Messenger and Instagram web",
    // Inverse of Roblox (Ben Dec 16): white field, Meta blue type.
    color: "#ffffff",
    ink: "#0064E0",
    roleOpacity: 0.55,
    sections: [
      { title: "Safer DMs", video: "engineering/meta/safer-dms" },
      {
        title: "Encrypted chats, restored with a QR code",
        video: "engineering/meta/qr-restore",
      },
      { title: "Instagram web", video: "engineering/meta/instagram-web" },
    ],
  },
  {
    slug: "oculus",
    name: "Oculus",
    years: "2018–2021",
    role: "Front End Engineer",
    color: "#000000",
    ink: "#ffffff",
    roleOpacity: 0.5,
    sections: [
      {
        title: "Quill art in Oculus TV",
        video: "engineering/oculus/quill-adventurers",
        credit: {
          text: "Quill art: Adventurers at Rest by Nick Ladd (CC BY 4.0)",
          href: "https://sketchfab.com/3d-models/quill-adventurers-at-rest-ad346009f1654a968784d67acf52eac8",
        },
      },
      {
        title: "Immersive video",
        video: "engineering/oculus/venice-360",
      },
    ],
  },
];

export function engCompany(slug: string) {
  return ENG_COMPANIES.find((c) => c.slug === slug);
}

export function engVideo(id: string) {
  const v = asset(id);
  return { src: v.src, poster: assetSrc(`${id}-poster`), w: v.w, h: v.h };
}
