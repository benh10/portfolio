import Image from "next/image";
import Link from "next/link";
import type { Img, Project, ProjectSlide, Tile } from "@/content/projects";
import { SiteHeader } from "@/components/SiteHeader";
import { LiveSite } from "@/components/project/LiveSite";

/**
 * A case study in one column (Ben Dec 15, opening "V"): a plain sans title,
 * the summary a step down in grey, then the brief question in ink. The
 * concept leads with the project's jolt (the first rollout image after the
 * concept in the deck) and its name and line sit under it as a caption.
 * Then the work at the full column width in the deck's order. Everything is
 * static (no reveal, no click-through) and nothing is cropped.
 */
/** Lab: ways to bring in the brand color like the deck (Ben Dec 15). */
export type ColorOption = "none" | "a" | "b" | "c";
export const COLOR_OPTIONS: ColorOption[] = ["a", "b", "c"];

/** Ink or white text, whichever reads on this brand color. */
function onColor(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.3 ? "light" : "dark";
}

export function ProjectPage({
  project,
  next,
  color = "none",
}: {
  project: Project;
  next: Project;
  color?: ColorOption;
}) {
  const field = project.color;
  const dark = onColor(field) === "dark";
  // Text on a brand-color field: white on dark colors, ink on light ones.
  const fieldText = dark
    ? "text-white [--color-ink-secondary:#ffffffb3]"
    : "text-ink";
  const bleed = "-mx-(--bm-px) px-(--bm-px)";
  const brief = project.slides.find(
    (s): s is Extract<ProjectSlide, { kind: "brief" }> => s.kind === "brief",
  );
  const conceptIdx = project.slides.findIndex((s) => s.kind === "concept");
  const joltSlide = project.slides[conceptIdx + 1];
  const jolt = joltSlide?.kind === "image" ? joltSlide.image : undefined;

  const tint =
    color === "c"
      ? ({
          "--color-page": `color-mix(in srgb, ${field} 14%, #f4f1ea)`,
          background: "var(--color-page)",
        } as React.CSSProperties)
      : undefined;

  return (
    <div style={tint} className={color === "c" ? "min-h-svh" : undefined}>
      <SiteHeader />

      <main className="flex flex-col gap-[max(28px,3vw)] px-(--bm-px) pt-[max(28px,3.2vw)] pb-[max(48px,5vw)]">
        <section
          aria-label="Overview"
          className={
            color === "a"
              ? `${bleed} ${fieldText} -mt-[max(28px,3.2vw)] mb-[max(24px,3vw)] py-[max(48px,6vw)]`
              : "mb-[max(24px,3vw)]"
          }
          style={color === "a" ? { background: field } : undefined}
        >
          <div className="flex max-w-[36em] flex-col gap-[max(40px,4vw)]">
            <div className="flex flex-col gap-[max(12px,1vw)]">
              <h1 className="text-(length:--bm-title) leading-[1.05] font-semibold tracking-[-0.025em]">
                {project.title}
              </h1>
              <p className={`${LEAD} text-ink-secondary`}>{project.summary}</p>
            </div>
            {brief?.question && (
              <div className="flex flex-col gap-[0.5em]">
                <h2 className={`${LABEL} text-ink-secondary`}>Brief</h2>
                <p className={LEAD}>{brief.question}</p>
              </div>
            )}
          </div>
        </section>

        {project.slides.map((slide, i) => {
          if (slide.kind === "concept") {
            const image = jolt ?? slide.photo ?? slide.image;
            return (
              <section
                key={i}
                aria-label="Concept"
                className={`flex flex-col gap-[max(20px,2vw)] ${color === "b" ? `${bleed} ${fieldText} py-[max(32px,4vw)]` : ""}`}
                style={color === "b" ? { background: field } : undefined}
              >
                {image && <Picture image={image} sizes={FULL} />}
                <div className="flex max-w-[36em] flex-col gap-[0.4em]">
                  <h2 className={`${LABEL} text-ink-secondary`}>
                    Concept: {slide.name}
                  </h2>
                  <p className={BODY}>{slide.text}</p>
                </div>
              </section>
            );
          }
          // The jolt already leads the concept above.
          if (jolt && i === conceptIdx + 1) return null;
          return <SectionBody key={i} project={project} slide={slide} />;
        })}

        <NextProject project={next} />
      </main>
    </div>
  );
}

const BODY = "text-(length:--bm-body) leading-[1.55]";
const LEAD = "text-(length:--bm-lead) leading-[1.4] tracking-[-0.005em]";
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
