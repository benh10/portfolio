"use client";

import { useLayoutEffect } from "react";

const KEY = "intro-seen";

/**
 * Runs before the first paint on a full page load (see layout.tsx): if the
 * home intro has already played this visit, skip its animation.
 */
export const introOnceScript = `try{if(sessionStorage.getItem("${KEY}"))document.documentElement.dataset.introSeen=""}catch(e){}`;

/**
 * The home intro animates once per visit. Coming back to home (from a
 * project, the back arrow or the browser's back button) shows everything
 * straight away, so the index doesn't wait on the intro.
 */
export function IntroOnce() {
  useLayoutEffect(() => {
    try {
      if (sessionStorage.getItem(KEY)) {
        document.documentElement.dataset.introSeen = "";
      } else {
        sessionStorage.setItem(KEY, "1");
      }
    } catch {
      // Storage blocked: just play the intro.
    }
  }, []);
  return null;
}
