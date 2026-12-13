import { SiteHeader } from "@/components/SiteHeader";
import { WorkList } from "@/components/home/WorkList";
import { AiSlide } from "@/components/slides/AiSlide";
import { ContactSlide } from "@/components/slides/ContactSlide";

// Home: a short intro that leads into the work, each project as a large
// preview linking to its own page (/keen etc.), then the AI note and
// Contact. #index and #contact keep working as anchors.
export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-col gap-[max(72px,calc(200*var(--px)))] pb-section">
        <section
          id="about"
          aria-label="About"
          className="flex min-h-[calc(100svh-var(--spacing-header)-var(--spacing-slide-y))] flex-col justify-between gap-[max(40px,calc(96*var(--px)))] px-slide-x pt-[max(24px,calc(96*var(--px)))] pb-slide-y"
        >
          <h1 className="intro-in font-headline text-headline leading-[0.95] font-extrabold">
            I’m Ben, <span className="text-ink-secondary">a design engineer in San Francisco.</span>
          </h1>
          <div className="flex flex-col gap-[max(32px,calc(80*var(--px)))]">
            <p
              className="intro-in max-w-[calc(1240*var(--px))] text-subhead font-semibold max-md:max-w-none"
              style={{ "--delay": "0.6s" } as React.CSSProperties}
            >
              I design &amp; build products, from the brand to the code. After eight years
              engineering at Oculus, Meta and Roblox, I wanted to train my eye as much as my code.{" "}
              <span className="text-ink-secondary">
                So I joined Shillington’s 13-week Graphic Design Course. The four projects that
                follow are from it.
              </span>
            </p>
            <a
              href="#index"
              aria-label="See the work"
              className="arrow-in w-fit text-ink"
              style={{ "--delay": "1.4s" } as React.CSSProperties}
            >
              <svg width="20" height="72" viewBox="0 0 20 72" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path className="arrow-line" d="M10 0v70" />
                <path d="M2 62l8 8 8-8" />
              </svg>
            </a>
          </div>
        </section>

        <section id="index" aria-label="Work" className="flex scroll-mt-slide-y flex-col px-slide-x">
          <WorkList />
        </section>

        <section id="ai" aria-label="AI in this portfolio" className="flex flex-col px-slide-x">
          <AiSlide />
        </section>

        <section id="contact" aria-label="Contact" className="flex scroll-mt-slide-y flex-col px-slide-x">
          <ContactSlide />
        </section>
      </main>
    </>
  );
}
