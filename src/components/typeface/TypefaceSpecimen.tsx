"use client";

import { useEffect, useRef, useState } from "react";
import { GLYPHS, layout } from "./glyphs";
import { TF_ACCENT, TypeWord } from "./TypeWord";

const ALPHABET = Object.keys(GLYPHS).sort();
const DEMO = ["A", "M", "S", "R", "Y", "E"];
const ROW1 = ALPHABET.slice(0, 6).join("");
const ROW2 = ALPHABET.slice(6).join("");
const ROW_SPAN = Math.max(layout(ROW1).width, layout(ROW2).width);

/** Replays its child's build each time it scrolls into view. */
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

/** Copy Ben still has to write (Ben's rule: his own words only). */
function Slot({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-md border border-dashed border-ink-tertiary px-4 py-3 text-(length:--bm-body) text-ink-tertiary">
      [Ben: {children}]
    </p>
  );
}

export function TypefaceSpecimen() {
  return (
    <div className="flex flex-col gap-[max(72px,8vw)]">
      <Hero />
      <Slot>one or two lines on the idea behind the typeface</Slot>
      <KitOfParts />
      <Alphabet />
      <Tester />
    </div>
  );
}

function Hero() {
  const [ref, round] = useInView<HTMLDivElement>();
  const [again, setAgain] = useState(0);
  const k = `${round}-${again}`;
  return (
    <section
      aria-label="The typeface"
      ref={ref}
      className="flex flex-col gap-[max(20px,2vw)]"
    >
      <h1 className="font-headline text-[clamp(44px,4.8vw,92px)] leading-none font-extrabold">
        [Typeface name]
      </h1>
      {/* a click builds the alphabet again */}
      <div
        onClick={() => setAgain((n) => n + 1)}
        className="flex flex-col gap-[max(18px,2vw)] text-ink"
      >
        <TypeWord key={`a${k}`} word={ROW1} span={ROW_SPAN} stagger={120} />
        <TypeWord
          key={`b${k}`}
          word={ROW2}
          span={ROW_SPAN}
          stagger={120}
          delay={600}
        />
      </div>
    </section>
  );
}

/** One letter at a time, big, on its grid, building from its parts. */
function KitOfParts() {
  const [i, setI] = useState(0);
  const [ref, round] = useInView<HTMLDivElement>();
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % DEMO.length), 2600);
    return () => clearInterval(t);
  }, []);
  return (
    <section
      aria-label="Kit of parts"
      ref={ref}
      className="grid gap-[max(24px,3vw)] md:grid-cols-[1fr_1.4fr] md:items-center"
    >
      <div className="flex flex-col gap-4">
        <h2 className="font-headline text-(length:--bm-title) leading-none font-extrabold">
          One kit of parts
        </h2>
        <Slot>how the grid and the walls, roofs and posts work</Slot>
      </div>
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

/** Every letter so far; hovering or tapping one builds it again. */
function Alphabet() {
  return (
    <section
      aria-label="Alphabet"
      className="flex flex-col gap-[max(20px,2vw)]"
    >
      <h2 className="font-headline text-(length:--bm-title) leading-none font-extrabold">
        Alphabet
      </h2>
      <ul className="grid grid-cols-3 gap-px overflow-hidden rounded-md bg-hairline sm:grid-cols-5 lg:grid-cols-7">
        {ALPHABET.map((ch) => (
          <Cell key={ch} ch={ch} />
        ))}
        {/* fill out the last row so no grey shows through */}
        {Array.from({ length: 21 - ALPHABET.length }, (_, i) => (
          <li key={`e${i}`} aria-hidden="true" className="bg-page" />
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
  const [text, setText] = useState("HOUSE");
  return (
    <section aria-label="Try it" className="flex flex-col gap-[max(20px,2vw)]">
      <h2 className="font-headline text-(length:--bm-title) leading-none font-extrabold">
        Try it
      </h2>
      <input
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, 14))}
        aria-label="Type a word"
        className="w-full max-w-[28ch] border-b border-hairline bg-transparent pb-2 text-(length:--bm-bio) text-ink uppercase outline-none focus:border-ink"
        style={{ caretColor: TF_ACCENT }}
      />
      <div className="text-ink">
        <TypeWord word={text || " "} build={false} missing />
      </div>
      <Slot>a short note that dashed boxes are letters not drawn yet</Slot>
    </section>
  );
}
