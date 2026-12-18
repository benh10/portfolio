"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useHome } from "@/components/home/HomeMemory";

// Work is the home grid; Contact is the bio + contact page (Ben Dec 16).
const NAV = [
  { label: "Work", href: (home: string) => home },
  { label: "About", href: () => "/contact" },
];

/**
 * The site bar (Ben Dec 15, latest): always visible, floating over the page
 * and minimal: just the name on the left (back to whichever home page this
 * visitor came in on) and Work / Contact on the right, on a
 * translucent paper backdrop.
 */
export function SiteHeader() {
  const home = useHome();
  const hidden = useHideOnScrollDown();
  return (
    <>
      {/* Phones: the bar is fixed (sticky + transform jitters in iOS
          Safari), so this holds its place in the page. */}
      <div
        aria-hidden
        className="h-[calc(48px+env(safe-area-inset-top))] md:hidden"
      />
      <header
        data-hidden={hidden || undefined}
        className="top-0 z-40 flex will-change-transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] max-md:fixed max-md:inset-x-0 max-md:h-[calc(48px+env(safe-area-inset-top))] max-md:data-hidden:-translate-y-full md:sticky items-center justify-between gap-x-6 bg-page/85 px-(--bm-tx) py-[max(12px,1vw)] pt-[calc(max(12px,1vw)+env(safe-area-inset-top))] text-ink backdrop-blur-md"
      >
        <Link
          href={home}
          className="font-headline text-[24px] leading-none font-extrabold uppercase transition-opacity hover:opacity-60"
          aria-label="Ben Holland, home"
        >
          Ben Holland
        </Link>
        <nav aria-label="Site">
          <ul className="flex items-center gap-[max(16px,1.6vw)] text-[14px] font-medium tracking-[0.02em]">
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
            <li className="flex">
              <ThemeSwitch />
            </li>
          </ul>
        </nav>
      </header>
    </>
  );
}

/**
 * Light / dark switch (Ben Dec 15): dark is the default. The icon shows the
 * mode you'd switch to; which one shows is pure CSS, so nothing flashes.
 */
function ThemeSwitch() {
  const toggle = () => {
    const root = document.documentElement;
    const light = root.dataset.theme !== "light";
    if (light) root.dataset.theme = "light";
    else delete root.dataset.theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", light ? "#f4f1ea" : "#0e0e0e");
    try {
      localStorage.setItem(THEME_KEY, light ? "light" : "dark");
    } catch {}
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch light or dark mode"
      className="-m-1 p-1 transition-opacity hover:opacity-60"
    >
      {/* Sun: switch to light */}
      <svg
        className="theme-to-light size-[16px]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4.5" />
        <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
      </svg>
      {/* Moon: switch to dark */}
      <svg
        className="theme-to-dark size-[16px]"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1Z" />
      </svg>
    </button>
  );
}

export const THEME_KEY = "bh-theme";

/**
 * Phones (Ben Dec 18): the bar scrolls away going down and slides back in
 * going up. Desktop ignores it (the hide class is max-md only).
 */
function useHideOnScrollDown() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      // Ignore iOS rubber-band overscroll at either end.
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (y < 0 || y > max) return;
      if (y < 80) setHidden(false);
      else if (y > last + 10) setHidden(true);
      else if (y < last - 10) setHidden(false);
      else return;
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return hidden;
}
