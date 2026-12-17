import Image from "next/image";
import Link from "next/link";
import type { Img, Project, ProjectSlide, Tile } from "@/content/projects";
import { assetSrc } from "@/content/assets";
import { SiteHeader } from "@/components/SiteHeader";
import { SfBadge } from "@/components/project/SfBadge";
import { PsAppLoop } from "@/components/project/PsAppLoop";
import { StoriesRibbon } from "@/components/project/StoriesRibbon";
import { SfLogoBand } from "@/components/project/SfLogoBand";
import { SiteShowcase } from "@/components/project/SiteShowcase";
import { Reveal } from "@/components/project/Reveal";
import { LoopVideo } from "@/components/project/LoopVideo";
import { SceneLink, type SceneLinkSpec } from "@/components/project/SceneLink";

/**
 * A case study in one column (Ben Dec 15): a quiet concept image first,
 * then three modules (brand, challenge, concept), then the jolt (the first
 * rollout image after the concept in the deck), then the brand wordmark,
 * then the work at the full column width in the deck's order. Everything
 * is static (no reveal, no click-through) and nothing is cropped.
 */
export function ProjectPage({
  project,
  next,
  space,
}: {
  project: Project;
  next: Project;
  /** Lab only: phone spacing options. */
  space?: Space;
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

      {/* The work runs edge to edge here (Ben Dec 15). The marker sits on
          main, not :root, so a cached case study kept in the DOM after
          navigating home can't strip the home margins. */}
      <main
        data-bleed
        className="flex flex-col gap-(--bm-gap) px-(--bm-px) pt-[max(4px,0.4vw)] pb-[max(48px,5vw)]"
      >
        <Overview project={project} brief={brief} jolt={jolt} space={space} />
        <Reveal />

        {project.slides.map((slide, i) => {
          // The jolt already sits in the overview.
          if (jolt && i === conceptIdx + 1) return null;
          return <SectionBody key={i} project={project} slide={slide} />;
        })}

        <NextProject project={next} />
      </main>
    </>
  );
}

/**
 * The opening (Ben Dec 17, 12:17 AM picked "F type K"): wide side gutters;
 * the brand name in Big Shoulders caps across the top, then the summary and
 * the challenge question side by side (stacked on phones) with the deck's
 * accent phrase; the concept image; the solution as an unboxed row on the
 * same two columns; then the jolt and the wordmark band.
 */
function Overview({
  project,
  brief,
  jolt,
  space = "a",
}: {
  project: Project;
  brief?: Extract<ProjectSlide, { kind: "brief" }>;
  jolt?: Img;
  space?: Space;
}) {
  const sp = SPACE[space];
  const concept = project.slides.find(
    (s): s is Extract<ProjectSlide, { kind: "concept" }> =>
      s.kind === "concept",
  );
  const accent = project.accent ?? {
    light: project.color,
    dark: project.color,
  };
  const cols = `imm-px load-in ${GUTTER} grid md:grid-cols-2 md:gap-x-[max(32px,4vw)]`;
  return (
    <section aria-label="Overview" className="flex flex-col gap-(--bm-gap)">
      <div
        className={`${cols} ${sp.intro} md:gap-[max(32px,3.6vw)] md:pt-[max(56px,7vw)] md:pb-[max(56px,6vw)]`}
      >
        <h1
          className={`${sp.title} font-headline text-[clamp(56px,7vw,132px)] leading-[0.9] font-extrabold uppercase md:col-span-2 md:mb-0`}
        >
          {project.title}
        </h1>
        <p className={`${LEAD} text-ink-secondary`}>{project.summary}</p>
        {brief?.question && (
          <div>
            {/* Labelled on phones only, like The Solution (Ben Dec 17). */}
            <h2 className="mb-[0.4em] text-[14px] font-medium text-ink-label md:sr-only">
              The Challenge
            </h2>
            <p className={`${LEAD} text-ink`}>
              <Highlighted
                text={brief.question}
                highlight={brief.highlight}
                accent={accent}
              />
            </p>
          </div>
        )}
      </div>
      {/* Full width on phones, like the rest of the work. */}
      <div
        className={`load-in ${GUTTER} ${sp.img} md:px-[calc(var(--bm-tx)-var(--bm-px))]`}
      >
        {project.firstVideo ? (
          <Loop src={project.firstVideo} image={project.first} />
        ) : (
          <Picture image={project.first} sizes={FULL} priority />
        )}
      </div>
      {concept && (
        // No box around the solution (Ben Dec 17, 12:08 AM): it mirrors the
        // intro grid, the concept name left, its line right.
        <section
          aria-label="The Solution"
          className={`${cols} ${sp.sol} md:gap-[0.6em] md:py-[max(24px,2.6vw)]`}
        >
          <div>
            <h2 className="mb-[0.4em] text-[14px] font-medium text-ink-label md:mb-[0.8em]">
              The Solution
            </h2>
            <p className={`${LEAD} text-ink`}>{concept.name}</p>
          </div>
          <p
            className={`${LEAD} text-ink-secondary md:pt-[calc(14px*1.5+0.8em)]`}
          >
            {concept.text}
          </p>
        </section>
      )}
      {jolt && (
        <div
          className="load-in"
          style={{ "--delay": "0.45s" } as React.CSSProperties}
        >
          <Picture image={jolt} sizes={FULL} />
        </div>
      )}
      {project.logoBand !== false && (
        <div
          className="load-in relative aspect-video overflow-hidden md:aspect-[3/1]"
          style={{ "--delay": "0.55s" } as React.CSSProperties}
        >
          {project.logoBand === "sf-loop" ? (
            <SfLogoBand color={project.color} />
          ) : (
            <Image
              src={assetSrc(`${project.slug}/logo-hero`)}
              alt={`The ${project.title} logo on its brand color`}
              fill
              sizes={FULL}
              className="object-cover"
            />
          )}
        </div>
      )}
    </section>
  );
}

/** Phone spacing options (Ben Dec 17, 12:36 AM: "try some different spacings"). */
export type Space = "a" | "b" | "c" | "d";
const INSET = "px-[calc(var(--bm-tx)-var(--bm-px))]";
const SPACE: Record<
  Space,
  { intro: string; title: string; img: string; sol: string }
> = {
  // a: live (tight)
  a: {
    intro: "gap-[20px] pt-[28px] pb-[20px]",
    title: "",
    img: "",
    sol: "gap-[0.5em] pt-[20px] pb-[12px]",
  },
  // b: even rhythm: 8 label / 48 blocks / 64 around the image
  b: {
    intro: "gap-[48px] pt-[48px] pb-[64px]",
    title: "",
    img: "",
    sol: "gap-[0.5em] pt-[64px] pb-[48px]",
  },
  // c: grouped: name hugs summary, bigger break before the question
  c: {
    intro: "gap-[36px] pt-[40px] pb-[36px]",
    title: "-mb-[22px]",
    img: "",
    sol: "gap-[0.5em] pt-[32px] pb-[28px]",
  },
  // d: c with the first image inset to the text edge
  d: {
    intro: "gap-[36px] pt-[40px] pb-[36px]",
    title: "-mb-[22px]",
    img: INSET,
    sol: "gap-[0.5em] pt-[32px] pb-[28px]",
  },
};

/** Wide side gutters for the opening (desktop only). */
const GUTTER = "md:mx-[12%]";
const LEAD =
  "text-[clamp(18px,1.45vw,28px)] leading-[1.3] font-medium tracking-[-0.015em]";

/** The deck's bold accent phrase inside the challenge question. */
function Highlighted({
  text,
  highlight,
  accent,
}: {
  text: string;
  highlight?: string;
  accent: { light: string; dark: string };
}) {
  const at = highlight ? text.indexOf(highlight) : -1;
  if (!highlight || at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <span
        className="font-bold text-(--acc-d) [[data-theme=light]_&]:text-(--acc-l)"
        style={
          {
            "--acc-l": accent.light,
            "--acc-d": accent.dark,
          } as React.CSSProperties
        }
      >
        {highlight}
      </span>
      {text.slice(at + highlight.length)}
    </>
  );
}

const BODY = "text-(length:--bm-body) leading-[1.55]";
const CAPTION = "text-(length:--bm-caption) leading-snug text-ink-secondary";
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
            <div
              className={`imm-pad bm-text flex flex-col gap-[0.8em] ${BODY}`}
            >
              {slide.intro.split("\n\n").map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          )}
          <Tiles tiles={slide.tiles} />
        </section>
      );
    case "trio":
      return (
        <section
          aria-label={slide.step}
          className="grid gap-[4.125%] px-[6.25%] py-[6.25%] md:grid-cols-3"
          style={{ backgroundColor: slide.background }}
        >
          {slide.items.map((item) =>
            item.video ? (
              <SquareLoop
                key={item.video}
                src={item.video}
                image={item.image}
              />
            ) : (
              <Image
                key={item.image.src}
                src={item.image.src}
                alt={item.image.alt}
                width={item.image.w}
                height={item.image.h}
                sizes="(min-width: 768px) 28vw, 88vw"
                className="block aspect-square h-auto w-full rounded-[4%] object-cover"
              />
            ),
          )}
        </section>
      );
    case "image": {
      const picture = (
        <div
          style={{ backgroundColor: slide.background }}
          className={slide.badge ? "relative" : undefined}
        >
          {slide.badge === "soccer-fours" && <SfBadge />}
          {slide.motion === "sf-stories" ? (
            <StoriesRibbon alt={slide.image.alt} />
          ) : slide.motion === "ps-app" ? (
            <PsAppLoop alt={slide.image.alt} />
          ) : slide.video ? (
            <Loop src={slide.video} image={slide.image} link={slide.link} />
          ) : (
            <Picture image={slide.image} sizes={FULL} />
          )}
        </div>
      );
      return (
        <section aria-label={slide.step}>
          {project.liveSite?.afterStep === slide.step ? (
            <SiteShowcase
              src={project.liveSite.src}
              title={project.liveSite.title}
              color={project.liveSite.color ?? project.color}
            />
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
          {t.caption && <p className={`imm-px ${CAPTION}`}>{t.caption}</p>}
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
 * A silent loop that plays as soon as the page opens (Ben Dec 16), with the
 * image as its poster. Phones crop it to 4:3 like the other wide images.
 */
function Loop({
  src,
  image,
  link,
}: {
  src: string;
  image: Img;
  link?: SceneLinkSpec;
}) {
  // phone: false keeps the whole frame on phones (e.g. the SF closer logo).
  const whole = image.phone === false;
  return (
    <div
      data-scene={link ? "" : undefined}
      className={`${link ? "relative" : ""} ${
        whole ? "" : "max-md:aspect-[4/3] max-md:overflow-hidden"
      }`}
    >
      <LoopVideo
        src={src}
        poster={image.src}
        width={image.w}
        height={image.h}
        aria-label={image.alt}
        className={`block h-auto w-full ${whole ? "" : "max-md:h-full max-md:object-cover"}`}
        style={{ objectPosition: image.phone || "center" }}
      />
      {link && (
        <SceneLink
          link={link}
          video={src}
          poster={image.src}
          cropped={!whole}
        />
      )}
    </div>
  );
}

/** A square silent loop with its poster frame (Ben Dec 16: PS motion). */
function SquareLoop({ src, image }: { src: string; image: Img }) {
  return (
    <LoopVideo
      src={src}
      poster={image.src}
      width={image.w}
      height={image.h}
      aria-label={image.alt}
      className="block aspect-square h-auto w-full rounded-[4%] object-cover"
    />
  );
}

// End-of-page buttons (Ben Dec 15): Back on the left, the next project on
// the right, the same size and style.
const NAV_BUTTON =
  "group flex items-center gap-[0.45em] rounded-[6px] bg-ink/[0.05] px-[0.5em] py-[0.4em] font-headline text-(length:--bm-title) leading-none font-extrabold uppercase transition-colors hover:bg-ink/[0.1]";

/**
 * End of the page (Ben Dec 15): a rule, then the next project as a button:
 * its brand color square (as on the deck slides), its name and an arrow.
 */
function NextProject({ project }: { project: Project }) {
  return (
    <nav
      aria-label="Project navigation"
      className="imm-pad mt-[max(12px,1.4vw)] flex flex-col gap-[max(12px,1.1vw)] border-t border-ink/15 pt-[max(16px,1.6vw)] md:flex-row md:items-center md:justify-between"
    >
      <Link href="/" aria-label="Back to all work" className={NAV_BUTTON}>
        <svg
          className="h-[0.6em] w-[0.6em] transition-transform group-hover:-translate-x-[0.12em]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.25"
          aria-hidden="true"
        >
          <path d="M15 4l-8 8 8 8" />
        </svg>
        Back
      </Link>
      <Link
        href={`/${project.slug}`}
        aria-label={`Next project: ${project.title}`}
        data-track="Project click"
        data-track-project={project.slug}
        data-track-from="next project"
        className={`${NAV_BUTTON} max-md:justify-between`}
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
