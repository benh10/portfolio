import { NextResponse, type NextRequest } from "next/server";
import { NDA_COOKIE, isNdaPath, ndaToken } from "@/nda";

/**
 * Password gate (Ben Dec 16): every page asks for the site password once;
 * the unlock route sets a cookie for 30 days.
 */
export const GATE_COOKIE = "bh-gate";
export const GATE_VALUE = "open-1234";

export async function proxy(request: NextRequest) {
  const next = request.nextUrl.pathname + request.nextUrl.search;
  const toUnlock = (gate?: "nda") => {
    const url = request.nextUrl.clone();
    url.pathname = "/unlock";
    const params = new URLSearchParams();
    if (next !== "/") params.set("next", next);
    if (gate) params.set("gate", gate);
    url.search = params.size ? `?${params}` : "";
    return NextResponse.rewrite(url);
  };
  if (request.cookies.get(GATE_COOKIE)?.value !== GATE_VALUE) return toUnlock();
  // Second lock for the engineering pages (src/nda.ts), its own password.
  if (isNdaPath(request.nextUrl.pathname)) {
    const token = await ndaToken();
    if (!token || request.cookies.get(NDA_COOKIE)?.value !== token) {
      return toUnlock("nda");
    }
  }
}

export const config = {
  matcher: [
    // Pages only: files with an extension (images, video, icons) stay public so
    // the image optimizer, which fetches without the cookie, can load them.
    "/((?!_next/|api/unlock|unlock|.*\\..*).*)",
  ],
};
