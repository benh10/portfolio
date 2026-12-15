import type { Audience } from "@/content/audiences";
import { SiteHeader } from "@/components/SiteHeader";
import { HomeMemory } from "./HomeMemory";
import { WorkList } from "./WorkList";
import { ContactSlide } from "@/components/slides/ContactSlide";

// The home page (also used, tailored, by /for/<audience>), Beaumont style:
// the work as a two-column grid of large images with small captions, then a
// short bio set large with contact right under it. #work, #about and
// #contact are the header's anchors (#index is kept for old links).
export function HomeView({ audience }: { audience?: Audience }) {
  return (
    <>
      <HomeMemory path={audience ? `/for/${audience.slug}` : "/"} />
      <SiteHeader />
      <main className="px-(--bm-px) pt-[max(12px,1.6vw)]">
        <section id="work" aria-label="Work" className="scroll-mt-6">
          <span id="index" />
          <WorkList
            order={audience?.order}
            experienceFirst={audience?.experienceFirst}
          />
        </section>

        <section
          id="about"
          aria-label="About"
          className="bm-text flex scroll-mt-6 flex-col gap-[max(16px,1.6vw)] pt-[max(48px,4.5vw)] pb-[max(32px,3vw)]"
        >
          <h1 className="text-(length:--bm-bio) leading-[1.3] tracking-[-0.01em]">
            I’m Ben, a design engineer in San Francisco.{" "}
            {audience?.lead ??
              "I design and build products, from the brand to the code."}
          </h1>
          <div id="contact" className="scroll-mt-6">
            <ContactSlide />
          </div>
        </section>
      </main>
    </>
  );
}
