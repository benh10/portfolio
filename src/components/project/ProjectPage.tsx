import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Img, Project, ProjectSlide, ScreenVideo } from "@/content/projects";
import { IndexIcon } from "@/components/IndexIcon";
import { LiveSite } from "@/components/project/LiveSite";
import { Carousel } from "@/components/project/Carousel";

/**
 * A case study as one long scrolling page: the deck's slides in order,
 * each as a section. Box slides run the width of the margins, full-bleed
 * slides run edge to edge, and nothing is cropped. A status line at the
 * bottom names the current step (hidden over full-bleed images, as in the
 * deck) and a rail in the right margin shows how far down you are.
 */
export function ProjectPage({ project, next }: { project: Project; next: Project }) {
  return (
    <>
      <header className="flex items-center justify-between px-slide-x pt-slide-y pb-[max(24px,calc(48*var(--px)))] text-ink">
        <Link
          href="/"
          className="-ml-[0.036em] font-headline text-wordmark font-extrabold uppercase transition-opacity hover:opacity-60"
          aria-label="Ben Holland, home"
        >
          Ben Holland
        </Link>
        <Link
          href="/#index"
          className="-m-2 flex p-2 transition-opacity hover:opacity-60"
          aria-label="Index of work"
        >
          <IndexIcon />
        </Link>
      </header>

      <main className="flex flex-col gap-section pb-section">
        {groupSlides(project.slides).map((group) => {
          const first = group[0];
          const slide = first.slide;
          const live = group.find((g) => project.liveSite?.afterStep === g.slide.step);
          return (
            <Fragment key={first.i}>
              {group.length > 1 ? (
                <section data-step={first.i} aria-label={group.map((g) => g.slide.step).join(", ")}>
                  <Carousel
                    label={group.map((g) => g.slide.step).join(", ")}
                    images={group.map((g) => ("image" in g.slide ? g.slide.image : null)).filter((x): x is Img => !!x)}
                  />
                </section>
              ) : (
                <section data-step={first.i} aria-label={slide.step} className="px-slide-x">
                  <SectionBody project={project} slide={slide} first={first.i === 0} />
                </section>
              )}
              {live && project.liveSite && (
                <section data-step={live.i} aria-label={`${live.slide.step}, live`}>
                  <LiveSite {...project.liveSite} />
                </section>
              )}
            </Fragment>
          );
        })}

        <NextProject project={next} />
      </main>

    </>
  );
}

/** Runs of slides that share a `carousel` key become one group. */
function groupSlides(slides: ProjectSlide[]) {
  const groups: { slide: ProjectSlide; i: number }[][] = [];
  slides.forEach((slide, i) => {
    const key = "carousel" in slide ? slide.carousel : undefined;
    const last = groups.at(-1);
    const lastSlide = last?.[0].slide;
    if (key && last && lastSlide && "carousel" in lastSlide && lastSlide.carousel === key) last.push({ slide, i });
    else groups.push([{ slide, i }]);
  });
  return groups;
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
        <div className="reveal flex flex-col gap-[max(16px,calc(32*var(--px)))] py-[max(48px,calc(192*var(--px)))]">
          <h2 className="font-headline text-headline leading-none font-extrabold">{slide.name}</h2>
          <p className="max-w-[calc(1240*var(--px))] text-subhead text-ink-secondary max-md:max-w-none">
            {slide.text}
          </p>
        </div>
      );
    case "before":
      return (
        <div className="reveal grid gap-gutter md:grid-cols-[minmax(0,1fr)_minmax(0,46.5%)]">
          <p className="max-w-[calc(520*var(--px))] text-body text-ink-secondary max-md:max-w-none">
            {slide.text}
          </p>
          <Picture image={slide.image} sizes="(min-width: 768px) 45vw, 100vw" />
        </div>
      );
    case "box":
      return (
        <div className="reveal">
          <Picture image={slide.image} sizes="(min-width: 1100px) 1040px, 100vw" videos={slide.videos} />
        </div>
      );
    case "bleed":
      return (
        <div className="reveal">
          <Picture image={slide.image} sizes="(min-width: 1100px) 1040px, 100vw" />
        </div>
      );
  }
}

/** Opening section: title and summary bottom left, 4:5 hero on the right. */
function Brief({ project, image, eager }: { project: Project; image: Img; eager: boolean }) {
  return (
    <div className="flex flex-col-reverse gap-gutter md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,52%)]">
      <div className="flex flex-col justify-end gap-[max(16px,calc(32*var(--px)))]">
        <h1 className="font-headline text-title leading-none font-extrabold uppercase">
          {project.title}
        </h1>
        <p className="text-subhead text-ink-secondary">{project.summary}</p>
      </div>
      <div className="relative aspect-[723/904] w-full">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(min-width: 768px) 540px, 100vw"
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

/** End of the page: on to the next project. */
function NextProject({ project }: { project: Project }) {
  const brief = project.slides.find((s) => s.kind === "brief");
  return (
    <nav aria-label="Next project" className="px-slide-x">
      <Link
        href={`/${project.slug}`}
        className="group flex items-center justify-between gap-gutter border-t border-hairline pt-[max(24px,calc(48*var(--px)))]"
      >
        <span className="flex flex-col gap-[0.4em]">
          <span className="font-mono text-tag text-ink-label uppercase">Next</span>
          <span className="font-headline text-headline leading-[0.95] font-extrabold uppercase transition-opacity group-hover:opacity-60">
            {project.title}
          </span>
        </span>
        {brief && brief.kind === "brief" && (
          <span className="relative aspect-[110/138] w-[max(64px,calc(138*var(--px)))] shrink-0 overflow-hidden">
            <Image src={brief.image.src} alt="" fill sizes="140px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
          </span>
        )}
      </Link>
    </nav>
  );
}
