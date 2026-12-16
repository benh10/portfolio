import Image from "next/image";
import Link from "next/link";
import { PROJECTS } from "@/content/projects";

const ROW =
  "grid grid-cols-[3em_1fr_auto] items-center gap-x-[max(12px,1.1vw)] py-[max(6px,0.55vw)] md:grid-cols-[1fr_3fr_auto]";
const NUM = "font-mono text-(length:--bm-caption) font-medium text-ink/30";
const NAME =
  "font-headline text-[clamp(26px,2.9vw,56px)] leading-none font-extrabold uppercase";
const SQUARE =
  "relative size-[clamp(20px,1.9vw,36px)] overflow-hidden rounded-[3px]";

/**
 * Index view of the home work (Ben Dec 15), set like the deck's Index
 * slide, compact so the whole list fits on one screen (Ben Dec 15): a
 * number, the name in Big Shoulders, and a square on the
 * right (the brand color for case studies, the preview image for the
 * companies), with thin rules between rows.
 */
export function WorkIndex({
  order = [],
  engineering,
  experienceFirst = false,
}: {
  order?: string[];
  engineering: { name: string; src: string }[];
  experienceFirst?: boolean;
}) {
  const rank = (slug: string) => {
    const i = order.indexOf(slug);
    return i < 0 ? order.length : i;
  };
  const projects = [...PROJECTS].sort((a, b) => rank(a.slug) - rank(b.slug));
  const first = experienceFirst ? engineering.length : projects.length;
  const label = "text-(length:--bm-caption) text-ink-secondary";
  return (
    <div
      className={`flex gap-[max(24px,2.4vw)] ${experienceFirst ? "flex-col-reverse" : "flex-col"}`}
    >
      <div className="flex flex-col gap-[max(10px,0.9vw)]">
        <h2 className={label}>
          <a
            href="https://www.shillingtoneducation.com"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-1 underline-offset-[0.2em] transition-opacity hover:opacity-60"
          >
            Shillington
          </a>{" "}
          Case Studies
        </h2>
        <ol>
          {projects.map((p, i) => (
            <li key={p.slug} className="border-b border-ink/10 first:border-t">
              <Link
                href={`/${p.slug}`}
                className={`group ${ROW}`}
                data-track="Project click"
                data-track-project={p.slug}
                data-track-from="index-view"
              >
                <span className={NUM}>
                  {num(experienceFirst ? first + i : i)}
                </span>
                <span
                  className={`${NAME} transition-opacity group-hover:opacity-60`}
                >
                  {p.title}
                </span>
                <span
                  aria-hidden="true"
                  className={`${SQUARE} transition-transform duration-200 group-hover:scale-110`}
                  style={{ backgroundColor: p.color }}
                />
              </Link>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex flex-col gap-[max(10px,0.9vw)]">
        <h2 className={label}>Professional Experience</h2>
        <ol>
          {engineering.map((e, i) => (
            <li
              key={e.name}
              className={`${ROW} border-b border-ink/10 first:border-t`}
            >
              <span className={NUM}>
                {num(experienceFirst ? i : first + i)}
              </span>
              <span className={NAME}>{e.name}</span>
              <span className={SQUARE}>
                <Image
                  src={e.src}
                  alt=""
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

const num = (i: number) => String(i + 1).padStart(2, "0");
