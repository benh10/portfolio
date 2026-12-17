import { NextResponse, type NextRequest } from "next/server";
import { NDA_COOKIE, isNdaPath, ndaToken } from "@/nda";
import {
  AUDIENCE_COOKIE,
  AUDIENCE_HEADER,
  audienceForHost,
  findAudience,
} from "@/content/audiences";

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
  return tailor(request);
}

/**
 * Role-tailored versions (src/content/audiences.ts). On brand.benholland.io
 * the home page is /for/brand behind the scenes and every page is told the
 * audience (a request header), so Connect shows that role's line. Those
 * hosts are copies of the site, so they stay out of search results. On the
 * main site a /for/<slug> visit is remembered in a session cookie, and a
 * visit to the plain home page forgets it.
 */
function tailor(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hosted = audienceForHost(request.headers.get("host"));
  if (hosted) {
    const headers = new Headers(request.headers);
    headers.set(AUDIENCE_HEADER, hosted.slug);
    let res: NextResponse;
    if (pathname === "/") {
      const url = request.nextUrl.clone();
      url.pathname = `/for/${hosted.slug}`;
      res = NextResponse.rewrite(url, { request: { headers } });
    } else {
      res = NextResponse.next({ request: { headers } });
    }
    res.headers.set("X-Robots-Tag", "noindex");
    return res;
  }
  const forSlug = pathname.match(/^\/for\/([^/]+)\/?$/)?.[1];
  const audience = findAudience(forSlug);
  if (audience) {
    const res = NextResponse.next();
    res.cookies.set(AUDIENCE_COOKIE, audience.slug, {
      sameSite: "lax",
      secure: true,
      path: "/",
    });
    return res;
  }
  if (pathname === "/" && request.cookies.has(AUDIENCE_COOKIE)) {
    const res = NextResponse.next();
    res.cookies.delete(AUDIENCE_COOKIE);
    return res;
  }
}

export const config = {
  matcher: [
    // Pages only: files with an extension (images, video, icons) stay public so
    // the image optimizer, which fetches without the cookie, can load them.
    "/((?!_next/|api/unlock|unlock|.*\\..*).*)",
  ],
};
