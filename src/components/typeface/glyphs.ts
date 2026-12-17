/**
 * Ben's Shillington display typeface (DF15, Oct 2026): letters built like a
 * Case Study House from one kit of parts on one grid. Thick walls on the
 * left, thin 10-unit roofs, floors, crossbars and posts everywhere else,
 * struts as walls sheared at 1:3. Traced from his Illustrator artboard
 * (CASEYOHIFURLMO, with the final hanging-post M).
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
export const TRACK = 100; // space between letters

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
          [80, 0],
          [145, 0],
          [65, 240],
          [0, 240],
        ],
      },
      wall(330, 0, 10, 240),
      plane(80, 0, 260),
      plane(30, 150, 310),
    ],
  },
  C: {
    width: 340,
    parts: [wall(0, 0, 65, 240), plane(0, 0, 340), plane(0, 230, 340)],
  },
  E: {
    width: 340,
    parts: [
      wall(0, 0, 65, 240),
      plane(0, 0, 340),
      plane(0, 150, 265),
      plane(0, 230, 340),
    ],
  },
  F: {
    width: 340,
    parts: [wall(0, 0, 65, 240), plane(0, 0, 340), plane(0, 160, 265)],
  },
  H: {
    width: 340,
    parts: [wall(0, 0, 65, 240), wall(330, 0, 10, 240), plane(0, 160, 340)],
  },
  I: {
    width: 340,
    parts: [wall(130, 0, 80, 240), plane(0, 0, 340), plane(0, 230, 340)],
  },
  L: {
    width: 340,
    parts: [wall(0, 0, 65, 240), plane(0, 230, 265)],
  },
  M: {
    width: 340,
    parts: [
      wall(0, 0, 65, 240),
      wall(330, 0, 10, 240),
      plane(0, 0, 340),
      // the post hangs from the roof and stops on the lower divider
      wall(185, 0, 10, 160),
    ],
  },
  O: {
    width: 285,
    parts: [
      wall(0, 0, 65, 240),
      wall(275, 0, 10, 240),
      plane(0, 0, 285),
      plane(0, 230, 285),
    ],
  },
  R: {
    width: 340,
    parts: [
      wall(0, 0, 65, 240),
      wall(275, 0, 10, 160),
      wall(275, 160, 65, 80),
      plane(0, 0, 285),
      plane(0, 160, 340),
    ],
  },
  S: {
    width: 340,
    parts: [
      wall(0, 0, 65, 160),
      wall(275, 150, 65, 90),
      plane(0, 0, 340),
      plane(0, 150, 340),
      plane(0, 230, 340),
    ],
  },
  U: {
    width: 340,
    parts: [wall(0, 0, 65, 240), wall(330, 0, 10, 240), plane(0, 230, 340)],
  },
  Y: {
    width: 340,
    parts: [
      {
        kind: "strut",
        points: [
          [0, 0],
          [65, 0],
          [115, 155],
          [50, 155],
        ],
      },
      wall(275, 0, 65, 240),
      plane(50, 150, 290),
      plane(0, 230, 340),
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
