"use client";

import { Analytics, type BeforeSend } from "@vercel/analytics/next";
import { track } from "@vercel/analytics";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Site metrics, sent to Vercel Web Analytics.
 *
 * Page views come from <Analytics /> (works on the Hobby plan: visits,
 * visitors, pages, referrers, countries, devices). On top of that:
 * - Funnel: the password gate is a rewrite, so the browser keeps the page's
 *   own URL. beforeSend reports gate views as "/gate" (and a wrong password
 *   as "/gate/wrong"), so the dashboard can read gate -> unlocked pages.
 * - Opt out: open any page with ?notrack=1 once to stop counting this
 *   browser (?notrack=0 turns it back on).
 * - Clicks: any element with `data-track="<event>"` sends that event when
 *   clicked, with its other `data-track-*` attributes as event data
 *   (e.g. data-track="Project click" data-track-project="keen").
 *   Custom events are recorded on the Pro plan only, with at most two
 *   properties; the page is already on every event, so it is not sent.
 * - Scroll depth: "Scroll depth" with { depth } once per page view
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
      const data: Record<string, string> = {};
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
          track("Scroll depth", { depth: m });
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

  return <Analytics beforeSend={beforeSend} />;
}

const NO_TRACK = "bh-notrack";

const beforeSend: BeforeSend = (event) => {
  try {
    const flag = new URL(location.href).searchParams.get("notrack");
    if (flag === "1") localStorage.setItem(NO_TRACK, "1");
    if (flag === "0") localStorage.removeItem(NO_TRACK);
    if (localStorage.getItem(NO_TRACK)) return null;
  } catch {}
  const gate = document.querySelector<HTMLElement>("[data-gate]");
  if (gate) {
    const url = new URL(event.url);
    url.pathname = gate.dataset.gate === "wrong" ? "/gate/wrong" : "/gate";
    url.search = "";
    return { ...event, url: url.toString() };
  }
  return event;
};
