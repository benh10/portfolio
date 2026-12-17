"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { GLYPHS, layout } from "./glyphs";
import { TF_BLUE, TF_ORANGE, TF_YELLOW, TypeWord } from "./TypeWord";

const ALPHABET = Object.keys(GLYPHS).sort();
const DEMO = ["C", "A", "S", "E", "M", "Y"];

/** Bumps a counter each time the element scrolls into view, to replay. */
function useInView<T extends Element>() {
  const ref = useRef<T | null>(null);
  const [round, setRound] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && setRound((r) => r + 1),
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, round] as const;
}

/** Several lines of the typeface, all at one letter size, building in turn. */
function Lines({
  lines,
  replay,
  gap = "max(14px,1.6vw)",
  stagger = 110,
  cap,
}: {
  lines: string[];
  replay: string | number;
  gap?: string;
  stagger?: number;
  /** Fixed cap height (CSS length) so sizes match across panels. */
  cap?: string;
}) {
  const span = Math.max(...lines.map((l) => layout(l).width));
  // each line starts once the one above has finished
  const starts = lines.map((_, i) =>
    lines
      .slice(0, i)
      .reduce((t, l) => t + layout(l).letters.length * stagger + 200, 0),
  );
  return (
    <div
      className="flex flex-col items-start"
      style={{ gap, ...(cap ? { ["--cap" as string]: cap } : {}) }}
      aria-label={lines.join(" ")}
    >
      {lines.map((l, i) => {
        return (
          <TypeWord
            key={`${i}-${replay}`}
            word={l}
            span={span}
            delay={starts[i]}
            stagger={stagger}
            className={
              cap
                ? "block h-(--cap) w-auto max-w-full overflow-visible"
                : undefined
            }
          />
        );
      })}
    </div>
  );
}

/**
 * The page follows Ben's DF15 deck (Figma working doc, Oct 2026): cover,
 * explainer, inspiration, final design. Copy is his, from that deck.
 */
export function TypefaceSpecimen() {
  return (
    <div className="flex flex-col gap-[max(80px,9vw)]">
      <Cover />
      <Explainer />
      <Inspiration />
      <Final />
      <Specimens />
      <Alphabet />
      <Tester />
    </div>
  );
}

const HOUSES = [
  {
    src: "/work/typeface/house-1.webp",
    h: 430,
    alt: "A Case Study style house behind trees: a glass wall under a flat roof",
  },
  {
    src: "/work/typeface/house-2.webp",
    h: 431,
    alt: "Inside: floor-to-ceiling glass, a stone fireplace and a low flat ceiling",
  },
  {
    src: "/work/typeface/house-3.webp",
    h: 453,
    alt: "A slatted roof on thin steel posts over a terrace",
  },
];

/** Hero: CASE STUDY building in the typeface, full width, then a strip of
 * the houses it comes from. */
function Cover() {
  const [ref, round] = useInView<HTMLElement>();
  const [again, setAgain] = useState(0);
  return (
    <section
      ref={ref}
      aria-label="Case Study"
      className="flex flex-col gap-[max(40px,5vw)]"
    >
      <div
        onClick={() => setAgain((n) => n + 1)}
        className="min-h-[calc(70svh-80px)] content-center text-ink"
      >
        <h1 className="sr-only">Case Study, a typeface</h1>
        <Lines lines={["CASE", "STUDY"]} replay={`${round}-${again}`} />
      </div>
      <div className="grid grid-cols-3 gap-(--bm-gap)">
        {HOUSES.map((h, i) => (
          <Image
            key={h.src}
            src={h.src}
            alt={h.alt}
            width={736}
            height={h.h}
            priority={i === 0}
            className="aspect-[4/3] h-auto w-full object-cover"
          />
        ))}
      </div>
    </section>
  );
}

/** Ben's line, then one letter at a time on its grid, building from parts. */
function Explainer() {
  const [i, setI] = useState(0);
  const [ref, round] = useInView<HTMLElement>();
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % DEMO.length), 2600);
    return () => clearInterval(t);
  }, []);
  return (
    <section
      ref={ref}
      aria-label="The idea"
      className="grid gap-[max(32px,4vw)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:items-center"
    >
      <p className="max-w-[30ch] text-(length:--bm-bio) leading-[1.25] text-ink">
        A typeface built from the Case Study Houses of postwar Los Angeles: thin
        steel posts, flat roof planes and walls of glass, each letter assembled
        from the same set of standard parts.
      </p>
      <div className="text-ink">
        <TypeWord
          key={`${DEMO[i]}${round}`}
          word={DEMO[i]}
          span={340}
          grid
          step={160}
          className="mx-auto block h-auto w-[min(100%,560px)] overflow-visible"
        />
      </div>
    </section>
  );
}

const PHOTOS = [
  {
    src: "house-orange-posts",
    w: 700,
    h: 466,
    alt: "Glass house with orange steel posts and a slatted shade roof",
  },
  {
    src: "house-pool",
    w: 554,
    h: 554,
    alt: "Brick piers and a flat roof framing a courtyard pool",
  },
];

function Inspiration() {
  return (
    <section
      aria-label="Inspiration and sketches"
      className="flex flex-col gap-(--bm-gap)"
    >
      <div className="grid grid-cols-[1.5fr_1fr] gap-(--bm-gap)">
        {PHOTOS.map((p) => (
          <Image
            key={p.src}
            src={`/work/typeface/${p.src}.webp`}
            alt={p.alt}
            width={p.w}
            height={p.h}
            className="h-auto w-full"
          />
        ))}
      </div>
      {/* Ben's three sketchbook pages, cut into single sketches, inked at
          one scale and scattered on the deck orange (the same normalizing
          as the portfolio process slides). */}
      <Image
        src="/work/typeface/sketch-field-cream.webp"
        alt="Dozens of Ben's pen sketches of letters built from walls, roofs and posts, scattered on orange"
        width={2400}
        height={1500}
        className="h-auto w-full"
      />
    </section>
  );
}

/** Ben's final slides: HEY, CALI HOUSE on orange with the black bar, then
 * HELLO on yellow and MID MOD on blue. One grid, one letter size, one
 * padding, so the panels line up. */
const FINAL_CAP = "clamp(28px, 4.2vw, 64px)";
const PANEL =
  "flex items-center px-[max(24px,3.4vw)] py-[max(36px,4.4vw)]";
function Final() {
  const [ref, round] = useInView<HTMLElement>();
  return (
    <section
      ref={ref}
      aria-label="Final design"
      className="grid gap-(--bm-gap) md:grid-cols-2"
    >
      <div className="pb-[max(16px,2vw)] text-ink md:col-span-2">
        <Lines lines={["HEY"]} replay={`hey${round}`} cap={FINAL_CAP} />
      </div>
      <div
        className={`${PANEL} border-b-[max(10px,1vw)] border-[#111] text-white md:col-span-2`}
        style={{ background: TF_ORANGE }}
      >
        <Lines
          lines={["CALI", "HOUSE"]}
          replay={`ch${round}`}
          stagger={90}
          cap={FINAL_CAP}
        />
      </div>
      <div className={`${PANEL} text-[#111]`} style={{ background: TF_YELLOW }}>
        <Lines
          lines={["HELLO"]}
          replay={`he${round}`}
          stagger={90}
          cap={FINAL_CAP}
        />
      </div>
      <div className={`${PANEL} text-white`} style={{ background: TF_BLUE }}>
        <Lines
          lines={["MID", "MOD"]}
          replay={`mm${round}`}
          stagger={90}
          cap={FINAL_CAP}
        />
      </div>
    </section>
  );
}

const BLACK = "#111111";
// Words the 15 letters can set, in the deck's five colors.
const SPECIMENS: { word: string[]; bg: string; fg: string; wide?: boolean }[] =
  [
    { word: ["EAMES"], bg: TF_BLUE, fg: "#ffffff" },
    { word: ["STAHL"], bg: BLACK, fg: TF_YELLOW },
    { word: ["FLAT", "ROOF"], bg: TF_YELLOW, fg: BLACK },
    { word: ["DREAM", "HOUSE"], bg: TF_ORANGE, fg: "#ffffff", wide: true },
    { word: ["SOCAL"], bg: "#ffffff", fg: TF_BLUE },
    { word: ["MOTEL"], bg: TF_YELLOW, fg: TF_BLUE },
    { word: ["STAY", "COOL"], bg: TF_BLUE, fg: TF_YELLOW },
    { word: ["HOME"], bg: BLACK, fg: TF_ORANGE },
    { word: ["SUMMER"], bg: TF_YELLOW, fg: TF_ORANGE, wide: true },
    { word: ["CHAIR"], bg: TF_ORANGE, fg: BLACK },
  ];
/** Example words, each tile building as it scrolls in. */
function Specimens() {
  return (
    <section
      aria-label="Specimens"
      className="grid grid-cols-1 gap-(--bm-gap) sm:grid-cols-2 lg:grid-cols-3"
    >
      {SPECIMENS.map((t) => (
        <Tile key={t.word.join(" ")} {...t} />
      ))}
    </section>
  );
}

function Tile({
  word,
  bg,
  fg,
  wide,
}: {
  word: string[];
  bg: string;
  fg: string;
  wide?: boolean;
}) {
  const [ref, round] = useInView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={`flex aspect-[4/3] items-center px-[max(24px,3.4vw)] ring-1 ring-hairline ${
        wide ? "sm:col-span-2 sm:aspect-[8/3]" : ""
      }`}
      style={{ background: bg, color: fg }}
    >
      <Lines
        lines={word}
        replay={round}
        stagger={80}
        cap="clamp(22px, 2.6vw, 44px)"
      />
    </div>
  );
}

/** Every letter so far; hovering or tapping one builds it again. */
function Alphabet() {
  return (
    <section
      aria-label="Alphabet"
      className="flex flex-col gap-[max(20px,2vw)]"
    >
      <ul className="grid grid-cols-3 gap-px overflow-hidden rounded-md bg-hairline sm:grid-cols-5">
        {ALPHABET.map((ch) => (
          <Cell key={ch} ch={ch} />
        ))}
      </ul>
    </section>
  );
}

function Cell({ ch }: { ch: string }) {
  const [round, setRound] = useState(0);
  return (
    <li
      onPointerEnter={() => setRound((r) => r + 1)}
      onClick={() => setRound((r) => r + 1)}
      className="flex aspect-square items-center justify-center bg-page p-[18%] text-ink"
    >
      <TypeWord key={round} word={ch} build={round > 0} step={110} span={340} />
    </li>
  );
}

function Tester() {
  const [text, setText] = useState("MID MOD");
  return (
    <section aria-label="Try it" className="flex flex-col gap-[max(20px,2vw)]">
      <input
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, 14))}
        aria-label="Type a word in Case Study"
        className="w-full max-w-[28ch] border-b border-hairline bg-transparent pb-2 text-(length:--bm-bio) text-ink uppercase outline-none focus:border-ink"
        style={{ caretColor: TF_BLUE }}
      />
      <div className="text-ink">
        <TypeWord word={text || " "} build={false} missing />
      </div>
    </section>
  );
}
