import type { Metadata } from "next";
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
      <main className="px-(--bm-px) pt-[max(28px,3.2vw)] pb-[max(48px,5vw)]">
        <section
          id="about"
          aria-label="About"
          className="bm-text flex flex-col gap-[max(16px,1.6vw)]"
        >
          <h1 className="text-(length:--bm-bio) leading-[1.3] tracking-[-0.01em]">
            I’m Ben, a design engineer in San Francisco. I design and build
            products, from the brand to the code.
          </h1>
          <div id="contact" className="scroll-mt-6">
            <ContactSlide />
          </div>
        </section>
      </main>
    </>
  );
}
