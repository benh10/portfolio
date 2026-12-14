"use client";

import { useEffect, useState } from "react";

/**
 * The deck's section strip (Brief / Concept / Identity / Rollout) as a
 * live progress tracker: four equal segments, each a thin line with its
 * name above it. Sections you've read are grey, the one you're in is ink
 * and fills as you scroll through it, the ones ahead are faint.
 * Click a segment to jump to it.
 *
 * Sections are found by their `data-chapter` attribute on the page.
 */
export function BriefTracker({
  chapters,
  side = false,
  className = "",
}: {
  chapters: string[];
  /** Vertical strip for the left page margin on wide screens. */
  side?: boolean;
  className?: string;
}) {
  // Index of the chapter in view, and how far through it (0..1).
  const [pos, setPos] = useState({ i: 0, p: 0 });

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      const line = window.innerHeight * 0.4;
      const tops = chapters.map((c) => {
        const el = document.querySelector<HTMLElement>(`[data-chapter="${c}"]`);
        return el ? el.getBoundingClientRect().top + window.scrollY : NaN;
      });
      // The last section runs to the "Next project" link (or the page end).
      const endEl = document.querySelector<HTMLElement>("[data-chapters-end]");
      const end = endEl
        ? endEl.getBoundingClientRect().top + window.scrollY
        : document.documentElement.scrollHeight;
      // At the very bottom the reading line can't reach the end, so count
      // the page as finished.
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      const y = window.scrollY + line;
      let i = 0;
      tops.forEach((t, k) => {
        if (!Number.isNaN(t) && y >= t) i = k;
      });
      const start = tops[i];
      const stop = tops.slice(i + 1).find((t) => !Number.isNaN(t)) ?? end;
      const p =
        atBottom && i === chapters.length - 1
          ? 1
          : Math.min(1, Math.max(0, (y - start) / (stop - start || 1)));
      setPos((old) =>
        old.i === i && Math.abs(old.p - p) < 0.002 ? old : { i, p },
      );
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [chapters]);

  const go = (c: string) => {
    const el = document.querySelector<HTMLElement>(`[data-chapter="${c}"]`);
    if (!el) return;
    const header = document.querySelector("header")?.offsetHeight ?? 0;
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY - header,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };

  const label = (state: string) =>
    `truncate leading-none transition-colors duration-300 group-hover:text-ink ${
      state === "current" ? "text-ink" : "text-ink-secondary"
    }`;
  const bar = (state: string) =>
    `absolute left-0 top-0 transition-colors duration-300 ${
      state === "current" ? "bg-ink" : "bg-ink-tertiary"
    }`;

  return (
    <nav
      aria-label="Case study sections"
      className={side ? className : `min-w-0 flex-1 ${className}`}
    >
      <ol
        className={
          side
            ? "flex flex-col gap-[6px]"
            : "grid grid-cols-4 gap-x-[max(10px,calc(24*var(--px)))]"
        }
      >
        {chapters.map((c, k) => {
          const state = k < pos.i ? "done" : k === pos.i ? "current" : "next";
          const fill = state === "done" ? 1 : state === "current" ? pos.p : 0;
          return (
            <li key={c} className="min-w-0">
              <button
                type="button"
                onClick={() => go(c)}
                aria-current={state === "current" ? "step" : undefined}
                data-track="Section click"
                data-track-section={c}
                className={
                  side
                    ? "group flex items-center gap-[14px] text-left"
                    : "group flex w-full flex-col gap-[max(6px,calc(12*var(--px)))] text-left"
                }
              >
                {side ? (
                  <>
                    <span className="relative block h-[44px] w-[2px] shrink-0 bg-hairline">
                      <span
                        className={`${bar(state)} w-full`}
                        style={{ height: `${fill * 100}%` }}
                      />
                    </span>
                    <span className={`text-[14px] ${label(state)}`}>{c}</span>
                  </>
                ) : (
                  <>
                    <span
                      className={`text-[max(12px,calc(22*var(--px)))] ${label(state)}`}
                    >
                      {c}
                    </span>
                    <span className="relative block h-[2px] w-full bg-hairline">
                      <span
                        className={`${bar(state)} h-full`}
                        style={{ width: `${fill * 100}%` }}
                      />
                    </span>
                  </>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
