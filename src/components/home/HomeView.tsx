import type { Audience } from "@/content/audiences";
import { Intro } from "@/components/Intro";
import { Reveal } from "@/components/project/Reveal";
import { SiteHeader } from "@/components/SiteHeader";
import { HomeMemory } from "./HomeMemory";
import { WorkIndex } from "./WorkIndex";
import { ENGINEERING, WorkList } from "./WorkList";
import { WorkView } from "./WorkView";
import { Doors, Tabs } from "./SplitLab";

// The home page (also used, tailored, by /for/<audience>), Beaumont style:
// a short intro set large, then the work as a two-column grid of large
// images with small captions. About and contact live on their own page
// (/about). #index is kept for old links.
export function HomeView({
  audience,
  split,
}: {
  audience?: Audience;
  /** Lab (Ben Dec 15): how brand coursework and engineering are told apart. */
  split?: "a" | "b" | "c";
}) {
  const list = (only?: "projects" | "engineering") => (
    <WorkList
      order={audience?.order}
      experienceFirst={audience?.experienceFirst}
      big={!!split && split !== "b"}
      only={only}
    />
  );
  return (
    <>
      <HomeMemory path={audience ? `/for/${audience.slug}` : "/"} />
      <SiteHeader />
      <Reveal selector="#work li, #work h2" />
      <main className="px-(--bm-px) pt-[max(12px,1.6vw)] pb-[max(48px,5vw)]">
        <section
          aria-label="Intro"
          className="pt-[max(16px,2vw)] pb-[max(48px,5vw)]"
        >
          <Intro lead={audience?.lead} links={split === "c"} />
          {split === "a" && (
            <div className="pt-[max(32px,3.4vw)]">
              <Doors />
            </div>
          )}
        </section>
        <section id="work" aria-label="Work" className="scroll-mt-6">
          <span id="index" />
          <WorkView
            index={
              <WorkIndex
                order={audience?.order}
                engineering={ENGINEERING}
                experienceFirst={audience?.experienceFirst}
              />
            }
          >
            {split === "b" ? (
              <Tabs
                brand={list("projects")}
                engineering={list("engineering")}
              />
            ) : (
              list()
            )}
          </WorkView>
        </section>
      </main>
    </>
  );
}
