import Link from "next/link";
import { PROJECTS } from "@/content/projects";

/**
 * Index view of the home work (Ben Dec 15), set like the deck's Index
 * slide: a number, the project name large in Big Shoulders, and its brand
 * color square on the right, with thin rules between rows.
 */
export function WorkIndex({
  order = [],
  engineering,
}: {
  order?: string[];
  engineering: string[];
}) {
  const rank = (slug: string) => {
    const i = order.indexOf(slug);
    return i < 0 ? order.length : i;
  };
  const projects = [...PROJECTS].sort((a, b) => rank(a.slug) - rank(b.slug));
  return (
    <div className="flex flex-col gap-[max(24px,2.4vw)]">
      <h2 className="text-(length:--bm-caption) text-ink-secondary">
        Case studies
      </h2>
      <ol>
        {projects.map((p, i) => (
          <li key={p.slug} className="border-b border-ink/10 first:border-t">
            <Link
              href={`/${p.slug}`}
              className="group grid grid-cols-[3em_1fr_auto] items-center gap-x-[max(12px,1.1vw)] py-[max(12px,1.2vw)] md:grid-cols-[1fr_3fr_auto]"
              data-track="Project click"
              data-track-project={p.slug}
              data-track-from="index-view"
            >
              <span className="font-mono text-(length:--bm-body) font-medium text-ink/30">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-headline text-[clamp(36px,5.4vw,104px)] leading-[0.95] font-extrabold uppercase transition-opacity group-hover:opacity-60">
                {p.title}
              </span>
              <span
                aria-hidden="true"
                className="size-[clamp(28px,3.4vw,64px)] rounded-[3px] transition-transform duration-200 group-hover:scale-110"
                style={{ backgroundColor: p.color }}
              />
            </Link>
          </li>
        ))}
      </ol>
      <p className="text-(length:--bm-caption) text-ink-secondary">
        Professional experience: {engineering.join(", ")}
      </p>
    </div>
  );
}
