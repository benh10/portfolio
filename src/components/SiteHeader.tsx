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
 * Beaumont-style header: the name on the left (back to whichever home page
 * this visitor came in on), Work / About / Contact on the right. It scrolls away
 * with the page.
 */
export function SiteHeader() {
  const home = useSyncExternalStore(noop, savedHome, () => "/");
  return (
    <>
      <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-4 px-(--bm-px) pt-[max(16px,1.8vw)] pb-[max(12px,1.2vw)] text-ink">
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

const noop = () => () => {};
function savedHome() {
  try {
    return sessionStorage.getItem(HOME_KEY) || "/";
  } catch {
    return "/";
  }
}
