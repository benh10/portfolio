import Image from "next/image";
import Link from "next/link";
import { PROJECTS } from "@/content/projects";

type Entry = { title: string; marker: string; href: string; preview?: string };

const pad = (n: number) => String(n).padStart(2, "0");

// Projects open their own scrolling page; "#contact" scrolls to Contact.
const ENTRIES: Entry[] = [
  ...PROJECTS.map((p, i) => {
    const brief = p.slides.find((s) => s.kind === "brief");
    return {
      title: p.title,
      marker: pad(i + 1),
      href: `/${p.slug}`,
      preview: brief && "image" in brief ? brief.image.src : undefined,
    };
  }),
  { title: "Contact", marker: "→", href: "#contact" },
];

/** Figma "Index": the projects, each with a small brand preview, plus Contact. */
export function IndexSlide() {
  return (
    <ol className="flex flex-1 flex-col pb-slide-y">
      {ENTRIES.map(({ title, marker, href, preview }) => (
        <li
          key={title}
          className="flex min-h-0 flex-1 overflow-hidden border-hairline uppercase not-first:border-t"
        >
          <Link
            href={href}
            className="group flex flex-1 items-center gap-gutter py-[max(12px,calc(24*var(--px)))] transition-opacity hover:opacity-60"
          >
            <span className="w-[3ch] shrink-0 font-mono text-mono-l font-bold text-ink-tertiary md:w-[calc(24%)]">
              {marker}
            </span>
            <span className="flex-1 font-headline text-headline leading-[0.95] font-extrabold whitespace-nowrap">
              {title}
            </span>
            {preview && (
              <span className="relative hidden aspect-[110/138] h-[max(48px,calc(110*var(--px)))] shrink-0 overflow-hidden sm:block">
                <Image src={preview} alt="" fill sizes="120px" className="object-cover" />
              </span>
            )}
          </Link>
        </li>
      ))}
    </ol>
  );
}
