"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { CAP, layout, type Part } from "./glyphs";

// Palm Springs turquoise, so this egg reads apart from the orange hoops one.
const ACCENT = "#3fb8ae";

/**
 * "mid-century houses" in Ben's Connect line, with his Shillington display
 * typeface hidden behind it (Ben Dec 17). Hover or focus on desktop, tap on
 * phones: a small card rises above the words and the word HOUSE builds
 * itself out of the typeface's parts, walls first, then roofs and floors.
 * The tiny cantilevered roof after the words is the hint.
 */
export function TypefaceEasterEgg({
  children = "mid\u2011century houses",
  word = "HOUSE",
  caption,
}: {
  children?: React.ReactNode;
  word?: string;
  caption?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  // remount the word each time so it builds again on every reveal
  const [round, setRound] = useState(0);
  const wrap = useRef<HTMLSpanElement | null>(null);
  const card = useRef<HTMLSpanElement | null>(null);

  // keep the card on screen when the words sit near the right edge (phones)
  useLayoutEffect(() => {
    const c = card.current;
    if (!open || !c) return;
    c.style.translate = "0";
    const r = c.getBoundingClientRect();
    const edge = document.documentElement.clientWidth - 16;
    if (r.right > edge)
      c.style.translate = `${Math.max(edge - r.right, 16 - r.left)}px 0`;
  }, [open, round]);
  const id = useId();

  const show = () => {
    setOpen((was) => {
      if (!was) setRound((r) => r + 1);
      return true;
    });
  };
  const hide = () => setOpen(false);

  // a tap anywhere else (or Escape) closes it on phones
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) hide();
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && hide();
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <span
      ref={wrap}
      className="relative inline"
      onPointerEnter={(e) => e.pointerType === "mouse" && show()}
      onPointerLeave={(e) => e.pointerType === "mouse" && hide()}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onClick={() => (open ? hide() : show())}
        // keyboard focus opens it; a tap's focus must not, or the tap's click
        // would close it again straight away
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && show()}
        onBlur={hide}
        data-track="Easter egg"
        data-track-link="Typeface"
        className="group inline cursor-pointer text-ink underline decoration-dotted decoration-[0.08em] underline-offset-[0.14em] hover:decoration-solid"
        style={{ textDecorationColor: ACCENT }}
      >
        {children}
        <RoofGlyph />
      </button>
      {open && (
        <span
          ref={card}
          id={id}
          role="tooltip"
          className="tf-card pointer-events-none absolute bottom-[calc(100%+0.7em)] left-0 z-20 block w-[min(19em,calc(100vw-2*var(--bm-tx)))] rounded-[0.35em] bg-[#f4f1ea] px-[1.1em] pt-[1.2em] pb-[0.9em] text-[#121212] shadow-[0_0.6em_2em_-0.6em_rgba(0,0,0,0.55)]"
        >
          <Word key={round} word={word} />
          {caption && (
            <span className="mt-[0.8em] block text-[0.62em] leading-[1.35] text-[#121212a8]">
              {caption}
            </span>
          )}
        </span>
      )}
    </span>
  );
}

/** The word, set in the typeface, each part timed to build in order. */
function Word({ word }: { word: string }) {
  const { letters, width } = layout(word);
  const pad = 12;
  return (
    <svg
      viewBox={`${-pad} ${-pad} ${width + pad * 2} ${CAP + pad * 2}`}
      className="block h-auto w-full overflow-visible"
      role="img"
      aria-label={word}
    >
      {letters.map(({ ch, x, glyph }, li) => {
        // walls go up first, then the struts, then roofs and floors go on
        const order = [...glyph.parts].sort((a, b) => rank(a) - rank(b));
        return (
          <g key={li} transform={`translate(${x} 0)`} data-letter={ch}>
            {order.map((p, pi) => {
              const delay = `${li * 90 + pi * 70}ms`;
              return <Piece key={pi} part={p} delay={delay} />;
            })}
          </g>
        );
      })}
    </svg>
  );
}

const rank = (p: Part) => (p.kind === "wall" ? 0 : p.kind === "strut" ? 1 : 2);

function Piece({ part, delay }: { part: Part; delay: string }) {
  const style = { animationDelay: delay } as React.CSSProperties;
  if (part.kind === "strut")
    return (
      <polygon
        className="tf-strut"
        style={style}
        points={part.points.map((p) => p.join(",")).join(" ")}
        fill="currentColor"
      />
    );
  return (
    <rect
      className={part.kind === "wall" ? "tf-wall" : "tf-plane"}
      style={{
        ...style,
        transformOrigin: `${part.x}px ${part.y + part.h}px`,
      }}
      x={part.x}
      y={part.y}
      width={part.w}
      height={part.h}
      fill="currentColor"
    />
  );
}

/**
 * The hint: a tiny house in the typeface's own parts (a thick wall, a post
 * and a flat roof). On hover the roof slides out into a cantilever.
 */
function RoofGlyph() {
  return (
    <svg
      viewBox="0 0 24 16"
      className="ml-[0.12em] inline-block h-[0.42em] w-[0.63em] -translate-y-[0.6em] align-baseline"
      aria-hidden="true"
    >
      <g fill={ACCENT}>
        <rect x="1" y="3" width="6" height="13" />
        <rect x="17" y="3" width="1.6" height="13" />
        <rect
          x="1"
          y="2"
          width="18"
          height="2"
          className="origin-left transition-transform duration-300 group-hover:scale-x-[1.28] motion-reduce:transition-none"
        />
      </g>
    </svg>
  );
}
