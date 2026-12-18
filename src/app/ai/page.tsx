import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { AI_CREDITS } from "@/content/ai-credits";
import { asset } from "@/content/assets";
import { PROJECTS } from "@/content/projects";

export const metadata: Metadata = {
  title: "AI Imagery · Ben Holland",
  description:
    "How Ben Holland uses AI-generated imagery in his portfolio, with every prompt.",
};

/**
 * The AI statement (Ben Dec 18): linked from the top of every AI prompt
 * modal. The statement is Ben's own words (his Dec 16 disclosure); under it,
 * every AI image on the site with its model and a link to its case study.
 */
export default function AiPage() {
  const images = Object.entries(AI_CREDITS).map(([id, credits]) => {
    const slug = id.split("/")[0];
    const project = PROJECTS.find((p) => p.slug === slug);
    return { id, credits, project, a: asset(id) };
  });
  return (
    <>
      <SiteHeader />
      <main className="flex flex-col gap-[max(40px,4vw)] px-(--bm-tx) pt-[max(28px,3.2vw)] pb-[max(48px,5vw)]">
        <h1 className="load-in font-headline text-[clamp(44px,4.8vw,92px)] leading-none font-extrabold uppercase">
          AI Imagery
        </h1>
        <p
          style={{ "--delay": "0.15s" } as React.CSSProperties}
          className="load-in max-w-[36em] text-[clamp(18px,1.45vw,28px)] leading-[1.3] font-medium tracking-[-0.015em]"
        >
          These projects were made during Shillington, a 12-week, full-time
          graphic design intensive, where each brief ran on a tight deadline
          with no budget for photo shoots. I used AI-generated imagery as
          stand-ins to express my art direction, and I directed, selected,
          retouched and composited each image. The concepts, identities,
          typography, layouts, illustration and code are my own.
        </p>
        <section
          aria-label="Every AI image"
          style={{ "--delay": "0.3s" } as React.CSSProperties}
          className="load-in flex flex-col gap-[16px]"
        >
          <h2 className="font-mono text-[11px] tracking-[0.08em] text-ink-label uppercase">
            Every AI image on this site · prompts behind the ★ on each
          </h2>
          <ul className="grid grid-cols-2 gap-x-(--bm-gap) gap-y-[24px] md:grid-cols-4">
            {images.map(({ id, credits, project, a }) => (
              <li key={id}>
                <Link
                  href={`/${project?.slug ?? ""}`}
                  className="group flex flex-col gap-[8px]"
                >
                  <Image
                    src={a.src}
                    alt=""
                    width={a.w ?? 1600}
                    height={a.h ?? 900}
                    sizes="(min-width: 768px) 24vw, 48vw"
                    className="aspect-[4/3] h-auto w-full object-cover transition-opacity group-hover:opacity-85"
                  />
                  <span className="text-[14px] leading-[1.35]">
                    {project?.title} ·{" "}
                    {credits.length > 1
                      ? `${credits.length} images`
                      : credits[0].title}
                    <span className="block font-mono text-[11px] text-ink-label">
                      {credits[0].model}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
