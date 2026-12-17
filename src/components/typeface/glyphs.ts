/**
 * Ben's Shillington display typeface (DF15, Oct 2026): letters built like a
 * Case Study House from one kit of parts on one grid. Thick walls on the
 * left, thin 10-unit roofs, floors, crossbars and posts everywhere else,
 * struts as walls sheared at 1:3. Shapes taken straight from his final
 * Illustrator file (Untitled-5.ai, Oct 12: CASEYDHIFURLMOT), snapped to
 * the 5-unit grid. 15 letters so far: A C D E F H I L M O R S T U Y.
 *
 * Units: cap height 240, y grows down from the cap line. Each part is either
 * a "wall" (rises from its base) or a "plane" (slides in from the right),
 * which is how the reveal assembles each letter.
 */
export type Part =
  | { kind: "wall" | "plane"; x: number; y: number; w: number; h: number }
  | { kind: "strut"; points: [number, number][] };

export type Glyph = { width: number; parts: Part[] };

export const CAP = 240;
export const TRACK = 80; // space between letters (Ben's HELLO setting)

const wall = (x: number, y: number, w: number, h: number): Part => ({
  kind: "wall",
  x,
  y,
  w,
  h,
});
const plane = (x: number, y: number, w: number, h = 10): Part => ({
  kind: "plane",
  x,
  y,
  w,
  h,
});

export const GLYPHS: Record<string, Glyph> = {
  A: {
    width: 340,
    parts: [
      {
        kind: "strut",
        points: [
          [65, 240],
          [0, 240],
          [80, 0],
          [145, 0],
        ],
      },
      plane(125, 0, 215, 10),
      plane(60, 150, 280, 10),
      wall(330, 5, 10, 235),
    ],
  },
  C: {
    width: 340,
    parts: [
      wall(0, 0, 65, 240),
      plane(65, 0, 275, 10),
      plane(65, 230, 275, 10),
    ],
  },
  D: {
    width: 340,
    parts: [
      wall(0, 10, 65, 220),
      plane(0, 0, 340, 10),
      plane(0, 230, 340, 10),
      wall(330, 10, 10, 220),
    ],
  },
  E: {
    width: 340,
    parts: [
      wall(0, 0, 65, 240),
      plane(65, 150, 200, 10),
      plane(65, 0, 275, 10),
      plane(65, 230, 275, 10),
    ],
  },
  F: {
    width: 340,
    parts: [
      wall(0, 0, 65, 240),
      plane(65, 0, 275, 10),
      plane(65, 160, 200, 10),
    ],
  },
  H: {
    width: 340,
    parts: [
      wall(0, 0, 65, 240),
      plane(65, 160, 275, 10),
      wall(330, 0, 10, 240),
    ],
  },
  I: {
    width: 340,
    parts: [
      wall(130, 10, 80, 220),
      plane(0, 230, 340, 10),
      plane(0, 0, 340, 10),
    ],
  },
  L: {
    width: 265,
    parts: [plane(65, 230, 200, 10), wall(0, 0, 65, 240)],
  },
  M: {
    width: 340,
    parts: [
      plane(65, 0, 275, 10),
      wall(185, 10, 10, 150),
      wall(330, 10, 10, 230),
      wall(0, 0, 65, 240),
    ],
  },
  O: {
    width: 285,
    parts: [
      plane(10, 0, 210, 10),
      plane(0, 230, 220, 10),
      wall(0, 0, 10, 230),
      wall(220, 0, 65, 240),
    ],
  },
  R: {
    width: 340,
    parts: [
      wall(0, 0, 65, 240),
      plane(65, 160, 275, 10),
      plane(65, 0, 220, 10),
      wall(275, 10, 10, 150),
      wall(275, 170, 65, 70),
    ],
  },
  S: {
    width: 340,
    parts: [
      wall(0, 0, 65, 160),
      wall(275, 160, 65, 80),
      plane(65, 150, 275, 10),
      plane(0, 230, 275, 10),
      plane(65, 0, 275, 10),
    ],
  },
  T: {
    width: 340,
    parts: [wall(130, 10, 80, 230), plane(0, 0, 340, 10)],
  },
  U: {
    width: 340,
    parts: [
      wall(0, 0, 65, 240),
      plane(65, 230, 275, 10),
      wall(330, 0, 10, 240),
    ],
  },
  Y: {
    width: 340,
    parts: [
      {
        kind: "strut",
        points: [
          [118.5, 160],
          [53.5, 160],
          [0, 0],
          [65, 0],
        ],
      },
      wall(275, 0, 65, 240),
      plane(65, 150, 210, 10),
      plane(0, 230, 275, 10),
    ],
  },
};

/** Lay a word out left to right. Letters it doesn't have are skipped, or
 * with `missing` kept as empty boxes (`gaps`) so a tester shows them. */
export function layout(word: string, missing = false) {
  let x = 0;
  const letters: { ch: string; x: number; glyph: Glyph }[] = [];
  const gaps: { ch: string; x: number; width: number }[] = [];
  for (const ch of word.toUpperCase()) {
    if (ch === " ") {
      x += 240;
      continue;
    }
    const glyph = GLYPHS[ch];
    if (!glyph) {
      if (!missing) continue;
      gaps.push({ ch, x, width: 340 });
      x += 340 + TRACK;
      continue;
    }
    letters.push({ ch, x, glyph });
    x += glyph.width + TRACK;
  }
  return { letters, gaps, width: Math.max(0, x - TRACK) };
}
