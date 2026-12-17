import { NextResponse, type NextRequest } from "next/server";
import { NDA_COOKIE, ndaToken, ndaTokenFor } from "@/nda";

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const raw = String(form.get("next") || "/");
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
  const password = String(form.get("password") || "");
  // Only the NDA lock is left (Ben Dec 17); it checks NDA_PASSWORD (src/nda.ts).
  const token = await ndaToken();
  const ok = token !== null && (await ndaTokenFor(password)) === token;
  if (!ok) {
    const back = new URL("/unlock", request.url);
    back.searchParams.set("next", next);
    back.searchParams.set("gate", "nda");
    back.searchParams.set("wrong", "1");
    return NextResponse.redirect(back, 303);
  }
  const res = NextResponse.redirect(new URL(next, request.url), 303);
  res.cookies.set(NDA_COOKIE, token!, {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    // Shared by www and the role subdomains (brand.benholland.io etc.), so
    // one unlock covers them all.
    ...(new URL(request.url).hostname.endsWith("benholland.io")
      ? { domain: ".benholland.io" }
      : {}),
  });
  return res;
}
