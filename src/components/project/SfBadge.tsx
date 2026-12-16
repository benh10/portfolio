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
 * right. Plays once and stays. Reduced motion shows the final badge.
 *
 * Positioned over the 16:9 photo at the deck's place (580, 473, 760 wide
 * on 1920 x 1080).
 */
export function SfBadge() {
  const ref = useRef<SVGSVGElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let t: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        t = setTimeout(() => setOn(true), reduce ? 0 : 800);
      },
      { threshold: reduce ? 0 : 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(t);
    };
  }, []);

  const move =
    "transition-transform duration-[350ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";

  return (
    <svg
      ref={ref}
      viewBox="0 0 760 133.3"
      role="img"
      aria-label="SOCCER FOURS"
      className="pointer-events-none absolute top-[43.8%] left-[30.21%] w-[39.58%] overflow-visible"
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
