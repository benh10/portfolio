import Image from "next/image";
import Link from "next/link";
import { PROJECTS } from "@/content/projects";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The home page's project list, like the deck's index but roomier: one row
 * per project with a brand-world preview on the left and the number, name
 * and one-line summary on the right, between hairlines.
 */
export function WorkList() {
  return (
    <ol className="flex flex-col border-b border-hairline">
      {PROJECTS.map((p, i) => (
        <li key={p.slug} className="border-t border-hairline">
          <Link
            href={`/${p.slug}`}
            className="group grid items-center gap-[max(16px,calc(48*var(--px)))] py-[max(20px,calc(48*var(--px)))] sm:grid-cols-[minmax(0,42%)_minmax(0,1fr)]"
          >
            <span className="relative block aspect-video overflow-hidden rounded-[6px] bg-placeholder">
              <Image
                src={p.cover.src}
                alt={p.cover.alt}
                fill
                sizes="(min-width: 1100px) 440px, (min-width: 640px) 42vw, 100vw"
                priority={i === 0}
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
              />
            </span>
            <span className="flex flex-col gap-[max(8px,calc(20*var(--px)))]">
              <span className="font-mono text-tag text-ink-tertiary">{pad(i + 1)}</span>
              <span className="font-headline text-title leading-[0.95] font-extrabold uppercase transition-opacity group-hover:opacity-60">
                {p.title}
              </span>
              <span className="text-body text-ink-secondary">{p.summary}</span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
