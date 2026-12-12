import Image from "next/image";
import Link from "next/link";
import { PROJECTS } from "@/content/projects";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The home page's project list: each project as a large preview of its
 * brand world, with its number, name and one-line summary underneath.
 */
export function WorkList() {
  return (
    <ol className="flex flex-col gap-[max(56px,calc(160*var(--px)))]">
      {PROJECTS.map((p, i) => (
        <li key={p.slug}>
          <Link href={`/${p.slug}`} className="group flex flex-col gap-[max(16px,calc(32*var(--px)))]">
            <span className="relative block aspect-video overflow-hidden rounded-[8px] bg-placeholder">
              <Image
                src={p.cover.src}
                alt={p.cover.alt}
                fill
                sizes="(min-width: 1100px) 1040px, 100vw"
                priority={i === 0}
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
              />
            </span>
            <span className="grid gap-[max(8px,calc(16*var(--px)))] md:grid-cols-[minmax(0,1fr)_minmax(0,52%)] md:items-baseline">
              <span className="flex items-baseline gap-[max(12px,calc(32*var(--px)))]">
                <span className="font-mono text-tag text-ink-tertiary">{pad(i + 1)}</span>
                <span className="font-headline text-title leading-none font-extrabold uppercase transition-opacity group-hover:opacity-60">
                  {p.title}
                </span>
              </span>
              <span className="text-body text-ink-secondary">{p.summary}</span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
