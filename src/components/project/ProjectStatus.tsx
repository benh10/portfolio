"use client";

import { useEffect, useState } from "react";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Bottom status line for a project page, like the deck's footer:
 * "Shillington / Keen / Website" and "04 / 06". It follows the section
 * crossing the middle of the screen, hides while a full-bleed image fills
 * that spot, and a rail in the right margin fills as you scroll.
 */
export function ProjectStatus({ title, steps }: { title: string; steps: string[] }) {
  const [current, setCurrent] = useState(0);
  const [bleed, setBleed] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("section[data-step]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          setCurrent(Number(el.dataset.step));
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

      <div
        className={`pointer-events-none fixed inset-x-0 bottom-0 z-10 bg-linear-to-t from-page from-60% to-transparent px-slide-x pt-6 pb-slide-y transition-opacity duration-300 ${
          bleed ? "opacity-0" : ""
        }`}
        aria-hidden="true"
      >
        <div className="flex items-center justify-between gap-gutter font-mono text-tag whitespace-nowrap uppercase">
          <p className="min-w-0 flex-1 truncate">
            Shillington / {title} / {steps[current]}
          </p>
          <p className="text-right">
            {pad(current + 1)} / {pad(steps.length)}
          </p>
        </div>
      </div>
    </>
  );
}
