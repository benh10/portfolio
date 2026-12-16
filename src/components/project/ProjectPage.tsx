import Image from "next/image";
import Link from "next/link";
import type { Img, Project, ProjectSlide, Tile } from "@/content/projects";
import { SiteHeader } from "@/components/SiteHeader";
import { LiveSite } from "@/components/project/LiveSite";
import { Reveal } from "@/components/project/Reveal";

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
  type,
}: {
  project: Project;
  next: Project;
  /** Lab only (Ben Dec 15): deck typesetting, a = columns, b = sequence. */
  type?: "a" | "b";
}) {
  const brief = project.slides.find(
    (s): s is Extract<ProjectSlide, { kind: "brief" }> => s.kind === "brief",
  );
  const conceptIdx = project.slides.findIndex((s) => s.kind === "concept");
  const joltSlide = project.slides[conceptIdx + 1];
  const jolt = joltSlide?.kind === "image" ? joltSlide.image : undefined;

  return (
    <>
      {/* The work runs edge to edge here (Ben Dec 15). */}
      <span hidden data-bleed />
      <SiteHeader />

      <main className="flex flex-col gap-(--bm-gap) px-(--bm-px) pt-[max(4px,0.4vw)] pb-[max(48px,5vw)]">
        {type ? (
          <DeckOverview
            v={type}
            project={project}
            question={brief?.question}
            highlight={brief?.highlight}
            jolt={jolt}
          />
        ) : (
          <Overview project={project} question={brief?.question} jolt={jolt} />
        )}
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
  question,
  jolt,
}: {
  project: Project;
  question?: string;
  jolt?: Img;
}) {
  const concept = project.slides.find(
    (s): s is Extract<ProjectSlide, { kind: "concept" }> =>
      s.kind === "concept",
  );
  const card =
    "load-in flex flex-col gap-[0.35em] rounded-[6px] bg-ink/[0.05] p-[max(16px,1.4vw)]";
  return (
    <section aria-label="Overview" className="flex flex-col gap-(--bm-gap)">
      <div className="load-in">
        <Picture image={project.first} sizes={FULL} priority />
      </div>
      <div className="imm-pad grid gap-(--bm-gap) md:grid-cols-3">
        <div
          className={card}
          style={{ "--delay": "0.15s" } as React.CSSProperties}
        >
          <h1 className={HEAD}>{project.title}</h1>
          <p className={`${BODY} text-ink-secondary`}>{project.summary}</p>
        </div>
        {question && (
          <div
            className={card}
            style={{ "--delay": "0.25s" } as React.CSSProperties}
          >
            <h2 className={HEAD}>The Challenge</h2>
            <p className={`${BODY} text-ink-secondary`}>{question}</p>
          </div>
        )}
        {concept && (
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
      {jolt && (
        <div
          className="load-in"
          style={{ "--delay": "0.45s" } as React.CSSProperties}
        >
          <Picture image={jolt} sizes={FULL} />
        </div>
      )}
      <div
        className="load-in relative aspect-video overflow-hidden md:aspect-[3/1]"
        style={{ "--delay": "0.55s" } as React.CSSProperties}
      >
        <Image
          src={`/work/${project.slug}/logo-hero.webp`}
          alt={`The ${project.title} logo on its brand color`}
          fill
          sizes={FULL}
          className="object-cover"
        />
      </div>
    </section>
  );
}

/**
 * Lab (Ben Dec 15, "bring the strong typesetting of the slides back"): the
 * deck's three opening slides set like the deck. Project and concept names
 * in Big Shoulders ExtraBold caps; the challenge as one large Geist Medium
 * question with its key phrase in ExtraBold brand color; body text in one
 * tone, no labels, no cards.
 *  a: the three side by side, b: one after another like the slides.
 */
function DeckOverview({
  v,
  project,
  question,
  highlight,
  jolt,
}: {
  v: "a" | "b";
  project: Project;
  question?: string;
  highlight?: string;
  jolt?: Img;
}) {
  const concept = project.slides.find(
    (s): s is Extract<ProjectSlide, { kind: "concept" }> =>
      s.kind === "concept",
  );
  const accent = {
    "--accent-l": project.accent?.light ?? project.color,
    "--accent-d": project.accent?.dark ?? project.color,
  } as React.CSSProperties;
  const q = question && <Question question={question} highlight={highlight} />;
  const name = (text: string, big: boolean) => (
    <span
      className={`block font-headline leading-[0.9] font-extrabold uppercase ${big ? "text-[clamp(56px,7vw,132px)]" : "text-[clamp(36px,3.4vw,64px)]"}`}
    >
      {text}
    </span>
  );
  const body =
    "text-(length:--bm-body) leading-[1.45] text-ink/80 max-w-[30em]";
  const logo = (
    <div className="load-in relative aspect-video overflow-hidden md:aspect-[3/1]">
      <Image
        src={`/work/${project.slug}/logo-hero.webp`}
        alt={`The ${project.title} logo on its brand color`}
        fill
        sizes={FULL}
        className="object-cover"
      />
    </div>
  );
  if (v === "a") {
    return (
      <section
        aria-label="Overview"
        className="flex flex-col gap-(--bm-gap)"
        style={accent}
      >
        <div className="load-in">
          <Picture image={project.first} sizes={FULL} priority />
        </div>
        <div className="imm-pad grid gap-y-[max(32px,3vw)] md:grid-cols-[1fr_1.35fr_1fr] md:gap-x-[max(28px,3vw)]">
          <div className="load-in flex flex-col gap-[max(12px,1vw)]">
            <h1>{name(project.title, false)}</h1>
            <p className={body}>{project.summary}</p>
          </div>
          <div
            className="load-in text-[clamp(22px,1.9vw,34px)] leading-[1.2] font-medium tracking-[-0.01em]"
            style={{ "--delay": "0.1s" } as React.CSSProperties}
          >
            {q}
          </div>
          {concept && (
            <div
              className="load-in flex flex-col gap-[max(12px,1vw)]"
              style={{ "--delay": "0.2s" } as React.CSSProperties}
            >
              <h2>{name(concept.name, false)}</h2>
              <p className={body}>{concept.text}</p>
            </div>
          )}
        </div>
        {jolt && <Picture image={jolt} sizes={FULL} />}
        {logo}
      </section>
    );
  }
  return (
    <section
      aria-label="Overview"
      className="flex flex-col gap-(--bm-gap)"
      style={accent}
    >
      <div className="imm-pad load-in flex min-h-[min(62svh,40vw)] flex-col justify-between gap-[max(32px,4vw)]">
        <h1>{name(project.title, true)}</h1>
        <p className={`${body} text-(length:--bm-lead)`}>{project.summary}</p>
      </div>
      {q && (
        <div
          className="imm-pad load-in max-w-[24em] py-[max(48px,6vw)] text-[clamp(26px,3vw,56px)] leading-[1.15] font-medium tracking-[-0.015em]"
          style={{ "--delay": "0.1s" } as React.CSSProperties}
        >
          {q}
        </div>
      )}
      {concept && (
        <div className="flex flex-col gap-(--bm-gap)">
          <Picture image={project.first} sizes={FULL} />
          <div className="imm-pad flex flex-col gap-[max(12px,1vw)]">
            <h2>{name(concept.name, true)}</h2>
            <p className={`${body} text-(length:--bm-lead)`}>{concept.text}</p>
          </div>
        </div>
      )}
      {jolt && <Picture image={jolt} sizes={FULL} />}
      {logo}
    </section>
  );
}

/** The challenge question with its key phrase in ExtraBold brand color. */
function Question({
  question,
  highlight,
}: {
  question: string;
  highlight?: string;
}) {
  const i = highlight ? question.indexOf(highlight) : -1;
  if (!highlight || i < 0) return <p>{question}</p>;
  return (
    <p>
      {question.slice(0, i)}
      <strong className="accent font-extrabold">{highlight}</strong>
      {question.slice(i + highlight.length)}
    </p>
  );
}

const BODY = "text-(length:--bm-body) leading-[1.55]";
// One pattern for all three overview cards (Ben Dec 15): an ink heading
// line at body size, then grey body text.
const HEAD = `${BODY} font-medium text-ink`;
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
 * End of the page (Ben Dec 15): a rule, then the next project as a button:
 * its brand color square (as on the deck slides), its name and an arrow.
 */
function NextProject({ project }: { project: Project }) {
  return (
    <nav
      aria-label="Next project"
      className="imm-pad mt-[max(12px,1.4vw)] flex flex-col gap-[max(12px,1.1vw)] border-t border-ink/15 pt-[max(16px,1.6vw)] md:flex-row md:items-center md:justify-between"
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
