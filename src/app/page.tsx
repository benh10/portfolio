import { SiteHeader } from "@/components/SiteHeader";
import { WorkList } from "@/components/home/WorkList";
import { ContactSlide } from "@/components/slides/ContactSlide";

// Home: a short intro that leads into the work, each project as a large
// preview linking to its own page (/keen etc.), then the engineering
// companies, then Contact. #index and #contact keep working as anchors.
export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="home-main flex flex-col gap-(--home-gap) pb-section">
        <section
          id="about"
          aria-label="About"
          className="intro-peek flex flex-col gap-[max(40px,calc(96*var(--px)))] px-slide-x pt-[max(24px,calc(96*var(--px)))] pb-slide-y"
        >
          <div className="mt-auto flex flex-col gap-[max(16px,calc(40*var(--px)))]">
            <h1 className="intro-in font-headline text-title leading-[0.95] font-extrabold">
              I’m Ben,{" "}
              <span className="text-ink-secondary">
                a design engineer in San Francisco.
              </span>
            </h1>
            <div
              className="intro-in flex max-w-[calc(1240*var(--px))] flex-col gap-[max(12px,calc(24*var(--px)))] text-subhead font-semibold max-md:max-w-none"
              style={{ "--delay": "0.6s" } as React.CSSProperties}
            >
              <p>I design &amp; build products, from the brand to the code.</p>
              <p className="text-ink-secondary">
                Here are four projects from Shillington’s Graphic Design Course,
                and eight years of engineering at Roblox, Meta and Oculus.
              </p>
            </div>
          </div>
        </section>

        <section
          id="index"
          style={{ "--delay": "1.6s" } as React.CSSProperties}
          aria-label="Work"
          className="intro-in flex scroll-mt-slide-y flex-col px-slide-x"
        >
          <WorkList />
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
