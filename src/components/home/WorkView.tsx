"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

type View = "slides" | "grid";
const KEY = "bh-work-view";

/**
 * Home work views (Ben Dec 15): "slides" (default) shows each project as a
 * full-width 16:9 slide; the grid icon switches to the two-column grid, the
 * (Ben Dec 15: the index view was removed.)
 * The choice is kept for the visit; switching animates (Ben Dec 15).
 */
/** Lab only (Ben Dec 17): view-icon placement options. */
export type IconPlace = "a" | "b" | "c";
const PLACE: Record<IconPlace | "live", string> = {
  live: "top-[-10px]",
  // A: centered on the header block (title + subtitle).
  a: "top-[6px] md:top-[clamp(8px,0.7vw,12px)]",
  // B: sitting on the subtitle line, just above the rule.
  b: "top-[17px] md:top-[clamp(21px,1.6vw,30px)]",
  // C: smaller buttons centered on the title line.
  c: "top-[-4px] md:top-[-2px] [&_button]:size-8 [&_svg]:size-[18px]",
};

export function WorkView({
  children,
  place,
}: {
  children: React.ReactNode;
  place?: IconPlace;
}) {
  const [view, setView] = useState<View>("slides");
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(KEY);
      const ok = saved === "grid" || saved === "slides";
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore the saved view after hydration
      if (ok) setView(saved);
    } catch {}
  }, []);
  // Switching views is a quick crossfade (View Transitions; a plain switch
  // where unsupported or with reduced motion).
  const pick = (v: View) => {
    if (v === view) return;
    const go = () => flushSync(() => setView(v));
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm || !document.startViewTransition) go();
    else document.startViewTransition(go);
    try {
      sessionStorage.setItem(KEY, v);
    } catch {}
  };
  return (
    <div data-view={view} className="group/view relative">
      <div
        role="group"
        aria-label="Layout"
        className={`absolute right-0 z-10 flex gap-[4px] ${PLACE[place ?? "live"]}`}
      >
        <ViewButton
          label="Slides"
          on={view === "slides"}
          pick={() => pick("slides")}
        >
          <rect x="3" y="5" width="18" height="14" rx="1.5" />
        </ViewButton>
        <ViewButton label="Grid" on={view === "grid"} pick={() => pick("grid")}>
          {/* 3-unit gap so the outlined squares never touch (Ben Dec 16). */}
          <rect x="3.5" y="3.5" width="7" height="7" rx="1" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1" />
        </ViewButton>
      </div>
      {children}
    </div>
  );
}

function ViewButton({
  label,
  on,
  pick,
  children,
}: {
  label: string;
  on: boolean;
  pick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={on}
      onClick={pick}
      className={`grid size-10 place-items-center rounded-[8px] transition-colors ${on ? "text-ink" : "text-ink-secondary hover:bg-ink/[0.05] hover:text-ink"}`}
    >
      <svg
        viewBox="0 0 24 24"
        // The current view's icon is filled, the others are outlines. Filled
        // shapes drop their outline so they don't read thick (Ben Dec 15);
        // lines keep it.
        className={`size-[22px] ${on ? "[&_rect]:stroke-none" : ""}`}
        fill={on ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.75"
        aria-hidden="true"
      >
        {children}
      </svg>
    </button>
  );
}
