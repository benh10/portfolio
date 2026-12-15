import Image from "next/image";
import Link from "next/link";
import type { Img, Project, ProjectSlide, Tile } from "@/content/projects";
import { SiteHeader } from "@/components/SiteHeader";
import { LiveSite } from "@/components/project/LiveSite";

/**
 * A case study in one column (Ben Dec 15): the title and summary, then the
 * brief and the concept side by side at the same level, then the work at
 * the full column width in the deck's order, with process notes set just
 * above their images. Everything is static (no reveal, no click-through)
 * and nothing is cropped.
 */
/** Lab options for the opening (title, brief, concept); "a" is live. */
export type Opening =
  | "a"
  | "b"
  | "c"
  | "d"
  | "e"
  | "f"
  | "g"
  | "h"
  | "i"
  | "j"
  | "k"
  | "l";
export const OPENINGS: Opening[] = [
  "a",
  "b",
  "c",
  "d",
  "e",
  "f",
  "g",
  "h",
  "i",
  "j",
  "k",
  "l",
];

/** Ink or white text, whichever reads on this brand color. */
function onColor(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.3 ? "text-ink" : "text-white";
}

export function ProjectPage({
  project,
  next,
  opening = "a",
}: {
  project: Project;
  next: Project;
  opening?: Opening;
}) {
  const brief = project.slides.find(
    (s): s is Extract<ProjectSlide, { kind: "brief" }> => s.kind === "brief",
  );
  const concept = project.slides.find(
    (s): s is Extract<ProjectSlide, { kind: "concept" }> =>
      s.kind === "concept",
  );
  const conceptImage = concept?.photo ?? concept?.image;
  // Options D and E say the concept in words up top, so its image follows
  // plain; E uses that image as the opening hero instead.
  const plainConcept = ["d", "e", "g", "h", "i"].includes(opening);
  const heroConcept = opening === "e" || opening === "h";
  const question = brief?.question;
  const title = (
    <h1 className="font-headline text-(length:--bm-project) leading-[0.9] font-extrabold uppercase">
      {project.title}
    </h1>
  );

  let overview: React.ReactNode;
  if (opening === "b") {
    // B: one band. Title and summary on the left, the brief question set
    // large on the right; the concept follows straight after.
    overview = (
      <section
        aria-label="Overview"
        className="grid items-end gap-x-(--bm-gx) gap-y-[max(48px,5vw)] md:grid-cols-2"
      >
        <div className="flex flex-col gap-[max(14px,1.4vw)]">
          {title}
          <p className={BODY}>{project.summary}</p>
        </div>
        {question && (
          <div className="flex flex-col gap-[0.5em]">
            <h2 className={`${LABEL} text-ink-secondary`}>Brief</h2>
            <p className={LEAD}>{question}</p>
          </div>
        )}
      </section>
    );
  } else if (opening === "c") {
    // C: running text. No labels or rules: the summary, then the brief as
    // a large question in ink, read as one paragraph flow.
    overview = (
      <section
        aria-label="Overview"
        className="flex flex-col gap-[max(56px,6vw)]"
      >
        {title}
        <div className="flex flex-col gap-[0.9em] md:w-[calc((100%-var(--bm-gx))*0.75)]">
          <p className={`${BODY} text-ink-secondary md:w-2/3`}>
            {project.summary}
          </p>
          {question && (
            <p className="text-(length:--bm-bio) leading-[1.25] tracking-[-0.01em]">
              {question}
            </p>
          )}
        </div>
      </section>
    );
  } else if (opening === "d") {
    // D: question and answer. The brief on the left, the concept on the
    // right at the same level, so the concept reads as the answer.
    overview = (
      <section
        aria-label="Overview"
        className="flex flex-col gap-[max(72px,7vw)]"
      >
        <div className="bm-text flex flex-col gap-[max(14px,1.4vw)]">
          {title}
          <p className={BODY}>{project.summary}</p>
        </div>
        <div className="grid gap-x-(--bm-gx) gap-y-[max(48px,5vw)] border-t border-ink/15 pt-[max(20px,2vw)] md:grid-cols-2">
          {question && (
            <div className="flex flex-col gap-[0.5em]">
              <h2 className={`${LABEL} text-ink-secondary`}>Brief</h2>
              <p className={LEAD}>{question}</p>
            </div>
          )}
          {concept && (
            <div className="flex flex-col gap-[0.5em]">
              <h2 className={`${LABEL} text-ink-secondary`}>Concept</h2>
              <p className={TITLE}>{concept.name}</p>
              <p className={LEAD}>{concept.text}</p>
            </div>
          )}
        </div>
      </section>
    );
  } else if (opening === "e") {
    // E: the concept image is the opening, with the title on it; summary,
    // brief and concept sit under it in three columns.
    overview = (
      <section
        aria-label="Overview"
        className="flex flex-col gap-[max(56px,6vw)]"
      >
        {conceptImage && (
          <div className="relative">
            <Picture image={conceptImage} sizes={FULL} />
          </div>
        )}
        <div className="grid gap-x-(--bm-gx) gap-y-[max(32px,3vw)] md:grid-cols-3">
          <div className="flex flex-col gap-[max(10px,1vw)]">
            {title}
            <p className={BODY}>{project.summary}</p>
          </div>
          {question && (
            <div className="flex flex-col gap-[0.5em]">
              <h2 className={`${LABEL} text-ink-secondary`}>Brief</h2>
              <p className={BODY}>{question}</p>
            </div>
          )}
          {concept && (
            <div className="flex flex-col gap-[0.5em]">
              <h2 className={`${LABEL} text-ink-secondary`}>
                Concept: {concept.name}
              </h2>
              <p className={BODY}>{concept.text}</p>
            </div>
          )}
        </div>
      </section>
    );
  } else if (opening === "f") {
    // F: question first. The brief question is the headline; the project
    // name and summary sit small above it, then the concept on its image.
    overview = (
      <section
        aria-label="Overview"
        className="flex flex-col gap-[max(80px,8vw)]"
      >
        <div className="flex flex-col gap-[0.3em]">
          <h1 className="font-headline text-(length:--bm-title) leading-[0.95] font-extrabold uppercase">
            {project.title}
          </h1>
          <p className={`${BODY} text-ink-secondary md:w-1/2`}>
            {project.summary}
          </p>
        </div>
        {question && (
          <p className="text-[clamp(28px,3vw,52px)] leading-[1.15] tracking-[-0.015em] md:w-[85%]">
            {question}
          </p>
        )}
      </section>
    );
  } else if (opening === "g") {
    // G: the concept is the subtitle. Title, then the concept name and
    // line as the lead; summary and brief sit under a rule as two small
    // columns of facts; the concept image follows plain.
    overview = (
      <section
        aria-label="Overview"
        className="flex flex-col gap-[max(64px,6.5vw)]"
      >
        <div className="flex flex-col gap-[max(14px,1.4vw)]">
          {title}
          {concept && (
            <p className="text-(length:--bm-bio) leading-[1.25] tracking-[-0.01em] md:w-[75%]">
              <span className="font-medium">{concept.name}.</span>{" "}
              <span className="text-ink-secondary">{concept.text}</span>
            </p>
          )}
        </div>
        <div className="grid gap-x-(--bm-gx) gap-y-[max(32px,3vw)] border-t border-ink/15 pt-[max(20px,2vw)] md:grid-cols-2">
          <div className="flex flex-col gap-[0.4em]">
            <h2 className={`${LABEL} text-ink-secondary`}>About</h2>
            <p className={BODY}>{project.summary}</p>
          </div>
          {question && (
            <div className="flex flex-col gap-[0.4em]">
              <h2 className={`${LABEL} text-ink-secondary`}>Brief</h2>
              <p className={BODY}>{question}</p>
            </div>
          )}
        </div>
      </section>
    );
  } else if (opening === "h") {
    // H: cover. The concept image opens the page with the project title and
    // concept set on it like the deck cover; summary and brief follow in
    // two columns.
    overview = (
      <section
        aria-label="Overview"
        className="flex flex-col gap-[max(56px,6vw)]"
      >
        {conceptImage && concept && (
          <div className="relative">
            <Picture image={conceptImage} sizes={FULL} />
            {(concept.tone ?? "photo") === "photo" && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent"
              />
            )}
            <div
              className={`absolute bottom-[5%] left-[3.5%] flex w-[60%] flex-col gap-[0.4em] ${concept.tone === "dark" ? "" : "text-white"}`}
            >
              <h1 className="font-headline text-(length:--bm-project) leading-[0.9] font-extrabold uppercase">
                {project.title}
              </h1>
              <p className={`${LEAD} hidden md:block`}>
                <span className="font-medium">{concept.name}.</span>{" "}
                {concept.text}
              </p>
            </div>
          </div>
        )}
        <div className="grid gap-x-(--bm-gx) gap-y-[max(32px,3vw)] md:grid-cols-2">
          <p className={BODY}>{project.summary}</p>
          {question && (
            <div className="flex flex-col gap-[0.4em]">
              <h2 className={`${LABEL} text-ink-secondary`}>Brief</h2>
              <p className={BODY}>{question}</p>
            </div>
          )}
        </div>
      </section>
    );
  } else if (opening === "i") {
    // I: two numbered steps. "01 Brief" and "02 Concept" as small numbered
    // heads in the margin column, text beside them; then the concept image.
    overview = (
      <section
        aria-label="Overview"
        className="flex flex-col gap-[max(64px,6.5vw)]"
      >
        <div className="bm-text flex flex-col gap-[max(14px,1.4vw)]">
          {title}
          <p className={BODY}>{project.summary}</p>
        </div>
        <div className="flex flex-col">
          {question && (
            <Step n="01" label="Brief">
              <p className={LEAD}>{question}</p>
            </Step>
          )}
          {concept && (
            <Step n="02" label="Concept">
              <p className={TITLE}>{concept.name}</p>
              <p className={`${LEAD} mt-[0.4em]`}>{concept.text}</p>
            </Step>
          )}
        </div>
      </section>
    );
  } else if (opening === "j" || opening === "l") {
    // J and L: the deck cover. A field of the brand color with the name top
    // left and the one-line summary bottom left. J follows it with the brief
    // on paper; L gives the brief its own panel too, like the Challenge
    // slide, so the opening reads cover, challenge, concept.
    const ink = onColor(project.color);
    overview = (
      <section
        aria-label="Overview"
        className="flex flex-col gap-[max(28px,3vw)]"
      >
        <div
          className={`flex aspect-[16/9] max-h-[78svh] w-full flex-col justify-between p-[max(20px,3.5%)] ${ink}`}
          style={{ backgroundColor: project.color }}
        >
          {title}
          <p className={`${LEAD} md:w-1/2`}>{project.summary}</p>
        </div>
        {question &&
          (opening === "l" ? (
            <div className="flex aspect-[16/9] max-h-[78svh] w-full items-center bg-ink/[0.04] p-[max(20px,3.5%)]">
              <p className="text-[clamp(26px,3vw,52px)] leading-[1.15] tracking-[-0.015em] md:w-[75%]">
                {question}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-[0.5em] py-[max(28px,3vw)]">
              <h2 className={`${LABEL} text-ink-secondary`}>Brief</h2>
              <p className="text-(length:--bm-bio) leading-[1.25] tracking-[-0.01em] md:w-[75%]">
                {question}
              </p>
            </div>
          ))}
      </section>
    );
  } else if (opening === "k") {
    // K: a brand-color band, edge to edge, holding the title, the summary
    // and the brief; the concept image follows on paper.
    const ink = onColor(project.color);
    overview = (
      <section
        aria-label="Overview"
        className={`-mx-(--bm-px) -mt-[max(28px,3.2vw)] px-(--bm-px) pt-[max(48px,6vw)] pb-[max(56px,6vw)] ${ink}`}
        style={{ backgroundColor: project.color }}
      >
        <div className="grid items-end gap-x-(--bm-gx) gap-y-[max(40px,4vw)] md:grid-cols-2">
          <div className="flex flex-col gap-[max(14px,1.4vw)]">
            {title}
            <p className={BODY}>{project.summary}</p>
          </div>
          {question && (
            <div className="flex flex-col gap-[0.5em]">
              <h2 className={`${LABEL} opacity-70`}>Brief</h2>
              <p className={LEAD}>{question}</p>
            </div>
          )}
        </div>
      </section>
    );
  } else {
    overview = (
      <section
        aria-label="Overview"
        className="flex flex-col gap-[max(80px,8vw)]"
      >
        <div className="bm-text flex flex-col gap-[max(14px,1.4vw)]">
          {title}
          <p className={BODY}>{project.summary}</p>
        </div>
        {brief && (
          <div className="flex flex-col gap-[0.5em] border-t border-ink/15 pt-[max(20px,2vw)]">
            <h2 className={LABEL}>Brief</h2>
            <div className="flex flex-col gap-[1em] md:w-[calc((100%-var(--bm-gx))/2)]">
              {brief.question && <p className={LEAD}>{brief.question}</p>}
              {brief.audience && (
                <BriefItem label="Audience" text={brief.audience} />
              )}
              {brief.goal && <BriefItem label="Goal" text={brief.goal} />}
            </div>
          </div>
        )}
      </section>
    );
  }

  return (
    <>
      <SiteHeader />

      <main className="flex flex-col gap-[max(28px,3vw)] px-(--bm-px) pt-[max(28px,3.2vw)] pb-[max(48px,5vw)]">
        <div className="mb-[max(24px,3vw)]">{overview}</div>

        {project.slides.map((slide, i) =>
          slide.kind === "concept" && plainConcept ? (
            heroConcept || !conceptImage ? null : (
              <section key={i} aria-label="Concept">
                <Picture image={conceptImage} sizes={FULL} />
              </section>
            )
          ) : (
            <SectionBody key={i} project={project} slide={slide} />
          ),
        )}

        <NextProject project={next} />
      </main>
    </>
  );
}

const BODY = "text-(length:--bm-body) leading-[1.55]";
const LEAD = "text-(length:--bm-lead) leading-[1.4] tracking-[-0.005em]";
const CAPTION = "text-(length:--bm-caption) leading-snug text-ink-secondary";
const LABEL = "text-(length:--bm-caption) font-medium";
const TITLE =
  "font-headline text-(length:--bm-title) leading-[0.95] font-extrabold uppercase";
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
      return null;
    case "concept": {
      // On md+ the words sit on the slide image: white over a soft dark
      // fade ("photo"), white ("light") or ink ("dark"). On phones they sit
      // under the image in ink.
      const tone = slide.tone ?? "photo";
      const ink = tone === "dark" ? "" : "md:text-white";
      const words = (onPhoto: boolean) => (
        <div className="flex flex-col gap-[0.45em]">
          <h2
            className={`${LABEL} ${onPhoto && tone !== "dark" ? "md:text-white/75" : ""}`}
          >
            Concept
          </h2>
          <p className={`${TITLE} ${onPhoto ? ink : ""}`}>{slide.name}</p>
          <p className={`${LEAD} ${onPhoto ? ink : ""}`}>{slide.text}</p>
        </div>
      );
      if (slide.photo) {
        const top = slide.at === "top";
        return (
          <section
            aria-label="Concept"
            className="flex flex-col gap-[max(14px,1.4vw)] md:relative md:block"
          >
            <Picture image={slide.photo} sizes={FULL} />
            {tone === "photo" && (
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 hidden from-black/70 via-black/25 to-transparent md:block ${top ? "bg-linear-to-b" : "bg-linear-to-t"}`}
              />
            )}
            <div
              className={`md:absolute md:left-[3.5%] md:w-[min(46%,40rem)] ${top ? "md:top-[5%]" : "md:bottom-[5%]"}`}
            >
              {words(true)}
            </div>
          </section>
        );
      }
      // Beside an image: image and words side by side, bottoms aligned.
      return (
        <section
          aria-label="Concept"
          className="grid items-end gap-x-(--bm-gx) gap-y-[max(14px,1.4vw)] md:grid-cols-2"
        >
          {slide.image && (
            <Picture
              image={slide.image}
              sizes="(min-width: 768px) 46vw, 100vw"
            />
          )}
          {words(false)}
        </section>
      );
    }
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

function Step({
  n,
  label,
  children,
}: {
  n: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-x-(--bm-gx) gap-y-[0.5em] border-t border-ink/15 py-[max(28px,3vw)] md:grid-cols-4">
      <h2 className={`${LABEL} flex gap-[0.8em]`}>
        <span className="font-mono text-ink-secondary">{n}</span>
        {label}
      </h2>
      <div className="md:col-span-3 md:w-2/3">{children}</div>
    </div>
  );
}

function BriefItem({ label, text }: { label: string; text: string }) {
  return (
    <div className="flex flex-col gap-[0.4em]">
      <span className={CAPTION}>{label}</span>
      <span className={LEAD}>{text}</span>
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
