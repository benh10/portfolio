"use client";

import { useEffect, useRef, useState } from "react";
import { GLYPHS } from "./glyphs";
import { TF_BLUE, TF_YELLOW, TypeWord } from "./TypeWord";
import { useScrollBuild } from "./useScrollBuild";

const INK = "#111111";
const CREAM = "#f3ebd9";
const WHITE = "#ffffff";

type C = [bg: string, fg: string];

/** The joint worth zooming into on each letter, in glyph units. */
const JOINT: Record<string, [number, number]> = {
  A: [105, 155],
  C: [65, 5],
  D: [335, 235],
  E: [65, 155],
  F: [65, 165],
  H: [335, 165],
  I: [170, 235],
  L: [65, 235],
  M: [190, 10],
  O: [220, 235],
  R: [280, 165],
  S: [300, 158],
  T: [170, 10],
  U: [335, 235],
  Y: [275, 155],
};

/**
 * One letter, scaled k times around a joint and centered on it, filling a
 * tile (aspect measured live). The build still plays inside the crop.
 * `open` zooms back out to the whole letter (used on hover).
 */
function Crop({
  ch,
  k,
  colors,
  at,
  open = false,
  label,
  play,
  delay = 0,
}: {
  ch: string;
  k: number;
  colors: C;
  at?: [number, number];
  open?: boolean;
  label?: boolean;
  /** build once the row is reached; hidden until then */
  play: boolean;
  /** ms to wait, so the crop follows its word */
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState(false);
  const [r, setR] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      if (width && height) setR(width / height);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  const w = GLYPHS[ch].width;
  const [gx, gy] = at ?? JOINT[ch];
  // TypeWord pads 12 units round its viewBox and fits ("meet") the tile.
  const vbW = w + 24;
  const vbH = 264;
  const s = Math.min(r / vbW, 1 / vbH);
  const px = ((r - vbW * s) / 2 + (gx + 12) * s) / r;
  const py = (1 - vbH * s) / 2 + (gy + 12) * s;
  const zoomed = k > 1 && !(open && hover);
  return (
    <div
      ref={ref}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={() => setHover((h) => !h)}
      className="relative h-full w-full overflow-hidden"
      style={{ background: colors[0], color: colors[1] }}
    >
      <div
        className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)]"
        style={{
          transformOrigin: `${px * 100}% ${py * 100}%`,
          transform: zoomed
            ? `translate(${(0.5 - px) * 100}%, ${(0.5 - py) * 100}%) scale(${k})`
            : "none",
        }}
      >
        <TypeWord
          key={String(play)}
          word={ch}
          delay={delay}
          step={SLOW_STEP}
          className={`block h-full w-full overflow-visible ${play ? "" : "invisible"}`}
        />
      </div>
      {label && (
        <span className="absolute bottom-2 left-3 font-mono text-[11px] opacity-70">
          {ch}
        </span>
      )}
    </div>
  );
}

function Word({
  word,
  colors,
  play,
}: {
  word: string;
  colors: C;
  play: boolean;
}) {
  return (
    <div
      className="flex h-full w-full items-center px-[8%]"
      style={{ background: colors[0], color: colors[1] }}
    >
      <TypeWord
        key={String(play)}
        word={word}
        stagger={SLOW}
        className={`block h-auto w-full overflow-visible ${play ? "" : "invisible"}`}
      />
    </div>
  );
}

/** Ben Dec 17: the bento read as chaotic, so it is now three calm rows,
 * each one color: a whole word beside one close crop of a letter from it,
 * the crop side alternating. */
const ROWS: { word: string; ch: string; colors: C }[] = [
  { word: "EAMES", ch: "A", colors: [TF_BLUE, WHITE] },
  { word: "FLAT ROOF", ch: "R", colors: [CREAM, INK] },
  { word: "MOTEL", ch: "M", colors: [TF_YELLOW, INK] },
];

/** ms between letters / between parts of a letter: slow, so each word
 * assembles as you watch. */
const SLOW = 180;
const SLOW_STEP = 90;

export function TypeBento() {
  return (
    <section aria-label="Specimens" className="flex flex-col gap-(--bm-gap)">
      {ROWS.map((r, i) => (
        <Row key={r.word} row={r} flip={i % 2 === 1} />
      ))}
    </section>
  );
}

/** One row builds when it is the one scrolled to: the word, then its crop. */
function Row({ row, flip }: { row: (typeof ROWS)[number]; flip: boolean }) {
  const [ref, seen] = useScrollBuild<HTMLDivElement>();
  const wordMs = row.word.replace(/ /g, "").length * SLOW;
  return (
    <div
      ref={ref}
      className="grid grid-cols-1 gap-(--bm-gap) md:h-[min(18vw,300px)] md:grid-cols-3"
    >
      <div
        className={`aspect-[5/2] md:col-span-2 md:aspect-auto ${flip ? "md:order-2" : ""}`}
      >
        <Word word={row.word} colors={row.colors} play={seen} />
      </div>
      <div className="hidden md:block">
        <Crop
          ch={row.ch}
          k={1.8}
          colors={row.colors}
          play={seen}
          delay={wordMs}
        />
      </div>
    </div>
  );
}
