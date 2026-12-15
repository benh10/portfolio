import Image from "next/image";
import Link from "next/link";
import { PROJECTS } from "@/content/projects";

// Past engineering work: no pages yet, so these don't link.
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

const gridClass = "grid gap-x-(--bm-gx) gap-y-(--bm-gy) md:grid-cols-2";
const imgSizes = "(min-width: 768px) 45vw, 92vw";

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
  return (
    <div
      className={`flex gap-(--bm-gy) ${experienceFirst ? "flex-col-reverse" : "flex-col"}`}
    >
      <div className="flex flex-col gap-[max(16px,1.6vw)]">
        <h2 className="text-(length:--bm-caption) text-ink-secondary">
          Shillington Graphic Design Course
        </h2>
        <ul className={gridClass}>
          {projects.map((p, i) => (
            <li key={p.slug}>
              <Link
                href={`/${p.slug}`}
                className="group flex flex-col gap-[max(10px,0.9vw)]"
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
      <div className="flex flex-col gap-[max(16px,1.6vw)]">
        <h2 className="text-(length:--bm-caption) text-ink-secondary">
          Professional experience
        </h2>
        <ul className={gridClass}>
          {ENGINEERING.map((e) => (
            <li key={e.name} className="flex flex-col gap-[max(10px,0.9vw)]">
              <Thumb src={e.src} alt={`${e.name} work`} />
              <Caption title={e.name} line={e.summary} />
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
  return (
    <span className="relative block aspect-[4/3] overflow-hidden bg-placeholder">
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
    <span className="flex flex-col gap-[0.2em] text-(length:--bm-caption) leading-snug">
      <span className="font-medium">{title}</span>
      <span className="text-ink-secondary">{line}</span>
    </span>
  );
}
