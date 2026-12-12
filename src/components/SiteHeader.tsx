"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { IndexIcon } from "@/components/IndexIcon";

/**
 * Wordmark (home) and menu icon (the index), in brand black. Sticky: it
 * slides away while you scroll down and comes back as soon as you scroll
 * up (always shown near the top of the page).
 */
export function SiteHeader() {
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
      <Link
        href="/"
        className="-ml-[0.036em] font-headline text-wordmark font-extrabold uppercase transition-opacity hover:opacity-60"
        aria-label="Ben Holland, home"
      >
        Ben Holland
      </Link>
      <Link href="/#index" className="-m-2 flex p-2 transition-opacity hover:opacity-60" aria-label="Index of work">
        <IndexIcon />
      </Link>
    </header>
  );
}
