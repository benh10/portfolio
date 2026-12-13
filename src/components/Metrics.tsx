"use client";

import { Analytics } from "@vercel/analytics/next";
import { track } from "@vercel/analytics";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Site metrics, sent to Vercel Web Analytics.
 *
 * Page views come from <Analytics />. On top of that:
 * - Clicks: any element with `data-track="<event>"` sends that event when
 *   clicked, with its other `data-track-*` attributes as event data
 *   (e.g. data-track="Project click" data-track-project="keen").
 * - Scroll depth: "Scroll depth" with { page, depth } once per page view
 *   when the reader passes 25, 50, 75 and 100% of the page.
 */
export function Metrics() {
  const pathname = usePathname();

  // One click listener for the whole site.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>(
        "[data-track]",
      );
      if (!el) return;
      const data: Record<string, string> = { page: location.pathname };
      for (const [key, value] of Object.entries(el.dataset)) {
        if (key.startsWith("track") && key !== "track" && value) {
          const name = key.slice(5);
          data[name.charAt(0).toLowerCase() + name.slice(1)] = value;
        }
      }
      track(el.dataset.track!, data);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () =>
      document.removeEventListener("click", onClick, { capture: true });
  }, []);

  // Scroll depth milestones, reset on every page change.
  useEffect(() => {
    const marks = [25, 50, 75, 100];
    const sent = new Set<number>();
    let frame = 0;
    const check = () => {
      frame = 0;
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const pct =
        scrollable <= 0 ? 100 : ((window.scrollY + 1) / scrollable) * 100;
      for (const m of marks) {
        if (pct >= m - 1 && !sent.has(m)) {
          sent.add(m);
          track("Scroll depth", { page: pathname, depth: m });
        }
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return <Analytics />;
}
