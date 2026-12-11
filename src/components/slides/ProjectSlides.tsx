import Image from "next/image";
import type { Img, Project, ProjectSlide, ScreenVideo } from "@/content/projects";

/**
 * Renders one case-study slide from src/content/projects.ts. Layouts follow
 * the Figma deck: brief (title + summary bottom left, 4:5 hero right),
 * concept (name + line), before (line top left, image right), box (the
 * slide's content box, fitted whole, never cropped) and bleed (the whole
 * slide edge to edge).
 */
export function ProjectSlideView({
  project,
  slide,
  first,
}: {
  project: Project;
  slide: ProjectSlide;
  /** First slide of the deck's projects: load its image eagerly. */
  first?: boolean;
}) {
  switch (slide.kind) {
    case "brief":
      return <BriefSlide project={project} image={slide.image} eager={first} />;
    case "concept":
      return <ConceptSlide name={slide.name} text={slide.text} />;
    case "before":
      return <BeforeSlide text={slide.text} image={slide.image} />;
    case "box":
      return <BoxSlide image={slide.image} videos={slide.videos} />;
    case "bleed":
      return <BleedSlide image={slide.image} />;
  }
}

/** Figma "Brief": hero in a 723 x 904 box on the right, text bottom left. */
function BriefSlide({ project, image, eager }: { project: Project; image: Img; eager?: boolean }) {
  return (
    <div className="flex flex-1 flex-col-reverse gap-gutter md:grid md:min-h-0 md:grid-cols-[minmax(0,1fr)_auto]">
      <div className="flex flex-col justify-end gap-[clamp(16px,1.6667vw,32px)] md:max-w-[46.875vw]">
        <h2 className="font-headline text-title leading-none font-extrabold uppercase">
          {project.title}
        </h2>
        <p className="text-subhead text-ink-secondary">{project.summary}</p>
      </div>
      <Fitted image={image} sizes="(min-width: 768px) 40vw, 100vw" eager={eager} column />
    </div>
  );
}

/** Figma "Concept": the concept's name, then one line on what it means. */
function ConceptSlide({ name, text }: { name: string; text: string }) {
  return (
    <div className="flex flex-1 flex-col justify-center gap-[clamp(16px,1.6667vw,32px)]">
      <h2 className="font-headline text-headline leading-none font-extrabold">{name}</h2>
      <p className="max-w-[64.5833vw] text-subhead text-ink-secondary">{text}</p>
    </div>
  );
}

/** Figma "Before": a short line top left, the old design on the right. */
function BeforeSlide({ text, image }: { text: string; image: Img }) {
  return (
    <div className="flex flex-1 flex-col gap-gutter md:grid md:min-h-0 md:grid-cols-[minmax(0,1fr)_auto]">
      <p className="max-w-[27.0833vw] min-w-[16rem] text-body text-ink-secondary">{text}</p>
      <Fitted image={image} sizes="(min-width: 768px) 45vw, 100vw" column />
    </div>
  );
}

/** The slide's 1760 x 904 content box, scaled to fit whole. */
function BoxSlide({ image, videos }: { image: Img; videos?: ScreenVideo[] }) {
  return (
    <div className="flex min-h-0 flex-1">
      <Fitted image={image} sizes="100vw">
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
            aria-hidden="true"
          />
        ))}
      </Fitted>
    </div>
  );
}

/**
 * The whole slide, edge to edge behind the header. Designs are never
 * cropped: when the screen isn't 16:9 the slide is fitted whole and a
 * blurred copy of it fills the leftover space.
 */
function BleedSlide({ image }: { image: Img }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <Image
        src={image.src}
        alt=""
        fill
        sizes="10vw"
        className="scale-110 object-cover blur-2xl"
        draggable={false}
      />
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes="100vw"
        className="object-contain"
        draggable={false}
      />
    </div>
  );
}

/**
 * An image scaled to fit its box whole (like object-fit: contain), so the
 * frame hugs the image and overlays (videos) line up with it.
 */
function Fitted({
  image,
  sizes,
  eager,
  column,
  children,
}: {
  image: Img;
  sizes: string;
  eager?: boolean;
  /** In a side column (brief, before): as tall as the slide, as wide as
   *  the image's ratio allows. Otherwise it fills its parent. */
  column?: boolean;
  children?: React.ReactNode;
}) {
  const ratio = image.w / image.h;
  return (
    <div
      className={`flex min-h-0 min-w-0 items-center justify-center [container-type:size] ${
        column ? "max-md:min-h-[40svh] max-md:flex-1 md:aspect-(--r) md:h-full" : "flex-1"
      }`}
      style={{ "--r": ratio } as React.CSSProperties}
    >
      <div
        className="relative [container-type:inline-size]"
        style={{
          aspectRatio: ratio,
          width: `min(100cqw, calc(100cqh * ${ratio}))`,
        }}
      >
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          loading={eager ? "eager" : undefined}
          className="object-contain"
          draggable={false}
        />
        {children}
      </div>
    </div>
  );
}
