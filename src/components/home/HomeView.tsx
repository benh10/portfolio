import type { Audience } from "@/content/audiences";
import { SiteHeader } from "@/components/SiteHeader";
import { HomeMemory } from "./HomeMemory";
import { WorkList } from "./WorkList";

// The home page (also used, tailored, by /for/<audience>), Beaumont style:
// a short intro set large, then the work as a two-column grid of large
// images with small captions. About and contact live on their own page
// (/about). #index is kept for old links.
export function HomeView({ audience }: { audience?: Audience }) {
  return (
    <>
      <HomeMemory path={audience ? `/for/${audience.slug}` : "/"} />
      <SiteHeader />
      <main className="px-(--bm-px) pt-[max(12px,1.6vw)] pb-[max(48px,5vw)]">
        <section
          aria-label="Intro"
          className="bm-text pt-[max(16px,2vw)] pb-[max(48px,5vw)]"
        >
          <h1 className="text-(length:--bm-bio) leading-[1.3] tracking-[-0.01em]">
            I’m Ben, a design engineer in San Francisco.{" "}
            {audience?.lead ??
              "I design and build products, from the brand to the code."}
          </h1>
        </section>
        <section id="work" aria-label="Work" className="scroll-mt-6">
          <span id="index" />
          <WorkList
            order={audience?.order}
            experienceFirst={audience?.experienceFirst}
          />
        </section>

      </main>
    </>
  );
}
