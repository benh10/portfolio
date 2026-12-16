"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Brand transitions (Ben Dec 16, from the deck's personal-brand flow):
 * - "grow": from the home list, the clicked project's tile fills the screen
 *   in the project's color (0.5s), then the case study fades in (0.15s).
 * - "slide": from the next-project button, a full-screen panel in the next
 *   project's color slides in from the right (0.5s), then the next case
 *   study fades in (0.15s). No text on the panel.
 * Reduced motion, new-tab clicks and browsers without WAAPI navigate plainly.
 */

type Mode = "grow" | "slide";
type Start = { href: string; color: string; mode: Mode; rect?: DOMRect };

const EVENT = "bh-brand-transition";
const GROW_EASE = "cubic-bezier(0.65, 0, 0.35, 1)";
const SLIDE_EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const DURATION = 500;
const FADE = 150;

function calm() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function BrandLink({
  href,
  color,
  mode,
  onClick,
  ...rest
}: React.ComponentProps<typeof Link> & {
  href: string;
  color: string;
  mode: Mode;
}) {
  return (
    <Link
      href={href}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (
          e.defaultPrevented ||
          e.button !== 0 ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey ||
          calm() ||
          !("animate" in HTMLElement.prototype)
        )
          return;
        e.preventDefault();
        const rect =
          mode === "grow"
            ? (
                e.currentTarget.querySelector("[data-brand-tile]") ??
                e.currentTarget
              ).getBoundingClientRect()
            : undefined;
        window.dispatchEvent(
          new CustomEvent<Start>(EVENT, {
            detail: { href, color, mode, rect },
          }),
        );
      }}
    />
  );
}

/** The color panel itself; mounted once in the root layout. */
export function BrandOverlay() {
  const router = useRouter();
  const pathname = usePathname();
  const panel = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState<Start | null>(null);
  const covered = useRef(false);

  useEffect(() => {
    const onStart = (e: Event) => {
      covered.current = false;
      setRun((e as CustomEvent<Start>).detail);
    };
    window.addEventListener(EVENT, onStart);
    return () => window.removeEventListener(EVENT, onStart);
  }, []);

  // Cover the screen, then navigate.
  useEffect(() => {
    const el = panel.current;
    if (!run || !el) return;
    router.prefetch(run.href);
    let frames: Keyframe[];
    if (run.mode === "grow" && run.rect) {
      const r = run.rect;
      const w = window.innerWidth;
      const h = window.innerHeight;
      frames = [
        {
          clipPath: `inset(${r.top}px ${w - r.right}px ${h - r.bottom}px ${r.left}px round 6px)`,
        },
        { clipPath: "inset(0px 0px 0px 0px round 0px)" },
      ];
    } else {
      frames = [
        { transform: "translateX(100%)" },
        { transform: "translateX(0)" },
      ];
    }
    const anim = el.animate(frames, {
      duration: DURATION,
      easing: run.mode === "grow" ? GROW_EASE : SLIDE_EASE,
      fill: "forwards",
    });
    let gone = false;
    anim.finished
      .then(() => {
        if (gone) return;
        covered.current = true;
        router.push(run.href);
      })
      .catch(() => {});
    // Never leave the panel up if navigation stalls.
    const safety = window.setTimeout(() => setRun(null), 6000);
    return () => {
      gone = true;
      window.clearTimeout(safety);
    };
  }, [run, router]);

  // The new page is in: fade the panel out.
  useEffect(() => {
    const el = panel.current;
    if (!run || !el || !covered.current || pathname !== run.href) return;
    // Hold the color until the cover image has decoded (at most 1.2s), so
    // the fade reveals the page rather than an empty frame.
    let gone = false;
    const img = document.querySelector<HTMLImageElement>("main img");
    const ready = img
      ? Promise.race([
          img.decode().catch(() => {}),
          new Promise((r) => window.setTimeout(r, 1200)),
        ])
      : Promise.resolve();
    ready.then(() => {
      if (gone) return;
      el.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: FADE,
        easing: "ease-out",
        fill: "forwards",
      })
        .finished.then(() => setRun(null))
        .catch(() => setRun(null));
    });
    return () => {
      gone = true;
    };
  }, [pathname, run]);

  if (!run) return null;
  return (
    <div
      ref={panel}
      aria-hidden="true"
      className="pointer-events-auto fixed inset-0 z-[200]"
      style={{
        backgroundColor: run.color,
        transform: run.mode === "slide" ? "translateX(100%)" : undefined,
        clipPath: run.mode === "grow" ? "inset(50%)" : undefined,
      }}
    />
  );
}
