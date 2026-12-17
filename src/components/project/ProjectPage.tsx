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
  opening,
}: {
  project: Project;
  next: Project;
  /** Lab only: challenge-slide intro options (Ben Dec 16, 11:10 PM). */
  opening?: Opening;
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
        <Overview
          project={project}
          brief={brief}
          jolt={jolt}
          opening={opening}
        />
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
 * The opening (Ben Dec 15): the concept image first, then three modules side
 * by side (stacked on phones): the brand (title + summary), the challenge
 * and the concept; then the jolt; then the wordmark on its brand color as a wide band. Each
 * piece fades up in turn on load.
 */
function Overview({
  project,
  brief,
  jolt,
  opening,
}: {
  project: Project;
  brief?: Extract<ProjectSlide, { kind: "brief" }>;
  jolt?: Img;
  opening?: Opening;
}) {
  const simple = opening === "d" || opening === "e";
  // Centered with wide gutters, 2 or 3 columns (Ben Dec 17, 12:00 AM).
  const centered = ["f", "g", "h", "i", "j", "k"].includes(opening ?? "");
  const concept3 = opening === "g";
  // With a challenge-slide opening the question leaves the cards.
  const question = opening ? undefined : brief?.question;
  const challenge = opening && !simple && !centered && brief?.question && (
    <Challenge
      project={project}
      question={brief.question}
      highlight={brief.highlight}
      look={opening === "b" ? "page" : "paper"}
    />
  );
  const image = (
    // Simple intro (Ben Dec 16, 11:16 PM): the first image shrinks to two
    // thirds, on the text's left edge; full width on phones.
    <div
      className={`load-in ${simple ? "imm-pad md:w-2/3" : centered ? `imm-px ${GUTTER}` : ""}`}
    >
      {project.firstVideo ? (
        <Loop src={project.firstVideo} image={project.first} />
      ) : (
        <Picture image={project.first} sizes={FULL} priority />
      )}
    </div>
  );
  const concept = project.slides.find(
    (s): s is Extract<ProjectSlide, { kind: "concept" }> =>
      s.kind === "concept",
  );
  const card =
    "load-in flex flex-col gap-[0.35em] rounded-[6px] bg-ink/[0.05] p-[max(16px,1.4vw)]";
  return (
    <section aria-label="Overview" className="flex flex-col gap-(--bm-gap)">
      {opening === "c" ? (
        <div className="imm-pad load-in flex flex-col gap-[0.35em] pt-[max(12px,1.2vw)] pb-[max(4px,0.4vw)]">
          <h1 className={HEAD}>{project.title}</h1>
          <p className={`${BODY} max-w-[40em] text-ink-secondary`}>
            {project.summary}
          </p>
        </div>
      ) : null}
      {centered && (
        <Centered
          project={project}
          question={brief?.question}
          highlight={brief?.highlight}
          concept={concept3 ? concept : undefined}
          type={opening}
        />
      )}
      {simple && (
        <Intro
          project={project}
          question={brief?.question}
          highlight={brief?.highlight}
          split={opening === "e"}
        />
      )}
      {challenge}
      {image}
      <div
        className={`imm-pad grid gap-(--bm-gap) ${centered ? "hidden" : ""} ${opening === "c" || simple || centered ? "" : question ? "md:grid-cols-3" : "md:grid-cols-2"}`}
      >
        {opening !== "c" && !simple && !centered && (
          <div
            className={card}
            style={{ "--delay": "0.15s" } as React.CSSProperties}
          >
            <h1 className={HEAD}>{project.title}</h1>
            <p className={`${BODY} text-ink-secondary`}>{project.summary}</p>
          </div>
        )}
        {question && (
          <div
            className={card}
            style={{ "--delay": "0.25s" } as React.CSSProperties}
          >
            <h2 className={HEAD}>The Challenge</h2>
            <p className={`${BODY} text-ink-secondary`}>{question}</p>
          </div>
        )}
        {concept && !concept3 && !centered && (
          <div
            className={card}
            style={{ "--delay": "0.35s" } as React.CSSProperties}
          >
            <h2 className={HEAD}>The Solution</h2>
            <p className={`${BODY} text-ink-secondary`}>
              <span className="text-ink">{concept.name}.</span> {concept.text}
            </p>
          </div>
        )}
      </div>
      {centered && !concept3 && concept && (
        // No box around the solution (Ben Dec 17, 12:08 AM): it mirrors the
        // intro grid, the concept name left, its line right.
        <section
          aria-label="The Solution"
          className={`imm-px load-in ${GUTTER} grid gap-[0.6em] py-[max(24px,2.6vw)] md:grid-cols-2 md:gap-x-[max(32px,4vw)]`}
        >
          <div>
            <h2 className="mb-[0.8em] text-[14px] font-medium text-ink-label">
              The Solution
            </h2>
            <p className="text-[clamp(18px,1.45vw,28px)] leading-[1.3] font-medium tracking-[-0.015em] text-ink">
              {concept.name}
            </p>
          </div>
          <p className="text-[clamp(18px,1.45vw,28px)] leading-[1.3] font-medium tracking-[-0.015em] text-ink-secondary md:pt-[calc(14px*1.5+0.8em)]">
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

type Opening = "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i" | "j" | "k";

/**
 * The deck's challenge slide on the site: the question set large, its key
 * phrase ExtraBold in the brand color. "paper" = the deck's chalk slide
 * (16:9, ink type, text at the bottom left); "page" = set straight on the
 * page in the site's own colors.
 */
function Challenge({
  project,
  question,
  highlight,
  look,
}: {
  project: Project;
  question: string;
  highlight?: string;
  look: "paper" | "page";
}) {
  const at = highlight ? question.indexOf(highlight) : -1;
  const parts =
    at < 0
      ? [question]
      : [
          question.slice(0, at),
          question.slice(at, at + highlight!.length),
          question.slice(at + highlight!.length),
        ];
  const accent = project.accent ?? {
    light: project.color,
    dark: project.color,
  };
  const paper = look === "paper";
  return (
    <section
      aria-label="The Challenge"
      style={
        {
          "--acc": paper ? accent.light : accent.dark,
          "--delay": "0.1s",
        } as React.CSSProperties
      }
      className={`load-in flex items-end ${paper ? "aspect-[4/5] bg-[#f4f1ea] p-[6.67%] text-[#111] md:aspect-video" : "imm-pad min-h-[62svh] py-[max(32px,5vw)] text-ink"}`}
    >
      <h2 className="max-w-[19em] text-[clamp(24px,3.33vw,64px)] leading-[1.18] font-medium tracking-[-0.02em]">
        {parts[0]}
        {parts.length > 1 && (
          <>
            <span className="font-extrabold text-(--acc)">{parts[1]}</span>
            {parts[2]}
          </>
        )}
      </h2>
    </section>
  );
}

/**
 * Simple intro (Ben Dec 16, 11:14 PM: "intro the company then ask the
 * question in a simple way"): who the client is, then the question, both
 * plain text at the lead size; the deck's highlight in the brand color.
 */
function Intro({
  project,
  question,
  highlight,
  split,
}: {
  project: Project;
  question?: string;
  highlight?: string;
  split: boolean;
}) {
  const at = question && highlight ? question.indexOf(highlight) : -1;
  const acc = (project.accent ?? { dark: project.color }).dark;
  const LEADS =
    "text-[clamp(20px,1.9vw,36px)] leading-[1.25] font-medium tracking-[-0.02em]";
  return (
    <section
      aria-label="Introduction"
      className={`imm-px load-in grid gap-[max(48px,6vw)] pt-[max(56px,7vw)] pb-[max(64px,8vw)] ${split ? "md:grid-cols-2 md:gap-x-[max(32px,4vw)]" : ""}`}
    >
      <div className="flex max-w-[24em] flex-col gap-[0.5em]">
        <h1 className={`${LEADS} text-ink`}>{project.title}</h1>
        <p className={`${LEADS} text-ink-secondary`}>{project.summary}</p>
      </div>
      {question && (
        <p className={`max-w-[24em] ${LEADS} text-ink`}>
          {at < 0 ? (
            question
          ) : (
            <>
              {question.slice(0, at)}
              <span className="font-bold" style={{ color: acc }}>
                {highlight}
              </span>
              {question.slice(at + highlight!.length)}
            </>
          )}
        </p>
      )}
    </section>
  );
}

/** Wide side gutters for the centered openings (desktop only). */
const GUTTER = "md:mx-[12%]";

function Highlighted({
  text,
  highlight,
  color,
}: {
  text: string;
  highlight?: string;
  color: string;
}) {
  const at = highlight ? text.indexOf(highlight) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <span className="font-bold" style={{ color }}>
        {highlight}
      </span>
      {text.slice(at + highlight!.length)}
    </>
  );
}

/**
 * Centered opening (Ben Dec 17): wide gutters, then the company and the
 * question (and in 3 columns the solution) side by side; stacked on phones.
 */
function Centered({
  project,
  question,
  highlight,
  concept,
  type,
}: {
  project: Project;
  question?: string;
  highlight?: string;
  concept?: Extract<ProjectSlide, { kind: "concept" }>;
  type?: Opening;
}) {
  const acc = (project.accent ?? { dark: project.color }).dark;
  if (type && "hijk".includes(type))
    return (
      <Typeset
        project={project}
        question={question}
        highlight={highlight}
        acc={acc}
        type={type}
      />
    );
  const three = !!concept;
  const T = three
    ? "text-[clamp(17px,1.35vw,26px)] leading-[1.3] font-medium tracking-[-0.015em]"
    : "text-[clamp(20px,1.7vw,32px)] leading-[1.25] font-medium tracking-[-0.02em]";
  const label = "mb-[0.6em] text-[14px] font-medium text-ink-label";
  return (
    <section
      aria-label="Introduction"
      className={`imm-px load-in ${GUTTER} grid gap-[max(36px,4vw)] pt-[max(56px,7vw)] pb-[max(56px,6vw)] ${three ? "md:grid-cols-3" : "md:grid-cols-2"} md:gap-x-[max(32px,4vw)]`}
    >
      <div>
        <h1 className={label}>{project.title}</h1>
        <p className={`${T} text-ink-secondary`}>{project.summary}</p>
      </div>
      {question && (
        <div>
          <h2 className={label}>The Challenge</h2>
          <p className={`${T} text-ink`}>
            <Highlighted text={question} highlight={highlight} color={acc} />
          </p>
        </div>
      )}
      {concept && (
        <div>
          <h2 className={label}>The Solution</h2>
          <p className={`${T} text-ink-secondary`}>
            <span className="text-ink">{concept.name}.</span> {concept.text}
          </p>
        </div>
      )}
    </section>
  );
}

/**
 * F with stronger hierarchy (Ben Dec 17, 12:07 AM: "do f and experiment
 * with typesetting for better hierarchy"). Same grid as F.
 *  h: brand name in Big Shoulders caps, the question at lead size.
 *  i: name and question as two headlines (Geist semibold), grey support.
 *  j: the question is the headline; the company is a small caption.
 *  k: the name spans the top in Big Shoulders; summary | question below.
 */
function Typeset({
  project,
  question,
  highlight,
  acc,
  type,
}: {
  project: Project;
  question?: string;
  highlight?: string;
  acc: string;
  type: Opening;
}) {
  const label = "mb-[0.8em] text-[14px] font-medium text-ink-label";
  const lead =
    "text-[clamp(18px,1.45vw,28px)] leading-[1.3] font-medium tracking-[-0.015em]";
  const big =
    "text-[clamp(24px,2.4vw,46px)] leading-[1.12] font-semibold tracking-[-0.03em]";
  const bs = "font-headline font-extrabold uppercase leading-[0.9]";
  const q = question && (
    <Highlighted text={question} highlight={highlight} color={acc} />
  );
  const wrap = `imm-px load-in ${GUTTER} grid gap-[max(32px,3.6vw)] pt-[max(56px,7vw)] pb-[max(56px,6vw)] md:grid-cols-2 md:gap-x-[max(32px,4vw)]`;

  if (type === "k")
    return (
      <section aria-label="Introduction" className={wrap}>
        <h1 className={`${bs} text-[clamp(56px,7vw,132px)] md:col-span-2`}>
          {project.title}
        </h1>
        <p className={`${lead} text-ink-secondary`}>{project.summary}</p>
        {q && <p className={`${lead} text-ink`}>{q}</p>}
      </section>
    );
  if (type === "j")
    return (
      <section aria-label="Introduction" className={wrap}>
        <div>
          <h1 className="mb-[0.4em] text-(length:--bm-body) font-medium text-ink">
            {project.title}
          </h1>
          <p className="max-w-[26em] text-(length:--bm-body) leading-[1.55] text-ink-secondary">
            {project.summary}
          </p>
        </div>
        {q && (
          <div>
            <h2 className={label}>The Challenge</h2>
            <p className={`${big} text-ink`}>{q}</p>
          </div>
        )}
      </section>
    );
  if (type === "i")
    return (
      <section aria-label="Introduction" className={wrap}>
        <div>
          <h1 className={`${big} mb-[0.5em] text-ink`}>{project.title}</h1>
          <p className={`${lead} text-ink-secondary`}>{project.summary}</p>
        </div>
        {q && (
          <div>
            <h2 className={`${big} mb-[0.5em] text-ink`}>The Challenge</h2>
            <p className={`${lead} text-ink-secondary`}>{q}</p>
          </div>
        )}
      </section>
    );
  // h
  return (
    <section aria-label="Introduction" className={wrap}>
      <div>
        <h1 className={`${bs} mb-[0.35em] text-[clamp(40px,4.4vw,84px)]`}>
          {project.title}
        </h1>
        <p className={`${lead} text-ink-secondary`}>{project.summary}</p>
      </div>
      {q && (
        <div className="md:pt-[max(8px,0.9vw)]">
          <h2 className={label}>The Challenge</h2>
          <p className={`${lead} text-ink`}>{q}</p>
        </div>
      )}
    </section>
  );
}

const BODY = "text-(length:--bm-body) leading-[1.55]";
// One pattern for all three overview cards (Ben Dec 15): an ink heading
// line at body size, then grey body text.
const HEAD = `${BODY} font-medium text-ink`;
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
