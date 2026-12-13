import type { Audience } from "@/content/audiences";
import { HomeMemory } from "./HomeMemory";
import { SiteHeader } from "@/components/SiteHeader";
import { WorkList } from "./WorkList";
import { ContactSlide } from "@/components/slides/ContactSlide";
import { IntroOnce } from "./IntroOnce";

// The home page (also used, tailored, by /for/<audience>): a short intro that leads into the work, each project as a large
// preview linking to its own page (/keen etc.), then the engineering
// companies, then Contact. #index and #contact keep working as anchors.
export function HomeView({ audience }: { audience?: Audience }) {
  return (
    <>
      <IntroOnce />
      <HomeMemory path={audience ? `/for/${audience.slug}` : "/"} />
      <SiteHeader />
      <main className="home-main flex flex-col gap-(--home-gap) pb-section">
        <section
          id="about"
          aria-label="About"
          className="intro-peek flex flex-col gap-[max(40px,calc(96*var(--px)))] px-slide-x pt-[max(24px,calc(96*var(--px)))] pb-slide-y"
        >
          <div className="mt-auto flex flex-col gap-[max(16px,calc(40*var(--px)))]">
            <h1 className="intro-in font-headline text-title leading-[0.95] font-extrabold">
              I’m Ben, a design engineer in San Francisco.
            </h1>
            <p
              className="intro-in max-w-[calc(1240*var(--px))] text-subhead text-ink-secondary max-md:max-w-none"
              style={{ "--delay": "0.25s" } as React.CSSProperties}
            >
              {audience?.lead ??
                "I design and build products, from the brand to the code."}
            </p>
          </div>
        </section>

        <section
          id="index"
          style={{ "--delay": "0.7s" } as React.CSSProperties}
          aria-label="Work"
          className="intro-in flex scroll-mt-slide-y flex-col px-slide-x"
        >
          <WorkList
            order={audience?.order}
            experienceFirst={audience?.experienceFirst}
          />
        </section>

        <section
          id="contact"
          aria-label="Contact"
          className="flex scroll-mt-slide-y flex-col px-slide-x"
        >
          <ContactSlide />
        </section>
      </main>
    </>
  );
}
