"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { HOME_KEY } from "@/components/home/HomeMemory";

// Work is the home grid; About and Contact share the /about page.
const NAV = [
  { label: "Work", href: (home: string) => home },
  { label: "About", href: () => "/about" },
  { label: "Contact", href: () => "/about#contact" },
];

/**
 * The site bar (Ben Dec 15, latest): always visible, floating over the page
 * and minimal: just the name on the left (back to whichever home page this
 * visitor came in on) and Work / About / Contact on the right, on a
 * translucent paper backdrop.
 */
export function SiteHeader() {
  const home = useSyncExternalStore(noop, savedHome, () => "/");
  return (
    <header className="sticky top-0 z-40 flex items-center justify-between gap-x-6 bg-page/85 px-(--bm-px) py-[max(12px,1vw)] text-ink backdrop-blur-md">
      <Link
        href={home}
        className="font-headline text-[20px] leading-none font-extrabold uppercase transition-opacity hover:opacity-60"
        aria-label="Ben Holland, home"
      >
        Ben Holland
      </Link>
      <nav aria-label="Site">
        <ul className="flex gap-[max(16px,1.6vw)] text-[14px] font-medium tracking-[0.02em]">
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
