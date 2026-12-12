import type { ReactNode } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { AboutSlide } from "@/components/slides/AboutSlide";
import { AboutPortfolioSlide } from "@/components/slides/AboutPortfolioSlide";
import { AiSlide } from "@/components/slides/AiSlide";
import { ContactSlide } from "@/components/slides/ContactSlide";
import { IndexSlide } from "@/components/slides/IndexSlide";

// Home is a regular scrolling page: About, About this portfolio, Index, AI
// and Contact. Each project is its own page (/keen etc.), linked from the
// Index. Sections keep their ids so /#index and #contact links work.
const sections: { id: string; label: string; content: ReactNode }[] = [
  { id: "about", label: "About", content: <AboutSlide /> },
  { id: "about-this-portfolio", label: "About this portfolio", content: <AboutPortfolioSlide /> },
  { id: "index", label: "Index", content: <IndexSlide /> },
  { id: "ai", label: "AI in this portfolio", content: <AiSlide /> },
  { id: "contact", label: "Contact", content: <ContactSlide /> },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-col gap-section pb-section">
        {sections.map(({ id, label, content }, i) => (
          <section
            key={id}
            id={id}
            aria-label={label}
            className={`flex scroll-mt-slide-y flex-col px-slide-x ${
              i === 0 ? "min-h-[calc(100svh-var(--spacing-header)-3*var(--spacing-slide-y))]" : ""
            }`}
          >
            {content}
          </section>
        ))}
      </main>
    </>
  );
}
