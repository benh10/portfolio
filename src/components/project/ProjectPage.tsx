import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Img, Project, ProjectSlide, ScreenVideo } from "@/content/projects";
import { IndexIcon } from "@/components/IndexIcon";
import { ProjectStatus } from "@/components/project/ProjectStatus";

/**
 * A case study as one long scrolling page: the deck's slides in order,
 * each as a section. Box slides run the width of the margins, full-bleed
 * slides run edge to edge, and nothing is cropped. A status line at the
 * bottom names the current step (hidden over full-bleed images, as in the
 * deck) and a rail in the right margin shows how far down you are.
 */
export function ProjectPage({ project, next }: { project: Project; next: Project }) {
  const steps = project.slides.map((s) => s.step);
  return (
    <>
      <header className="flex items-center justify-between px-slide-x pt-slide-y pb-[clamp(24px,2.5vw,48px)] text-ink-secondary">
        <Link
          href="/"
          className="-ml-[0.036em] font-headline text-wordmark font-extrabold uppercase transition-colors hover:text-ink"
          aria-label="Ben Holland, home"
        >
          Ben Holland
        </Link>
        <Link
          href="/#index"
          className="-m-2 flex p-2 transition-colors hover:text-ink"
          aria-label="Index of work"
        >
          <IndexIcon />
        </Link>
      </header>

      <main className="flex flex-col gap-section pb-section">
        {project.slides.map((slide, i) => (
          <Fragment key={i}>
            <section
              data-step={i}
              data-bleed={slide.kind === "bleed" || undefined}
              aria-label={slide.step}
              className={slide.kind === "bleed" ? "" : "px-slide-x"}
            >
              <SectionBody project={project} slide={slide} first={i === 0} />
            </section>
            {project.liveSite?.afterStep === slide.step && (
              <section data-step={i} aria-label={`${slide.step}, live`}>
                <LiveSite {...project.liveSite} />
              </section>
            )}
          </Fragment>
        ))}

        <NextProject project={next} />
      </main>

      <ProjectStatus title={project.title} steps={steps} />
    </>
  );
}

function SectionBody({
  project,
  slide,
  first,
}: {
  project: Project;
  slide: ProjectSlide;
  first: boolean;
}) {
  switch (slide.kind) {
    case "brief":
      return <Brief project={project} image={slide.image} eager={first} />;
    case "concept":
      return (
        <div className="reveal flex flex-col gap-[clamp(16px,1.6667vw,32px)] py-[clamp(48px,10vw,192px)]">
          <h2 className="font-headline text-headline leading-none font-extrabold">{slide.name}</h2>
          <p className="max-w-[64.5833vw] text-subhead text-ink-secondary max-md:max-w-none">
            {slide.text}
          </p>
        </div>
      );
    case "before":
      return (
        <div className="reveal grid gap-gutter md:grid-cols-[minmax(0,1fr)_minmax(0,46.5%)]">
          <p className="max-w-[27.0833vw] text-body text-ink-secondary max-md:max-w-none">
            {slide.text}
          </p>
          <Picture image={slide.image} sizes="(min-width: 768px) 45vw, 100vw" />
        </div>
      );
    case "box":
      return (
        <div className="reveal">
          <Picture image={slide.image} sizes="100vw" videos={slide.videos} />
        </div>
      );
    case "bleed":
      return <Picture image={slide.image} sizes="100vw" />;
  }
}

/** Opening section: title and summary bottom left, 4:5 hero on the right. */
function Brief({ project, image, eager }: { project: Project; image: Img; eager: boolean }) {
  return (
    <div className="flex flex-col-reverse gap-gutter md:grid md:h-[calc(100svh-var(--spacing-header)-2*var(--spacing-slide-y)-var(--spacing-footer))] md:min-h-[28rem] md:grid-cols-[minmax(0,1fr)_auto]">
      <div className="flex flex-col justify-end gap-[clamp(16px,1.6667vw,32px)] md:max-w-[46.875vw]">
        <h1 className="font-headline text-title leading-none font-extrabold uppercase">
          {project.title}
        </h1>
        <p className="text-subhead text-ink-secondary">{project.summary}</p>
      </div>
      <div className="relative aspect-[723/904] w-full md:h-full md:w-auto">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(min-width: 768px) 40vw, 100vw"
          loading={eager ? "eager" : undefined}
          fetchPriority={eager ? "high" : undefined}
          className="object-cover"
        />
      </div>
    </div>
  );
}

/** An image at its own ratio (never cropped), with any screen recordings
 *  playing on top of the device screens in it. */
function Picture({
  image,
  sizes,
  videos,
}: {
  image: Img;
  sizes: string;
  videos?: ScreenVideo[];
}) {
  return (
    <div className="relative w-full [container-type:inline-size]">
      <Image
        src={image.src}
        alt={image.alt}
        width={image.w}
        height={image.h}
        sizes={sizes}
        className="block h-auto w-full"
      />
      {videos?.map((v) => (
        <video
          key={v.src}
          src={v.src}
          className="absolute object-cover"
          style={{
            left: `${v.x * 100}%`,
            top: `${v.y * 100}%`,
            width: `${v.w * 100}%`,
            height: `${v.h * 100}%`,
            borderRadius: v.radius ? `${v.radius * v.w * 100}cqw` : undefined,
          }}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

/**
 * The coded site running live in a phone-sized frame, so it can be
 * scrolled and tapped in place, with Expand to open it full screen.
 */
function LiveSite({ src, title }: { src: string; title: string }) {
  return (
    <div className="reveal flex flex-col items-center gap-gutter px-slide-x">
      <div className="w-[min(390px,100%)] overflow-hidden rounded-[44px] border-[10px] border-ink bg-ink shadow-[0_24px_64px_-24px_rgb(0_0_0/0.35)]">
        <iframe
          src={src}
          title={title}
          loading="lazy"
          className="block h-[min(844px,78svh)] w-full rounded-[34px] bg-white"
        />
      </div>
      <a
        href={src}
        target="_blank"
        rel="noreferrer"
        className="group inline-flex items-center gap-2 font-mono text-tag uppercase text-ink-label transition-colors hover:text-ink"
      >
        Expand
        <svg viewBox="0 0 16 16" className="size-[1.1em]" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M9.5 2.5h4v4M13.5 2.5 8 8M6.5 13.5h-4v-4M2.5 13.5 8 8" />
        </svg>
      </a>
    </div>
  );
}

/** End of the page: on to the next project. */
function NextProject({ project }: { project: Project }) {
  const brief = project.slides.find((s) => s.kind === "brief");
  return (
    <nav aria-label="Next project" className="px-slide-x">
      <Link
        href={`/${project.slug}`}
        className="group flex items-center justify-between gap-gutter border-t border-hairline pt-[clamp(24px,2.5vw,48px)]"
      >
        <span className="flex flex-col gap-[0.4em]">
          <span className="font-mono text-tag text-ink-label uppercase">Next</span>
          <span className="font-headline text-headline leading-[0.95] font-extrabold uppercase transition-opacity group-hover:opacity-60">
            {project.title}
          </span>
        </span>
        {brief && brief.kind === "brief" && (
          <span className="relative aspect-[110/138] w-[clamp(64px,7vw,138px)] shrink-0 overflow-hidden">
            <Image src={brief.image.src} alt="" fill sizes="140px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
          </span>
        )}
      </Link>
    </nav>
  );
}
