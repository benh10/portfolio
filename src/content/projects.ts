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
  | { kind: "concept"; step: string; name: string; text: string }
  | { kind: "before"; step: string; text: string; image: Img }
  | { kind: "box"; step: string; image: Img; videos?: ScreenVideo[]; carousel?: string }
  | { kind: "bleed"; step: string; image: Img; dark?: boolean; carousel?: string };
// Consecutive slides with the same `carousel` key share one carousel.

export type Project = {
  slug: string;
  title: string;
  summary: string;
  slides: ProjectSlide[];
  /** A working coded site, shown live in a phone frame after the slide
   *  with this step, with a button to open it full screen. */
  liveSite?: { src: string; afterStep: string; title: string };
};

const BOX = { w: 3520, h: 1808 };
const FULL = { w: 3840, h: 2160 };
const HERO = { w: 1446, h: 1808 };
/** A slide on a coloured field, less its footer band: shown edge to edge. */
const PANEL = { w: 3840, h: 1936 };

const img = (src: string, size: { w: number; h: number }, alt: string): Img => ({
  src: `/work/${src}.webp`,
  ...size,
  alt,
});

// Device screens on the website slides, in Figma px on the 1760 x 904 box.
const BOX_W = 1760;
const BOX_H = 904;
const screen = (src: string, x: number, y: number, w: number, h: number, radius?: number): ScreenVideo => ({
  src: `/work/${src}.mp4`,
  x: (x - 80) / BOX_W,
  y: (y - 64) / BOX_H,
  w: w / BOX_W,
  h: h / BOX_H,
  radius,
});
const laptopScreen = (src: string) => screen(src, 216, 156, 1208, 692);
const phoneScreen = (src: string) => screen(src, 1476, 242, 328, 710, 0.12);

export const PROJECTS: Project[] = [
  {
    slug: "soccer-fours",
    title: "Soccer Fours",
    summary:
      "Turning a San Francisco 4v4 pickup soccer nonprofit into a club people want to join.",
    liveSite: {
      src: "/sites/soccer-fours",
      afterStep: "Website",
      title: "The Soccer Fours site, live",
    },
    slides: [
      {
        kind: "brief",
        step: "Brief",
        image: img("soccer-fours/01-brief", HERO, "Four players in coloured Soccer Fours bibs walking off a floodlit pitch at night"),
      },
      {
        kind: "before",
        step: "Before",
        text: "The old site: one long page of text and a hexagon logo.",
        image: img("soccer-fours/02-before", { w: 1638, h: 1808 }, "Screenshot of the old Soccer Fours website, a long page of text"),
      },
      {
        kind: "concept",
        step: "Concept",
        name: "Keep It Moving.",
        text: "Pickup soccer with the welcoming, no-ego vibe of the best dance floor. Work on your moves and let loose.",
      },
      {
        kind: "box",
        step: "Inspiration",
        carousel: "story",
        image: img("soccer-fours/03b-inspiration", BOX, "Inspiration: a Sweat tour poster, a Nike Vamos poster and an overhead shot of a small-sided game"),
      },
      {
        kind: "box",
        step: "Story wireframes",
        carousel: "story",
        image: img("soccer-fours/03c-story-wireframes", BOX, "Four Instagram story wireframes: Bib on ball in, a pitch diagram, No score no keeper no drama, and Mondays @7pm"),
      },
      {
        kind: "box",
        step: "Process",
        image: img("soccer-fours/04-process", BOX, "Story sketches and two early poster directions"),
      },
      {
        kind: "bleed",
        step: "Logo",
        carousel: "brand",
        image: img("soccer-fours/05-logo", PANEL, "The Soccer Fours wordmark on electric blue"),
      },
      {
        kind: "bleed",
        step: "Colour + type",
        carousel: "brand",
        image: img("soccer-fours/06-colour-type", PANEL, "Pickup Soccer set in the condensed headline face, with blue, volt, orange, lilac and chalk swatches"),
      },
      {
        kind: "bleed",
        step: "Posters",
        image: img("soccer-fours/05-poster-wall", FULL, "A brick wall pasted with a grid of Soccer Fours posters"),
      },
      {
        kind: "box",
        step: "Lightbox",
        image: img("soccer-fours/06-lightbox", BOX, "A man walks past a 4v4 Pickup Soccer lightbox on a tiled wall"),
      },
      {
        kind: "box",
        step: "Stories",
        carousel: "stories",
        image: img("soccer-fours/07-stories", BOX, "Three Instagram stories: 4v4 Mon + Wed 7PM, No keeper no score just vibes, Move your body"),
      },
      {
        kind: "box",
        step: "Stories",
        carousel: "stories",
        image: img("soccer-fours/08-stories-2", BOX, "Three more Instagram stories: 2x a week, Grab a bib $12 per session, and a Soccer Fours sign-off over players on the pitch"),
      },
      {
        kind: "box",
        step: "Website",
        image: img("soccer-fours/09-website", BOX, "The new Soccer Fours website on a laptop and a phone"),
        videos: [
          laptopScreen("soccer-fours/09-website-desktop"),
          phoneScreen("soccer-fours/09-website-phone"),
        ],
      },
      {
        kind: "box",
        step: "Booking flow",
        image: img("soccer-fours/10-booking", BOX, "Six phone screens of the booking flow, from Grab a bib story to booking, payment, confirmation and a game day reminder"),
      },
      {
        kind: "box",
        step: "Playlists",
        image: img("soccer-fours/11-playlists", BOX, "Three Spotify playlists: Warm Up, Game On and Cool Down"),
      },
      {
        kind: "bleed",
        step: "Brand world",
        image: img("soccer-fours/12-brand-world", FULL, "A graffiti wall layered with Soccer Fours posters"),
      },
    ],
  },
  {
    slug: "keen",
    title: "Keen",
    summary:
      "Launching human-grade Melbourne dog treats with packaging and a website that stand out on the shelf.",
    slides: [
      {
        kind: "brief",
        step: "Brief",
        image: img("keen/01-brief", HERO, "Orange Keen Duck Confit & Caviar treat pouch, front and back"),
      },
      {
        kind: "concept",
        step: "Concept",
        name: "The Beg Face.",
        text: "The look every dog pulls the second it hears the bag. Treats this good make even a well-behaved dog lose its manners.",
      },
      {
        kind: "box",
        step: "Inspiration",
        image: img("keen/02b-inspiration", BOX, "Inspiration: a sheet of rubber-hose cartoon characters and a bright green Snuggle Up Strips ad"),
      },
      {
        kind: "bleed",
        step: "Process",
        carousel: "process",
        image: img("keen/03-process", FULL, "Hand-drawn pouch layout sketches in marker"),
      },
      {
        kind: "box",
        step: "Iterations",
        carousel: "process",
        image: img("keen/03b-iterations", BOX, "Three iterations of the Keen pouch, from early layout to the final Duck Confit design"),
      },
      {
        kind: "bleed",
        step: "Logo",
        carousel: "brand",
        image: img("keen/04-logo", PANEL, "The bubbly Keen wordmark on orange"),
      },
      {
        kind: "bleed",
        step: "Illustrations",
        carousel: "brand",
        image: img("keen/05-illustrations", PANEL, "Three dog illustrations: sitting good, the beg face, and leaping for a treat"),
      },
      {
        kind: "box",
        step: "Flavours",
        image: img("keen/06-flavours", BOX, "All three flavour pouches: Turmeric Chicken & Pumpkin, PB&J and Duck Confit"),
      },
      {
        kind: "bleed",
        step: "Packaging",
        image: img("keen/07-box", FULL, "A taped Keen shipping box: Baked dog biscuits, the good stuff"),
      },
      {
        kind: "box",
        step: "Website",
        image: img("keen/04-website", BOX, "The Keen website on a laptop and a phone"),
        videos: [laptopScreen("keen/04-website-desktop"), phoneScreen("keen/04-website-phone")],
      },
      {
        kind: "bleed",
        step: "Brand world",
        image: img("keen/06-bowls", FULL, "Two orange Keen dog bowls"),
      },
    ],
  },
  {
    slug: "spil-expo",
    title: "SPIL Expo",
    summary: "Giving a brand-new Copenhagen gaming expo an identity people notice.",
    slides: [
      {
        kind: "brief",
        step: "Brief",
        image: img("spil-expo/01-brief", HERO, "A Find the Fun banner on a building in Copenhagen"),
      },
      {
        kind: "concept",
        step: "Concept",
        name: "Escape to Play.",
        text: "Take the shapes of games, like asteroids, skill trees and maps, and rebuild them by hand in neon tape.",
      },
      {
        kind: "box",
        step: "Inspiration",
        image: img("spil-expo/02b-inspiration", BOX, "Inspiration: Read This typographic poster, a Sundance Film Festival poster and a Freiburg festival poster"),
      },
      {
        kind: "box",
        step: "Process",
        carousel: "process",
        image: img("spil-expo/03-process", { w: 3680, h: 1936 }, "Three poster directions: Ready Set Play, High Score and Go Beyond"),
      },
      {
        kind: "box",
        step: "Iterations",
        carousel: "process",
        image: img("spil-expo/03b-iterations", BOX, "Poster iterations: Connect IRL, Escape to Play and Find the Fun, with maze and network line art"),
      },
      {
        kind: "bleed",
        step: "Logo",
        carousel: "brand",
        image: img("spil-expo/04-logo", PANEL, "The SPIL wordmark in white on green"),
      },
      {
        kind: "bleed",
        step: "Colour + type",
        carousel: "brand",
        image: img("spil-expo/05-colour-type", PANEL, "The Escape to Play lockup with green, blue, red and yellow swatches"),
      },
      {
        kind: "bleed",
        step: "Posters",
        image: img("spil-expo/04-posters", FULL, "A wall of Escape to Play posters with a person walking past"),
      },
      {
        kind: "box",
        step: "Arrival",
        image: img("spil-expo/05-arrival", BOX, "A phone ticket and lanyard badges for players, exhibitors and press"),
      },
      {
        kind: "bleed",
        step: "Wayfinding",
        image: img("spil-expo/06-wayfinding", FULL, "A dark expo hall with Main Stage signs and coloured floor lines"),
        dark: true,
      },
      {
        kind: "bleed",
        step: "Main stage",
        image: img("spil-expo/08-main-stage", FULL, "A speaker card for Sofie Larsen on the main stage screen"),
        dark: true,
      },
      {
        kind: "box",
        step: "Merch",
        image: img("spil-expo/07-merch", BOX, "All-over print tees and a Find the Fun tote"),
      },
      {
        kind: "bleed",
        step: "Brand world",
        image: img("spil-expo/11-brand-world", FULL, "A phone pass, lanyard badges and a Collect all six pin card on SPIL blue"),
      },
    ],
  },
  {
    slug: "positive-space",
    title: "Positive Space",
    summary:
      "Turning Sheffield’s empty buildings into homes for local creatives, with a brand and booking app.",
    slides: [
      {
        kind: "brief",
        step: "Brief",
        image: img("positive-space/01-brief", HERO, "One hand passing a brass key on a heart keyring to another"),
      },
      {
        kind: "concept",
        step: "Concept",
        name: "Fill in the Blank.",
        text: "Every empty building is a blank waiting to be filled. Owners provide the space, creatives supply the idea, and the city gets to see what comes next.",
      },
      {
        kind: "box",
        step: "Inspiration",
        carousel: "story",
        image: img("positive-space/02b-inspiration", BOX, "Inspiration: a bold Joy poster, a round window framing flowers and yellow cut-out figures on a street"),
      },
      {
        kind: "box",
        step: "Sketches",
        carousel: "story",
        image: img("positive-space/02c-sketches", BOX, "Three pages of pen sketches exploring the Positive Space idea and layouts"),
      },
      {
        kind: "box",
        step: "Early direction",
        carousel: "story",
        image: img("positive-space/02d-early-direction", BOX, "Early direction: Exhibit it, Sell it, Teach it, Host it, with empty shops relabelled as studios and supper clubs"),
      },
      {
        kind: "box",
        step: "Process",
        image: img("positive-space/03-process", BOX, "Wireframes of the booking app"),
      },
      {
        kind: "bleed",
        step: "Logo",
        carousel: "brand",
        image: img("positive-space/04-logo", PANEL, "The +space wordmark in cream on plum"),
      },
      {
        kind: "bleed",
        step: "Colour + icons",
        carousel: "brand",
        image: img("positive-space/05-colour-icons", PANEL, "Six line spot icons above the colour split: 75% neutral, 20% plum, 5% yellow"),
      },
      {
        kind: "box",
        step: "Campaign",
        image: img("positive-space/04-campaign", BOX, "A wall of purple and yellow Positive Space posters"),
      },
      {
        kind: "bleed",
        step: "Hoarding",
        image: img("positive-space/05-hoarding", FULL, "A street hoarding: A table for six, this Saturday"),
        dark: true,
      },
      {
        kind: "bleed",
        step: "App",
        image: img("positive-space/06-app", FULL, "Six screens of the Positive Space booking app on a plum background"),
        dark: true,
      },
      {
        kind: "bleed",
        step: "Welcome kit",
        image: img("positive-space/07-welcome-kit", FULL, "The welcome kit booklet, Come in. Make it yours., with a key on a yellow background"),
      },
    ],
  },
];
