"use client";

import { useLayoutEffect } from "react";

export const HOME_KEY = "home-path";

/**
 * Remembers which home page this visitor came in on (/ or a tailored
 * /for/<audience>), so the back arrow on project pages returns there.
 */
export function HomeMemory({ path }: { path: string }) {
  useLayoutEffect(() => {
    try {
      sessionStorage.setItem(HOME_KEY, path);
    } catch {
      // Storage blocked: the back arrow goes to /.
    }
  }, [path]);
  return null;
}
