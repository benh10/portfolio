import type { Audience } from "@/content/audiences";
import { SiteHeader } from "@/components/SiteHeader";
import { HomeMemory } from "./HomeMemory";
import { WorkList } from "./WorkList";

// The home page (also used, tailored, by /for/<audience>), Beaumont style:
// the work as a two-column grid of large images with small captions. About
// and contact live on their own page (/about). #index is kept for old links.
export function HomeView({ audience }: { audience?: Audience }) {
  return (
    <>
      <HomeMemory path={audience ? `/for/${audience.slug}` : "/"} />
      <SiteHeader />
      <main className="px-(--bm-px) pt-[max(12px,1.6vw)] pb-[max(48px,5vw)]">
        <h1 className="sr-only">Ben Holland, design engineer: work</h1>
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
