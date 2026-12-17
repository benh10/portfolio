import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { ContactSlide } from "@/components/slides/ContactSlide";
import { HoopsEasterEgg } from "@/components/hoops/HoopsEasterEgg";

export const metadata: Metadata = {
  title: "Connect · Ben Holland",
  description: "Ben Holland, a design engineer in San Francisco.",
};

// Connect (Ben Dec 16: About and Contact as one page). Hierarchy (Ben Dec
// 16, option M): Hello!, then what I'm looking for in white, the personal
// line in grey under it, then the links in a row. /about redirects here.
export default function ConnectPage() {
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
              aside={
                <div className="text-ink-secondary">
                  <p>
                    Away from the screen, you’ll find me walking my dogs, Archie
                    and Wyatt, stalking Zillow for mid&#8209;century houses to
                    renovate and playing sports and video games.
                  </p>
                  {/* Ben Dec 17: the hoops line on its own line. */}
                  <p className="mt-[0.5em]">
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
