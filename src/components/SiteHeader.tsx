"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { HOME_KEY } from "@/components/home/HomeMemory";

// Work is the home grid; About and Contact share the /about page.
const NAV = [
  { label: "Work", href: (home: string) => home },
  { label: "About", href: () => "/about" },
  { label: "Contact", href: () => "/about#contact" },
];

/**
 * Beaumont-style header: the name on the left (back to whichever home page
 * this visitor came in on), Work / About / Contact on the right. Sticky, but
 * it slides away while you scroll down and comes back as soon as you scroll
 * up (Ben Dec 15).
 */
export function SiteHeader() {
  const home = useSyncExternalStore(noop, savedHome, () => "/");
  const hidden = useHideOnScrollDown();
  return (
    <>
      <header
        className={`sticky top-0 z-40 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-4 bg-page px-(--bm-px) pt-[max(16px,1.8vw)] pb-[max(12px,1.2vw)] text-ink transition-transform duration-300 ease-out ${hidden ? "-translate-y-full" : "translate-y-0"}`}
      >
        <Link
          href={home}
          className="font-headline text-(length:--bm-name) leading-none font-extrabold uppercase transition-opacity hover:opacity-60"
          aria-label="Ben Holland, home"
        >
          Ben Holland
        </Link>
        <nav aria-label="Site">
          <ul className="flex gap-[max(16px,2vw)] text-[14px] font-medium tracking-[0.04em]">
            {NAV.map((n) => (
              <li key={n.label}>
                <Link
                  href={n.href(home)}
                  className="transition-opacity hover:opacity-60"
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
    </>
  );
}

/** True while the reader is scrolling down past the header. */
function useHideOnScrollDown() {
  const [hidden, setHidden] = useState(false);
  const last = useRef(0);
  useEffect(() => {
    last.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - last.current;
      if (Math.abs(dy) < 6) return;
      setHidden(dy > 0 && y > 80);
      last.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return hidden;
}

const noop = () => () => {};
function savedHome() {
  try {
    return sessionStorage.getItem(HOME_KEY) || "/";
  } catch {
    return "/";
  }
}
