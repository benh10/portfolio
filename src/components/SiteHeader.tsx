"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { IndexIcon } from "@/components/IndexIcon";

/**
 * Wordmark (home) and menu icon (the index), in brand black. Sticky: it
 * slides away while you scroll down and comes back as soon as you scroll
 * up (always shown near the top of the page). On project pages `back`
 * adds an arrow before the wordmark that returns to the index.
 */
export function SiteHeader({ back = false }: { back?: boolean }) {
  const [hidden, setHidden] = useState(false);
  const last = useRef(0);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = Math.max(0, window.scrollY);
        const dy = y - last.current;
        if (Math.abs(dy) > 4) {
          setHidden(dy > 0 && y > 120);
          last.current = y;
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <header
      className={`sticky top-0 z-30 flex items-center justify-between bg-page px-slide-x pt-slide-y pb-[max(24px,calc(48*var(--px)))] text-ink transition-transform duration-300 ease-out motion-reduce:transition-none ${
        hidden ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="flex items-center gap-[max(12px,calc(28*var(--px)))]">
        {back && (
          <Link
            href="/#index"
            className="-m-2 flex p-2 transition-opacity hover:opacity-60"
            aria-label="Back to the index"
          >
            <svg
              className="size-7"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              aria-hidden="true"
            >
              <path d="M21 12H4" />
              <path d="M11 5l-7 7 7 7" />
            </svg>
          </Link>
        )}
        <Link
          href="/"
          className="-ml-[0.036em] font-headline text-wordmark font-extrabold uppercase transition-opacity hover:opacity-60"
          aria-label="Ben Holland, home"
        >
          Ben Holland
        </Link>
      </div>
      <Link
        href="/#index"
        className="-m-2 flex p-2 transition-opacity hover:opacity-60"
        aria-label="Index of work"
      >
        <IndexIcon />
      </Link>
    </header>
  );
}
