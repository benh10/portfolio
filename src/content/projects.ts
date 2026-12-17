/**
 * The four case studies, slide by slide, in the order of the Figma deck
 * (Ben_Portfolio → Portfolio Playground, Dec 15 rows: SOCCER FOURS 6660:10918,
 * KEEN v2 6853:11668, SPIL 6749:11967, POSITIVE SPACE 6844:11411; each runs
 * Cover, Challenge, Concept, Rollout, then Process and Identity at the end).
 *
 * Text is live HTML, copied from the deck. Lines the deck still marks as
 * "[Ben: …]" placeholders are left out until Ben writes them.
 * Images are named by asset id (e.g. "keen/jolt"). Files, sizes and their
 * content-hashed URLs live in src/content/assets.json, written by
 * scripts/assets/publish.py from the HD masters (see scripts/assets/README.md).
 */

import { asset, assetSrc } from "./assets";
import type { SceneLinkSpec } from "@/components/project/SceneLink";

export type Img = {
  src: string;
  w: number;
  h: number;
  alt: string;
  /**
   * Phones crop wide full-width images to 4:3 (Ben Dec 15). Where to keep
   * (CSS object-position, default "center"), or false to show it whole.
   */
  phone?: string | false;
};

export type Tile = {
  image: Img;
  caption?: string;
  /** Columns of the deck's 4-column grid this tile spans (default 1). */
  span?: 1 | 2;
};

export type ProjectSlide =
  /** Opening: the project name and one line on a field of brand colour. */
  | { kind: "cover"; step: string; color: string }
  /** The brief as one question, with the audience and the goal. */
  | {
      kind: "brief";
      step: string;
      question?: string;
      /** The phrase the deck sets ExtraBold in the brand color. */
      highlight?: string;
      audience?: string;
      goal?: string;
    }
  /** The concept: its name and one line, beside an image, or set on a
   *  full-bleed slide image (`photo`) like the deck. `tone` sets the text:
   *  "photo" white over a soft dark fade, "light" white, "dark" ink.
   *  `at` puts it at the bottom left (default) or top left. */
  | {
      kind: "concept";
      step: string;
      name: string;
      text: string;
      image?: Img;
      photo?: Img;
      tone?: "photo" | "light" | "dark";
      at?: "top" | "bottom";
    }
  /** A row of images on the deck's 4-column grid, each with a caption.
   *  "process" rows sit on a shared baseline under an intro line; "board"
   *  rows are full-height tiles. */
  | {
      kind: "tiles";
      step: string;
      variant: "process" | "board";
      intro?: string;
      tiles: Tile[];
    }
  /** One wide image (a mockup, or a full-bleed slide) in the column. */
  | {
      kind: "image";
      step: string;
      image: Img;
      background?: string;
      /** A silent looping video that plays in place of the image, which
       *  becomes its poster (Ben Dec 16: SPIL hall loop). */
      video?: string;
      /** A real object in the photo that is also a link (Ben Dec 17: the
       *  House Rules phone opens the playlist). */
      link?: SceneLinkSpec;
      /** An animated overlay drawn in code over the image (Ben Dec 16:
       *  the SF closer badge plays like the deck). */
      badge?: "soccer-fours";
      /** Replace the image with a coded animation (Ben Dec 16: the SF
       *  stories ribbon plays like the deck). The image stays as the
       *  source of the alt text and the home/OG fallback. */
      motion?: "sf-stories" | "ps-app";
    }
  /** Squares in a row on a field of colour (Ben Dec 16: PS welcome kit
   *  with the motion loop in the middle). An item with `video` plays it as
   *  a silent loop with the image as its poster. Phones stack them. */
  | {
      kind: "trio";
      step: string;
      background: string;
      items: { image: Img; video?: string }[];
    };

export type Project = {
  slug: string;
  title: string;
  /** The cover line: one sentence on the project. */
  summary: string;
  /** Short one-liner for the home index. */
  blurb: string;
  /** Brand colour of the cover. */
  color: string;
  /** The brand color for type: the deck's (light), and a lighter tone that
   *  reads on the dark page. */
  accent?: { light: string; dark: string };
  slides: ProjectSlide[];
  /** The large preview on the home page's project list. */
  cover: Img;
  /** First image of the case study: a quiet concept image that shows a
   *  little of the brand without giving the work away (Ben, Dec 15). The
   *  jolt follows the overview cards. */
  first: Img;
  /** A silent loop that plays in place of `first`, which becomes its
   *  poster (Ben Dec 16: SPIL hall loop as the page's splash). */
  firstVideo?: string;
  /** false hides the wordmark band after the jolt (Ben Dec 16: SPIL). */
  /** false hides the logo band; "sf-loop" = the animated SF logo in code. */
  logoBand?: false | "sf-loop";
  /** A working coded site, shown live in a phone frame after the slide
   *  with this step, with a button to open it full screen. */
  liveSite?: {
    src: string;
    afterStep: string;
    title: string;
    /** Ground of the inline showcase (default: the project color). */
    color?: string;
  };
};

/** An image's file and size, by its id in src/content/assets.json. */
const pic = (id: string): Pick<Img, "src" | "w" | "h"> => {
  const { src, w, h } = asset(id);
  if (!w || !h) throw new Error(`Asset ${id} has no size`);
  return { src, w, h };
};
const img = (id: string, alt: string): Img => ({ ...pic(id), alt });
/** A full slide image; `phone` sets its phone crop (see Img.phone). */
const shot = (
  step: string,
  name: string,
  alt: string,
  phone?: Img["phone"],
): ProjectSlide => ({
  kind: "image",
  step,
  image: phone === undefined ? img(name, alt) : { ...img(name, alt), phone },
});

export const PROJECTS: Project[] = [
  {
    slug: "soccer-fours",
    first: img(
      "soccer-fours/concept-photo",
      "Keep It Moving: a flash-lit night shot of one player dribbling, legs and ball trailing light",
    ),
    title: "Soccer Fours",
    blurb: "A new brand for a San Francisco 4v4 pickup soccer club.",
    summary:
      "A nonprofit 4v4 pickup soccer organization in San Francisco, established in 2008 due to a lack of night time pickup options in the city.",
    color: "#2f4bff",
    accent: { light: "#2f4bff", dark: "#8193ff" },
    logoBand: "sf-loop",
    liveSite: {
      src: "/sites/soccer-fours",
      afterStep: "Rollout · Website",
      title: "The Soccer Fours site, live",
      // Ben Dec 16: not blue again right after the blue stories slide.
      color: "#b98cff",
    },
    cover: img(
      "soccer-fours/chaos-wall",
      "A wall layered with Soccer Fours posters: Come As You Are, Bring a Friend, Zero Pressure, Move Your Body and the 4v4 repeats",
    ),
    slides: [
      { kind: "cover", step: "Cover", color: "#2f4bff" },
      {
        kind: "brief",
        step: "Brief",
        question:
          "How could a brand identity capture the energy and community of a Soccer Fours pickup game, and pull new and returning players back onto the pitch?",
        highlight: "energy and community of a Soccer Fours pickup game",
      },
      {
        kind: "concept",
        step: "Concept",
        name: "Keep It Moving",
        text: "An identity inspired by dance club culture: house rules, blurs of color, movement and emotion, capturing the cathartic feeling of playing soccer.",
        photo: img(
          "soccer-fours/concept-photo",
          "A flash-lit night shot of one player dribbling, legs and ball trailing light",
        ),
      },
      shot(
        "Rollout · Street posters",
        "soccer-fours/street-posters",
        "A brick wall covered in Soccer Fours street posters: MOVE YOUR BODY, EVERYONE'S WELCOME, COME AS YOU ARE, JUST VIBES, BRING A FRIEND, HOP ON",
      ),
      shot(
        "Concept · Sketches",
        "soccer-fours/sketches",
        "Process sketches: story layouts for intro, explain and call to action, poster thumbnails, FOUR FOUR mark ideas, and logo lockups ending in SOCCER FOURS",
      ),
      {
        ...shot(
          "Rollout · Stories",
          "soccer-fours/stories-4",
          "A ribbon of Soccer Fours Instagram stories running into a phone on blue: MOVE YOUR BODY, GRAB A BIB, night game photos, 4v4 PICKUP SOCCER, NO KEEPER NO SCORE JUST VIBES, EVERYONE'S WELCOME and 2X A WEEK",
          false,
        ),
        motion: "sf-stories",
      } as ProjectSlide,
      {
        kind: "image",
        step: "Rollout · Website",
        // One browser window: shown whole on phones.
        image: {
          ...img(
            "soccer-fours/website",
            "The Soccer Fours website in a browser window: the 4v4 PICKUP SOCCER hero over a foggy night game",
          ),
          phone: false,
        },
      },
      {
        ...shot(
          "Rollout · House rules + playlist",
          "soccer-fours/house-rules",
          "A House Rules card on turf: no keepers, no scores, no slide tackles, subs every 2 min, all levels, just vibe, beside a phone cycling the Warm Up, Game On and Cool Down playlists, a pill speaker and a pile of bibs",
        ),
        // The phone cycles the three playlists (Ben Dec 16); the still is the poster.
        video: assetSrc("soccer-fours/house-rules-loop"),
        // The phone is the link to the playlist, done as a real object
        // rather than a button (Ben Dec 17). Box measured on the loop's
        // 2560 x 1440 frame. It opens the playlist on screen when clicked
        // (Ben Dec 17): Warm Up, Game On, Cool Down, then Warm Up again,
        // switching at the middle of each slide in the 6.3 s loop.
        link: {
          href: "https://open.spotify.com/playlist/042PIUvpaJU9eyaGiNPtx0",
          label: "Listen to the Soccer Fours Warm Up playlist on Spotify",
          color: "#FF5A1F",
          parts: [
            {
              until: 1.8,
              href: "https://open.spotify.com/playlist/042PIUvpaJU9eyaGiNPtx0",
              label: "Listen to the Soccer Fours Warm Up playlist on Spotify",
              color: "#FF5A1F",
            },
            {
              until: 3.95,
              href: "https://open.spotify.com/playlist/4aTzYSok87VkG5v83RQeZT",
              label: "Listen to the Soccer Fours Game On playlist on Spotify",
              // Stage blue, lifted a little so it reads on the dark turf.
              color: "#5C74FF",
            },
            {
              until: 6,
              href: "https://open.spotify.com/playlist/0HrvLGIq5Mw24V0YBUCPce",
              label: "Listen to the Soccer Fours Cool Down playlist on Spotify",
              color: "#B98CFF",
            },
            {
              until: Infinity,
              href: "https://open.spotify.com/playlist/042PIUvpaJU9eyaGiNPtx0",
              label: "Listen to the Soccer Fours Warm Up playlist on Spotify",
              color: "#FF5A1F",
            },
          ],
          box: [64.1, 39.1, 8.2, 24.8],
          rotate: 4,
          radius: 16,
        },
      } as ProjectSlide,
      shot(
        "Identity · Color",
        "soccer-fours/color",
        "Players at night in orange, volt, lilac and blue S4 bibs, each color sampled into a swatch: Orange #FF5A1F, Volt #A3FF5A, Lilac #B98CFF, Blue #2F4BFF, Chalk #F5F0E6, Night #0D0D0D",
      ),
      // The closer is a still again (Ben Dec 16, 10:45 PM): the logo
      // animation moved to the logo band. Full lockup over the photo.
      shot(
        "Rollout · Beach Chalet at dusk",
        "soccer-fours/closer-loop-poster",
        "The Beach Chalet fields at dusk with the SOCCER FOURS wordmark: floodlights on over the turf, cypress trees against an orange sunset",
        false,
      ),
    ],
  },
  {
    slug: "positive-space",
    first: img(
      "positive-space/first-concept",
      "Fill in the Blank: the concept",
    ),
    title: "Positive Space",
    blurb: "A brand and booking app for Sheffield creatives.",
    summary:
      "Turning Sheffield’s empty buildings into homes for local creatives and entrepreneurs, with a brand and a booking app that brings spaces back to life.",
    color: "#4a0b3f",
    accent: { light: "#4a0b3f", dark: "#d6b3e3" },
    cover: img(
      "positive-space/billboard",
      "A hoarding billboard on a Sheffield street: A table for six, this Saturday, with a supper club drawn into an empty room",
    ),
    slides: [
      { kind: "cover", step: "Cover", color: "#4a0b3f" },
      {
        kind: "brief",
        step: "Brief",
        question:
          "How could Positive Space open the door for ambitious creators and entrepreneurs, while helping owners bring their empty spaces back to life?",
        highlight: "open the door for ambitious creators and entrepreneurs",
      },
      {
        kind: "concept",
        step: "Concept",
        name: "Fill in the Blank",
        text: "Every empty building is a blank waiting to be filled. Owners provide the space, creatives supply the idea, and the city gets to see what comes next.",
        photo: img(
          "positive-space/concept-keys",
          "One hand passing a key with heart and plus charms into another, over a yellow brush stroke on a mauve wall",
        ),
        at: "top",
      },
      shot(
        "Rollout · Billboard",
        "positive-space/billboard",
        "A hoarding billboard on a Sheffield street: A table for six, this Saturday, with a supper club drawn into an empty room",
        "25% center",
      ),
      shot(
        "Concept · Sketches",
        "positive-space/sketches",
        "Process sketches: app wireframes for finding a space, and rows of Positive Space logo explorations ending in +space",
      ),
      shot(
        "Rollout · Poster wall",
        "positive-space/poster-wall",
        "A woman walking past a wall of plum Positive Space posters: Your idea. Its new home. Room to make it happen. Find a place to gather your people.",
      ),
      {
        ...shot(
          "Rollout · App",
          "positive-space/app",
          "The Positive Space app on plum: four phones from Find your space for a supper club, to matching spaces, The Old Print Works, and the booked supper club for 20",
          false,
        ),
        motion: "ps-app",
      } as ProjectSlide,
      {
        kind: "trio",
        step: "Rollout · Welcome kit",
        background: "#e6daec",
        items: [
          {
            image: {
              ...pic("positive-space/kit-handover-color"),
              alt: "A host handing keys to two laughing creatives in an empty shopfront",
            },
          },
          {
            image: {
              ...pic("positive-space/kit-booklet"),
              alt: "The welcome kit booklet, Come in. Make it yours., with a key and charms on marigold",
            },
          },
          {
            video: assetSrc("positive-space/popup-loop"),
            image: {
              ...pic("positive-space/popup-loop-poster"),
              alt: "Keys with heart and plus charms drop into an empty room; a yellow paint stroke goes on the wall and a drawn artist and painter set up a pop-up shop",
            },
          },
        ],
      },
    ],
  },
  {
    slug: "spil-expo",
    // The hall loop is the splash (Ben Dec 16): the tape tree grows on the
    // LED wall, then ESCAPE, TO, PLAY cut on, beside the FIND THE FUN totem.
    first: {
      ...pic("spil-expo/wayfinding-loop-poster"),
      alt: "A dark expo hall where a skill tree of tape grows across a giant LED wall and ESCAPE TO PLAY appears word by word, beside a FIND THE FUN wayfinding totem",
    },
    firstVideo: assetSrc("spil-expo/wayfinding-loop"),
    logoBand: false,
    title: "SPIL Gaming Expo",
    blurb: "An identity for a new Copenhagen gaming expo.",
    summary:
      "A new gaming expo in Copenhagen, bringing video game veterans, creators and newcomers together under one roof.",
    color: "#00d75e",
    accent: { light: "#009e45", dark: "#00d75e" },
    cover: img(
      "spil-expo/cover-simple",
      "A Player lanyard badge, a loose pin and a Collect all six pin card on SPIL blue",
    ),
    slides: [
      { kind: "cover", step: "Cover", color: "#00d75e" },
      {
        kind: "brief",
        step: "Brief",
        question:
          "How could a gaming expo have a distinctively gaming identity without feeling cliché for both newcomers and veterans?",
        highlight: "distinctively gaming identity without feeling cliché",
      },
      {
        kind: "concept",
        step: "Concept",
        name: "Escape to Play",
        text: "Bringing the visual language of video games, like skill trees, maps and patterns, to the real world with shapes built with neon tape.",
        photo: img(
          "spil-expo/concept-tape",
          "A skill tree of black and neon tape branching in from the top right corner",
        ),
        tone: "dark",
      },
      shot(
        "Rollout · Posters",
        "spil-expo/posters",
        "A wall of ESCAPE TO PLAY posters in blue, red and green, with a passer-by blurred in front",
      ),
      shot(
        "Concept · Sketches",
        "spil-expo/sketches",
        "Pencil sketches of ESCAPE TO PLAY posters: type layouts, tape triangles, a skill tree, READY SET PLAY and HIGH SCORE",
      ),
      shot(
        "Concept · Generator",
        "spil-expo/generator",
        "Eight different radial skill trees of neon tape, each made by the pattern generator",
      ),
      shot(
        "Rollout · Brand world",
        "spil-expo/brand-world",
        "A red Press lanyard badge, a wallet pass on a phone and a Collect all six pin card on blue",
      ),
      shot(
        "Rollout · Main stage",
        "spil-expo/main-stage",
        "A theater stage screen announcing a speaker, Sofie Larsen: The maths of happy accidents",
      ),
      shot(
        "Rollout · Merch",
        "spil-expo/merch",
        "Three SPIL merch shots: a white tee printed with tape glyphs on red, a FIND THE FUN tote with a maze map on blue, and a black SPIL 2027 tee on green",
      ),
    ],
  },
  {
    slug: "keen",
    first: img("keen/first-concept", "The Beg Face: the concept"),
    title: "Keen Dog Treats",
    blurb: "Packaging and a website for Melbourne dog treats.",
    summary:
      "Human-grade, organic dog treats baked in Melbourne by a lowbrow artist and baker, who first made them for his rescue dog, Billie.",
    color: "#e8702a",
    accent: { light: "#e8702a", dark: "#f08a4b" },
    liveSite: {
      src: "/sites/keen",
      afterStep: "Rollout · Website",
      title: "The Keen site, live",
    },
    // Ben Dec 16: home tile = the jolt (pouches standing in front of the box).
    cover: img(
      "keen/jolt",
      "Three Keen biscuit pouches standing in front of a taped kraft box, with bowls of bone biscuits",
    ),
    slides: [
      { kind: "cover", step: "Cover", color: "#e8702a" },
      {
        kind: "brief",
        step: "Brief",
        question:
          "How could a brand identity feel playful, yet as trustworthy as the ingredient label, for owners who spoil their dogs?",
        highlight: "feel playful, yet as trustworthy as the ingredient label",
      },
      {
        kind: "concept",
        step: "Concept",
        name: "The Beg Face",
        text: "The look every dog pulls the second it hears the bag. Treats this good make even a well-behaved dog lose its manners.",
        photo: img(
          "keen/concept-beg-face",
          "Billie, an illustrated brown dog, peeking up over the bottom edge with big begging eyes, on orange",
        ),
        tone: "light",
      },
      shot(
        "Rollout · Packaging",
        "keen/packaging",
        "A Keen Duck Confit & Caviar biscuit pouch, front and back, with bone biscuits on cream",
      ),
      shot(
        "Concept · Sketches",
        "keen/sketches",
        "Process sketches: Keen and Gimme Treats name lettering, pouch thumbnails with peeking dogs, and website wireframes",
      ),
      shot(
        "Rollout · Website",
        "keen/website",
        "The Keen website on a laptop and a phone: The good stuff, no table manners required, with three dogs peeking up",
        false,
      ),
      shot(
        "Identity · Color",
        "keen/color",
        "Three dog owners in persimmon, coral and turmeric with their three dogs, beside the Keen palette: Pink #DA4F6C, Turmeric #D9A520, Persimmon #E8702A, Cream #FAF6EC, Ink #111111",
      ),
      shot(
        "Rollout · Pouches",
        "keen/jolt",
        "Three Keen biscuit pouches in orange, pink and yellow in front of a kraft box, with bowls of bone biscuits",
      ),
      shot(
        "Rollout · Merch",
        "keen/closer",
        "Two cream Keen tees on hangers against orange: a small logo on the front, GOOD DOG GONE BAD on the back",
      ),
    ],
  },
];
