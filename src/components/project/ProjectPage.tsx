import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Img, Project, ProjectSlide, Tile } from "@/content/projects";
import { SiteHeader } from "@/components/SiteHeader";
import { LiveSite } from "@/components/project/LiveSite";
import { ContactSlide } from "@/components/slides/ContactSlide";

/**
 * A case study, Beaumont style (Ben Dec 15): the title and one paragraph,
 * then the deck's slides in order as calm blocks: text set in half the
 * width, images full width or two to a row with small captions under them,
 * and "Next project" at the end. Nothing is cropped.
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

      <main className="flex flex-col gap-(--bm-gy) px-(--bm-px) pt-[max(12px,1.6vw)]">
        {project.slides.map((slide, i) => (
          <Fragment key={i}>
            <section aria-label={slide.step}>
              <SectionBody project={project} slide={slide} />
            </section>
            {project.liveSite?.afterStep === slide.step && (
              <section aria-label={`${slide.step}, live`}>
                <LiveSite {...project.liveSite} />
              </section>
            )}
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

const BODY = "text-(length:--bm-body) leading-[1.55]";
const CAPTION = "text-(length:--bm-caption) leading-snug text-ink-secondary";
const STATEMENT = "text-(length:--bm-bio) leading-[1.3] tracking-[-0.01em]";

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
        <div className="bm-text flex flex-col gap-[max(16px,1.6vw)]">
          <h1 className="font-headline text-(length:--bm-title) leading-[0.95] font-extrabold uppercase">
            {project.title}
          </h1>
          <p className={BODY}>{project.summary}</p>
        </div>
      );
    case "brief":
      return (
        <div className="flex flex-col gap-[max(16px,1.8vw)] pt-[max(12px,1.4vw)]">
          {slide.question && (
            <h2 className={`bm-text ${STATEMENT}`}>{slide.question}</h2>
          )}
          {(slide.audience || slide.goal) && (
            <dl className="grid gap-x-(--bm-gx) gap-y-6 md:grid-cols-2">
              {slide.audience && (
                <BriefItem label="Audience" text={slide.audience} />
              )}
              {slide.goal && <BriefItem label="Goal" text={slide.goal} />}
            </dl>
          )}
        </div>
      );
    case "concept":
      return (
        <div className="grid items-start gap-x-(--bm-gx) gap-y-[max(16px,1.6vw)] md:grid-cols-2">
          {slide.photo && (
            <div className="md:col-span-2">
              <Picture image={slide.photo} sizes="92vw" />
            </div>
          )}
          <div className="flex flex-col gap-[0.5em]">
            <h2 className="font-headline text-(length:--bm-title) leading-[0.95] font-extrabold uppercase">
              {slide.name}
            </h2>
            <p className={BODY}>{slide.text}</p>
          </div>
          {slide.image && !slide.photo && (
            <Picture
              image={slide.image}
              sizes="(min-width: 768px) 45vw, 92vw"
            />
          )}
        </div>
      );
    case "tiles":
      return (
        <div className="flex flex-col gap-[max(16px,1.6vw)]">
          {slide.intro && (
            <div className={`bm-text flex flex-col gap-[1em] ${BODY}`}>
              {slide.intro.split("\n\n").map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          )}
          <Tiles tiles={slide.tiles} />
        </div>
      );
    case "image":
      return (
        <div style={{ backgroundColor: slide.background }}>
          <Picture image={slide.image} sizes="92vw" />
        </div>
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
          <Picture image={t.image} sizes="(min-width: 768px) 45vw, 92vw" />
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
