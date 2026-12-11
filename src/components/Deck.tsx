"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ProgressRail, SlideFooter } from "@/components/SlideFooter";

export type Slide = {
  id: string;
  /** Footer label, e.g. "About". */
  label: string;
  content: ReactNode;
  /** Full-bleed slide: content runs edge to edge and the status line and
   *  progress rail hide (Figma: footer hidden on true full bleed). */
  bleed?: boolean;
  /** Dark image under the header: header switches to light ink. */
  dark?: boolean;
};

// Slides this far from the current one are mounted (so images load just
// ahead of the visitor); slides once mounted stay mounted.
const MOUNT_AHEAD = 2;

type DeckProps = {
  slides: Slide[];
  /** Slide the header's index icon jumps to. */
  indexSlideId: string;
};

// Transition: the incoming slide fades in while drifting SHIFT % in from
// the side you're heading to; the outgoing one fades out the other way.
const SHIFT = 4;
const REVEAL_MASK =
  "linear-gradient(to bottom, #000 33.33%, transparent 66.67%)";

// A swipe must travel this far (px), or be a quick flick, to change slide.
const SWIPE_DISTANCE = 60;
const FLICK_VELOCITY = 0.4; // px per ms

// Wheel / trackpad: one gesture moves one slide. Scroll this far (px) to
// trigger; then ignore the wheel until it has been quiet for WHEEL_QUIET ms
// (so trackpad inertia can't skip slides), and at least WHEEL_MIN_GAP ms.
const WHEEL_THRESHOLD = 40;
const WHEEL_QUIET = 180;
const WHEEL_MIN_GAP = 450;

/**
 * Full-screen slide deck. One slide shows at a time; changing slide is a
 * quick crossfade that drifts in from the direction of travel.
 *
 * Desktop: arrows appear on hover at the slide's left and right edges, and
 * ← → (also ↑ ↓, Page Up/Down, Home/End) change slide.
 * Mouse wheel or trackpad scroll (either axis) also moves one slide per
 * gesture.
 * Touch: swipe left/right (the slide follows the finger) or up/down.
 *
 * A small wordmark (back to the first slide) sits top left and an index
 * icon (jumps to the index slide) sits top right.
 */
export function Deck({ slides, indexSlideId }: DeckProps) {
  const total = slides.length;
  const [current, setCurrent] = useState(0);
  // Set once the visitor first leaves the first slide; the hint never returns.
  const [navigated, setNavigated] = useState(false);
  // Finger drag, as a fraction of the screen width.
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  // Slides whose content has been mounted so far. Updated during render
  // when the current slide moves somewhere new.
  const [mounted, setMounted] = useState<ReadonlySet<number>>(() => new Set());
  if (!mounted.has(current)) {
    const next = new Set(mounted);
    for (let i = current - MOUNT_AHEAD; i <= current + MOUNT_AHEAD; i++) next.add(i);
    setMounted(next);
  }

  const go = useCallback(
    (i: number) => {
      const next = Math.max(0, Math.min(total - 1, i));
      if (next !== 0) setNavigated(true);
      setCurrent(next);
    },
    [total],
  );

  // Deep links: #slide-id opens that slide (e.g. benholland.io/#keen), and
  // the address bar follows the current slide so it can be shared.
  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const i = id ? slides.findIndex((s) => s.id === id) : -1;
      if (i >= 0) go(i);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [slides, go]);

  useEffect(() => {
    const id = slides[current]?.id;
    const url =
      current === 0 || !id
        ? window.location.pathname + window.location.search
        : `#${id}`;
    window.history.replaceState(window.history.state, "", url);
  }, [current, slides]);

  // Keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, [contenteditable]")) return;

      const step: Record<string, number> = {
        ArrowRight: 1,
        ArrowDown: 1,
        PageDown: 1,
        ArrowLeft: -1,
        ArrowUp: -1,
        PageUp: -1,
      };
      if (e.key in step) {
        e.preventDefault();
        setCurrent((c) => {
          const next = Math.max(0, Math.min(total - 1, c + step[e.key]));
          if (next !== 0) setNavigated(true);
          return next;
        });
      } else if (e.key === "Home") {
        e.preventDefault();
        setCurrent(0);
      } else if (e.key === "End") {
        e.preventDefault();
        if (total > 1) setNavigated(true);
        setCurrent(total - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total]);

  // Mouse wheel / trackpad
  useEffect(() => {
    let acc = 0;
    let locked = false;
    let lockedAt = 0;
    let last = 0;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; // pinch zoom
      e.preventDefault();
      const now = e.timeStamp;
      const quiet = now - last;
      last = now;
      if (locked) {
        if (quiet < WHEEL_QUIET || now - lockedAt < WHEEL_MIN_GAP) return;
        locked = false;
      }
      if (quiet > WHEEL_QUIET) acc = 0;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      const delta =
        (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * unit;
      acc += delta;
      if (Math.abs(acc) < WHEEL_THRESHOLD) return;
      const dir = acc > 0 ? 1 : -1;
      acc = 0;
      locked = true;
      lockedAt = now;
      setCurrent((c) => {
        const next = Math.max(0, Math.min(total - 1, c + dir));
        if (next !== 0) setNavigated(true);
        return next;
      });
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [total]);

  // Touch swipe, horizontal or vertical. touch-action: pinch-zoom leaves
  // only pinch zoom to the browser; every swipe comes to us. Horizontal
  // swipes drag the slide with the finger; vertical ones change slide on
  // release, like a scroll.
  const touch = useRef<{
    id: number;
    x: number;
    y: number;
    t: number;
    axis: "x" | "y" | null;
  } | null>(null);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "touch" || touch.current) return;
    touch.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      t: e.timeStamp,
      axis: null,
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const s = touch.current;
    if (!s || s.id !== e.pointerId) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (!s.axis && Math.hypot(dx, dy) > 8) {
      s.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (s.axis === "x") setDragging(true);
    }
    if (s.axis !== "x") return;
    // Rubber-band past the first and last slide.
    const atEdge = (dx > 0 && current === 0) || (dx < 0 && current === total - 1);
    setDragX((atEdge ? dx / 4 : dx) / window.innerWidth);
  };

  const endTouch = (e: React.PointerEvent, cancelled = false) => {
    const s = touch.current;
    if (!s || s.id !== e.pointerId) return;
    touch.current = null;
    if (s.axis && !cancelled) {
      // Left or up goes forward; right or down goes back.
      const d = s.axis === "x" ? e.clientX - s.x : e.clientY - s.y;
      const v = Math.abs(d) / Math.max(1, e.timeStamp - s.t);
      if (Math.abs(d) > SWIPE_DISTANCE || v > FLICK_VELOCITY) {
        go(current + (d < 0 ? 1 : -1));
      }
    }
    setDragging(false);
    setDragX(0);
  };

  const bleed = !!slides[current]?.bleed;
  const dark = !!slides[current]?.dark;

  const indexSlide = Math.max(
    0,
    slides.findIndex((s) => s.id === indexSlideId),
  );

  return (
    <main
      className="group/deck relative h-svh touch-pinch-zoom overflow-hidden bg-page select-none"
      aria-roledescription="carousel"
      aria-label="Portfolio"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => endTouch(e)}
      onPointerCancel={(e) => endTouch(e, true)}
      onClick={(e) => {
        // In-deck links: href="#slide-id" jumps to that slide.
        const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
        const i = a ? slides.findIndex((s) => `#${s.id}` === a.getAttribute("href")) : -1;
        if (i >= 0) {
          e.preventDefault();
          go(i);
        }
      }}
    >
      {/* Header: small wordmark (back to the first slide) and index icon.
          Hidden on the first slide; secondary gray so it sits behind the
          slide content in the hierarchy. */}
      <header
        className={`pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-slide-x pt-slide-y transition-[opacity,color] duration-300 ${
          dark ? "text-white/75" : "text-ink-secondary"
        } ${current === 0 ? "invisible opacity-0" : ""}`}
        aria-hidden={current === 0}
        inert={current === 0}
      >
        <button
          type="button"
          onClick={() => go(0)}
          className={`pointer-events-auto -ml-[0.036em] cursor-pointer font-headline text-wordmark font-extrabold uppercase transition-colors ${
            dark ? "hover:text-white" : "hover:text-ink"
          }`}
          aria-label="Ben Holland, back to start"
        >
          Ben Holland
        </button>
        <button
          type="button"
          onClick={() => go(indexSlide)}
          // Hidden while the Index slide itself is showing.
          className={`-m-2 flex cursor-pointer p-2 transition-[opacity,color] duration-300 ${
            current === indexSlide
              ? "pointer-events-none opacity-0"
              : `pointer-events-auto ${dark ? "hover:text-white" : "hover:text-ink"}`
          }`}
          aria-label="Index of work"
          tabIndex={current === indexSlide ? -1 : undefined}
          aria-hidden={current === indexSlide}
        >
          <IndexIcon />
        </button>
      </header>

      {/* Stage: slides are stacked; each one's opacity and offset come from
          its distance from the current slide (p). */}
      <div className="absolute inset-0">
        {slides.map((slide, i) => {
          const p = i - current + dragX;
          const d = Math.min(Math.abs(p), 1);
          return (
            <section
              key={slide.id}
              id={`slide-${slide.id}`}
              className={`absolute inset-0 flex flex-col px-slide-x pb-[calc(var(--spacing-slide-y)+var(--spacing-footer))] ${
                "pt-[calc(var(--spacing-slide-y)+var(--spacing-header))]"
              } ${
                dragging
                  ? ""
                  : "transition-[transform,opacity,mask-position] duration-[420ms] ease-out motion-reduce:transition-none"
              }`}
              style={{
                transform: `translate3d(${Math.max(-1, Math.min(1, p)) * SHIFT}%, 0, 0)`,
                opacity: 1 - d,
                // Top-to-bottom reveal: a tall gradient mask (opaque top
                // third, clear bottom third) slides down as d goes 1 → 0.
                maskImage: REVEAL_MASK,
                WebkitMaskImage: REVEAL_MASK,
                maskSize: "100% 300%",
                WebkitMaskSize: "100% 300%",
                maskRepeat: "no-repeat",
                WebkitMaskRepeat: "no-repeat",
                maskPosition: `0 ${d * 100}%`,
                WebkitMaskPosition: `0 ${d * 100}%`,
                zIndex: d < 0.5 ? 2 : 1,
                visibility: d >= 1 ? "hidden" : undefined,
              }}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${total}: ${slide.label}`}
              aria-hidden={i !== current}
              inert={i !== current}
            >
              {mounted.has(i) || Math.abs(i - current) <= MOUNT_AHEAD ? (
                <div className="flex min-h-0 flex-1 flex-col">{slide.content}</div>
              ) : null}
            </section>
          );
        })}
      </div>

      {/* Progress: a vertical rail in the right margin, filling top to bottom. */}
      <div className={`transition-opacity duration-300 ${bleed ? "opacity-0" : ""}`}>
        <ProgressRail slide={current + 1} total={total} />
      </div>

      {/* Status line: the current slide's label and the slide count. */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 px-slide-x pb-slide-y transition-opacity duration-300 ${
          bleed ? "opacity-0" : ""
        }`}
      >
        <SlideFooter
          label={slides[current]?.label ?? ""}
          slide={current + 1}
          total={total}
        />
      </div>

      {/* Navigation hint, middle of the right edge, forward only. Shown only
          on first load, after the content and both bars: it fades in, pulses
          a few times, and goes for good once the visitor moves on. */}
      {!navigated && (
        <div
          className={`pointer-events-none absolute top-1/2 right-slide-x z-10 -translate-y-1/2 font-mono text-tag whitespace-nowrap text-ink-label uppercase transition-opacity duration-300 ${
            current === 0 ? "opacity-100" : "opacity-0"
          }`}
        >
          <p className="animate-hint-in flex items-center">
            <NavHint />
          </p>
        </div>
      )}

      {/* Hover arrows (mouse and trackpad only) */}
      <ArrowButton dir="prev" disabled={current === 0} onClick={() => go(current - 1)} />
      <ArrowButton dir="next" disabled={current === total - 1} onClick={() => go(current + 1)} />

      <p className="sr-only" aria-live="polite">
        {`Slide ${current + 1} of ${total}: ${slides[current]?.label}`}
      </p>
    </main>
  );
}

function ArrowButton({
  dir,
  disabled,
  onClick,
}: {
  dir: "prev" | "next";
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === "prev" ? "Previous slide (←)" : "Next slide (→)"}
      title={dir === "prev" ? "Previous (←)" : "Next (→)"}
      className={`absolute top-1/2 z-10 hidden size-14 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-page/80 text-ink opacity-0 backdrop-blur-sm transition-opacity duration-300 pointer-fine:flex hover:bg-page focus-visible:opacity-100 disabled:pointer-events-none group-hover/deck:opacity-100 disabled:group-hover/deck:opacity-0 ${
        dir === "prev" ? "left-[calc(var(--spacing-slide-x)/2-1.75rem)]" : "right-[calc(var(--spacing-slide-x)/2-1.75rem)]"
      }`}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
        className={dir === "prev" ? "rotate-180" : undefined}
      >
        <path d="M4 12h15M13 6l6 6-6 6" />
      </svg>
    </button>
  );
}

/** Forward-only hint: the → key on desktop, swipe on touch. */
function NavHint() {
  return (
    <>
      <span className="hidden items-center gap-2 pointer-fine:inline-flex">
        <span>Next</span>
        <Kbd>→</Kbd>
      </span>
      <span className="inline-flex items-center gap-2 pointer-fine:hidden">
        <span>Swipe</span>
        <span aria-hidden="true">→</span>
      </span>
    </>
  );
}

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-[1.75em] min-w-[1.75em] items-center justify-center rounded-[3px] border border-hairline font-mono tracking-normal">
      {children}
    </kbd>
  );
}

/** Index icon: a numbered list, like the index slide. */
function IndexIcon() {
  return (
    <svg
      className="size-wordmark"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="2" y="4" width="4" height="2.5" />
      <rect x="9" y="4" width="13" height="2.5" />
      <rect x="2" y="10.75" width="4" height="2.5" />
      <rect x="9" y="10.75" width="13" height="2.5" />
      <rect x="2" y="17.5" width="4" height="2.5" />
      <rect x="9" y="17.5" width="13" height="2.5" />
    </svg>
  );
}
