import Image from "next/image";
import Link from "next/link";
import type { Img, Project, ProjectSlide, Tile } from "@/content/projects";
import { SiteHeader } from "@/components/SiteHeader";
import { LiveSite } from "@/components/project/LiveSite";
import { Reveal } from "@/components/project/Reveal";

/**
 * A case study in one column (Ben Dec 15): the brand wordmark on its color,
 * then three modules (brand, challenge, concept), then the jolt (the first
 * rollout image after the concept in the deck) peeking in below,
 * then the work at the full column width in the deck's order. Everything
 * is static (no reveal, no click-through) and nothing is cropped.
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
  const conceptIdx = project.slides.findIndex((s) => s.kind === "concept");
  const joltSlide = project.slides[conceptIdx + 1];
  const jolt = joltSlide?.kind === "image" ? joltSlide.image : undefined;

  return (
    <>
      <SiteHeader />

      <main className="flex flex-col gap-[max(28px,3vw)] px-(--bm-px) pt-[max(28px,3.2vw)] pb-[max(48px,5vw)]">
        <Overview project={project} question={brief?.question} />
        <Reveal />

        {project.slides.map((slide, i) => {
          if (slide.kind === "concept") {
            return jolt ? (
              <section
                key={i}
                aria-label="Concept"
                className="load-in"
                style={{ "--delay": "0.45s" } as React.CSSProperties}
              >
                <Picture image={jolt} sizes={FULL} />
              </section>
            ) : null;
          }
          // The jolt already follows the concept above.
          if (jolt && i === conceptIdx + 1) return null;
          return <SectionBody key={i} project={project} slide={slide} />;
        })}

        <NextProject project={next} />
      </main>
    </>
  );
}

/**
 * The brand first: the wordmark on its brand color, cropped to a wide band
 * so the jolt below peeks in on a laptop screen. Then three modules side by
 * side (stacked on phones): the brand (title + summary), the challenge and
 * the concept. Each piece fades up in turn on load.
 */
function Overview({
  project,
  question,
}: {
  project: Project;
  question?: string;
}) {
  const concept = project.slides.find(
    (s): s is Extract<ProjectSlide, { kind: "concept" }> =>
      s.kind === "concept",
  );
  const card =
    "load-in flex flex-col gap-[0.5em] rounded-[6px] bg-ink/[0.05] p-[max(16px,1.4vw)]";
  return (
    <section aria-label="Overview" className="flex flex-col gap-(--bm-gap)">
      <div className="load-in relative aspect-video overflow-hidden md:aspect-[3/1]">
        <Image
          src={`/work/${project.slug}/logo-hero.webp`}
          alt={`The ${project.title} logo on its brand color`}
          fill
          priority
          sizes={FULL}
          className="object-cover"
        />
      </div>
      <div className="grid gap-(--bm-gap) md:grid-cols-3">
        <div
          className={card}
          style={{ "--delay": "0.15s" } as React.CSSProperties}
        >
          <span className={`${LABEL} text-ink-secondary`}>The Brand</span>
          <h1 className={`${BODY} font-medium`}>{project.title}</h1>
          <p className={`${BODY} text-ink-secondary`}>{project.summary}</p>
        </div>
        {question && (
          <div
            className={card}
            style={{ "--delay": "0.25s" } as React.CSSProperties}
          >
            <h2 className={`${LABEL} text-ink-secondary`}>The Challenge</h2>
            <p className={`${BODY} font-medium`}>{question}</p>
          </div>
        )}
        {concept && (
          <div
            className={card}
            style={{ "--delay": "0.35s" } as React.CSSProperties}
          >
            <h2 className={`${LABEL} text-ink-secondary`}>The Concept</h2>
            <p className={`${BODY} font-medium`}>{concept.name}</p>
            <p className={`${BODY} text-ink-secondary`}>{concept.text}</p>
          </div>
        )}
      </div>
    </section>
  );
}

const BODY = "text-(length:--bm-body) leading-[1.55]";
const CAPTION = "text-(length:--bm-caption) leading-snug text-ink-secondary";
const LABEL = "text-(length:--bm-caption) font-medium";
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
    case "concept":
      return null;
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
