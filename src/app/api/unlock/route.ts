import { NextResponse, type NextRequest } from "next/server";
import { GATE_COOKIE, GATE_VALUE } from "@/proxy";
import { NDA_COOKIE, ndaToken, ndaTokenFor } from "@/nda";

const PASSWORD = "1234";

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const raw = String(form.get("next") || "/");
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
  const nda = form.get("gate") === "nda";
  const password = String(form.get("password") || "");
  // The NDA lock checks NDA_PASSWORD (src/nda.ts); the site lock its own.
  const token = nda ? await ndaToken() : null;
  const ok = nda
    ? token !== null && (await ndaTokenFor(password)) === token
    : password === PASSWORD;
  if (!ok) {
    const back = new URL("/unlock", request.url);
    back.searchParams.set("next", next);
    if (nda) back.searchParams.set("gate", "nda");
    back.searchParams.set("wrong", "1");
    return NextResponse.redirect(back, 303);
  }
  const res = NextResponse.redirect(new URL(next, request.url), 303);
  res.cookies.set(nda ? NDA_COOKIE : GATE_COOKIE, nda ? token! : GATE_VALUE, {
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
