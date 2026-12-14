"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { HOME_KEY } from "@/components/home/HomeMemory";
import { BriefTracker } from "@/components/project/BriefTracker";

/**
 * Home: the wordmark. Project pages: just a back arrow to the index.
 * Brand black. Sticky: it
 * slides away while you scroll down and comes back as soon as you scroll
 * up (always shown near the top of the page).
 *
 * With `chapters` (case studies) the header also carries the section
 * tracker, and stays put so the tracker is always in view.
 */
export function SiteHeader({
  back = false,
  chapters,
}: {
  back?: boolean;
  chapters?: string[];
}) {
  const [hidden, setHidden] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const last = useRef(0);
  // Back to whichever home page this visitor came in on.
  const home = useSyncExternalStore(noop, savedHome, () => "/");

  // Case studies size each section to the screen under the header, so
  // publish the header's height for the CSS (--header-h).
  useEffect(() => {
    const el = bar.current;
    if (!chapters || !el) return;
    const root = document.documentElement;
    const ro = new ResizeObserver(() =>
      root.style.setProperty("--header-h", `${el.offsetHeight}px`),
    );
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--header-h");
    };
  }, [chapters]);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = Math.max(0, window.scrollY);
        const dy = y - last.current;
        if (Math.abs(dy) > 4) {
          setHidden(!chapters && dy > 0 && y > 120);
          last.current = y;
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [chapters]);

  return (
    <>
      <header
        ref={bar}
        className={`sticky top-0 z-30 flex items-center bg-page px-slide-x text-ink ${
          chapters
            ? "gap-[max(20px,calc(64*var(--px)))] py-[max(14px,calc(32*var(--px)))]"
            : "pt-slide-y pb-[max(24px,calc(48*var(--px)))]"
        } transition-transform duration-300 ease-out motion-reduce:transition-none ${
          hidden ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        {back ? (
          <Link
            href={`${home}#index`}
            className="-m-2 flex p-2 transition-opacity hover:opacity-60"
            aria-label="Back to the index"
          >
            <svg
              className="size-(--text-wordmark)"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              aria-hidden="true"
            >
              <path d="M21 12H4" />
              <path d="M11 5l-7 7 7 7" />
            </svg>
          </Link>
        ) : (
          <Link
            href={home}
            className="-ml-[0.036em] font-headline text-wordmark font-extrabold uppercase transition-opacity hover:opacity-60"
            aria-label="Ben Holland, home"
          >
            Ben Holland
          </Link>
        )}
        {chapters && (
          <>
            <BriefTracker chapters={chapters} className="tracker-top" />
          </>
        )}
      </header>
      {chapters && (
        <BriefTracker chapters={chapters} side className="tracker-side" />
      )}
    </>
  );
}

const noop = () => () => {};
function savedHome() {
  try {
    return sessionStorage.getItem(HOME_KEY) || "/";
  } catch {
    return "/";
  }
}
