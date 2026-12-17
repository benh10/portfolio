import Image from "next/image";
import Link from "next/link";
import { PROJECTS } from "@/content/projects";
import { assetSrc } from "@/content/assets";
import { NdaLabel } from "@/components/NdaLabel";
import { engCompany } from "@/content/engineering";

// Past engineering work: a tile links to its page once the company has an
// entry in src/content/engineering.ts. The pages sit behind the NDA lock
// (src/nda.ts).
export const ENGINEERING = [
  {
    name: "Roblox",
    summary: "Server-driven UI, events and badges, game page videos.",
    src: assetSrc("engineering/roblox"),
  },
  {
    name: "Meta",
    summary: "Instagram web, safer DMs, encrypted backups.",
    src: assetSrc("engineering/meta"),
  },
  {
    name: "Oculus",
    summary: "TV, movies and immersive media in VR.",
    src: assetSrc("engineering/oculus"),
  },
];

// Grid view (Ben Dec 15): 2 across on phones and tablets, 3 on desktop. In the slides view
// (WorkView, the default) each project gets the whole row at 16:9.
const gridClass =
  "grid grid-cols-2 gap-x-[max(10px,1.1vw)] gap-y-[max(20px,2.4vw)] lg:grid-cols-3 group-data-[view=slides]/view:grid-cols-1 group-data-[view=slides]/view:gap-y-(--bm-gy) lg:group-data-[view=slides]/view:grid-cols-1";
const imgSizes = "92vw";

/**
 * The work, Beaumont style: two columns of large images, each with its name
 * and one line under it. Two groups: the Shillington coursework, then the
 * engineering companies, each with a small label.
 */
export function WorkList({
  order = [],
  experienceFirst = false,
}: {
  order?: string[];
  experienceFirst?: boolean;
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
      <div className="flex flex-col gap-[max(24px,2.2vw)]">
        <SectionHead
          {...enter("projects", -1)}
          title="Brand Case Studies"
          sub={
            <a
              href="https://www.shillingtoneducation.com"
              target="_blank"
              rel="noreferrer"
              className="transition-opacity hover:opacity-60"
            >
              Shillington Education
              <OutArrow />
            </a>
          }
        />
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
      <div className="flex flex-col gap-[max(24px,2.2vw)]">
        <SectionHead
          {...enter("engineering", -1)}
          title="Professional Experience"
        />
        <ul className={gridClass}>
          {ENGINEERING.map((e, i) => (
            <li
              key={e.name}
              style={{
                ...enter("engineering", i).style,
              }}
              className={`${enter("engineering", i).className ?? ""} flex flex-col gap-[max(8px,0.7vw)]`}
            >
              {engCompany(e.name.toLowerCase()) ? (
                <Link
                  href={`/${e.name.toLowerCase()}`}
                  className="group flex flex-col gap-[max(8px,0.7vw)]"
                  data-track="Project click"
                  data-track-project={e.name.toLowerCase()}
                  data-track-from="index"
                >
                  <Thumb src={e.src} alt={`${e.name} work`} />
                  <Caption title={e.name} line={e.summary} />
                </Link>
              ) : (
                <>
                  <Thumb src={e.src} alt={`${e.name} work`} />
                  <Caption title={e.name} line={e.summary} />
                </>
              )}
              <NdaLabel className="imm-px" />
            </li>
          ))}
        </ul>
      </div>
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
  // 16:9 in both views so the whole cover shows (Ben Dec 16: the grid's
  // 4:3 cut off the billboard and the Keen box).
  return (
    <span className="relative block aspect-video overflow-hidden bg-placeholder">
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
    <span className="imm-px flex flex-col gap-[0.2em] text-(length:--bm-caption) leading-snug group-data-[view=slides]/view:text-(length:--bm-body)">
      <span className="font-medium">{title}</span>
      <span className="text-ink-secondary">{line}</span>
    </span>
  );
}

/**
 * A home section header (Ben Dec 17): the name, an optional small grey
 * subtitle (the Shillington link), then a rule, so the header can't read
 * as the first slide's title in the slides view.
 */
function SectionHead({
  title,
  sub,
  className,
  style,
}: {
  title: string;
  sub?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div className={`${className ?? ""} imm-px`} style={style}>
      <div className="flex flex-col gap-[max(8px,0.6vw)] border-b border-ink/15 pb-[max(20px,1.8vw)]">
        <h2 className="mr-[88px] font-headline text-[24px] leading-none font-extrabold text-ink md:mr-0 md:text-[28px]">
          {title}
        </h2>
        {sub && (
          <p className="text-(length:--bm-caption) leading-snug text-ink-secondary">
            {sub}
          </p>
        )}
      </div>
    </div>
  );
}

function OutArrow() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 12 12"
      className="ml-[0.3em] inline-block size-[0.7em] align-[0.02em]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 2h6v6M10 2 2 10" />
    </svg>
  );
}
