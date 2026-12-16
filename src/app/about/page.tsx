import type { Metadata } from "next";
import { Intro } from "@/components/Intro";
import { SiteHeader } from "@/components/SiteHeader";
import { ContactSlide } from "@/components/slides/ContactSlide";

export const metadata: Metadata = {
  title: "About · Ben Holland",
  description: "Ben Holland, a design engineer in San Francisco.",
};

// About and contact on their own page: the short bio set large, with the
// contact links right under it.
export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className="px-(--bm-tx) pt-[max(28px,3.2vw)] pb-[max(48px,5vw)]">
        <section
          id="about"
          aria-label="About"
          className="flex flex-col gap-[max(48px,5vw)]"
        >
          <Intro />
          <div
            id="contact"
            style={{ "--delay": "0.3s" } as React.CSSProperties}
            className="load-in bm-text scroll-mt-6"
          >
            <ContactSlide />
          </div>
        </section>
      </main>
    </>
  );
}
