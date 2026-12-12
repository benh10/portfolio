"use client";

import { useEffect, useState } from "react";

/**
 * Scroll progress for a project page: a rail in the right margin fills as
 * you scroll, and hides while a full-bleed image crosses the middle of the
 * screen. (The bottom status line was removed for now, Ben Dec 12.)
 */
export function ProjectStatus() {
  const [bleed, setBleed] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("section[data-step]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          setBleed(el.dataset.bleed !== undefined);
        }
      },
      // A thin band across the middle of the screen.
      { rootMargin: "-50% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 1);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <>
      <div
        className={`pointer-events-none fixed top-[calc(var(--spacing-slide-y)+var(--spacing-header))] right-[calc(var(--spacing-slide-x)-var(--page-margin)/2-1px)] bottom-[calc(var(--spacing-slide-y)+var(--spacing-footer))] z-10 w-0.5 transition-opacity duration-300 ${
          bleed ? "opacity-0" : ""
        }`}
        aria-hidden="true"
      >
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-hairline" />
        <div className="relative w-0.5 bg-ink-secondary" style={{ height: `${progress * 100}%` }} />
      </div>

    </>
  );
}
