/**
 * The four case studies, slide by slide, in the order of the Figma deck
 * (Ben_Portfolio → Portfolio Playground, Dec 15 rows: SOCCER FOURS 6660:10918,
 * KEEN v2 6853:11668, SPIL 6749:11967, POSITIVE SPACE 6844:11411; each runs
 * Cover, Challenge, Concept, Rollout, then Process and Identity at the end).
 *
 * Text is live HTML, copied from the deck. Lines the deck still marks as
 * "[Ben: …]" placeholders are left out until Ben writes them.
 * Images are the deck's slides exported at 2x and cropped by
 * scripts/crop-figma-slides-dec15.py (sizes below). Re-export when the deck
 * changes.
 */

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
  /** Credit line under the loop. AI-generated footage must say so (Ben Dec 16). */
  firstVideoCredit?: string;
  /** false hides the wordmark band after the jolt (Ben Dec 16: SPIL). */
  logoBand?: false;
  /** A working coded site, shown live in a phone frame after the slide
   *  with this step, with a button to open it full screen. */
  liveSite?: { src: string; afterStep: string; title: string };
};

// Pixel sizes of the cropped exports (from the crop script).
const SIZE: Record<string, [number, number]> = {
  "soccer-fours/concept-photo": [3200, 1800],
  "soccer-fours/street-posters": [3200, 1800],
  "soccer-fours/stories-2": [3200, 1800],
  "soccer-fours/website": [3200, 1360],
  "soccer-fours/at-the-event": [3200, 1800],
  "soccer-fours/color": [3200, 1800],
  "soccer-fours/identity-flatlay": [3200, 1800],
  "soccer-fours/arrival": [3200, 1800],
  "soccer-fours/sketches": [3200, 1800],
  "keen/concept-beg-face": [3200, 1800],
  "keen/jolt": [3200, 1800],
  "keen/website": [3200, 1800],
  "keen/packaging": [3200, 1800],
  "keen/sketches": [3200, 1800],
  "keen/color-v2": [3200, 1800],
  "keen/closer": [3200, 1800],
  "spil-expo/concept-tape": [3200, 1800],
  "spil-expo/posters": [3200, 1800],
  "spil-expo/generator": [3200, 1800],
  "spil-expo/brand-world": [3200, 1800],
  "spil-expo/wayfinding": [3200, 1800],
  "spil-expo/main-stage": [3200, 1800],
  "spil-expo/sketches": [3200, 1800],
  "spil-expo/merch": [3200, 1800],
  "positive-space/concept-keys": [1920, 1080],
  "positive-space/billboard": [3200, 1800],
  "positive-space/poster-wall": [3200, 1800],
  "positive-space/app": [3200, 1800],
  "positive-space/welcome-kit": [3200, 1800],
  "positive-space/sketches": [3200, 1800],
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
    first: fixed(
      "soccer-fours/concept-photo",
      3200,
      1800,
      "Keep It Moving: a flash-lit night shot of one player dribbling, legs and ball trailing light",
    ),
    title: "Soccer Fours",
    blurb: "A new brand for a San Francisco 4v4 pickup soccer club.",
    summary:
      "A nonprofit 4v4 pickup soccer organization in San Francisco, established in 2008 due to a lack of night time pickup options in the city.",
    color: "#2f4bff",
    liveSite: {
      src: "/sites/soccer-fours",
      afterStep: "Rollout · Website",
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
          "How could a brand identity capture the energy and community of a Soccer Fours pickup game, and pull new and returning players back onto the pitch?",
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
        "Rollout · Stories",
        "soccer-fours/stories-2",
        "Three Soccer Fours Instagram stories on blue: 4v4 PICKUP SOCCER, NO KEEPER NO SCORE JUST VIBES, and 2X A WEEK on orange",
        false,
      ),
      {
        kind: "image",
        step: "Rollout · Website",
        // Three windows across: shown whole on phones.
        image: {
          ...img(
            "soccer-fours/website",
            "The Soccer Fours website in three browser windows: the 4v4 PICKUP SOCCER hero, Pick a night and Everyone's welcome, and Where we play",
          ),
          phone: false,
        },
      },
      shot(
        "Concept · Sketches",
        "soccer-fours/sketches",
        "Process sketches: story layouts for intro, explain and call to action, poster thumbnails, FOUR FOUR mark ideas, and logo lockups ending in SOCCER FOURS",
      ),
      shot(
        "Rollout · At the event",
        "soccer-fours/at-the-event",
        "A flat lay on turf: colored bibs, a ball, a speaker, a phone playing the playlist, a House Rules card and three posters",
      ),
      shot(
        "Identity · Color",
        "soccer-fours/color",
        "Players at night in orange, volt, lilac and blue S4 bibs, each color sampled into a swatch: Orange #FF5A1F, Volt #A3FF5A, Lilac #B98CFF, Blue #2F4BFF, Chalk #F5F0E6, Night #0D0D0D",
      ),
      shot(
        "Identity",
        "soccer-fours/identity-flatlay",
        "The Soccer Fours identity laid over a pile of bibs and a ball: the wordmark on blue and on black, the S4 mark on orange, Roboto Flex, NO KEEPER NO SCORE JUST VIBES on volt, and the palette",
      ),
      shot(
        "Identity · Arrival",
        "soccer-fours/arrival",
        "Four players walking off the pitch at night in volt, orange, lilac and blue S4 bibs",
      ),
    ],
  },
  {
    slug: "keen",
    first: fixed(
      "keen/first-concept-v2",
      3200,
      1800,
      "The Beg Face: the concept",
    ),
    title: "Keen Dog Treats",
    blurb: "Packaging and a website for Melbourne dog treats.",
    summary:
      "Human-grade, organic dog treats baked in Melbourne by a lowbrow artist and baker, who first made them for his rescue dog, Billie.",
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
        question:
          "How could a brand identity pay homage to lowbrow art and Melbourne origins, for local, ingredient-reading dog owners who spoil their dogs?",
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
        "Rollout · Pouches",
        "keen/jolt",
        "Three Keen biscuit pouches in orange, pink and yellow in front of a kraft box, with bowls of bone biscuits",
      ),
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
        "keen/color-v2",
        "Three dog owners in persimmon, coral and turmeric with their three dogs, beside the Keen palette: Pink #DA4F6C, Turmeric #D9A520, Persimmon #E8702A, Cream #FAF6EC, Ink #111111",
      ),
      shot(
        "Rollout · Merch",
        "keen/closer",
        "Two cream Keen tees on hangers against orange: a small logo on the front, GOOD DOG GONE BAD on the back",
      ),
    ],
  },
  {
    slug: "spil-expo",
    // The hall loop is the splash (Ben Dec 16): the tape tree grows on the
    // LED wall, then ESCAPE, TO, PLAY cut on, beside the FIND THE FUN totem.
    first: {
      src: "/work/spil-expo/wayfinding-loop.webp",
      w: 1920,
      h: 1080,
      alt: "A dark expo hall where a skill tree of tape grows across a giant LED wall and ESCAPE TO PLAY appears word by word, beside a FIND THE FUN wayfinding totem",
    },
    firstVideo: "/work/spil-expo/wayfinding-loop.mp4",
    firstVideoCredit:
      "AI-generated hall footage (Seedance), with my skill-tree graphics composited onto the wall.",
    logoBand: false,
    title: "SPIL Gaming Expo",
    blurb: "An identity for a new Copenhagen gaming expo.",
    summary:
      "A new gaming expo in Copenhagen looking for an identity that feels distinctively gaming without the clichés, for newcomers and veterans alike.",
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
        kind: "brief",
        step: "Brief",
        question:
          "How could a gaming expo have a distinctively gaming identity without feeling cliché for both newcomers and veterans?",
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
        "Rollout · Wayfinding",
        "spil-expo/wayfinding",
        "A dark expo hall with an ESCAPE TO PLAY lightbox, colored floor lines and a Find your way sign",
      ),
      shot(
        "Rollout · Main stage",
        "spil-expo/main-stage",
        "A theater stage screen announcing a speaker, Sofie Larsen: The maths of happy accidents",
      ),
      shot(
        "Rollout · Merch",
        "spil-expo/merch",
        "A Collect all six pin card, a white tee printed with tape glyphs front and back, and a FIND THE FUN tote with a maze map",
      ),
    ],
  },
  {
    slug: "positive-space",
    first: fixed(
      "positive-space/first-concept",
      3200,
      1800,
      "Fill in the Blank: the concept",
    ),
    title: "Positive Space",
    blurb: "A brand and booking app for Sheffield creatives.",
    summary:
      "Turning Sheffield’s empty buildings into homes for local creatives and entrepreneurs, with a brand and a booking app that brings spaces back to life.",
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
        question:
          "How could Positive Space open the door for ambitious creators and entrepreneurs, while helping owners bring their empty spaces back to life?",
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
      shot(
        "Rollout · App",
        "positive-space/app",
        "The Positive Space app on plum: a large Find your space screen for a supper club, and three smaller screens from results to a booked space",
        false,
      ),
      {
        kind: "trio",
        step: "Rollout · Welcome kit",
        background: "#e6daec",
        items: [
          {
            image: {
              src: "/work/positive-space/kit-handover.webp",
              w: 1334,
              h: 1334,
              alt: "A host handing keys to two laughing creatives in an empty shopfront",
            },
          },
          {
            video: "/work/positive-space/popup-loop.mp4",
            image: {
              src: "/work/positive-space/popup-loop.webp",
              w: 1080,
              h: 1080,
              alt: "Keys with heart and plus charms drop into an empty room; a yellow paint stroke goes on the wall and a drawn artist and painter set up a pop-up shop",
            },
          },
          {
            image: {
              src: "/work/positive-space/kit-booklet.webp",
              w: 1334,
              h: 1334,
              alt: "The welcome kit booklet, Come in. Make it yours., with a key and charms on marigold",
            },
          },
        ],
      },
    ],
  },
];
