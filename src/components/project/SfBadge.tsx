"use client";

import { useEffect, useRef, useState } from "react";
import {
  FOURS_PANEL,
  FOURS_WORD,
  SOCCER_WORD,
} from "@/components/project/sfBadgePaths";

/**
 * The SOCCER | FOURS badge on the Beach Chalet closer, animated like the
 * deck (Figma 7291:14025, "G1 Burst"): SOCCER waits centered with FOURS
 * hidden under it, holds 0.8s once in view, then in 0.35s SOCCER slides
 * left as its right edge leans into the slash and FOURS slides out to the
 * right. Then it holds, fades away and plays again (Ben Dec 16), for as
 * long as the photo is fully in view. Reduced motion shows the final badge.
 *
 * Positioned over the 16:9 photo at the deck's place (580, 473, 760 wide
 * on 1920 x 1080).
 */
export function SfBadge() {
  const ref = useRef<SVGSVGElement>(null);
  const [on, setOn] = useState(false);
  const [shown, setShown] = useState(true);
  // Snap back to the start without animating while hidden.
  const [snap, setSnap] = useState(false);

  useEffect(() => {
    // Watch the whole photo, not just the badge: wait until it's fully in
    // view (Ben Dec 16: "wait till the image is in full viewport").
    const el = ref.current?.parentElement;
    if (!el) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const at = (ms: number, f: () => void) => timers.push(setTimeout(f, ms));
    const clear = () => timers.splice(0).forEach(clearTimeout);
    // One cycle: short hold, burst, hold, fade out, reset, fade back in.
    // SOCCER alone only flashes before FOURS strikes (Ben Dec 16: it sat
    // on SOCCER too long). On repeats the strike starts as it fades in.
    const FIRST_HOLD = 450;
    const LOOP_HOLD = 200;
    const SHOW = 3200;
    const FADE = 400;
    const cycle = (hold: number) => {
      at(hold, () => setOn(true));
      at(hold + SHOW, () => setShown(false));
      at(hold + SHOW + FADE, () => {
        setSnap(true);
        setOn(false);
      });
      at(hold + SHOW + FADE + 60, () => {
        setSnap(false);
        setShown(true);
      });
      at(hold + SHOW + FADE + 60, () => cycle(LOOP_HOLD));
    };
    let playing = false;
    const io = new IntersectionObserver(
      ([e]) => {
        // Fully in view, or as much of it as the window can show.
        const h = e.boundingClientRect.height || 1;
        const need = Math.min(0.97, (window.innerHeight / h) * 0.97);
        const full = e.isIntersecting && e.intersectionRatio >= need;
        if (reduce) {
          if (e.isIntersecting) setOn(true);
          return;
        }
        if (full && !playing) {
          playing = true;
          cycle(FIRST_HOLD);
        } else if (!e.isIntersecting && playing) {
          // Out of view: stop and reset so it starts fresh next time.
          playing = false;
          clear();
          setSnap(true);
          setOn(false);
          setShown(true);
          at(60, () => setSnap(false));
        }
      },
      { threshold: Array.from({ length: 41 }, (_, i) => i / 40) },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clear();
    };
  }, []);

  const move = snap
    ? "transition-none"
    : "transition-transform duration-[350ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";

  return (
    <svg
      ref={ref}
      viewBox="0 0 760 133.3"
      role="img"
      aria-label="SOCCER FOURS"
      style={{ opacity: shown ? 1 : 0 }}
      className={`pointer-events-none absolute top-[43.8%] left-[30.21%] w-[39.58%] overflow-visible ${snap ? "" : "transition-opacity duration-[400ms]"}`}
    >
      <g
        className={move}
        style={{ transform: `translateX(${on ? 0 : -203.54}px)` }}
      >
        <path d={FOURS_PANEL} fill="#000" />
        {FOURS_WORD.map((d) => (
          <path key={d.slice(0, 24)} d={d} fill="#fff" />
        ))}
      </g>
      <g
        className={move}
        style={{ transform: `translateX(${on ? 0 : 174.85}px)` }}
      >
        <rect width="398.85" height="133.3" fill="#fff" />
        <rect
          x="370.3"
          width="40"
          height="133.3"
          fill="#fff"
          className={move}
          style={{
            transformBox: "fill-box",
            transformOrigin: "center",
            transform: on ? "skewX(-9.05deg)" : "none",
          }}
        />
        {SOCCER_WORD.map((d) => (
          <path key={d.slice(0, 24)} d={d} fill="#000" />
        ))}
      </g>
    </svg>
  );
}
