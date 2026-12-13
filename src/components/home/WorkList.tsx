import Image from "next/image";
import Link from "next/link";
import { PROJECTS } from "@/content/projects";

const pad = (n: number) => String(n).padStart(2, "0");

// Past engineering work: no pages yet, so these rows don't link.
const ENGINEERING = [
  {
    name: "Roblox",
    tag: "Engineering · Games · 2025–26",
    summary: "Server-driven UI, events and badges, game page videos.",
    src: "/work/engineering/roblox.webp",
  },
  {
    name: "Meta",
    tag: "Engineering · Messaging · 2021–24",
    summary: "Instagram on the web, safer DMs, encrypted backups.",
    src: "/work/engineering/meta.webp",
  },
  {
    name: "Oculus",
    tag: "Engineering · VR · 2018–21",
    summary: "Web apps on Quest, watching together in VR.",
    src: "/work/engineering/oculus.webp",
  },
];

const rowClass =
  "group grid items-center gap-[max(16px,calc(48*var(--px)))] py-[max(20px,calc(48*var(--px)))] sm:grid-cols-[minmax(0,42%)_minmax(0,1fr)]";
const imgClass =
  "object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none";
const imgSizes = "(min-width: 1100px) 440px, (min-width: 640px) 42vw, 100vw";

/**
 * The home page's project list, like the deck's index but roomier: one row
 * per project with a brand-world preview on the left and the number, name
 * and one-line summary on the right, between hairlines. The engineering
 * companies follow in the same row style.
 */
export function WorkList() {
  return (
    <ol className="flex flex-col border-b border-hairline">
      {PROJECTS.map((p, i) => (
        <li key={p.slug} className="border-t border-hairline">
          <Link href={`/${p.slug}`} className={rowClass}>
            <span className="relative block aspect-video overflow-hidden rounded-[6px] bg-placeholder">
              <Image
                src={p.cover.src}
                alt={p.cover.alt}
                fill
                sizes={imgSizes}
                priority={i === 0}
                className={imgClass}
              />
            </span>
            <span className="flex flex-col gap-[max(8px,calc(20*var(--px)))]">
              <span className="font-mono text-tag text-ink-tertiary">
                {pad(i + 1)}
              </span>
              <span className="font-headline text-title leading-[0.95] font-extrabold uppercase transition-opacity group-hover:opacity-60">
                {p.title}
              </span>
              <span className="text-body text-ink-secondary">{p.summary}</span>
            </span>
          </Link>
        </li>
      ))}
      {ENGINEERING.map((e) => (
        <li key={e.name} className="border-t border-hairline">
          <div className={rowClass}>
            <span className="relative block aspect-video overflow-hidden rounded-[6px] bg-placeholder">
              <Image
                src={e.src}
                alt={`${e.name} work`}
                fill
                sizes={imgSizes}
                className="object-cover"
              />
            </span>
            <span className="flex flex-col gap-[max(8px,calc(20*var(--px)))]">
              <span className="font-mono text-tag text-ink-tertiary uppercase">
                {e.tag}
              </span>
              <span className="font-headline text-title leading-[0.95] font-extrabold uppercase">
                {e.name}
              </span>
              <span className="text-body text-ink-secondary">{e.summary}</span>
            </span>
          </div>
        </li>
      ))}
    </ol>
  );
}
