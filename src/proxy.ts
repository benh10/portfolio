import { NextResponse, type NextRequest } from "next/server";

/**
 * Password gate (Ben Dec 16): every page asks for the site password once;
 * the unlock route sets a cookie for 30 days.
 */
export const GATE_COOKIE = "bh-gate";
export const GATE_VALUE = "open-1234";

export function proxy(request: NextRequest) {
  if (request.cookies.get(GATE_COOKIE)?.value === GATE_VALUE) return;
  const url = request.nextUrl.clone();
  const next = request.nextUrl.pathname + request.nextUrl.search;
  url.pathname = "/unlock";
  url.search = next === "/" ? "" : `?next=${encodeURIComponent(next)}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    // Pages only: files with an extension (images, video, icons) stay public so
    // the image optimizer, which fetches without the cookie, can load them.
    "/((?!_next/|api/unlock|unlock|.*\\..*).*)",
  ],
};
