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
          className="flex min-h-[calc(70svh-var(--spacing-header))] flex-col justify-between gap-gutter px-slide-x pt-[max(24px,calc(96*var(--px)))]"
        >
          <h1 className="font-headline text-headline leading-[0.95] font-extrabold">
            I’m Ben, <span className="text-ink-secondary">a design engineer in San Francisco.</span>
          </h1>
          <p className="max-w-[calc(1100*var(--px))] text-subhead text-ink-secondary max-md:max-w-none">
            I design &amp; build products, from the brand to the code.
          </p>
        </section>

        <section id="index" aria-label="Work" className="flex scroll-mt-slide-y flex-col gap-[max(40px,calc(96*var(--px)))] px-slide-x">
          <p className="max-w-[calc(1240*var(--px))] text-subhead font-semibold max-md:max-w-none">
            After eight years engineering at Oculus, Meta and Roblox, I wanted to train my eye as
            much as my code.{" "}
            <span className="text-ink-secondary">
              So I joined Shillington’s 13-week Graphic Design Course. The four projects that follow
              are from it.
            </span>
          </p>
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
