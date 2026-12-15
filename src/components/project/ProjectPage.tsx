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
  | "l"
  | "m"
  | "n"
  | "o"
  | "q"
  | "r"
  | "s"
  | "t"
  | "u"
  | "v"
  | "w"
  | "x";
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
  "m",
  "n",
  "o",
  "q",
  "r",
  "s",
  "t",
  "u",
  "v",
  "w",
  "x",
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
  // V, W, X: the concept is shown with the jolt (the first rollout image
  // right after the concept) instead of its own tease photo.
  const joltLead = ["v", "w", "x"].includes(opening);
  const conceptIdx = project.slides.findIndex((s) => s.kind === "concept");
  const joltSlide = project.slides[conceptIdx + 1];
  const jolt =
    joltLead && joltSlide?.kind === "image" ? joltSlide.image : undefined;
  const conceptImage = jolt ?? concept?.photo ?? concept?.image;
  // Options D and E say the concept in words up top, so its image follows
  // plain; E uses that image as the opening hero instead.
  const plainConcept = [
    "d",
    "e",
    "g",
    "h",
    "i",
    "m",
    "n",
    "o",
    "q",
    "r",
    "s",
    "t",
    "u",
    "v",
    "w",
    "x",
  ].includes(opening);
  const heroConcept = ["e", "h", "o"].includes(opening);
  const question = brief?.question;
  // T and U: the concept name and text sit under the concept photo.
  const conceptAfter = ["t", "u", "v", "w", "x"].includes(opening);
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
  } else if (opening === "m") {
    // M: a sticky side column. Title, summary, brief and concept stay put
    // on the left while the work (concept image first) scrolls on the
    // right. Rendered below as its own layout.
    overview = null;
  } else if (opening === "n") {
    // N: editorial, centered. A narrow centered column like an article
    // opening: title, standfirst, the brief as a pull quote, the concept.
    overview = (
      <section
        aria-label="Overview"
        className="mx-auto flex max-w-[44rem] flex-col items-center gap-[max(40px,4vw)] py-[max(24px,3vw)] text-center"
      >
        <div className="flex flex-col items-center gap-[max(14px,1.4vw)]">
          {title}
          <p className={`${BODY} text-ink-secondary`}>{project.summary}</p>
        </div>
        {question && (
          <figure className="flex flex-col items-center gap-[0.4em]">
            <span
              aria-hidden="true"
              className="font-headline text-[clamp(64px,7vw,120px)] leading-[0.6] font-extrabold"
              style={{ color: project.color }}
            >
              “
            </span>
            <blockquote className="text-(length:--bm-bio) leading-[1.25] tracking-[-0.01em]">
              {question}
            </blockquote>
            <figcaption className={`${LABEL} text-ink-secondary`}>
              The brief
            </figcaption>
          </figure>
        )}
        {concept && (
          <div className="flex flex-col items-center gap-[0.4em]">
            <h2 className={`${LABEL} text-ink-secondary`}>Concept</h2>
            <p className={TITLE}>{concept.name}</p>
            <p className={LEAD}>{concept.text}</p>
          </div>
        )}
      </section>
    );
  } else if (opening === "o") {
    // O: split hero. The concept image fills the right half; the title,
    // summary, brief and concept stack on the left at the same height.
    overview = (
      <section
        aria-label="Overview"
        className="grid gap-x-(--bm-gx) gap-y-[max(28px,3vw)] md:min-h-[calc(100svh-140px)] md:grid-cols-2"
      >
        <div className="flex flex-col justify-between gap-[max(40px,4vw)]">
          <div className="flex flex-col gap-[max(14px,1.4vw)]">
            {title}
            <p className={BODY}>{project.summary}</p>
          </div>
          <div className="flex flex-col gap-[max(28px,2.6vw)]">
            {question && (
              <div className="flex flex-col gap-[0.4em]">
                <h2 className={`${LABEL} text-ink-secondary`}>Brief</h2>
                <p className={BODY}>{question}</p>
              </div>
            )}
            {concept && (
              <div className="flex flex-col gap-[0.4em]">
                <h2 className={`${LABEL} text-ink-secondary`}>Concept</h2>
                <p className={TITLE}>{concept.name}</p>
                <p className={BODY}>{concept.text}</p>
              </div>
            )}
          </div>
        </div>
        {conceptImage && (
          <div className="relative min-h-[60vw] overflow-hidden md:min-h-0">
            <Image
              src={conceptImage.src}
              alt={conceptImage.alt}
              fill
              sizes="(min-width: 768px) 46vw, 100vw"
              className="object-cover"
              style={{
                objectPosition: concept?.tone === "dark" ? "100% 0" : "70% 50%",
              }}
            />
          </div>
        )}
      </section>
    );
  } else if (opening === "q") {
    // Q: one idea per screen, like the deck but static. The title gets a
    // screen, the brief question gets a screen, then the concept.
    overview = (
      <section aria-label="Overview" className="flex flex-col">
        <div className="flex min-h-[calc(100svh-120px)] flex-col justify-end gap-[max(14px,1.4vw)] pb-[max(40px,5vw)]">
          <h1 className="font-headline text-[clamp(72px,11vw,200px)] leading-[0.85] font-extrabold uppercase">
            {project.title}
          </h1>
          <p className={`${LEAD} md:w-1/2`}>{project.summary}</p>
        </div>
        {question && (
          <div className="flex min-h-[90svh] flex-col justify-center gap-[0.5em] border-t border-ink/15">
            <h2 className={`${LABEL} text-ink-secondary`}>Brief</h2>
            <p className="text-[clamp(30px,3.6vw,64px)] leading-[1.12] tracking-[-0.015em] md:w-[80%]">
              {question}
            </p>
          </div>
        )}
        {concept && (
          <div className="flex min-h-[60svh] flex-col justify-center gap-[0.4em] border-t border-ink/15">
            <h2 className={`${LABEL} text-ink-secondary`}>Concept</h2>
            <p className="font-headline text-(length:--bm-project) leading-[0.9] font-extrabold uppercase">
              {concept.name}
            </p>
            <p className={`${LEAD} md:w-1/2`}>{concept.text}</p>
          </div>
        )}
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

  if (["r", "s", "t", "u"].includes(opening)) {
    // R: one readable column, like the start of an article. S: the same,
    // with Brief and Concept side by side on wide screens. One text size,
    // small labels, no rules; phones stack everything in reading order.
    const parts = [
      question && { label: "Brief", text: question },
      !conceptAfter &&
        concept && { label: `Concept: ${concept.name}`, text: concept.text },
    ].filter(Boolean) as { label: string; text: string }[];
    overview = (
      <section
        aria-label="Overview"
        className="flex flex-col gap-[max(32px,3.2vw)]"
      >
        <div className="flex max-w-[36em] flex-col gap-[max(14px,1.2vw)]">
          {opening === "t" ? (
            <h1 className="text-(length:--bm-bio) leading-[1.15] font-medium tracking-[-0.015em]">
              {project.title}
            </h1>
          ) : opening === "u" ? (
            <h1 className="font-headline text-(length:--bm-bio) leading-[1] font-bold">
              {project.title}
            </h1>
          ) : (
            title
          )}
          <p className={LEAD}>{project.summary}</p>
        </div>
        <div
          className={
            opening === "s"
              ? "grid gap-x-(--bm-gx) gap-y-[max(24px,2.4vw)] md:grid-cols-2"
              : "flex max-w-[36em] flex-col gap-[max(24px,2.4vw)]"
          }
        >
          {parts.map((part) => (
            <div key={part.label} className="flex flex-col gap-[0.4em]">
              <h2 className={`${LABEL} text-ink-secondary`}>{part.label}</h2>
              <p className={BODY}>{part.text}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (opening === "v") {
    // V: three clear steps. A real title (sans, semibold), the summary a
    // size down in grey, then the brief question in ink at that same size.
    overview = (
      <section
        aria-label="Overview"
        className="flex max-w-[36em] flex-col gap-[max(40px,4vw)]"
      >
        <div className="flex flex-col gap-[max(12px,1vw)]">
          <h1 className="text-(length:--bm-title) leading-[1.05] font-semibold tracking-[-0.025em]">
            {project.title}
          </h1>
          <p className={`${LEAD} text-ink-secondary`}>{project.summary}</p>
        </div>
        {question && (
          <div className="flex flex-col gap-[0.5em]">
            <h2 className={`${LABEL} text-ink-secondary`}>Brief</h2>
            <p className={LEAD}>{question}</p>
          </div>
        )}
      </section>
    );
  } else if (opening === "w") {
    // W: one statement. Title and summary read as a single sentence at
    // the bio size (title ink, summary grey); the brief follows as body.
    overview = (
      <section
        aria-label="Overview"
        className="flex flex-col gap-[max(40px,4vw)]"
      >
        <h1 className="max-w-[24em] text-(length:--bm-bio) leading-[1.2] tracking-[-0.01em]">
          <span className="font-medium">{project.title}.</span>{" "}
          <span className="text-ink-secondary">{project.summary}</span>
        </h1>
        {question && (
          <div className="flex max-w-[36em] flex-col gap-[0.4em]">
            <h2 className={`${LABEL} text-ink-secondary`}>Brief</h2>
            <p className={BODY}>{question}</p>
          </div>
        )}
      </section>
    );
  } else if (opening === "x") {
    // X: title and summary above, then a two-column fact row: a small
    // label column (1/4) and the brief beside it. Stacks on phones.
    overview = (
      <section
        aria-label="Overview"
        className="flex flex-col gap-[max(40px,4vw)]"
      >
        <div className="flex max-w-[36em] flex-col gap-[max(12px,1vw)]">
          <h1 className="text-(length:--bm-title) leading-[1.05] font-semibold tracking-[-0.025em]">
            {project.title}
          </h1>
          <p className={LEAD}>{project.summary}</p>
        </div>
        {question && (
          <div className="grid gap-x-(--bm-gx) gap-y-[0.4em] border-t border-ink/15 pt-[max(16px,1.4vw)] md:grid-cols-4">
            <h2 className={`${LABEL} text-ink-secondary`}>Brief</h2>
            <p className={`${BODY} md:col-span-2`}>{question}</p>
          </div>
        )}
      </section>
    );
  }

  if (opening === "m") {
    return (
      <>
        <SiteHeader />
        <main className="grid gap-x-(--bm-gx) gap-y-[max(28px,3vw)] px-(--bm-px) pt-[max(28px,3.2vw)] pb-[max(48px,5vw)] md:grid-cols-[1fr_2fr]">
          <aside className="flex flex-col gap-[max(32px,3vw)] md:sticky md:top-[max(80px,7vw)] md:self-start">
            <div className="flex flex-col gap-[max(14px,1.4vw)]">
              <h1 className="font-headline text-(length:--bm-title) leading-[0.95] font-extrabold uppercase">
                {project.title}
              </h1>
              <p className={BODY}>{project.summary}</p>
            </div>
            {question && (
              <div className="flex flex-col gap-[0.4em]">
                <h2 className={`${LABEL} text-ink-secondary`}>Brief</h2>
                <p className={BODY}>{question}</p>
              </div>
            )}
            {concept && (
              <div className="flex flex-col gap-[0.4em]">
                <h2 className={`${LABEL} text-ink-secondary`}>
                  Concept: {concept.name}
                </h2>
                <p className={BODY}>{concept.text}</p>
              </div>
            )}
          </aside>
          <div className="flex flex-col gap-[max(28px,3vw)]">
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
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <SiteHeader />

      <main className="flex flex-col gap-[max(28px,3vw)] px-(--bm-px) pt-[max(28px,3.2vw)] pb-[max(48px,5vw)]">
        <div className="mb-[max(24px,3vw)]">{overview}</div>

        {project.slides.map((slide, i) =>
          jolt && i === conceptIdx + 1 ? null : slide.kind === "concept" &&
            plainConcept ? (
            heroConcept || !conceptImage ? null : (
              <section
                key={i}
                aria-label="Concept"
                className="flex flex-col gap-[max(20px,2vw)]"
              >
                <Picture image={conceptImage} sizes={FULL} />
                {conceptAfter && concept && (
                  <div className="flex max-w-[36em] flex-col gap-[0.4em]">
                    <h2 className={`${LABEL} text-ink-secondary`}>
                      Concept: {concept.name}
                    </h2>
                    <p className={BODY}>{concept.text}</p>
                  </div>
                )}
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
