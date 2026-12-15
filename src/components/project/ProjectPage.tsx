import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Img, Project, ProjectSlide, Tile } from "@/content/projects";
import { SiteHeader } from "@/components/SiteHeader";
import { LiveSite } from "@/components/project/LiveSite";
import { GentleSnap } from "@/components/project/GentleSnap";

/**
 * A case study as one long scrolling page, following the deck (Dec 14):
 * a colour cover, the brief, the concept, the identity (process and
 * boards) and the rollout. Every section sits in the page column and
 * nothing is cropped.
 */
/** The four sections every case study is told in, as in the deck. */
const CHAPTERS = ["Brief", "Concept", "Identity", "Rollout"];

/** Which of the four sections a slide belongs to (the cover opens the
 *  brief). */
function chapterOf(step: string) {
  const name = step.split(" · ")[0];
  return CHAPTERS.includes(name) ? name : "Brief";
}

export function ProjectPage({
  project,
  next,
}: {
  project: Project;
  next: Project;
}) {
  // Every slide is tagged with its section, so the tracker can follow the
  // page even when a deck tells the sections out of order (Soccer Fours,
  // Dec 14). The tracker lists them in the order they first appear.
  const chapters: string[] = [];
  project.slides.forEach((s) => {
    const c = chapterOf(s.step);
    if (!chapters.includes(c)) chapters.push(c);
  });

  return (
    <>
      <SiteHeader back chapters={chapters} />
      <GentleSnap />

      <main className="slides flex flex-col pb-section">
        {project.slides.map((slide, i) => (
          <Fragment key={i}>
            <section
              aria-label={slide.step}
              data-chapter={chapterOf(slide.step)}
              className="slide px-slide-x"
            >
              <SectionBody project={project} slide={slide} />
            </section>
            {project.liveSite?.afterStep === slide.step && (
              <section
                aria-label={`${slide.step}, live`}
                data-chapter={chapterOf(slide.step)}
                className="slide"
              >
                <LiveSite {...project.liveSite} />
              </section>
            )}
          </Fragment>
        ))}

        <NextProject project={next} />
      </main>
    </>
  );
}

/** The deck's sans headline (concept names, the brief's question). */
const SANS_HEAD =
  "text-[max(30px,calc(80*var(--px)))] leading-[1.08] tracking-[-0.02em]";
const LEAD = "text-subhead text-ink-secondary";
const CAPTION = "text-body text-ink-secondary";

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
        <div
          className="flex min-h-[min(80svh,calc(var(--content)*0.5625))] flex-col justify-center gap-[max(20px,calc(64*var(--px)))] p-[max(24px,calc(80*var(--px)))] text-white max-md:aspect-[4/5] max-md:min-h-0"
          style={{ backgroundColor: slide.color }}
        >
          <h1 className="font-headline text-[max(56px,calc(220*var(--px)))] leading-[0.9] font-extrabold uppercase">
            {project.title}
          </h1>
          <p className="max-w-[calc(900*var(--px))] text-subhead max-md:max-w-none">
            {project.summary}
          </p>
        </div>
      );
    case "brief":
      return (
        <div className="flex flex-col gap-[max(28px,calc(64*var(--px)))]">
          {slide.question && (
            <h2
              className={`max-w-[calc(1400*var(--px))] ${SANS_HEAD} max-md:max-w-none`}
            >
              {slide.question}
            </h2>
          )}
          {(slide.audience || slide.goal) && (
            <dl className="grid gap-[max(24px,calc(48*var(--px)))] md:grid-cols-2">
              {slide.audience && (
                <BriefItem label="Audience" text={slide.audience} />
              )}
              {slide.goal && <BriefItem label="Goal" text={slide.goal} />}
            </dl>
          )}
        </div>
      );
    case "concept":
      if (slide.photo)
        return (
          <div className="relative flex min-h-[min(80svh,calc(var(--content)*0.5625))] flex-col justify-end overflow-hidden text-white max-md:aspect-[4/5] max-md:min-h-0">
            <Image
              src={slide.photo.src}
              alt={slide.photo.alt}
              fill
              sizes="(min-width: 1100px) 1320px, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-b from-transparent via-black/35 to-black/70" />
            <div className="relative flex flex-col gap-[max(20px,calc(64*var(--px)))] p-[max(24px,calc(80*var(--px)))]">
              <h2 className="font-headline text-[max(56px,calc(220*var(--px)))] leading-[0.9] font-extrabold uppercase">
                {slide.name}
              </h2>
              <p className="max-w-[calc(900*var(--px))] text-subhead max-md:max-w-none">
                {slide.text}
              </p>
            </div>
          </div>
        );
      return (
        <div className="grid items-start gap-[max(24px,calc(64*var(--px)))] md:grid-cols-[minmax(0,1fr)_minmax(0,42%)]">
          <div className="flex flex-col gap-[max(16px,calc(32*var(--px)))]">
            <h2 className={SANS_HEAD}>{slide.name}</h2>
            <p className={LEAD}>{slide.text}</p>
          </div>
          {slide.image && (
            <Picture
              image={slide.image}
              sizes="(min-width: 768px) 440px, 100vw"
            />
          )}
        </div>
      );
    case "tiles":
      return (
        <div className="flex flex-col gap-[max(28px,calc(64*var(--px)))]">
          {slide.intro && (
            <div
              className={`flex max-w-[calc(1240*var(--px))] flex-col gap-[1em] ${LEAD} max-md:max-w-none`}
            >
              {slide.intro.split("\n\n").map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          )}
          <Tiles tiles={slide.tiles} variant={slide.variant} />
        </div>
      );
    case "image":
      return (
        <div style={{ backgroundColor: slide.background }}>
          <Picture
            image={slide.image}
            sizes="(min-width: 1100px) 1320px, 100vw"
          />
        </div>
      );
  }
}

function BriefItem({ label, text }: { label: string; text: string }) {
  return (
    <div className="flex flex-col gap-[0.6em]">
      <dt className="text-body font-semibold">{label}</dt>
      <dd className={`max-w-[34em] ${CAPTION}`}>{text}</dd>
    </div>
  );
}

/**
 * The deck's 4-column grid (2 on phones). Each tile is an image and its
 * caption; a subgrid keeps every caption on one line across the row, and
 * process images sit on a shared baseline above them.
 */
function Tiles({
  tiles,
  variant,
}: {
  tiles: Tile[];
  variant: "process" | "board";
}) {
  const captioned = tiles.some((t) => t.caption);
  return (
    <ul className="grid grid-cols-2 gap-x-gutter gap-y-[max(28px,calc(56*var(--px)))] lg:grid-cols-4">
      {tiles.map((t) => (
        <li
          key={t.image.src}
          className={`${
            captioned
              ? "row-span-2 grid grid-rows-subgrid gap-y-[max(12px,calc(24*var(--px)))]"
              : "flex flex-col justify-end"
          } ${t.span === 2 ? "col-span-2" : ""}`}
        >
          <div className={variant === "process" ? "self-end" : ""}>
            <Picture
              image={t.image}
              sizes={
                t.span === 2
                  ? "(min-width: 1024px) 660px, 100vw"
                  : "(min-width: 1024px) 330px, 50vw"
              }
            />
          </div>
          {captioned && (
            <p className="text-[max(13px,calc(26*var(--px)))] leading-snug text-ink-secondary">
              {t.caption}
            </p>
          )}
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

/** End of the page: on to the next project. */
function NextProject({ project }: { project: Project }) {
  return (
    <nav
      aria-label="Next project"
      data-chapters-end
      className="slide-end px-slide-x"
    >
      <Link
        href={`/${project.slug}`}
        data-track="Project click"
        data-track-project={project.slug}
        data-track-from="next project"
        className="group flex items-center justify-between gap-gutter border-t border-hairline pt-[max(24px,calc(48*var(--px)))]"
      >
        <span className="flex flex-col gap-[0.4em]">
          <span className="font-mono text-tag text-ink-label uppercase">
            Next
          </span>
          <span className="font-headline text-headline leading-[0.95] font-extrabold uppercase transition-opacity group-hover:opacity-60">
            {project.title}
          </span>
        </span>
        <span className="relative aspect-video w-[max(110px,calc(260*var(--px)))] shrink-0 overflow-hidden rounded-[4px]">
          <Image
            src={project.cover.src}
            alt=""
            fill
            sizes="200px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </span>
      </Link>
    </nav>
  );
}
