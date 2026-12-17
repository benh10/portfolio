"use client";

import Image from "next/image";
import { useState } from "react";
import { GLYPHS, layout } from "./glyphs";
import { TypeBento } from "./TypeBento";
import { TF_BLUE, TF_ORANGE, TF_YELLOW, TypeWord } from "./TypeWord";
import { useScrollBuild } from "./useScrollBuild";

const ALPHABET = Object.keys(GLYPHS).sort();

/** Several lines of the typeface, all at one letter size, building in turn. */
function Lines({
  lines,
  play,
  gap = "max(14px,1.6vw)",
  stagger = 110,
  cap,
}: {
  lines: string[];
  /** build only once this turns true; hidden until then */
  play: boolean;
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
            key={`${i}-${play}`}
            word={l}
            span={span}
            delay={starts[i]}
            stagger={stagger}
            className={`${
              cap
                ? "block h-(--cap) w-auto max-w-full overflow-visible"
                : "block h-auto w-full overflow-visible"
            } ${play ? "" : "invisible"}`}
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
    <div className="flex flex-col gap-[max(40px,4.4vw)]">
      <Cover />
      <Explainer />
      <Inspiration />
      <Sketches />
      {/* Ben Dec 17: Final and the specimen rows read as one block */}
      <div className="flex flex-col gap-(--bm-gap)">
        <Final />
        <TypeBento />
      </div>
      <Alphabet />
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
  const [again, setAgain] = useState(0);
  // Ben Dec 17: the hero sits on the deck yellow, letters stay black
  return (
    <section
      aria-label="Case Study"
      onClick={() => setAgain((n) => n + 1)}
      className="px-[max(20px,3.4vw)] py-[max(40px,5vw)] text-[#111]"
      style={{ background: TF_YELLOW }}
    >
      <h1 className="sr-only">Case Study, a typeface</h1>
      <Lines key={again} lines={["CASE", "STUDY"]} play />
    </section>
  );
}

/** The houses it comes from, in one strip under the explainer. */
function HouseStrip() {
  return (
    <div className="grid grid-cols-3 gap-(--bm-gap)">
      {HOUSES.map((h) => (
        <Image
          key={h.src}
          src={h.src}
          alt={h.alt}
          width={736}
          height={h.h}
          className="aspect-[4/3] h-auto w-full object-cover"
        />
      ))}
    </div>
  );
}

/** Ben's line. (Ben Dec 17: the big letter cycling beside it is gone.) */
function Explainer() {
  return (
    <section aria-label="The idea">
      <p className="max-w-[30ch] text-(length:--bm-bio) leading-[1.25] text-ink">
        A typeface built from the Case Study Houses of postwar Los Angeles: thin
        steel posts, flat roof planes and walls of glass, each letter assembled
        from the same set of standard parts.
      </p>
    </section>
  );
}

// Ben Dec 17: his two photos plus two Commons shots (Stahl House #22,
// Eames House #8), kept small so they sit with the rest
const PHOTOS = [
  {
    src: "house-orange-posts",
    alt: "Glass house with orange steel posts and a slatted shade roof",
  },
  {
    src: "house-pool",
    alt: "Brick piers and a flat roof framing a courtyard pool",
  },
  {
    src: "stahl-01",
    alt: "The Stahl House's glass corner cantilevered over Los Angeles",
  },
  {
    src: "eames-05",
    alt: "The Eames House: black steel frame with white, blue and red panels",
  },
];

function Inspiration() {
  // Ben Dec 17: the house strip and these photos read as one block
  return (
    <section aria-label="Inspiration" className="flex flex-col gap-(--bm-gap)">
      <HouseStrip />
      <div className="grid grid-cols-2 gap-(--bm-gap) md:grid-cols-4">
        {PHOTOS.map((p) => (
          <Image
            key={p.src}
            src={`/work/typeface/${p.src}.webp`}
            alt={p.alt}
            width={960}
            height={720}
            sizes="(min-width: 768px) 25vw, 50vw"
            className="aspect-[4/3] h-auto w-full object-cover"
          />
        ))}
      </div>
      <p className="text-[13px] text-ink/50">
        Stahl House (Case Study House #22) and Eames House (#8) photos by Kyle,
        CC BY 2.0, via{" "}
        <a
          className="underline"
          href="https://commons.wikimedia.org/wiki/Category:Case_Study_Houses"
        >
          Wikimedia Commons
        </a>
        .
      </p>
    </section>
  );
}

/** Ben's three sketchbook pages, cut into single sketches, inked at one
 * scale and scattered on cream (the same normalizing as the portfolio
 * process slides). */
function Sketches() {
  return (
    <Image
      src="/work/typeface/sketch-field-cream.webp"
      alt="Dozens of Ben's pen sketches of letters built from walls, roofs and posts, scattered on cream"
      width={2400}
      height={1500}
      className="h-auto w-full"
    />
  );
}

/** Ben's final slides: CALI HOUSE on orange, then
 * HELLO on yellow and MID MOD on blue. One grid, one letter size, one
 * padding, so the panels line up. */
const FINAL_CAP = "clamp(28px, 4.2vw, 64px)";
/** ms between letters: slow, so each word assembles as you watch */
const SLOW = 180;
const PANEL = "flex items-center px-[max(24px,3.4vw)] py-[max(36px,4.4vw)]";
function Final() {
  return (
    <section
      aria-label="Final design"
      className="grid gap-(--bm-gap) md:grid-cols-2"
    >
      <Panel lines={["CALI", "HOUSE"]} bg={TF_ORANGE} fg="text-white" wide />
      <Panel lines={["HELLO"]} bg={TF_YELLOW} fg="text-[#111]" />
      <Panel lines={["MID", "MOD"]} bg={TF_BLUE} fg="text-white" />
    </section>
  );
}

/** One panel builds when it is the one scrolled to. */
function Panel({
  lines,
  bg,
  fg,
  wide = false,
}: {
  lines: string[];
  bg: string;
  fg: string;
  wide?: boolean;
}) {
  const [ref, seen] = useScrollBuild<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={`${PANEL} ${fg} ${wide ? "md:col-span-2" : ""}`}
      style={{ background: bg }}
    >
      <Lines lines={lines} play={seen} stagger={SLOW} cap={FINAL_CAP} />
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
