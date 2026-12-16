import Image from "next/image";
import Link from "next/link";
import { PROJECTS } from "@/content/projects";

// Past engineering work: no pages yet, so these don't link.
export const ENGINEERING = [
  {
    name: "Roblox",
    summary: "Server-driven UI, events and badges, game page videos.",
    src: "/work/engineering/roblox.webp",
  },
  {
    name: "Meta",
    summary: "Instagram web, safer DMs, encrypted backups.",
    src: "/work/engineering/meta.webp",
  },
  {
    name: "Oculus",
    summary: "Web apps and watching together in VR.",
    src: "/work/engineering/oculus.webp",
  },
];

// Tighter gutter between the two columns (Ben Dec 15). In the slides view
// (WorkView, the default) each project gets the whole row at 16:9.
const gridClass =
  "grid gap-x-[max(12px,1.1vw)] gap-y-(--bm-gy) md:grid-cols-2 md:group-data-[view=slides]/view:grid-cols-1";
const imgSizes = "92vw";

/**
 * The work, Beaumont style: two columns of large images, each with its name
 * and one line under it. Two groups: the Shillington coursework, then the
 * engineering companies, each with a small label.
 */
export function WorkList({
  order = [],
  experienceFirst = false,
  big = false,
  only,
}: {
  order?: string[];
  experienceFirst?: boolean;
  /** Lab (Ben Dec 15): each group gets a large heading and a line on what
   *  it is, so brand coursework and engineering work read apart. */
  big?: boolean;
  /** Lab: show one group only (tabs). */
  only?: "projects" | "engineering";
}) {
  const rank = (slug: string) => {
    const i = order.indexOf(slug);
    return i < 0 ? order.length : i;
  };
  const projects = [...PROJECTS].sort((a, b) => rank(a.slug) - rank(b.slug));
  // Entrance (Ben Dec 15): the group shown first loads in after the intro,
  // label then its first row; everything below fades up on scroll (Reveal).
  const first = experienceFirst ? "engineering" : "projects";
  const enter = (group: string, i: number) =>
    group === first
      ? {
          className: i < 2 ? "load-in" : undefined,
          style: {
            "--delay": `${0.24 + (i + 1) * 0.1}s`,
          } as React.CSSProperties,
        }
      : {};
  return (
    <div
      className={`flex gap-(--bm-gy) ${experienceFirst ? "flex-col-reverse" : "flex-col"}`}
    >
      <div
        id="brand"
        hidden={only === "engineering"}
        className="flex scroll-mt-20 flex-col gap-[max(12px,1.1vw)]"
      >
        {only ? null : big ? (
          <GroupHead
            title="Brand design"
            line="Case studies from my Shillington coursework."
          />
        ) : (
          <h2
            {...enter("projects", -1)}
            className={`${enter("projects", -1).className ?? ""} text-(length:--bm-caption) text-ink-secondary`}
          >
            Case studies
          </h2>
        )}
        <ul className={gridClass}>
          {projects.map((p, i) => (
            <li
              key={p.slug}
              className={enter("projects", i).className}
              style={{
                ...enter("projects", i).style,
              }}
            >
              <Link
                href={`/${p.slug}`}
                className="group flex flex-col gap-[max(8px,0.7vw)]"
                data-track="Project click"
                data-track-project={p.slug}
                data-track-from="index"
              >
                <Thumb src={p.cover.src} alt={p.cover.alt} priority={i < 2} />
                <Caption title={p.title} line={p.blurb} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div
        id="engineering"
        hidden={only === "projects"}
        className="flex scroll-mt-20 flex-col gap-[max(12px,1.1vw)]"
      >
        {only ? null : big ? (
          <GroupHead
            title="Engineering"
            line="Products I built at Roblox, Meta and Oculus."
          />
        ) : (
          <h2
            {...enter("engineering", -1)}
            className={`${enter("engineering", -1).className ?? ""} text-(length:--bm-caption) text-ink-secondary`}
          >
            Professional experience
          </h2>
        )}
        <ul className={gridClass}>
          {ENGINEERING.map((e, i) => (
            <li
              key={e.name}
              style={{
                ...enter("engineering", i).style,
              }}
              className={`${enter("engineering", i).className ?? ""} flex flex-col gap-[max(8px,0.7vw)]`}
            >
              <Thumb src={e.src} alt={`${e.name} work`} />
              <Caption title={e.name} line={e.summary} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function GroupHead({ title, line }: { title: string; line: string }) {
  return (
    <div className="flex flex-col gap-[0.4em] pb-[max(8px,0.8vw)]">
      <h2 className="font-headline text-[clamp(32px,3.4vw,64px)] leading-none font-extrabold">
        {title}
      </h2>
      <p className="text-(length:--bm-body) text-ink-secondary">{line}</p>
    </div>
  );
}

function Thumb({
  src,
  alt,
  priority = false,
}: {
  src: string;
  alt: string;
  priority?: boolean;
}) {
  return (
    <span className="relative block aspect-[4/3] overflow-hidden bg-placeholder group-data-[view=slides]/view:aspect-video">
      <Image
        src={src}
        alt={alt}
        fill
        sizes={imgSizes}
        priority={priority}
        className="object-cover transition-opacity duration-300 group-hover:opacity-85"
      />
    </span>
  );
}

function Caption({ title, line }: { title: string; line: string }) {
  return (
    <span className="flex flex-col gap-[0.2em] text-(length:--bm-caption) leading-snug group-data-[view=slides]/view:text-(length:--bm-body)">
      <span className="font-medium">{title}</span>
      <span className="text-ink-secondary">{line}</span>
    </span>
  );
}
