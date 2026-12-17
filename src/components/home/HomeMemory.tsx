"use client";

import Link from "next/link";
import { useLayoutEffect, useSyncExternalStore } from "react";

export const HOME_KEY = "home-path";

/**
 * Remembers which home page this visitor came in on (/ or a tailored
 * /for/<audience>), so the back arrow on project pages returns there.
 */
export function HomeMemory({ path }: { path: string }) {
  useLayoutEffect(() => {
    try {
      // On brand.benholland.io the address is / (the proxy rewrites it), so
      // keep the address as shown rather than the /for/<slug> page behind it.
      sessionStorage.setItem(HOME_KEY, location.pathname === "/" ? "/" : path);
    } catch {
      // Storage blocked: the back arrow goes to /.
    }
  }, [path]);
  return null;
}

const noop = () => () => {};
function savedHome() {
  try {
    return sessionStorage.getItem(HOME_KEY) || "/";
  } catch {
    return "/";
  }
}

/** The home page this visitor came in on (/ or /for/<audience>). */
export function useHome() {
  return useSyncExternalStore(noop, savedHome, () => "/");
}

/** A link back to whichever home page this visitor came in on. */
export function HomeLink(
  props: Omit<React.ComponentProps<typeof Link>, "href">,
) {
  const home = useHome();
  return <Link href={home} {...props} />;
}
