"use client";

import { useEffect } from "react";

/**
 * Gentle snapping for case studies, in place of CSS scroll-snap (which on
 * the page root is unreliable: Chrome skips sections on mouse wheels,
 * trackpad momentum fights it, and "proximity" thresholds can't be tuned).
 *
 * We never touch the scroll while it's moving. Once it has settled
 * (scrollend, or 140 ms without scroll events; never while a finger is on
 * the screen), if a section's top is within a quarter of the screen of the
 * line under the header, we ease it onto that line. Anywhere else (the
 * middle of a tall section) the page stays where the reader left it.
 */
export function GentleSnap() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer = 0;
    let touching = false;
    let ours = false;

    const settle = () => {
      if (reduce.matches || touching) return;
      if (ours) {
        ours = false;
        return;
      }
      const header =
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            "--header-h",
          ),
        ) || 0;
      const vh = window.innerHeight;
      // At the very top or bottom of the page, leave it.
      const max = document.documentElement.scrollHeight - vh;
      if (window.scrollY < 2 || window.scrollY > max - 2) return;

      let best: number | null = null;
      for (const el of document.querySelectorAll<HTMLElement>(".slide")) {
        if (!el.offsetParent) continue;
        const d = el.getBoundingClientRect().top - header;
        if (best === null || Math.abs(d) < Math.abs(best)) best = d;
      }
      if (best === null || Math.abs(best) < 2 || Math.abs(best) > vh * 0.25)
        return;
      ours = true;
      window.scrollBy({ top: best, behavior: "smooth" });
    };

    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, 140);
    };
    const onScrollEnd = () => {
      window.clearTimeout(timer);
      settle();
    };
    const down = () => {
      touching = true;
      window.clearTimeout(timer);
    };
    const up = () => {
      touching = false;
      onScroll();
    };

    const hasScrollEnd = "onscrollend" in window;
    if (hasScrollEnd) window.addEventListener("scrollend", onScrollEnd);
    else window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchstart", down, { passive: true });
    window.addEventListener("touchend", up, { passive: true });
    window.addEventListener("touchcancel", up, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scrollend", onScrollEnd);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchstart", down);
      window.removeEventListener("touchend", up);
      window.removeEventListener("touchcancel", up);
    };
  }, []);

  return null;
}
