"use client";

import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { CAP, GLYPHS } from "./glyphs";
import { TF_ACCENT as ACCENT, TypeWord } from "./TypeWord";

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
  const touch = useRef(false);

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
      <Link
        href="/typeface"
        aria-describedby={open ? id : undefined}
        onPointerDown={(e) => (touch.current = e.pointerType !== "mouse")}
        // Ben Dec 17: the words link to the typeface page. Mouse: hover
        // previews, click goes. Touch: first tap previews, second tap goes.
        onClick={(e) => {
          if (touch.current && !open) {
            e.preventDefault();
            show();
          }
        }}
        // keyboard focus opens it; a tap's focus must not, or the tap's click
        // would close it again straight away
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && show()}
        onBlur={hide}
        data-track="Easter egg"
        data-track-link="Typeface"
        className="group inline cursor-pointer whitespace-nowrap text-ink underline decoration-dotted decoration-[0.08em] underline-offset-[0.14em] hover:decoration-solid"
        style={{ textDecorationColor: ACCENT }}
      >
        {children}
        <RoofGlyph />
      </Link>
      {open && (
        <span
          ref={card}
          id={id}
          role="tooltip"
          className="tf-card pointer-events-none absolute bottom-[calc(100%+0.7em)] left-0 z-20 block w-[min(19em,calc(100vw-2*var(--bm-tx)))] rounded-[0.35em] bg-[#f4f1ea] px-[1.1em] pt-[1.2em] pb-[0.9em] text-[#121212] shadow-[0_0.6em_2em_-0.6em_rgba(0,0,0,0.55)]"
        >
          <TypeWord key={round} word={word} />
          {caption && (
            <span className="mt-[0.8em] block text-[0.62em] leading-[1.35] text-[#121212a8]">
              {caption}
            </span>
          )}
          <span className="mt-[0.7em] block text-[0.62em] font-medium text-[#121212]">
            <span className="[@media(hover:hover)]:hidden">
              Tap again to see the typeface →
            </span>
            <span className="hidden [@media(hover:hover)]:inline">
              Click to see the typeface →
            </span>
          </span>
        </span>
      )}
    </span>
  );
}

/**
 * The hint: one letter of the typeface, tiny, in the accent color (Ben Dec
 * 17: "pick another letter for the little icon", was a C-like roof mark).
 */
function RoofGlyph({ ch = "A" }: { ch?: string }) {
  const g = GLYPHS[ch];
  return (
    <svg
      viewBox={`0 0 ${g.width} ${CAP}`}
      className="ml-[0.14em] inline-block h-[0.52em] w-auto -translate-y-[0.6em] align-baseline transition-transform duration-300 group-hover:-translate-y-[0.75em] motion-reduce:transition-none"
      aria-hidden="true"
    >
      <g fill={ACCENT}>
        {g.parts.map((p, i) =>
          p.kind === "strut" ? (
            <polygon key={i} points={p.points.map((q) => q.join(",")).join(" ")} />
          ) : (
            <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} />
          ),
        )}
      </g>
    </svg>
  );
}
