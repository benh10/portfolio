import Image from "next/image";
import type { Img, Project, ProjectSlide } from "@/content/projects";
import { SiteHeader } from "@/components/SiteHeader";

export const LAYOUTS = ["a", "a2", "b", "b2", "b3", "b4", "c"];

const BODY = "text-(length:--bm-body) leading-[1.55]";
const CAPTION = "text-(length:--bm-caption) leading-snug text-ink-secondary";
const LABEL = "text-(length:--bm-caption) font-medium";
const STATEMENT = "text-(length:--bm-bio) leading-[1.3] tracking-[-0.01em]";
const TITLE =
  "font-headline text-(length:--bm-title) leading-[0.95] font-extrabold uppercase";

/** "Rollout · Street posters" -> "Street posters"; "Concept · Process" -> "Process". */
function label(step: string) {
  const parts = step.split(" · ");
  return parts[parts.length - 1];
}
function chapter(step: string) {
  return step.split(" · ")[0];
}

type Piece = { step: string; images: Img[]; caption?: string; intro?: string };

/** Every image-bearing slide as a labelled piece of work. */
function pieces(project: Project): Piece[] {
  const out: Piece[] = [];
  for (const s of project.slides) {
    if (s.kind === "image") out.push({ step: s.step, images: [s.image] });
    if (s.kind === "tiles")
      out.push({
        step: s.step,
        intro: s.intro,
        images: s.tiles.map((t) => t.image),
        caption: s.tiles
          .map((t) => t.caption)
          .filter(Boolean)
          .join(" "),
      });
  }
  return out;
}
const find = <K extends ProjectSlide["kind"]>(p: Project, kind: K) =>
  p.slides.find((s) => s.kind === kind) as
    | Extract<ProjectSlide, { kind: K }>
    | undefined;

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

export function LabPage({
  layout,
  project,
}: {
  layout: string;
  project: Project;
}) {
  return (
    <>
      <SiteHeader />
      <main className="px-(--bm-px) pt-[max(12px,1.6vw)] pb-[max(64px,6vw)]">
        {layout === "a" && <Annotated project={project} />}
        {layout === "a2" && <Annotated project={project} wide />}
        {layout === "b2" && <HeroOverview project={project} />}
        {layout === "b3" && <StickyOverview project={project} />}
        {layout === "b4" && <MosaicOverview project={project} />}
        {layout === "b" && <Overview project={project} />}
        {layout === "c" && <Chapters project={project} />}
      </main>
    </>
  );
}

function Head({ project, full }: { project: Project; full?: boolean }) {
  return (
    <div className="flex flex-col gap-[max(12px,1.2vw)]">
      <h1 className={TITLE}>{project.title}</h1>
      <p className={`${full ? "" : "bm-text"} ${BODY}`}>{project.summary}</p>
    </div>
  );
}

/**
 * A: Annotated. Every piece of work sits on the right with its label and
 * one line in a narrow margin column on the left, so each image explains
 * itself without needing the slide before it.
 */
function Annotated({ project, wide }: { project: Project; wide?: boolean }) {
  const brief = find(project, "brief");
  const concept = find(project, "concept");
  return (
    <div className="flex flex-col gap-[max(28px,3vw)]">
      <Head project={project} />
      {brief?.question && (
        <Row side={<span className={LABEL}>Brief</span>}>
          <p className={STATEMENT}>{brief.question}</p>
        </Row>
      )}
      {concept && (
        <Row
          side={
            <>
              <span className={LABEL}>Concept</span>
              <span className={CAPTION}>{concept.text}</span>
            </>
          }
        >
          <div className="relative">
            {concept.photo && <Picture image={concept.photo} sizes="70vw" />}
            <h2
              className={`${TITLE} ${concept.photo ? "absolute bottom-[4%] left-[3%] text-white" : ""}`}
            >
              {concept.name}
            </h2>
          </div>
        </Row>
      )}
      {pieces(project).map((p) =>
        wide ? (
          <section key={p.step} className="flex flex-col gap-[max(12px,1.2vw)]">
            {(p.intro || p.caption) && (
              <div className="bm-text flex flex-col gap-[0.5em]">
                {p.intro && <p className={BODY}>{p.intro}</p>}
                {p.caption && <p className={CAPTION}>{p.caption}</p>}
              </div>
            )}
            <Images images={p.images} sizes="92vw" />
          </section>
        ) : (
          <Row
            key={p.step}
            plain
            side={
              <>
                {p.intro && <span className={CAPTION}>{p.intro}</span>}
                {p.caption && <span className={CAPTION}>{p.caption}</span>}
              </>
            }
          >
            <Images images={p.images} sizes="70vw" />
          </Row>
        ),
      )}
    </div>
  );
}

/**
 * B: Overview first. The whole story fits the first screen (brief, concept,
 * what was made) beside the strongest image; below, the work as a gallery
 * with small labels, process last.
 */
function Overview({ project }: { project: Project }) {
  const brief = find(project, "brief");
  const concept = find(project, "concept");
  const all = pieces(project);
  const process = all.filter((p) => p.step.includes("Process"));
  const work = all.filter((p) => !p.step.includes("Process"));
  const hero = work[work.length - 1];
  const made = work.map((p) => label(p.step));
  return (
    <div className="flex flex-col gap-(--bm-gy)">
      <section className="grid items-start gap-x-(--bm-gx) gap-y-[max(24px,2.4vw)] md:grid-cols-[5fr_7fr]">
        <div className="flex flex-col gap-[max(20px,2vw)]">
          <Head project={project} full />
          <dl className="grid grid-cols-2 gap-x-[max(16px,2vw)] gap-y-[max(16px,1.6vw)] text-(length:--bm-caption) leading-snug">
            {brief?.question && (
              <div className="col-span-2 flex flex-col gap-[0.3em]">
                <dt className="font-medium">Brief</dt>
                <dd className="text-ink-secondary">{brief.question}</dd>
              </div>
            )}
            {concept && (
              <div className="col-span-2 flex flex-col gap-[0.3em]">
                <dt className="font-medium">Concept: {concept.name}</dt>
                <dd className="text-ink-secondary">{concept.text}</dd>
              </div>
            )}
            <div className="flex flex-col gap-[0.3em]">
              <dt className="font-medium">What I made</dt>
              <dd className="text-ink-secondary">
                {made.map((m) => (
                  <span key={m} className="block">
                    {m}
                  </span>
                ))}
              </dd>
            </div>
            <div className="flex flex-col gap-[0.3em]">
              <dt className="font-medium">Course</dt>
              <dd className="text-ink-secondary">Shillington Graphic Design</dd>
            </div>
          </dl>
        </div>
        {hero && <Picture image={hero.images[0]} sizes="60vw" />}
      </section>
      <ul className="grid gap-x-(--bm-gap) gap-y-[max(24px,2.4vw)] md:grid-cols-2">
        {concept?.photo && (
          <Fig image={concept.photo} cap={`Concept: ${concept.name}`} />
        )}
        {work.slice(0, -1).map((p) => {
          const wide = p.images[0].w / p.images[0].h > 2.2;
          return (
            <Fig
              key={p.step}
              image={p.images[0]}
              cap={label(p.step)}
              wide={wide}
            />
          );
        })}
      </ul>
      {process.map((p) => (
        <section
          key={p.step}
          className="grid gap-x-(--bm-gx) gap-y-4 md:grid-cols-[5fr_7fr]"
        >
          <div className="flex flex-col gap-[0.4em]">
            <span className={LABEL}>Process</span>
            {p.intro && <p className={CAPTION}>{p.intro}</p>}
            {p.caption && <p className={CAPTION}>{p.caption}</p>}
          </div>
          <div className="grid grid-cols-2 items-end gap-(--bm-gap)">
            {p.images.map((im) => (
              <Picture key={im.src} image={im} sizes="30vw" />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function Fig({
  image,
  cap,
  wide,
}: {
  image: Img;
  cap: string;
  wide?: boolean;
}) {
  return (
    <li
      className={`flex flex-col gap-[max(8px,0.7vw)] ${wide ? "md:col-span-2" : ""}`}
    >
      <Picture image={image} sizes={wide ? "92vw" : "46vw"} />
      <span className={CAPTION}>{cap}</span>
    </li>
  );
}

/**
 * C: Chapters. The deck's sections become four clear blocks, each opened by
 * its name and a short line, with that chapter's work grouped together so a
 * chapter reads at a glance (Rollout as one grid instead of one slide each).
 */
function Chapters({ project }: { project: Project }) {
  const brief = find(project, "brief");
  const concept = find(project, "concept");
  const all = pieces(project);
  const groups = ["Concept", "Rollout", "Identity"].map((c) => ({
    name: c,
    items: all.filter((p) => chapter(p.step) === c),
  }));
  return (
    <div className="flex flex-col gap-(--bm-gy)">
      <Head project={project} />
      <Block n={1} name="Brief" lead={brief?.question} />
      <Block
        n={2}
        name="Concept"
        lead={
          concept && (
            <>
              <strong className="font-medium">{concept.name}.</strong>{" "}
              {concept.text}
            </>
          )
        }
      >
        <div className="grid items-end gap-(--bm-gap) md:grid-cols-3">
          {concept?.photo && (
            <div className="md:col-span-2">
              <Picture image={concept.photo} sizes="60vw" />
            </div>
          )}
          <div className="flex flex-col gap-(--bm-gap)">
            {groups[0].items
              .flatMap((p) => p.images)
              .map((im) => (
                <Picture key={im.src} image={im} sizes="30vw" />
              ))}
            {groups[0].items.map(
              (p) =>
                p.caption && (
                  <span key={p.step} className={CAPTION}>
                    Process. {p.caption}
                  </span>
                ),
            )}
          </div>
        </div>
      </Block>
      <Block n={3} name="Rollout">
        <ul className="grid gap-x-(--bm-gap) gap-y-[max(20px,2vw)] md:grid-cols-2">
          {[...groups[1].items]
            .sort(
              (x, y) =>
                Number(x.images[0].w / x.images[0].h > 2.2) -
                Number(y.images[0].w / y.images[0].h > 2.2),
            )
            .map((p) => {
              const wide = p.images[0].w / p.images[0].h > 2.2;
              return (
                <Fig
                  key={p.step}
                  image={p.images[0]}
                  cap={label(p.step)}
                  wide={wide}
                />
              );
            })}
        </ul>
      </Block>
      <Block n={4} name="Identity">
        <ul className="grid gap-x-(--bm-gap) gap-y-[max(20px,2vw)] md:grid-cols-2">
          {groups[2].items.map((p) => (
            <Fig key={p.step} image={p.images[0]} cap={label(p.step)} />
          ))}
        </ul>
      </Block>
    </div>
  );
}

const Row = ({
  side,
  plain,
  children,
}: {
  side: React.ReactNode;
  plain?: boolean;
  children: React.ReactNode;
}) => (
  <section
    className={`grid gap-x-(--bm-gx) gap-y-[max(10px,1vw)] md:grid-cols-[1fr_3fr] ${plain ? "" : "border-t border-ink/15 pt-[max(12px,1.2vw)]"}`}
  >
    <div className="flex flex-col gap-[0.5em]">{side}</div>
    <div>{children}</div>
  </section>
);

const Block = ({
  n,
  name,
  lead,
  children,
}: {
  n: number;
  name: string;
  lead?: React.ReactNode;
  children?: React.ReactNode;
}) => (
  <section className="flex flex-col gap-[max(16px,1.6vw)] border-t border-ink/15 pt-[max(12px,1.2vw)]">
    <div className="grid gap-x-(--bm-gx) gap-y-2 md:grid-cols-2">
      <h2 className={TITLE}>
        <span className="mr-[0.4em] text-ink-secondary">{n}</span>
        {name}
      </h2>
      {lead && <div className={BODY}>{lead}</div>}
    </div>
    {children}
  </section>
);

function Images({ images, sizes }: { images: Img[]; sizes: string }) {
  return (
    <div
      className={`grid items-end gap-(--bm-gap) ${images.length > 1 ? "grid-cols-2" : ""}`}
    >
      {images.map((im) => (
        <Picture key={im.src} image={im} sizes={sizes} />
      ))}
    </div>
  );
}

/** Brief, concept and what was made, as small labelled facts. */
function Facts({ project, cols = 2 }: { project: Project; cols?: 2 | 3 }) {
  const brief = find(project, "brief");
  const concept = find(project, "concept");
  const made = pieces(project)
    .filter((p) => !p.step.includes("Process"))
    .map((p) => label(p.step));
  const span = cols === 2 ? "col-span-2" : "";
  return (
    <dl
      className={`grid gap-x-(--bm-gx) gap-y-[max(16px,1.6vw)] text-(length:--bm-caption) leading-snug ${cols === 3 ? "md:grid-cols-3" : "grid-cols-2"}`}
    >
      {brief?.question && (
        <div className={`${span} flex flex-col gap-[0.3em]`}>
          <dt className="font-medium">Brief</dt>
          <dd className="text-ink-secondary">{brief.question}</dd>
        </div>
      )}
      {concept && (
        <div className={`${span} flex flex-col gap-[0.3em]`}>
          <dt className="font-medium">Concept: {concept.name}</dt>
          <dd className="text-ink-secondary">{concept.text}</dd>
        </div>
      )}
      <div className={`${span} flex flex-col gap-[0.3em]`}>
        <dt className="font-medium">What I made</dt>
        <dd className="text-ink-secondary">{made.join(", ")}</dd>
      </div>
    </dl>
  );
}

const isWide = (im: Img) => im.w / im.h > 2.2;

/**
 * B2: Hero first. Title, then the strongest image across the full width,
 * then brief / concept / what I made in three columns, then the work.
 */
function HeroOverview({ project }: { project: Project }) {
  const concept = find(project, "concept");
  const all = pieces(project);
  const work = all.filter((p) => !p.step.includes("Process"));
  const process = all.filter((p) => p.step.includes("Process"));
  const hero = work[work.length - 1];
  return (
    <div className="flex flex-col gap-(--bm-gy)">
      <div className="flex flex-col gap-[max(16px,1.6vw)]">
        <div className="grid items-end gap-x-(--bm-gx) gap-y-3 md:grid-cols-2">
          <h1 className={TITLE}>{project.title}</h1>
          <p className={BODY}>{project.summary}</p>
        </div>
        {hero && <Picture image={hero.images[0]} sizes="92vw" />}
        <Facts project={project} cols={3} />
      </div>
      <ul className="grid gap-x-(--bm-gap) gap-y-[max(20px,2vw)] md:grid-cols-2">
        {concept?.photo && <Fig image={concept.photo} cap={concept.name} />}
        {work.slice(0, -1).map((p) => (
          <Fig
            key={p.step}
            image={p.images[0]}
            cap={label(p.step)}
            wide={isWide(p.images[0])}
          />
        ))}
        {process.map((p) => (
          <li
            key={p.step}
            className="flex flex-col gap-[max(8px,0.7vw)] md:col-span-2"
          >
            <Images images={p.images} sizes="46vw" />
            <span className={CAPTION}>
              Process. {p.intro} {p.caption}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * B3: Sticky overview. The story stays in view in a narrow left column
 * while the work runs down the right, so every image is read with the
 * brief and concept beside it.
 */
function StickyOverview({ project }: { project: Project }) {
  const concept = find(project, "concept");
  const all = pieces(project);
  return (
    <div className="grid items-start gap-x-(--bm-gx) gap-y-(--bm-gy) md:grid-cols-[4fr_8fr]">
      <aside className="flex flex-col gap-[max(20px,2vw)] md:sticky md:top-[max(16px,1.6vw)]">
        <Head project={project} full />
        <Facts project={project} />
      </aside>
      <div className="flex flex-col gap-[max(16px,1.6vw)]">
        {concept?.photo && <Picture image={concept.photo} sizes="62vw" />}
        {all.map((p) => (
          <figure key={p.step} className="flex flex-col gap-[max(8px,0.7vw)]">
            <Images images={p.images} sizes="62vw" />
            {(p.intro || p.caption) && (
              <figcaption className={CAPTION}>
                {p.intro} {p.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </div>
  );
}

/**
 * B4: Overview + mosaic. The B overview on the first screen, then every
 * image in a tight three-column mosaic, no captions, like a contact sheet.
 */
function MosaicOverview({ project }: { project: Project }) {
  const concept = find(project, "concept");
  const all = pieces(project);
  const work = all.filter((p) => !p.step.includes("Process"));
  const hero = work[work.length - 1];
  const images = [
    ...(concept?.photo ? [concept.photo] : []),
    ...all.flatMap((p) => p.images).filter((im) => im !== hero?.images[0]),
  ];
  return (
    <div className="flex flex-col gap-(--bm-gy)">
      <section className="grid items-start gap-x-(--bm-gx) gap-y-[max(24px,2.4vw)] md:grid-cols-[5fr_7fr]">
        <div className="flex flex-col gap-[max(20px,2vw)]">
          <Head project={project} full />
          <Facts project={project} />
        </div>
        {hero && <Picture image={hero.images[0]} sizes="60vw" />}
      </section>
      <div className="gap-(--bm-gap) md:columns-3 [&>*]:mb-(--bm-gap) [&>*]:break-inside-avoid">
        {images.map((im) => (
          <Picture key={im.src} image={im} sizes="31vw" />
        ))}
      </div>
    </div>
  );
}
