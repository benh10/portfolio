/**
 * The four case studies, slide by slide, in the order of the Figma deck
 * (Ben_Portfolio → Portfolio Playground → "Case studies", Dec 14 layout:
 * Cover, Brief, Concept, Identity, Rollout).
 *
 * Text is live HTML, copied from the deck. Lines the deck still marks as
 * "[Ben: …]" placeholders are left out until Ben writes them.
 * Images are the deck's slides exported at 2x and cropped by
 * scripts/crop-figma-slides-dec14.py (sizes below). Re-export when the deck
 * changes.
 */

export type Img = { src: string; w: number; h: number; alt: string };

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
      audience?: string;
      goal?: string;
    }
  | { kind: "concept"; step: string; name: string; text: string; image: Img }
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
  | { kind: "image"; step: string; image: Img; background?: string };

export type Project = {
  slug: string;
  title: string;
  /** The cover line: one sentence on the project. */
  summary: string;
  /** Short one-liner for the home index. */
  blurb: string;
  /** Brand colour of the cover. */
  color: string;
  slides: ProjectSlide[];
  /** The large preview on the home page's project list. */
  cover: Img;
  /** A working coded site, shown live in a phone frame after the slide
   *  with this step, with a button to open it full screen. */
  liveSite?: { src: string; afterStep: string; title: string };
};

// Pixel sizes of the cropped exports (from the crop script).
const SIZE: Record<string, [number, number]> = {
  "soccer-fours/concept": [1180, 1808],
  "soccer-fours/process-1": [599, 178],
  "soccer-fours/process-2": [832, 541],
  "soccer-fours/process-3": [403, 650],
  "soccer-fours/process-4": [646, 644],
  "soccer-fours/logo": [1736, 1190],
  "soccer-fours/wordmark": [844, 1190],
  "soccer-fours/s4": [844, 1190],
  "soccer-fours/photography": [844, 1190],
  "soccer-fours/type": [844, 1190],
  "soccer-fours/voice": [1736, 1190],
  "soccer-fours/see-it": [3200, 1640],
  "soccer-fours/book-1": [844, 1500],
  "soccer-fours/book-2": [844, 1500],
  "soccer-fours/book-3": [844, 1500],
  "soccer-fours/book-4": [844, 1500],
  "soccer-fours/play-it": [3200, 1640],
  "keen/concept": [1736, 1736],
  "keen/process-1": [825, 458],
  "keen/process-2": [681, 460],
  "keen/process-3": [800, 522],
  "keen/process-4": [608, 438],
  "keen/crit-1": [697, 627],
  "keen/crit-2": [751, 725],
  "keen/crit-3": [707, 707],
  "keen/logo": [1736, 1190],
  "keen/illustration": [844, 1190],
  "keen/flavours": [844, 1190],
  "keen/packaging": [2688, 1808],
  "keen/website": [3200, 1565],
  "keen/merch": [3200, 1800],
  "keen/brand-world-slide": [3200, 1640],
  "spil-expo/concept": [1206, 1808],
  "spil-expo/process-1": [618, 824],
  "spil-expo/process-2": [844, 538],
  "spil-expo/process-3": [844, 544],
  "spil-expo/process-4": [844, 598],
  "spil-expo/logo": [1736, 1190],
  "spil-expo/lockup": [844, 1190],
  "spil-expo/colours": [844, 1190],
  "spil-expo/posters": [3200, 1640],
  "spil-expo/wayfinding-stage": [3200, 1133],
  "spil-expo/brand-world-slide": [3200, 1640],
  "positive-space/concept": [1446, 1808],
  "positive-space/process-1": [618, 824],
  "positive-space/process-2": [799, 420],
  "positive-space/process-3": [844, 302],
  "positive-space/process-4": [842, 542],
  "positive-space/logo": [1736, 1190],
  "positive-space/icons": [844, 1190],
  "positive-space/colours": [844, 1190],
  "positive-space/campaign": [3200, 1053],
  "positive-space/app": [3200, 1300],
  "positive-space/welcome-kit": [3200, 1640],
};

const img = (name: string, alt: string): Img => {
  const size = SIZE[name];
  if (!size) throw new Error(`No size for ${name}`);
  return { src: `/work/${name}.webp`, w: size[0], h: size[1], alt };
};
const fixed = (src: string, w: number, h: number, alt: string): Img => ({
  src: `/work/${src}.webp`,
  w,
  h,
  alt,
});

export const PROJECTS: Project[] = [
  {
    slug: "soccer-fours",
    title: "Soccer Fours",
    blurb: "A new brand for a San Francisco 4v4 pickup soccer club.",
    summary:
      "A nonprofit 4v4 pickup soccer organization in San Francisco, established in 2008 due to a lack of nighttime pickup options in the city.",
    color: "#2f4bff",
    liveSite: {
      src: "/sites/soccer-fours",
      afterStep: "Rollout · Book it",
      title: "The Soccer Fours site, live",
    },
    cover: fixed(
      "soccer-fours/07-brand-world",
      3840,
      2160,
      "A street wall layered with Soccer Fours posters, flyers and lightbox signs",
    ),
    slides: [
      { kind: "cover", step: "Cover", color: "#2f4bff" },
      {
        kind: "brief",
        step: "Brief",
        question:
          "How could the Soccer Fours identity better communicate its unique pickup soccer experience?",
        audience:
          "New players, current players and lapsed players looking for easy to drop in pickup sessions where they can get lots of touches without risking injury.",
        goal: "Since COVID, Soccer Fours had cut back to one night a week. It just added a second night, and needs both sessions full every week, with demand for more.",
      },
      {
        kind: "concept",
        step: "Concept",
        name: "Keep It Moving.",
        text: "An identity inspired by dance club culture: house rules, blurs of color, movement and emotion, capturing the cathartic experience of playing soccer with Soccer Fours.",
        image: img(
          "soccer-fours/concept",
          "A Ministry of Sound club poster: OUR HOUSE IS YOUR HOUSE over a dancer with her arms up",
        ),
      },
      {
        kind: "tiles",
        step: "Identity · Process",
        variant: "process",
        intro:
          "At first I tried to use everything from my moodboard: moiré, big background type, movement and fluorescent photography.\n\nA strong tone of voice, simple bold type moments and photography turned out to be a better fit.",
        tiles: [
          {
            image: img(
              "soccer-fours/process-1",
              "The old Soccer Fours logo: three tan hexagons beside the name",
            ),
            caption: "The old logo.",
          },
          {
            image: img(
              "soccer-fours/process-2",
              "Two hand-drawn Instagram story sketches: PLAY LIKE NOBODY'S WATCHING, and players on a pitch",
            ),
            caption:
              "Instagram story sketches: tell the brand story simply and completely.",
          },
          {
            image: img(
              "soccer-fours/process-3",
              "Hand-drawn FOUR FOUR logo sketches",
            ),
            caption: "I considered renaming it Four Four.",
          },
          {
            image: img(
              "soccer-fours/process-4",
              "Rendered FOUR FOUR and SOCCER FOURS lockups with leaning bars",
            ),
            caption:
              "I kept the name once I found a logo that really worked with it.",
          },
        ],
      },
      {
        kind: "tiles",
        step: "Identity · Logo + color",
        variant: "board",
        tiles: [
          {
            span: 2,
            image: img(
              "soccer-fours/logo",
              "The SOCCER FOURS badge with its leaning bar on blue",
            ),
            caption:
              "The logo's leaning bar captures players leaning over the ball in motion. Colors come from the bibs: simple to extend and easy to read.",
          },
          {
            image: img(
              "soccer-fours/wordmark",
              "The type-only SOCCER FOURS wordmark on black",
            ),
            caption:
              "Big and condensed type feels both club and sport, and refreshes the old logo.",
          },
          {
            image: img("soccer-fours/s4", "The round S4 mark on orange"),
            caption:
              "The S4 mark is for ultra-compact uses, like bib pinnies and social media profiles.",
          },
        ],
      },
      {
        kind: "tiles",
        step: "Identity · Photo, type, voice",
        variant: "board",
        tiles: [
          {
            image: img(
              "soccer-fours/photography",
              "A player celebrating with arms up on a floodlit pitch at night",
            ),
            caption:
              "Photography shows new and returning players the community and experience.",
          },
          {
            image: img(
              "soccer-fours/type",
              "A Roboto Flex type specimen: Aa on black",
            ),
          },
          {
            span: 2,
            image: img(
              "soccer-fours/voice",
              "NO KEEPER NO SCORE JUST VIBES in black on volt green",
            ),
            caption:
              "A voice built on the culture: no score, no keepers, just vibes.",
          },
        ],
      },
      {
        kind: "image",
        step: "Rollout · See it",
        image: img(
          "soccer-fours/see-it",
          "A 4v4 PICKUP SOCCER lightbox poster beside a street wall layered with Soccer Fours posters",
        ),
      },
      {
        kind: "tiles",
        step: "Rollout · Book it",
        variant: "board",
        tiles: [
          {
            image: img(
              "soccer-fours/book-1",
              "The Soccer Fours site's home screen on a phone: 4v4 PICKUP SOCCER over a motion-blurred player",
            ),
            caption:
              "The old site relied on text. The new one explains the experience first.",
          },
          {
            image: img(
              "soccer-fours/book-2",
              "The Pick a night screen: Monday and Wednesday sessions and the winter pass, each with a Book button",
            ),
            caption:
              "Booking stays simple: pick a night, then check out on one screen.",
          },
          {
            image: img(
              "soccer-fours/book-3",
              "The season pass screen: ALL WINTER, nights played and a Can't make Monday button",
            ),
          },
          {
            image: img(
              "soccer-fours/book-4",
              "A Soccer Fours Warm Up playlist open in a music app",
            ),
          },
        ],
      },
      {
        kind: "image",
        step: "Rollout · Play it",
        image: img(
          "soccer-fours/play-it",
          "Four smiling players walking off a pitch at night in green, orange, lilac and blue S4 bibs",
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
    color: "#e8702a",
    liveSite: {
      src: "/sites/keen",
      afterStep: "Rollout · Website",
      title: "The Keen site, live",
    },
    cover: fixed(
      "keen/brand-world",
      1920,
      1080,
      "Three Keen biscuit pouches, a kraft box and bowls of bone biscuits, top down",
    ),
    slides: [
      { kind: "cover", step: "Cover", color: "#e8702a" },
      {
        kind: "brief",
        step: "Brief",
        audience:
          "Van-lifers who've left the rat race: budget-conscious, outdoorsy and online, who treat their dog as part of the crew and read the ingredients before they buy.",
      },
      {
        kind: "concept",
        step: "Concept",
        name: "The Beg Face.",
        text: "The look every dog pulls the second it hears the bag. Treats this good make even a well-behaved dog lose its manners.",
        image: img(
          "keen/concept",
          "An illustrated dog with doughnut glasses and its tongue out, begging, on yellow",
        ),
      },
      {
        kind: "tiles",
        step: "Identity · Process",
        variant: "process",
        tiles: [
          {
            image: img(
              "keen/process-1",
              "Naming sketches: Gimme Treats and Keen",
            ),
            caption: "Deciding between Gimme Treats and Keen Treats.",
          },
          {
            image: img("keen/process-2", "Hand-lettered Keen logo sketches"),
          },
          {
            image: img(
              "keen/process-3",
              "Two early pouch sketches: Gimme Treats and keen, with big googly eyes",
            ),
          },
          {
            image: img(
              "keen/process-4",
              "The class version of the Keen pouch: Peanut Butter, with peanut illustrations",
            ),
          },
        ],
      },
      {
        kind: "tiles",
        step: "Identity · After the crit",
        variant: "process",
        tiles: [
          {
            image: img(
              "keen/crit-1",
              "A cream Keen pouch with a duck and a dog drawn on the front",
            ),
            caption: "Crit: make one visual element the hero on the front.",
          },
          {
            image: img(
              "keen/crit-2",
              "A Keen pouch with an orange flavour stripe down one side",
            ),
            caption: "Crit: a stricter color system, one color per flavor.",
          },
          {
            image: img(
              "keen/crit-3",
              "A calmer Keen pouch: one dog peeking over the window",
            ),
            caption: "Crit: give the front a tone of voice and negative space.",
          },
        ],
      },
      {
        kind: "tiles",
        step: "Identity · Board",
        variant: "board",
        tiles: [
          {
            span: 2,
            image: img("keen/logo", "The bubbly KEEN logo on orange"),
          },
          {
            image: img(
              "keen/illustration",
              "An illustrated brown dog peeking over a ledge, on cream",
            ),
          },
          {
            image: img(
              "keen/flavours",
              "Three flavour colours: Duck Confit orange, Peanut Butter & Jelly pink, Turmeric Chicken & Pumpkin yellow",
            ),
          },
        ],
      },
      {
        kind: "image",
        step: "Rollout · Packaging",
        image: img(
          "keen/packaging",
          "A kraft Keen shipping box and three Keen pouches: turmeric chicken, peanut butter & jelly, duck confit",
        ),
      },
      {
        kind: "image",
        step: "Rollout · Website",
        image: img(
          "keen/website",
          "The Keen website on a laptop and a phone: The good stuff, no table manners required, with three dogs peeking up",
        ),
      },
      {
        kind: "image",
        step: "Rollout · Merch",
        image: img(
          "keen/merch",
          "Two cream Keen tees on hangers against orange: a small logo on the front, GOOD DOG GONE BAD on the back",
        ),
      },
      {
        kind: "image",
        step: "Rollout · Brand world",
        image: img(
          "keen/brand-world-slide",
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
    color: "#00d75e",
    cover: fixed(
      "spil-expo/cover-simple",
      1920,
      1080,
      "A Player lanyard badge, a loose pin and a Collect all six pin card on SPIL blue",
    ),
    slides: [
      { kind: "cover", step: "Cover", color: "#00d75e" },
      {
        kind: "concept",
        step: "Concept",
        name: "Escape to Play.",
        text: "Take the shapes of games, like asteroids, skill trees and maps, and rebuild them by hand in neon tape.",
        image: img(
          "spil-expo/concept",
          "Crosses of black and neon tape stuck on a white wall",
        ),
      },
      {
        kind: "tiles",
        step: "Identity · Process",
        variant: "process",
        tiles: [
          {
            image: img(
              "spil-expo/process-1",
              "Pencil thumbnail sketches of ESCAPE TO PLAY posters",
            ),
          },
          {
            image: img(
              "spil-expo/process-2",
              "Two first poster drafts: a tape triangle and a skill-tree of shapes",
            ),
          },
          {
            image: img(
              "spil-expo/process-3",
              "Two poster explorations built from game shapes: READY SET PLAY and HIGH SCORE",
            ),
          },
          {
            image: img(
              "spil-expo/process-4",
              "The chosen direction: a CONNECT IRL poster beside a red ESCAPE TO PLAY poster",
            ),
          },
        ],
      },
      {
        kind: "tiles",
        step: "Identity · Board",
        variant: "board",
        tiles: [
          {
            span: 2,
            image: img("spil-expo/logo", "The SPIL logo in white on green"),
          },
          {
            image: img(
              "spil-expo/lockup",
              "The ESCAPE TO PLAY lockup in black on neon yellow",
            ),
          },
          {
            image: img(
              "spil-expo/colours",
              "The SPIL colours: green #00D75E, blue #0067F1, red #FF0037, yellow #E6FF2E",
            ),
          },
        ],
      },
      {
        kind: "image",
        step: "Rollout · Posters",
        image: img(
          "spil-expo/posters",
          "A wall of ESCAPE TO PLAY posters in blue, red and green, with a passer-by blurred in front",
        ),
      },
      {
        kind: "image",
        step: "Rollout · Wayfinding + main stage",
        image: img(
          "spil-expo/wayfinding-stage",
          "A dark expo hall with an ESCAPE TO PLAY lightbox and wayfinding sign, and a main stage screen announcing a speaker",
        ),
      },
      {
        kind: "image",
        step: "Rollout · Brand world",
        image: img(
          "spil-expo/brand-world-slide",
          "SPIL lanyard badges, a wallet pass on a phone and a Collect all six pin card on blue",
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
    color: "#4a0b3f",
    cover: fixed(
      "positive-space/07-welcome-kit",
      3840,
      2160,
      "The Positive Space welcome kit booklet with a key on a yellow background",
    ),
    slides: [
      { kind: "cover", step: "Cover", color: "#4a0b3f" },
      {
        kind: "brief",
        step: "Brief",
        goal: "Open the door for ambitious creators and entrepreneurs to connect the community and explore their creative pursuits, while helping owners bring their empty spaces back to life.",
      },
      {
        kind: "concept",
        step: "Concept",
        name: "Fill in the Blank.",
        text: "Every empty building is a blank waiting to be filled. Owners provide the space, creatives supply the idea, and the city gets to see what comes next.",
        image: img(
          "positive-space/concept",
          "An empty shop mid-renovation with chalk drawings of a café and the words your next “let’s meet here” spot",
        ),
      },
      {
        kind: "tiles",
        step: "Identity · Process",
        variant: "process",
        tiles: [
          {
            image: img(
              "positive-space/process-1",
              "A notebook page of concept sketches for Positive Space",
            ),
          },
          {
            image: img(
              "positive-space/process-2",
              "The class brand board: a plus mark, +space logo and pink palette",
            ),
          },
          {
            image: img(
              "positive-space/process-3",
              "An early direction: plum and pink posters with a plus pattern",
            ),
          },
          {
            image: img(
              "positive-space/process-4",
              "Grey app wireframes: home, a listing and a booking summary",
            ),
          },
        ],
      },
      {
        kind: "tiles",
        step: "Identity · Board",
        variant: "board",
        tiles: [
          {
            span: 2,
            image: img(
              "positive-space/logo",
              "The +space logo in cream on plum",
            ),
          },
          {
            image: img(
              "positive-space/icons",
              "Six pink and plum line icons: glasses, a shop, a picture, a palette, an easel, a speech bubble",
            ),
          },
          {
            image: img(
              "positive-space/colours",
              "The colour split: neutral 75%, plum 20%, yellow 5%",
            ),
          },
        ],
      },
      {
        kind: "image",
        step: "Rollout · Campaign",
        image: img(
          "positive-space/campaign",
          "A street wall of plum Positive Space posters, and a hoarding billboard: A table for six, this Saturday",
        ),
      },
      {
        kind: "image",
        step: "Rollout · App",
        image: img(
          "positive-space/app",
          "Six screens of the Positive Space app on plum, from Find your space to a booked supper club",
        ),
      },
      {
        kind: "image",
        step: "Rollout · Welcome kit",
        image: img(
          "positive-space/welcome-kit",
          "The Positive Space welcome kit booklet, Come in. Make it yours., with a key and charms on yellow",
        ),
      },
    ],
  },
];
