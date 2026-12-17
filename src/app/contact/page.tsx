import type { Metadata } from "next";
import { Suspense } from "react";
import { cookies, headers } from "next/headers";
import {
  AUDIENCE_COOKIE,
  AUDIENCE_HEADER,
  findAudience,
} from "@/content/audiences";
import { SiteHeader } from "@/components/SiteHeader";
import { ContactSlide, LOOKING } from "@/components/slides/ContactSlide";
import { HoopsEasterEgg } from "@/components/hoops/HoopsEasterEgg";
import { TypefaceEasterEgg } from "@/components/typeface/TypefaceEasterEgg";

export const metadata: Metadata = {
  title: "Contact · Ben Holland",
  description: "Ben Holland, a design engineer in San Francisco.",
};

// Contact (Ben Dec 17: renamed from Connect; Ben Dec 16: About and Contact as one page). Hierarchy (Ben Dec
// 16, option M): Hello!, then what I'm looking for in white, the personal
// line in grey under it, then the links in a row. /about redirects here.
// A role version (brand.benholland.io, or a /for/<slug> visit earlier in
// this session) gets its own "I'm looking for" line.
async function RoleLooking() {
  const audience = findAudience(
    (await headers()).get(AUDIENCE_HEADER) ??
      (await cookies()).get(AUDIENCE_COOKIE)?.value,
  );
  return audience?.looking ?? LOOKING;
}

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main className="px-(--bm-tx) pt-[max(28px,3.2vw)] pb-[max(48px,5vw)]">
        <section
          id="about"
          aria-label="About"
          className="flex flex-col gap-[max(48px,5vw)]"
        >
          {/* Ben Dec 16: a big Hello! in place of the bio headline here; Dec 17:
              the same size as the project titles. */}
          <h1 className="load-in font-headline text-[clamp(44px,4.8vw,92px)] leading-none font-extrabold">
            Hello!
          </h1>
          <div
            id="contact"
            style={{ "--delay": "0.2s" } as React.CSSProperties}
            className="load-in bm-text scroll-mt-6"
          >
            {/* Ben's own words (Dec 16), grey under the white role line. */}
            <ContactSlide
              looking={
                <Suspense fallback={LOOKING}>
                  <RoleLooking />
                </Suspense>
              }
              aside={
                <div className="text-ink-secondary">
                  <p>
                    Away from the screen, you’ll find me walking my dogs, Archie
                    and Wyatt, browsing Zillow for <TypefaceEasterEgg /> to
                    renovate and playing sports and video games.
                  </p>
                  {/* Ben Dec 17: the hoops line on its own line. */}
                  <p className="mt-[0.9em]">
                    I also <HoopsEasterEgg /> every day; it’s my version of
                    meditation.
                  </p>
                  {/* Ben Dec 16: a basketball game hides behind "shoot hoops"
                      (hover on desktop, tap on phones). The "Psst" hint line
                      was removed at Ben's request. */}
                </div>
              }
            />
          </div>
        </section>
      </main>
    </>
  );
}
