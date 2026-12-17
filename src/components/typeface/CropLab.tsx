"use client";

import { useEffect, useRef, useState } from "react";
import { GLYPHS } from "./glyphs";
import { TF_BLUE, TF_ORANGE, TF_YELLOW, TypeWord } from "./TypeWord";

const INK = "#111111";
const CREAM = "#f3ebd9";
const WHITE = "#ffffff";

type C = [bg: string, fg: string];
const COLORS: C[] = [
  [TF_ORANGE, WHITE],
  [TF_BLUE, WHITE],
  [TF_YELLOW, INK],
  [INK, TF_ORANGE],
  [CREAM, INK],
  [TF_BLUE, TF_YELLOW],
  [INK, TF_YELLOW],
  [TF_YELLOW, TF_BLUE],
];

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

function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [round, setRound] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && setRound((n) => n + 1),
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, round] as const;
}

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
}: {
  ch: string;
  k: number;
  colors: C;
  at?: [number, number];
  open?: boolean;
  label?: boolean;
}) {
  const [ref, round] = useInView<HTMLDivElement>();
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
          key={round}
          word={ch}
          className="block h-full w-full overflow-visible"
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

function Word({ word, colors }: { word: string; colors: C }) {
  const [ref, round] = useInView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className="flex h-full w-full items-center px-[8%]"
      style={{ background: colors[0], color: colors[1] }}
    >
      <TypeWord key={round} word={word} />
    </div>
  );
}

function Heading({ id, title, note }: { id: string; title: string; note: string }) {
  return (
    <div className="flex flex-col gap-1 pb-[max(16px,1.6vw)]">
      <p className="font-mono text-sm text-tertiary">Option {id}</p>
      <h2 className="text-xl font-medium text-ink">{title}</h2>
      <p className="max-w-[60ch] text-secondary">{note}</p>
    </div>
  );
}

/** A: a bento grid, whole words between big crops into joints. */
function Bento() {
  // [content, col span, row span] on a 6-column grid of square-ish rows
  const cells: {
    c: React.ReactNode;
    cls: string;
  }[] = [
    { c: <Crop ch="A" k={2.2} colors={COLORS[0]} />, cls: "col-span-2 row-span-2 md:col-span-3" },
    { c: <Word word="EAMES" colors={COLORS[1]} />, cls: "col-span-2 md:col-span-3" },
    { c: <Crop ch="S" k={2} colors={COLORS[2]} />, cls: "col-span-1" },
    { c: <Crop ch="M" k={2.2} colors={COLORS[3]} />, cls: "col-span-1" },
    { c: <Crop ch="T" k={2} colors={COLORS[4]} />, cls: "col-span-1" },
    { c: <Crop ch="O" k={2.2} colors={COLORS[5]} />, cls: "col-span-1" },
    { c: <Word word="FLAT ROOF" colors={COLORS[4]} />, cls: "col-span-2 md:col-span-3" },
    { c: <Crop ch="R" k={2} colors={COLORS[6]} />, cls: "col-span-1" },
    { c: <Crop ch="Y" k={2} colors={COLORS[0]} />, cls: "col-span-2" },
    { c: <Crop ch="E" k={2} colors={COLORS[7]} />, cls: "col-span-1" },
    { c: <Crop ch="C" k={2.2} colors={COLORS[1]} />, cls: "col-span-1" },
    { c: <Word word="MOTEL" colors={COLORS[2]} />, cls: "col-span-2 md:col-span-3" },
  ];
  return (
    <section>
      <Heading
        id="A"
        title="Bento"
        note="One 6-column grid. Whole words sit between close crops of where the parts meet: the A's strut under its crossbar, the M's hanging post, the R's leg."
      />
      <div className="grid grid-flow-row-dense auto-rows-[44vw] grid-cols-2 gap-(--bm-gap) md:auto-rows-[min(14vw,240px)] md:grid-cols-6">
        {cells.map((x, i) => (
          <div key={i} className={x.cls}>
            {x.c}
          </div>
        ))}
      </div>
    </section>
  );
}

/** B: zoom rows, each letter from whole to joint to a single edge. */
function ZoomRows() {
  const rows: [string, C][] = [
    ["A", COLORS[0]],
    ["S", COLORS[1]],
    ["Y", COLORS[2]],
    ["M", COLORS[3]],
  ];
  return (
    <section>
      <Heading
        id="B"
        title="Zoom rows"
        note="Each row walks into one letter: the whole letter, the joint, then one edge. Columns narrow as the crop tightens."
      />
      <div className="flex flex-col gap-(--bm-gap)">
        {rows.map(([ch, c]) => (
          <div
            key={ch}
            className="grid h-[44vw] grid-cols-[1.4fr_1fr_0.6fr] gap-(--bm-gap) md:h-[min(22vw,380px)]"
          >
            <Crop ch={ch} k={1} colors={c} />
            <Crop ch={ch} k={2} colors={c} />
            <Crop ch={ch} k={4} colors={c} />
          </div>
        ))}
      </div>
    </section>
  );
}

/** C: contact sheet, every letter cropped; hover or tap pulls back. */
function Contact() {
  const order = "ACDEFHILMORSTUY".split("");
  return (
    <section>
      <Heading
        id="C"
        title="Contact sheet"
        note="All 15 letters as tight crops in one square grid. Hover (or tap) a tile and it pulls back to show the whole letter."
      />
      <div className="grid grid-cols-3 gap-(--bm-gap) md:grid-cols-5">
        {order.map((ch, i) => (
          <div key={ch} className="aspect-square">
            <Crop
              ch={ch}
              k={2.2}
             
              colors={COLORS[i % COLORS.length]}
              open
              label
            />
          </div>
        ))}
      </div>
    </section>
  );
}

export function CropLab() {
  return (
    <div className="flex flex-col gap-[max(80px,8vw)]">
      <Bento />
      <ZoomRows />
      <Contact />
    </div>
  );
}
