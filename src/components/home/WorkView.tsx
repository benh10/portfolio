"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

type View = "slides" | "grid" | "index";
const KEY = "bh-work-view";

/**
 * Home work views (Ben Dec 15): "slides" (default) shows each project as a
 * full-width 16:9 slide; the grid icon switches to the two-column grid, the
 * list icon to the index (names, like the deck's Index slide).
 * The choice is kept for the visit; switching animates (Ben Dec 15).
 */
export function WorkView({
  children,
  index,
}: {
  children: React.ReactNode;
  /** The index view (Ben Dec 15): names in a list, like the deck's Index. */
  index: React.ReactNode;
}) {
  const [view, setView] = useState<View>("slides");
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(KEY);
      const ok = saved === "grid" || saved === "slides" || saved === "index";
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
        className="absolute top-[-10px] right-0 z-10 flex gap-[4px]"
      >
        <ViewButton
          label="Slides"
          on={view === "slides"}
          pick={() => pick("slides")}
        >
          <rect x="3" y="5" width="18" height="14" rx="1.5" />
        </ViewButton>
        <ViewButton label="Grid" on={view === "grid"} pick={() => pick("grid")}>
          <rect x="3" y="3" width="8" height="8" rx="1" />
          <rect x="13" y="3" width="8" height="8" rx="1" />
          <rect x="3" y="13" width="8" height="8" rx="1" />
          <rect x="13" y="13" width="8" height="8" rx="1" />
        </ViewButton>
        <ViewButton
          label="Index"
          on={view === "index"}
          pick={() => pick("index")}
        >
          <rect x="3" y="4" width="4" height="4" rx="1" />
          <rect x="3" y="10" width="4" height="4" rx="1" />
          <rect x="3" y="16" width="4" height="4" rx="1" />
          <path d="M10 6h11M10 12h11M10 18h11" />
        </ViewButton>
      </div>
      {view === "index" ? index : children}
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
