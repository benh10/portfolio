"use client";

import { useEffect, useRef } from "react";
import {
  FOURS_PANEL,
  FOURS_WORD,
  SOCCER_WORD,
} from "@/components/project/sfBadgePaths";

/**
 * The Soccer Fours logo band, animated in code on the flat brand blue (Ben
 * Dec 16, 10:45 PM: the logo animation moves here from the closer). The
 * full SOCCER FOURS lockup collapses to the S4 mark and expands back, with
 * the 4 and the F rolling past each other on the slash like a scoreboard
 * reel. Port of the deck render (soccerfours-logo-animation/…/logo.html,
 * setState + renderLoop) in the logo's 760 x 133.3 frame. The markup is
 * the final lockup, so reduced motion and the first paint show it whole.
 */

/** The 4 of the S4 mark (Figma 7405:14964), local to the FOURS panel. */
const FOUR =
  "M23.81 90.62L26.98 72.9H0L3.16 55.29C5.8 51.15 8.44 46.26 11.13 40.59C13.8 34.94 16.34 28.69 18.76 21.82C21.18 14.95 23.34 7.7 25.27 0H47.37C46.5 2.84 45.26 6.17 43.69 9.96C42.12 13.77 40.27 17.79 38.16 22.07C36.06 26.35 33.86 30.55 31.58 34.69C29.29 38.83 27.01 42.72 24.74 46.34C22.46 49.96 20.31 53.04 18.3 55.53H30.14L31.32 48.66C32.46 46.85 33.89 44.5 35.6 41.61C37.31 38.72 39.14 35.5 41.07 31.97C42.99 28.43 44.84 24.85 46.6 21.23C48.36 17.61 49.88 14.19 51.2 10.99H59.35L51.45 55.53H58.03L54.87 72.88H48.29L45.13 90.61H23.81Z";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (t: number) => Math.max(0, Math.min(1, t));
function bezier(x1: number, y1: number, x2: number, y2: number) {
  return (t: number) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let lo = 0;
    let hi = 1;
    let u = 0.5;
    for (let i = 0; i < 30; i++) {
      u = (lo + hi) / 2;
      const x = 3 * (1 - u) ** 2 * u * x1 + 3 * (1 - u) * u * u * x2 + u ** 3;
      if (x < t) lo = u;
      else hi = u;
    }
    return 3 * (1 - u) ** 2 * u * y1 + 3 * (1 - u) * u * u * y2 + u ** 3;
  };
}
const COLLAPSE = bezier(0.25, 0, 0.15, 1);
const EXPAND = bezier(0.45, 0, 0.15, 1);
/** Slash slant (x per y) and reel offset of the 4 / F scoreboard roll. */
const K = 0.1775;
const D = 114;
/** Loop (s): lockup -> collapse -> S4 -> expand -> lockup hold = 5.0. */
const MOVE = 0.75;
const S4 = 0.9;
const TOTAL = 5;

const R_FINAL = 398.39;

export function SfLogoBand({ color = "#2f4bff" }: { color?: string }) {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const root = svg.current;
    if (!root) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const q = (id: string) =>
      root.querySelector<SVGGraphicsElement>(`[data-k="${id}"]`)!;
    const [cL, cR, white, s, occer, pR, ours, four, eff] = [
      "cL",
      "cR",
      "white",
      "s",
      "occer",
      "pR",
      "ours",
      "four",
      "eff",
    ].map(q);

    // e: 0 = S4 mark, 1 = lockup. Reels in units of D along the slant.
    const set = (e: number, reel4: number, reelF: number) => {
      const L0 = lerp(287.25, 0, e);
      const Lw = lerp(106.8, 420.03, e);
      const R0 = lerp(372.41, R_FINAL, e);
      const W = lerp(100.3, 361.61, e);
      cL.setAttribute("x", `${L0}`);
      cL.setAttribute("width", `${Lw}`);
      white.setAttribute("transform", `translate(${L0 + Lw - 420.03} 0)`);
      s.setAttribute("transform", `translate(${L0} 0)`);
      occer.setAttribute("transform", `translate(${L0 + 29.87 * (1 - e)} 0)`);
      cR.setAttribute("x", `${R0}`);
      cR.setAttribute("width", `${W}`);
      pR.setAttribute("transform", `translate(${R0} 0)`);
      const o = clamp((e - 0.4) / 0.45);
      ours.setAttribute("opacity", `${o * o * (3 - 2 * o)}`);
      ours.setAttribute("transform", `translate(${24 * (1 - e)} 0)`);
      four.setAttribute(
        "transform",
        `translate(${18.83 + D * K * reel4} ${20.83 - D * reel4})`,
      );
      eff.setAttribute(
        "transform",
        `translate(${D * K * reelF} ${-D * reelF})`,
      );
    };
    const frame = (t: number) => {
      t %= TOTAL;
      if (t < MOVE) {
        const c = COLLAPSE(t / MOVE); // F rolls out up, 4 rolls in from below
        return set(1 - c, c - 1, c);
      }
      if (t < MOVE + S4) return set(0, 0, -1);
      if (t < MOVE * 2 + S4) {
        const e = EXPAND((t - MOVE - S4) / MOVE); // 4 out up, F in from below
        return set(e, e, e - 1);
      }
      set(1, 1, 0);
    };

    // Play only while on screen; each time it comes into view it starts
    // from the lockup.
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      frame((now - start) / 1000);
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      ([en]) => {
        cancelAnimationFrame(raf);
        if (en.isIntersecting) {
          start = 0;
          raf = requestAnimationFrame(tick);
        } else set(1, 1, 0);
      },
      { threshold: 0.6 },
    );
    io.observe(root);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      set(1, 1, 0);
    };
  }, []);

  return (
    <div
      style={{ backgroundColor: color }}
      className="absolute inset-0 flex items-center justify-center"
    >
      <svg
        ref={svg}
        viewBox="0 0 760 133.3"
        role="img"
        aria-label="The Soccer Fours logo on its brand blue, collapsing to the S4 mark and back"
        className="w-[46.25%] overflow-visible md:w-[38%]"
      >
        <defs>
          <clipPath id="sf-cl">
            <rect data-k="cL" x="0" y="0" width="420.03" height="133.3" />
          </clipPath>
          <clipPath id="sf-cr">
            <rect data-k="cR" x={R_FINAL} y="0" width="361.61" height="133.3" />
          </clipPath>
        </defs>
        <g clipPath="url(#sf-cl)">
          <path
            data-k="white"
            fill="#fff"
            d="M0 0.33H420.03L398.85 133.23H0Z"
          />
          <g data-k="occer">
            {SOCCER_WORD.slice(1).map((d) => (
              <path key={d.slice(0, 16)} d={d} />
            ))}
          </g>
          <g data-k="s">
            <path d={SOCCER_WORD[0]} />
          </g>
        </g>
        <g clipPath="url(#sf-cr)">
          <g data-k="pR" transform={`translate(${R_FINAL} 0)`}>
            <g transform={`translate(${-R_FINAL} 0)`}>
              <path d={FOURS_PANEL} />
              <g data-k="ours" fill="#fff">
                {FOURS_WORD.slice(1).map((d) => (
                  <path key={d.slice(0, 16)} d={d} />
                ))}
              </g>
              <g data-k="eff" fill="#fff">
                <path d={FOURS_WORD[0]} />
              </g>
            </g>
            <path
              data-k="four"
              fill="#fff"
              d={FOUR}
              transform={`translate(${18.83 + D * K} ${20.83 - D})`}
            />
          </g>
        </g>
      </svg>
    </div>
  );
}
