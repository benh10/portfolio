/**
 * The four case studies, slide by slide, in the order of the Figma deck
 * (Ben_Portfolio → Portfolio Playground → "Case studies · assembled").
 *
 * Images are the deck's own slides exported at 2x from Figma and cropped:
 * - "box" slides: the 1760 x 904 content box inside the 80 / 64 margins
 * - "bleed" slides: the whole 1920 x 1080 slide, shown edge to edge (or,
 *   for slides on a coloured field, y 32-1000 so the footer band drops out)
 * - brief / before slides: just the hero image; their text is live HTML
 * Re-export from Figma when the deck changes.
 */

export type Img = { src: string; w: number; h: number; alt: string };

/** Scroll recording that plays inside a device screen on a box slide.
 *  Position and size are fractions of the box image. */
export type ScreenVideo = {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Corner radius as a fraction of the video's width. */
  radius?: number;
};

export type ProjectSlide =
  | { kind: "brief"; step: string; image: Img }
  | { kind: "concept"; step: string; name: string; text: string; image?: Img }
  | { kind: "before"; step: string; text: string; image: Img }
  | { kind: "box"; step: string; image: Img; videos?: ScreenVideo[] }
  | { kind: "bleed"; step: string; image: Img; dark?: boolean }
  /** The pieces of one slide, shown as a sideways carousel. */
  | { kind: "gallery"; step: string; images: Img[] };

export type Project = {
  slug: string;
  title: string;
  summary: string;
  /** Short one-liner for the home index. */
  blurb: string;
  slides: ProjectSlide[];
  /** The large preview on the home page's project list. */
  cover: Img;
  /** A working coded site, shown live in a phone frame after the slide
   *  with this step, with a button to open it full screen. */
  liveSite?: { src: string; afterStep: string; title: string };
};

const BOX = { w: 3520, h: 1808 };
const FULL = { w: 3840, h: 2160 };
const HERO = { w: 1446, h: 1808 };
/** A slide on a coloured field, less its footer band: shown edge to edge. */
const PANEL = { w: 3840, h: 1936 };

const img = (
  src: string,
  size: { w: number; h: number },
  alt: string,
): Img => ({
  src: `/work/${src}.webp`,
  ...size,
  alt,
});

// Device screens on the website slides, in Figma px on the 1760 x 904 box.
const BOX_W = 1760;
const BOX_H = 904;
const screen = (
  src: string,
  x: number,
  y: number,
  w: number,
  h: number,
  radius?: number,
): ScreenVideo => ({
  src: `/work/${src}.mp4`,
  x: (x - 80) / BOX_W,
  y: (y - 64) / BOX_H,
  w: w / BOX_W,
  h: h / BOX_H,
  radius,
});
const laptopScreen = (src: string) => screen(src, 216, 156, 1208, 692);
const phoneScreen = (src: string) => screen(src, 1476, 242, 328, 710, 0.12);

const g = (src: string, w: number, h: number, alt: string) =>
  img(src, { w, h }, alt);

// Seven sections per project, in the deck's order (Dec 12, 34-slide deck):
// Brief, Concept, Process, System, then the work, ending on a brand world.
export const PROJECTS: Project[] = [
  {
    slug: "soccer-fours",
    title: "Soccer Fours",
    blurb: "A new brand for a San Francisco 4v4 pickup soccer club.",
    summary:
      "Turning a San Francisco 4v4 pickup soccer nonprofit into a club people want to join.",
    liveSite: {
      src: "/sites/soccer-fours",
      afterStep: "Website + booking",
      title: "The Soccer Fours site, live",
    },
    cover: img(
      "soccer-fours/07-brand-world",
      FULL,
      "A street wall layered with Soccer Fours posters, flyers and lightbox signs",
    ),
    slides: [
      {
        kind: "brief",
        step: "Brief",
        image: img(
          "soccer-fours/01-brief",
          HERO,
          "Four players in coloured Soccer Fours bibs walking off a floodlit pitch at night",
        ),
      },
      {
        kind: "concept",
        step: "Concept",
        name: "Keep It Moving.",
        text: "Pickup soccer with the welcoming, no-ego vibe of the best dance floor. Work on your moves and let loose.",
      },
      {
        kind: "gallery",
        step: "Process",
        images: [
          g(
            "soccer-fours/03-process-1",
            1488,
            1580,
            "A pen storyboard for a set of Instagram stories",
          ),
          g(
            "soccer-fours/03-process-2",
            888,
            1576,
            "Story wireframe: Play like nobody’s watching",
          ),
          g(
            "soccer-fours/03-process-3",
            888,
            1576,
            "Story wireframe: stick-figure players, one hour of nonstop 4v4 under the lights",
          ),
        ],
      },
      {
        kind: "bleed",
        step: "System",
        image: img(
          "soccer-fours/04-system",
          PANEL,
          "The Soccer Fours logo, Pickup Soccer type and the blue, volt, orange, lilac and chalk palette on black",
        ),
      },
      {
        kind: "bleed",
        step: "Posters",
        image: img(
          "soccer-fours/05-poster-wall",
          FULL,
          "A brick wall pasted with a grid of Soccer Fours posters",
        ),
      },
      {
        kind: "gallery",
        step: "Website + booking",
        images: [
          g(
            "soccer-fours/06-website",
            1940,
            1044,
            "The new Soccer Fours website on a laptop: 4v4",
          ),
          g(
            "soccer-fours/06-booking-1",
            702,
            1448,
            "Booking on a phone: pick a night, Monday or Wednesday 7PM",
          ),
          g(
            "soccer-fours/06-booking-2",
            702,
            1448,
            "Booking confirmed on a phone: See you Monday",
          ),
        ],
      },
      {
        kind: "bleed",
        step: "Brand world",
        image: img(
          "soccer-fours/07-brand-world",
          FULL,
          "A street wall layered with Soccer Fours posters, flyers and lightbox signs",
        ),
      },
    ],
  },
  {
    slug: "keen",
    title: "Keen",
    blurb: "Packaging and a website for Melbourne dog treats.",
    summary:
      "Launching human-grade Melbourne dog treats with packaging and a website that stand out on the shelf.",
    cover: img(
      "keen/brand-world",
      FULL,
      "Three Keen biscuit pouches, a kraft box and bowls of bone biscuits, top down",
    ),
    slides: [
      {
        kind: "brief",
        step: "Brief",
        image: img(
          "keen/01-brief",
          HERO,
          "Orange Keen Duck Confit & Caviar treat pouch, front and back",
        ),
      },
      {
        kind: "concept",
        step: "Concept",
        name: "The Beg Face.",
        text: "The look every dog pulls the second it hears the bag. Treats this good make even a well-behaved dog lose its manners.",
      },
      {
        kind: "gallery",
        step: "Process",
        images: [
          g(
            "keen/03-process-1",
            2410,
            1808,
            "Marker sketches of two Keen pouch layouts",
          ),
          g("keen/03-process-2", 940, 774, "An early Keen pouch"),
          g(
            "keen/03-process-3",
            940,
            986,
            "A later Keen pouch with the dog peeking over the window",
          ),
        ],
      },
      {
        kind: "box",
        step: "System",
        image: img(
          "keen/04-system",
          BOX,
          "The Keen wordmark on orange above three dog illustrations",
        ),
      },
      {
        kind: "gallery",
        step: "Flavours + packaging",
        images: [
          g(
            "keen/05-box",
            1320,
            880,
            "A taped Keen shipping box: the good stuff",
          ),
          g(
            "keen/05-chicken",
            1320,
            880,
            "Yellow Turmeric Chicken & Pumpkin pouch",
          ),
          g("keen/05-pbj", 1320, 880, "Pink Peanut Butter & Jelly pouch"),
          g("keen/05-duck", 1320, 880, "Orange Duck Confit & Caviar pouch"),
        ],
      },
      {
        kind: "box",
        step: "Website",
        image: img(
          "keen/04-website",
          BOX,
          "The Keen website on a laptop and a phone",
        ),
        videos: [
          laptopScreen("keen/04-website-desktop"),
          phoneScreen("keen/04-website-phone"),
        ],
      },
      {
        kind: "bleed",
        step: "Brand world",
        image: img(
          "keen/brand-world",
          FULL,
          "Three Keen biscuit pouches, a kraft box and bowls of bone biscuits, top down",
        ),
      },
    ],
  },
  {
    slug: "spil-expo",
    title: "SPIL Gaming Expo",
    blurb: "An identity for a new Copenhagen gaming expo.",
    summary:
      "Giving a brand-new Copenhagen gaming expo an identity people notice.",
    cover: img(
      "spil-expo/cover-simple",
      { w: 1920, h: 1080 },
      "A Player lanyard badge, a loose pin and a Collect all six pin card on SPIL blue",
    ),
    slides: [
      {
        kind: "brief",
        step: "Brief",
        image: img(
          "spil-expo/01-brief",
          HERO,
          "A Find the Fun banner on a building in Copenhagen",
        ),
      },
      {
        kind: "concept",
        step: "Concept",
        name: "Escape to Play.",
        text: "Take the shapes of games, like asteroids, skill trees and maps, and rebuild them by hand in neon tape.",
      },
      {
        kind: "gallery",
        step: "Process",
        images: [
          g(
            "spil-expo/03-process-1",
            868,
            1190,
            "Poster iteration: Ready Set Play",
          ),
          g(
            "spil-expo/03-process-2",
            876,
            1190,
            "Poster iteration: High Score",
          ),
          g(
            "spil-expo/03-process-3",
            1680,
            1190,
            "Poster iterations: Connect IRL and Escape to Play",
          ),
        ],
      },
      {
        kind: "box",
        step: "System",
        image: img(
          "spil-expo/04-system",
          BOX,
          "Escape to Play type, the SPIL logo and the green, blue, red and yellow palette",
        ),
      },
      {
        kind: "bleed",
        step: "Posters",
        image: img(
          "spil-expo/04-posters",
          FULL,
          "A wall of Escape to Play posters with a person walking past",
        ),
      },
      {
        kind: "gallery",
        step: "Wayfinding + main stage",
        images: [
          g(
            "spil-expo/06-wayfinding",
            1736,
            1158,
            "A dark expo hall with Main Stage signs and coloured floor lines",
          ),
          g(
            "spil-expo/06-main-stage",
            1736,
            1158,
            "A speaker card for Sofie Larsen on the main stage screen",
          ),
        ],
      },
      {
        kind: "bleed",
        step: "Brand world",
        image: img(
          "spil-expo/11-brand-world",
          FULL,
          "A phone pass, lanyard badges and a Collect all six pin card on SPIL blue",
        ),
      },
    ],
  },
  {
    slug: "positive-space",
    title: "Positive Space",
    blurb: "A brand and booking app for Sheffield creatives.",
    summary:
      "Turning Sheffield’s empty buildings into homes for local creatives, with a brand and booking app.",
    cover: img(
      "positive-space/07-welcome-kit",
      FULL,
      "The Positive Space welcome kit booklet with a key on a yellow background",
    ),
    slides: [
      {
        kind: "brief",
        step: "Brief",
        image: img(
          "positive-space/01-brief",
          HERO,
          "One hand passing a brass key on a heart keyring to another",
        ),
      },
      {
        kind: "concept",
        step: "Concept",
        name: "Fill in the Blank.",
        text: "Every empty building is a blank waiting to be filled. Owners provide the space, creatives supply the idea, and the city gets to see what comes next.",
      },
      {
        kind: "box",
        step: "Process",
        image: img(
          "positive-space/03-process",
          BOX,
          "Pen sketches, early posters (Exhibit it, Sell it, Teach it, Host it) and app wireframes",
        ),
      },
      {
        kind: "box",
        step: "System",
        image: img(
          "positive-space/04-system",
          BOX,
          "The +space logo on plum, six line icons and the neutral, plum and yellow palette",
        ),
      },
      {
        kind: "gallery",
        step: "Campaign",
        images: [
          g(
            "positive-space/05-campaign-1",
            1736,
            1158,
            "A street wall of purple and yellow Positive Space posters",
          ),
          g(
            "positive-space/05-campaign-2",
            1736,
            1158,
            "A street hoarding: A table for six, this Saturday",
          ),
        ],
      },
      {
        kind: "bleed",
        step: "App",
        image: img(
          "positive-space/06-app",
          FULL,
          "Six screens of the Positive Space booking app on a plum background",
        ),
        dark: true,
      },
      {
        kind: "bleed",
        step: "Welcome kit",
        image: img(
          "positive-space/07-welcome-kit",
          FULL,
          "The welcome kit booklet, Come in. Make it yours., with a key on a yellow background",
        ),
      },
    ],
  },
];
