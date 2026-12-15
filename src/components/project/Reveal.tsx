"use client";

import { useEffect } from "react";

/**
 * Fades each later section (or the elements `selector` picks) up as it scrolls into view
 * (Ben Dec 15). Sections start hidden only when scripting is on and the
 * reader has not asked for reduced motion (see .reveal in globals.css).
 */
export function Reveal({
  selector = ":scope > section:not(.load-in), :scope > nav, :scope > div",
}: {
  selector?: string;
}) {
  useEffect(() => {
    const main = document.querySelector("main");
    if (!main) return;
    const targets = Array.from(
      main.querySelectorAll<HTMLElement>(selector),
    ).filter(
      (el) =>
        !el.classList.contains("load-in") &&
        !el.closest("[aria-label='Overview']"),
    );
    targets.forEach((el) => el.classList.add("reveal"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [selector]);
  return null;
}
