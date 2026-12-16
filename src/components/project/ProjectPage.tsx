import Image from "next/image";
import Link from "next/link";
import type { Img, Project, ProjectSlide, Tile } from "@/content/projects";
import { SiteHeader } from "@/components/SiteHeader";
import { LiveSite } from "@/components/project/LiveSite";
import { Reveal } from "@/components/project/Reveal";

/**
 * A case study in one column (Ben Dec 15): the jolt (the first rollout
 * image after the concept in the deck) first, then three modules (brand,
 * challenge, concept), then the brand wordmark on its color,
 * then the work at the full column width in the deck's order. Everything
 * is static (no reveal, no click-through) and nothing is cropped.
 */
export function ProjectPage({
  project,
  next,
  opening,
}: {
  project: Project;
  next: Project;
  /**
   * Lab (Ben Dec 15, first image options): a quieter first image. The jolt
   * then follows the cards; "logo" puts the wordmark band first instead.
   */
  opening?: Img | "logo";
}) {
  const brief = project.slides.find(
    (s): s is Extract<ProjectSlide, { kind: "brief" }> => s.kind === "brief",
  );
  const conceptIdx = project.slides.findIndex((s) => s.kind === "concept");
  const joltSlide = project.slides[conceptIdx + 1];
  const jolt = joltSlide?.kind === "image" ? joltSlide.image : undefined;

  return (
    <>
      <SiteHeader float />

      <main className="flex flex-col gap-(--bm-gap) px-(--bm-px) pt-(--bm-px) pb-[max(48px,5vw)] md:pt-[max(32px,2.6vw)]">
        <Overview
          project={project}
          question={brief?.question}
          jolt={jolt}
          opening={opening}
        />
        <Reveal />

        {project.slides.map((slide, i) => {
          // The jolt already opens the page.
          if (jolt && i === conceptIdx + 1) return null;
          return <SectionBody key={i} project={project} slide={slide} />;
        })}

        <NextProject project={next} />
      </main>
    </>
  );
}

/**
 * The opening (Ben Dec 15): the jolt first, then three modules side by
 * side (stacked on phones): the brand (title + summary), the challenge and
 * the concept; then the wordmark on its brand color as a wide band. Each
 * piece fades up in turn on load.
 */
function Overview({
  project,
  question,
  jolt,
  opening,
}: {
  project: Project;
  question?: string;
  jolt?: Img;
  opening?: Img | "logo";
}) {
  const concept = project.slides.find(
    (s): s is Extract<ProjectSlide, { kind: "concept" }> =>
      s.kind === "concept",
  );
  const band = (first: boolean) => (
    <div
      className="load-in relative aspect-video overflow-hidden md:aspect-[3/1]"
      style={{ "--delay": first ? "0s" : "0.45s" } as React.CSSProperties}
    >
      <Image
        src={`/work/${project.slug}/logo-hero.webp`}
        alt={`The ${project.title} logo on its brand color`}
        fill
        sizes={FULL}
        priority={first}
        className="object-cover"
      />
    </div>
  );
  const card =
    "load-in flex flex-col gap-[0.5em] rounded-[6px] bg-ink/[0.05] p-[max(16px,1.4vw)]";
  return (
    <section aria-label="Overview" className="flex flex-col gap-(--bm-gap)">
      {opening === "logo" ? (
        band(true)
      ) : opening ? (
        <div className="load-in">
          <Picture image={opening} sizes={FULL} priority />
        </div>
      ) : (
        jolt && (
          <div className="load-in">
            <Picture image={jolt} sizes={FULL} priority />
          </div>
        )
      )}
      <div className="grid gap-(--bm-gap) md:grid-cols-3">
        <div
          className={card}
          style={{ "--delay": "0.15s" } as React.CSSProperties}
        >
          <div className={`${BODY} text-ink-secondary`}>
            <h1 className={`inline text-ink ${NAME}`}>{project.title}.</h1>{" "}
            {project.summary}
          </div>
        </div>
        {question && (
          <div
            className={card}
            style={{ "--delay": "0.25s" } as React.CSSProperties}
          >
            <h2 className={`${LABEL} text-ink-secondary`}>The Challenge</h2>
            <p className={`${BODY} text-ink-secondary`}>{question}</p>
          </div>
        )}
        {concept && (
          <div
            className={card}
            style={{ "--delay": "0.35s" } as React.CSSProperties}
          >
            <h2 className={`${LABEL} text-ink-secondary`}>The Solution</h2>
            <p className={`${BODY} text-ink-secondary`}>
              <strong className={`text-ink ${NAME}`}>{concept.name}.</strong>{" "}
              {concept.text}
            </p>
          </div>
        )}
      </div>
      {opening && jolt && (
        <div
          className="load-in"
          style={{ "--delay": "0.45s" } as React.CSSProperties}
        >
          <Picture image={jolt} sizes={FULL} />
        </div>
      )}
      {opening !== "logo" && band(false)}
    </section>
  );
}

const BODY = "text-(length:--bm-body) leading-[1.55]";
// Brand and concept names run into their text, in ink (Ben Dec 15).
const NAME = "font-semibold";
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

/**
 * An image at its own ratio. Wide full-width images (Ben Dec 15) are
 * cropped to 4:3 on phones so they read bigger; image.phone picks what to
 * keep, or false shows it whole. Tiles are never cropped.
 */
function Picture({
  image,
  sizes,
  priority = false,
  crop = sizes === FULL,
}: {
  image: Img;
  sizes: string;
  priority?: boolean;
  crop?: boolean;
}) {
  const img = (
    <Image
      src={image.src}
      alt={image.alt}
      width={image.w}
      height={image.h}
      sizes={sizes}
      priority={priority}
      className={`block h-auto w-full ${crop ? "max-md:h-full max-md:object-cover" : ""}`}
      style={crop ? { objectPosition: image.phone || "center" } : undefined}
    />
  );
  if (!crop || image.phone === false || image.w / image.h < 1.5) return img;
  return (
    <div className="max-md:aspect-[4/3] max-md:overflow-hidden">{img}</div>
  );
}

/**
 * End of the page (Ben Dec 15): a rule, then the next project as a button:
 * its brand color square (as on the deck slides), its name and an arrow.
 */
function NextProject({ project }: { project: Project }) {
  return (
    <nav
      aria-label="Next project"
      className="mt-[max(12px,1.4vw)] flex flex-col gap-[max(12px,1.1vw)] border-t border-ink/15 pt-[max(16px,1.6vw)] md:flex-row md:items-center md:justify-between"
    >
      <span className={LABEL + " text-ink-secondary"}>Next project</span>
      <Link
        href={`/${project.slug}`}
        data-track="Project click"
        data-track-project={project.slug}
        data-track-from="next project"
        className="group flex items-center gap-[0.45em] rounded-[6px] bg-ink/[0.05] px-[0.5em] py-[0.4em] font-headline text-(length:--bm-title) leading-none font-extrabold uppercase transition-colors hover:bg-ink/[0.1] max-md:justify-between"
      >
        <span className="flex items-center gap-[0.35em]">
          <span
            aria-hidden="true"
            className="size-[0.55em] shrink-0"
            style={{ backgroundColor: project.color }}
          />
          {project.title}
        </span>
        <svg
          className="h-[0.6em] w-[0.6em] transition-transform group-hover:translate-x-[0.12em]"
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
