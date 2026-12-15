import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Img, Project, ProjectSlide, Tile } from "@/content/projects";
import { SiteHeader } from "@/components/SiteHeader";
import { LiveSite } from "@/components/project/LiveSite";
import { ContactSlide } from "@/components/slides/ContactSlide";

/**
 * A case study, layout A "annotated" (Ben Dec 15): the title and summary,
 * then the brief and the concept as rows with a small label in a narrow
 * left margin column (rule above each); after the concept the work runs in
 * the wide right column with no labels or rules, and any words (process
 * notes) sit in the margin beside it. Every image reads on its own, with no
 * reveal or click-through. Nothing is cropped.
 */
export function ProjectPage({
  project,
  next,
}: {
  project: Project;
  next: Project;
}) {
  return (
    <>
      <SiteHeader />

      <main className="flex flex-col gap-[max(28px,3vw)] px-(--bm-px) pt-[max(12px,1.6vw)]">
        {project.slides.map((slide, i) => (
          <Fragment key={i}>
            <SectionBody project={project} slide={slide} />
          </Fragment>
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

/**
 * One row: a narrow margin column (label and notes) beside the wide work
 * column. `ruled` rows (brief, concept) get a hairline rule above.
 */
function Row({
  label,
  side,
  ruled,
  children,
}: {
  label: string;
  side?: React.ReactNode;
  ruled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-label={label}
      className={`grid gap-x-(--bm-gx) gap-y-[max(10px,1vw)] md:grid-cols-[1fr_3fr] ${ruled ? "border-t border-ink/15 pt-[max(12px,1.2vw)]" : ""}`}
    >
      <div className="flex flex-col gap-[0.5em]">{side}</div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

const BODY = "text-(length:--bm-body) leading-[1.55]";
const CAPTION = "text-(length:--bm-caption) leading-snug text-ink-secondary";
const STATEMENT = "text-(length:--bm-bio) leading-[1.3] tracking-[-0.01em]";
const LABEL = "text-(length:--bm-caption) font-medium";
const TITLE =
  "font-headline text-(length:--bm-title) leading-[0.95] font-extrabold uppercase";

function SectionBody({
  project,
  slide,
}: {
  project: Project;
  slide: ProjectSlide;
}) {
  switch (slide.kind) {
    case "cover":
      return (
        <section
          aria-label="Cover"
          className="bm-text flex flex-col gap-[max(12px,1.2vw)]"
        >
          <h1 className={TITLE}>{project.title}</h1>
          <p className={BODY}>{project.summary}</p>
        </section>
      );
    case "brief":
      return (
        <Row label="Brief" ruled side={<span className={LABEL}>Brief</span>}>
          <div className="flex flex-col gap-[max(16px,1.6vw)]">
            {slide.question && <p className={STATEMENT}>{slide.question}</p>}
            {(slide.audience || slide.goal) && (
              <dl className="grid gap-x-(--bm-gx) gap-y-6 md:grid-cols-2">
                {slide.audience && (
                  <BriefItem label="Audience" text={slide.audience} />
                )}
                {slide.goal && <BriefItem label="Goal" text={slide.goal} />}
              </dl>
            )}
          </div>
        </Row>
      );
    case "concept":
      return (
        <Row
          label="Concept"
          ruled
          side={
            <>
              <span className={LABEL}>Concept</span>
              <span className={CAPTION}>{slide.text}</span>
            </>
          }
        >
          {slide.photo ? (
            <div className="relative">
              <Picture
                image={slide.photo}
                sizes="(min-width: 768px) 70vw, 92vw"
              />
              <h2
                className={`${TITLE} absolute bottom-[5%] left-[4%] text-white`}
              >
                {slide.name}
              </h2>
            </div>
          ) : (
            <div className="flex flex-col gap-[max(12px,1.2vw)]">
              <h2 className={TITLE}>{slide.name}</h2>
              {slide.image && (
                <div className="md:w-2/3">
                  <Picture
                    image={slide.image}
                    sizes="(min-width: 768px) 46vw, 92vw"
                  />
                </div>
              )}
            </div>
          )}
        </Row>
      );
    case "tiles":
      return (
        <Row
          label={slide.step}
          side={
            slide.intro &&
            slide.intro.split("\n\n").map((para) => (
              <p key={para} className={CAPTION}>
                {para}
              </p>
            ))
          }
        >
          <Tiles tiles={slide.tiles} />
        </Row>
      );
    case "image":
      return (
        <Row label={slide.step}>
          {project.liveSite?.afterStep === slide.step ? (
            <LiveSite src={project.liveSite.src} title={project.liveSite.title}>
              <div style={{ backgroundColor: slide.background }}>
                <Picture
                  image={slide.image}
                  sizes="(min-width: 768px) 70vw, 92vw"
                />
              </div>
            </LiveSite>
          ) : (
            <div style={{ backgroundColor: slide.background }}>
              <Picture
                image={slide.image}
                sizes="(min-width: 768px) 70vw, 92vw"
              />
            </div>
          )}
        </Row>
      );
  }
}

function BriefItem({ label, text }: { label: string; text: string }) {
  return (
    <div className="flex flex-col gap-[0.4em]">
      <dt className="text-(length:--bm-caption) font-medium">{label}</dt>
      <dd className={BODY}>{text}</dd>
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
          <Picture image={t.image} sizes="(min-width: 768px) 35vw, 92vw" />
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
