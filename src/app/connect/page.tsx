import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { ContactSlide } from "@/components/slides/ContactSlide";
import { HoopsEasterEgg } from "@/components/hoops/HoopsEasterEgg";

export const metadata: Metadata = {
  title: "Connect · Ben Holland",
  description: "Ben Holland, a design engineer in San Francisco.",
};

// Connect (Ben Dec 16: About and Contact as one page). Hierarchy (Ben Dec
// 16, 10:52 PM): Hello!, then what I'm looking for in white with the links
// right under it, then the personal line in grey. /about redirects here.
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
          {/* Ben Dec 16: a big Hello! in place of the bio headline here. */}
          <h1 className="load-in font-headline text-[clamp(64px,8vw,150px)] leading-[0.9] font-extrabold">
            Hello!
          </h1>
          <div
            id="contact"
            style={{ "--delay": "0.2s" } as React.CSSProperties}
            className="load-in bm-text scroll-mt-6"
          >
            <ContactSlide />
          </div>
          {/* Ben's own words (Dec 16), grey under the white role line. */}
          <p
            style={{ "--delay": "0.3s" } as React.CSSProperties}
            className="load-in max-w-[24em] text-[clamp(18px,1.7vw,32px)] leading-[1.15] font-medium tracking-[-0.02em] text-ink-secondary"
          >
            Away from the screen, you’ll find me walking my dogs, Archie and
            Wyatt, stalking Zillow for mid&#8209;century houses to renovate and
            playing sports and video games. I also <HoopsEasterEgg /> every day;
            it’s my version of meditation.
            {/* Ben Dec 16: a basketball game hides behind "shoot hoops"
                (hover on desktop, tap on phones), with a cheeky hint. */}
            <span className="mt-[0.9em] block text-[0.6em] leading-snug text-ink-tertiary">
              Psst… I wasn’t kidding about the hoops.
            </span>
          </p>
        </section>
      </main>
    </>
  );
}
