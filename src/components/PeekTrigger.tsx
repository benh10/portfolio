"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

/**
 * Ben Dec 17: the Connect easter eggs are just an underline. Hover (mouse)
 * or a first tap (touch) opens a small preview card above the words, a
 * "portal" into what's behind them; clicking the words or the card, or a
 * second tap, expands it (`onExpand`).
 */
export function PeekTrigger({
  children,
  color,
  preview,
  label,
  onExpand,
  track,
}: {
  children: React.ReactNode;
  /** underline color */
  color: string;
  /** the card's picture: animation, still, whatever fits */
  preview: (round: number) => React.ReactNode;
  /** what expanding does, e.g. "Play" or "See the typeface" */
  label: string;
  onExpand: () => void;
  track: string;
}) {
  const [open, setOpen] = useState(false);
  const [round, setRound] = useState(0);
  const wrap = useRef<HTMLSpanElement | null>(null);
  const card = useRef<HTMLSpanElement | null>(null);
  const touch = useRef(false);
  const id = useId();

  const show = () =>
    setOpen((was) => {
      if (!was) setRound((r) => r + 1);
      return true;
    });
  const hide = () => setOpen(false);
  const expand = () => {
    hide();
    onExpand();
  };

  // keep the card on screen when the words sit near an edge (phones)
  useLayoutEffect(() => {
    const c = card.current;
    if (!open || !c) return;
    c.style.translate = "0";
    const r = c.getBoundingClientRect();
    const edge = document.documentElement.clientWidth - 16;
    if (r.right > edge)
      c.style.translate = `${Math.max(edge - r.right, 16 - r.left)}px 0`;
    else if (r.left < 16) c.style.translate = `${16 - r.left}px 0`;
  }, [open, round]);

  // a tap anywhere else (or Escape) closes it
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
        aria-describedby={open ? id : undefined}
        onPointerDown={(e) => (touch.current = e.pointerType !== "mouse")}
        onClick={() => (touch.current && !open ? show() : expand())}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && show()}
        data-track="Easter egg"
        data-track-link={track}
        className="peek-dots inline cursor-pointer text-ink"
        style={{ "--dot": color } as React.CSSProperties}
      >
        {children}
      </button>
      {open && (
        // the transparent bottom padding bridges the gap to the words, so
        // the mouse can travel up onto the card without closing it
        <span
          ref={card}
          id={id}
          role="tooltip"
          className="absolute bottom-full left-0 z-20 block pb-[0.6em]"
        >
          <span
            onClick={expand}
            className="tf-card block w-[min(15em,calc(100vw-32px))] cursor-pointer overflow-hidden rounded-[0.4em] bg-[#f4f1ea] text-[#121212] shadow-[0_0.6em_2em_-0.6em_rgba(0,0,0,0.6)]"
          >
            <span className="relative block aspect-[16/10] overflow-hidden">
              {preview(round)}
            </span>
            <span className="flex items-center justify-between px-[0.8em] py-[0.55em] text-[0.6em] font-medium">
              <span>{label}</span>
              <span aria-hidden="true">↗</span>
            </span>
          </span>
        </span>
      )}
    </span>
  );
}
