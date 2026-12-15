import Image from "next/image";
import Link from "next/link";
import type { Img, Project, ProjectSlide, Tile } from "@/content/projects";
import { SiteHeader } from "@/components/SiteHeader";
import { LiveSite } from "@/components/project/LiveSite";
import { ContactSlide } from "@/components/slides/ContactSlide";

/**
 * A case study in one column (Ben Dec 15): the title and summary, then the
 * brief and the concept side by side at the same level, then the work at
 * the full column width in the deck's order, with process notes set just
 * above their images. Everything is static (no reveal, no click-through)
 * and nothing is cropped.
 */
export function ProjectPage({
  project,
  next,
}: {
  project: Project;
  next: Project;
}) {
  const brief = project.slides.find(
    (s): s is Extract<ProjectSlide, { kind: "brief" }> => s.kind === "brief",
  );
  return (
    <>
      <SiteHeader />

      <main className="flex flex-col gap-[max(28px,3vw)] px-(--bm-px) pt-[max(28px,3.2vw)]">
        <section
          aria-label="Overview"
          className="flex flex-col gap-[max(48px,5vw)]"
        >
          <div className="bm-text flex flex-col gap-[max(14px,1.4vw)]">
            <h1 className="font-headline text-(length:--bm-project) leading-[0.9] font-extrabold uppercase">
              {project.title}
            </h1>
            <p className={BODY}>{project.summary}</p>
          </div>
          {brief && (
            <div className="flex flex-col gap-[0.5em] border-t border-ink/15 pt-[max(14px,1.4vw)]">
              <h2 className={LABEL}>Brief</h2>
              <div className="flex flex-col gap-[1em] md:w-[calc((100%-var(--bm-gx))/2)]">
                {brief.question && <p className={LEAD}>{brief.question}</p>}
                {brief.audience && (
                  <BriefItem label="Audience" text={brief.audience} />
                )}
                {brief.goal && <BriefItem label="Goal" text={brief.goal} />}
              </div>
            </div>
          )}
        </section>

        {project.slides.map((slide, i) => (
          <SectionBody key={i} project={project} slide={slide} />
        ))}

        <NextProject project={next} />
      </main>

      <footer
        aria-label="Contact"
        className="px-(--bm-px) pt-[max(48px,5vw)] pb-[max(32px,3vw)]"
      >
        <ContactSlide />
      </footer>
    </>
  );
}

const BODY = "text-(length:--bm-body) leading-[1.55]";
const LEAD = "text-(length:--bm-lead) leading-[1.4] tracking-[-0.005em]";
const CAPTION = "text-(length:--bm-caption) leading-snug text-ink-secondary";
const LABEL = "text-(length:--bm-caption) font-medium";
const TITLE =
  "font-headline text-(length:--bm-title) leading-[0.95] font-extrabold uppercase";
const FULL = "(min-width: 768px) 92vw, 100vw";

/** The work: everything after the overview, at the full column width. */
function SectionBody({
  project,
  slide,
}: {
  project: Project;
  slide: ProjectSlide;
}) {
  switch (slide.kind) {
    case "cover":
    case "brief":
      return null;
    case "concept": {
      // On md+ the words sit on the slide image: white over a soft dark
      // fade ("photo"), white ("light") or ink ("dark"). On phones they sit
      // under the image in ink.
      const tone = slide.tone ?? "photo";
      const ink = tone === "dark" ? "" : "md:text-white";
      const words = (onPhoto: boolean) => (
        <div className="flex flex-col gap-[0.45em]">
          <h2
            className={`${LABEL} ${onPhoto && tone !== "dark" ? "md:text-white/75" : ""}`}
          >
            Concept
          </h2>
          <p className={`${TITLE} ${onPhoto ? ink : ""}`}>{slide.name}</p>
          <p className={`${LEAD} ${onPhoto ? ink : ""}`}>{slide.text}</p>
        </div>
      );
      if (slide.photo) {
        const top = slide.at === "top";
        return (
          <section
            aria-label="Concept"
            className="flex flex-col gap-[max(14px,1.4vw)] md:relative md:block"
          >
            <Picture image={slide.photo} sizes={FULL} />
            {tone === "photo" && (
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 hidden from-black/70 via-black/25 to-transparent md:block ${top ? "bg-linear-to-b" : "bg-linear-to-t"}`}
              />
            )}
            <div
              className={`md:absolute md:left-[3.5%] md:w-[min(46%,40rem)] ${top ? "md:top-[5%]" : "md:bottom-[5%]"}`}
            >
              {words(true)}
            </div>
          </section>
        );
      }
      // Beside an image: image and words side by side, bottoms aligned.
      return (
        <section
          aria-label="Concept"
          className="grid items-end gap-x-(--bm-gx) gap-y-[max(14px,1.4vw)] md:grid-cols-2"
        >
          {slide.image && (
            <Picture
              image={slide.image}
              sizes="(min-width: 768px) 46vw, 100vw"
            />
          )}
          {words(false)}
        </section>
      );
    }
    case "tiles":
      return (
        <section
          aria-label={slide.step}
          className="flex flex-col gap-[max(14px,1.4vw)]"
        >
          {slide.intro && (
            <div className={`bm-text flex flex-col gap-[0.8em] ${BODY}`}>
              {slide.intro.split("\n\n").map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          )}
          <Tiles tiles={slide.tiles} />
        </section>
      );
    case "image": {
      const picture = (
        <div style={{ backgroundColor: slide.background }}>
          <Picture image={slide.image} sizes={FULL} />
        </div>
      );
      return (
        <section aria-label={slide.step}>
          {project.liveSite?.afterStep === slide.step ? (
            <LiveSite src={project.liveSite.src} title={project.liveSite.title}>
              {picture}
            </LiveSite>
          ) : (
            picture
          )}
        </section>
      );
    }
  }
}

function BriefItem({ label, text }: { label: string; text: string }) {
  return (
    <div className="flex flex-col gap-[0.4em]">
      <span className={CAPTION}>{label}</span>
      <span className={LEAD}>{text}</span>
    </div>
  );
}

/**
 * Images two to a row (one on phones), each at its own ratio with its
 * caption under it. A tile marked span 2 gets the whole row.
 */
function Tiles({ tiles }: { tiles: Tile[] }) {
  return (
    <ul className="grid items-end gap-x-(--bm-gap) gap-y-[max(20px,2vw)] md:grid-cols-2">
      {tiles.map((t) => (
        <li
          key={t.image.src}
          className={`flex h-full flex-col justify-end gap-[max(8px,0.8vw)] ${t.span === 2 && tiles.length > 2 ? "md:col-span-2" : ""}`}
        >
          <Picture image={t.image} sizes="(min-width: 768px) 46vw, 100vw" />
          {t.caption && <p className={CAPTION}>{t.caption}</p>}
        </li>
      ))}
    </ul>
  );
}

/** An image at its own ratio, never cropped. */
function Picture({ image, sizes }: { image: Img; sizes: string }) {
  return (
    <Image
      src={image.src}
      alt={image.alt}
      width={image.w}
      height={image.h}
      sizes={sizes}
      className="block h-auto w-full"
    />
  );
}

/** End of the page: on to the next project, right-aligned. */
function NextProject({ project }: { project: Project }) {
  return (
    <nav
      aria-label="Next project"
      className="flex justify-end pt-[max(12px,1.4vw)]"
    >
      <Link
        href={`/${project.slug}`}
        data-track="Project click"
        data-track-project={project.slug}
        data-track-from="next project"
        className="group flex items-center gap-[0.4em] font-headline text-(length:--bm-title) leading-none font-extrabold uppercase transition-opacity hover:opacity-60"
      >
        {project.title}
        <svg
          className="h-[0.6em] w-[0.6em]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.25"
          aria-hidden="true"
        >
          <path d="M9 4l8 8-8 8" />
        </svg>
      </Link>
    </nav>
  );
}
