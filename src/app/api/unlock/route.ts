import { NextResponse, type NextRequest } from "next/server";
import { GATE_COOKIE, GATE_VALUE } from "@/proxy";

const PASSWORD = "1234";

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const raw = String(form.get("next") || "/");
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
  if (String(form.get("password") || "") !== PASSWORD) {
    const back = new URL("/unlock", request.url);
    back.searchParams.set("next", next);
    back.searchParams.set("wrong", "1");
    return NextResponse.redirect(back, 303);
  }
  const res = NextResponse.redirect(new URL(next, request.url), 303);
  res.cookies.set(GATE_COOKIE, GATE_VALUE, {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
