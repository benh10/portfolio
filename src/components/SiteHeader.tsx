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
 *
 * `float` (case studies, Ben Dec 15): the bar goes away when you open a
 * project, so the work starts near the top. It floats over the page and
 * slides in when you scroll up or move the mouse, like video player
 * controls, then slides away once the mouse settles (Ben Dec 15).
 */
export function SiteHeader({ float = false }: { float?: boolean }) {
  const home = useSyncExternalStore(noop, savedHome, () => "/");
  const { hidden } = useHideOnScrollDown();
  const [over, setOver] = useState(false);
  const awake = usePeek(float);
  const away = float ? !(awake || over) : hidden;
  return (
    <>
      <header
        onPointerEnter={() => setOver(true)}
        onPointerLeave={() => setOver(false)}
        onFocus={() => setOver(true)}
        onBlur={() => setOver(false)}
        className={`${float ? "fixed inset-x-0" : "sticky"} top-0 z-40 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-4 bg-page px-(--bm-px) pt-[max(16px,1.8vw)] pb-[max(12px,1.2vw)] text-ink transition-transform duration-300 ease-out ${away ? "-translate-y-full" : "translate-y-0"}`}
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
  return { hidden };
}

/**
 * For the floating header: true after a scroll up or a mouse move, until
 * 2s pass with neither, or while the pointer rests by the bar (scrolling
 * down hides it at once).
 */
function usePeek(on: boolean) {
  const [awake, setAwake] = useState(false);
  useEffect(() => {
    if (!on) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let lastY = window.scrollY;
    const wake = () => {
      setAwake(true);
      clearTimeout(timer);
      timer = setTimeout(() => setAwake(false), 2000);
    };
    const onScroll = () => {
      const dy = window.scrollY - lastY;
      if (Math.abs(dy) < 6) return;
      lastY = window.scrollY;
      if (dy < 0) wake();
      else {
        clearTimeout(timer);
        setAwake(false);
      }
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      wake();
      // Pointer up by the bar: keep it out until the pointer leaves.
      if (e.clientY < 110) clearTimeout(timer);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
    };
  }, [on]);
  return awake;
}

const noop = () => () => {};
function savedHome() {
  try {
    return sessionStorage.getItem(HOME_KEY) || "/";
  } catch {
    return "/";
  }
}
