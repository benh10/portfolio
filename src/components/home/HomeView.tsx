import type { Audience } from "@/content/audiences";
import { SiteHeader } from "@/components/SiteHeader";
import { HomeMemory } from "./HomeMemory";
import { WorkList } from "./WorkList";
import { ContactSlide } from "@/components/slides/ContactSlide";

// The home page (also used, tailored, by /for/<audience>), Beaumont style:
// the work as a two-column grid of large images with small captions, then a
// short bio set large, then contact as a quiet footer. #work, #about and
// #contact are the header's anchors (#index is kept for old links).
export function HomeView({ audience }: { audience?: Audience }) {
  return (
    <>
      <HomeMemory path={audience ? `/for/${audience.slug}` : "/"} />
      <SiteHeader />
      <main className="px-(--bm-m) pt-[max(24px,3.4vw)]">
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
          className="bm-text flex scroll-mt-6 flex-col gap-[1em] pt-[max(72px,8vw)] text-(length:--bm-bio) leading-[1.3] tracking-[-0.01em]"
        >
          <h1>
            I’m Ben, a design engineer in San Francisco.{" "}
            {audience?.lead ??
              "I design and build products, from the brand to the code."}
          </h1>
          <p>
            <a
              href="#contact"
              className="underline decoration-1 underline-offset-[0.18em] transition-opacity hover:opacity-60"
            >
              Let’s meet.
            </a>
          </p>
        </section>
      </main>

      <footer
        id="contact"
        aria-label="Contact"
        className="scroll-mt-6 px-(--bm-m) pt-[max(72px,8vw)] pb-[max(40px,4vw)]"
      >
        <ContactSlide />
      </footer>
    </>
  );
}
