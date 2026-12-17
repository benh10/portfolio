"use client";

import { Analytics, type BeforeSend } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { BeforeSendMiddleware as SpeedBeforeSend } from "@vercel/speed-insights";
import { track } from "@vercel/analytics";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { audienceForHost } from "@/content/audiences";

/**
 * Site metrics, sent to Vercel Web Analytics.
 *
 * Speed (Core Web Vitals, shown as the Real Experience Score on Hobby) comes
 * from <SpeedInsights />, with the same opt-out and gate paths.
 *
 * Page views come from <Analytics /> (works on the Hobby plan: visits,
 * visitors, pages, referrers, countries, devices). On top of that:
 * - Funnel: the password gate is a rewrite, so the browser keeps the page's
 *   own URL. beforeSend reports gate views as "/gate" (and a wrong password
 *   as "/gate/wrong"), and the engineering pages' NDA lock as "/gate/nda"
 *   and "/gate/nda/wrong", so page views read gate -> unlocked pages.
 * - Outbound clicks: any link to another site without its own data-track
 *   sends "Outbound click" with { host }.
 * - Hoops: closing the hidden game sends "Hoops played" with
 *   { shots, made } (HoopsGame.tsx).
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
      const target = e.target as Element | null;
      const el = target?.closest<HTMLElement>("[data-track]");
      if (!el) {
        // Any link to another site, e.g. a scene link, a video credit or
        // Shillington: "Outbound click" with the site's host name.
        const a = target?.closest<HTMLAnchorElement>("a[href]");
        if (a && /^https?:$/.test(a.protocol) && a.host !== location.host) {
          track("Outbound click", { host: a.hostname.replace(/^www\./, "") });
        }
        return;
      }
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

  return (
    <>
      <Analytics beforeSend={beforeSend} />
      <SpeedInsights beforeSend={speedBeforeSend} />
    </>
  );
}

const NO_TRACK = "bh-notrack";

/** The URL to report for this page, or null to send nothing. */
function reportUrl(raw: string): string | null {
  try {
    const flag = new URL(location.href).searchParams.get("notrack");
    if (flag === "1") localStorage.setItem(NO_TRACK, "1");
    if (flag === "0") localStorage.removeItem(NO_TRACK);
    if (localStorage.getItem(NO_TRACK)) return null;
  } catch {}
  const gate = document.querySelector<HTMLElement>("[data-gate]");
  if (!gate) return roleUrl(raw);
  const url = new URL(raw);
  // "view" | "wrong" for the site lock, "nda-view" | "nda-wrong" for the
  // engineering pages' NDA lock.
  const [lock, state] = (gate.dataset.gate ?? "view").includes("-")
    ? (gate.dataset.gate as string).split("-")
    : ["", gate.dataset.gate];
  url.pathname =
    (lock ? "/gate/" + lock : "/gate") + (state === "wrong" ? "/wrong" : "");
  url.search = "";
  return url.toString();
}

/**
 * On a role subdomain (brand.benholland.io) report pages as /for/brand/...
 * so each role's visits show up on their own in the Pages list.
 */
function roleUrl(raw: string): string {
  const url = new URL(raw);
  const slug = audienceForHost(url.host)?.slug;
  if (!slug || url.pathname.startsWith(`/for/${slug}`)) return raw;
  url.pathname = `/for/${slug}${url.pathname === "/" ? "" : url.pathname}`;
  return url.toString();
}

const beforeSend: BeforeSend = (event) => {
  const url = reportUrl(event.url);
  return url ? { ...event, url } : null;
};

const speedBeforeSend: SpeedBeforeSend = (event) => {
  const url = reportUrl(event.url);
  return url ? { ...event, url } : null;
};
