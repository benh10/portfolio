import Image from "next/image";
import Link from "next/link";
import { PROJECTS } from "@/content/projects";

// Past engineering work: no pages yet, so these rows don't link.
const ENGINEERING = [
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

const rowClass =
  "work-row group grid items-center gap-[max(14px,calc(40*var(--px)))]";
const imgClass =
  "object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none";
const imgSizes = "(min-width: 1100px) 260px, 180px";

/**
 * The home page's project list, like the deck's index but roomier: one row
 * per project with a brand-world preview on the left and the number, name
 * and one-line summary on the right, between hairlines. Two labelled
 * groups: the Shillington coursework, then the engineering companies.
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
  return (
    <div
      className={`work-list flex gap-(--group-gap) ${experienceFirst ? "flex-col-reverse" : "flex-col"}`}
    >
      <div>
        <h2 className="work-group">Shillington Graphic Design Course</h2>
        <ol className="flex flex-col border-b border-hairline">
          {projects.map((p, i) => (
            <li key={p.slug} className="border-t border-hairline">
              <Link
                href={`/${p.slug}`}
                className={rowClass}
                data-track="Project click"
                data-track-project={p.slug}
                data-track-from="index"
              >
                <span className="relative block h-full overflow-hidden rounded-[4px] bg-placeholder">
                  <Image
                    src={p.cover.src}
                    alt={p.cover.alt}
                    fill
                    sizes={imgSizes}
                    priority={i === 0}
                    className={imgClass}
                  />
                </span>
                <span className="work-text flex min-w-0 flex-col">
                  <span className="work-title font-headline leading-[0.95] font-extrabold uppercase transition-opacity group-hover:opacity-60">
                    {p.title}
                  </span>
                  <span className="work-summary truncate text-ink-secondary max-sm:hidden">
                    {p.blurb}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
      <div>
        <h2 className="work-group">Professional experience</h2>
        <ol className="flex flex-col border-b border-hairline">
          {ENGINEERING.map((e) => (
            <li key={e.name} className="border-t border-hairline">
              <div className={rowClass}>
                <span className="relative block h-full overflow-hidden rounded-[4px] bg-placeholder">
                  <Image
                    src={e.src}
                    alt={`${e.name} work`}
                    fill
                    sizes={imgSizes}
                    className="object-cover"
                  />
                </span>
                <span className="work-text flex min-w-0 flex-col">
                  <span className="work-title font-headline leading-[0.95] font-extrabold uppercase">
                    {e.name}
                  </span>
                  <span className="work-summary truncate text-ink-secondary max-sm:hidden">
                    {e.summary}
                  </span>
                </span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
