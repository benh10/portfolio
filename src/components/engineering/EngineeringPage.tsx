import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { HomeLink } from "@/components/home/HomeMemory";
import { LoopVideo } from "@/components/project/LoopVideo";
import { Reveal } from "@/components/project/Reveal";
import { NdaLabel } from "@/components/NdaLabel";
import { NAV_BUTTON } from "@/components/project/ProjectPage";
import { engVideo, type EngCompany } from "@/content/engineering";

/**
 * A past engineering company (Ben Dec 17): the deck cover (company color,
 * name in Big Shoulders caps, years and role bottom-left), then each topic's
 * demo video full width, edge to edge like the case studies.
 */
export function EngineeringPage({ company }: { company: EngCompany }) {
  return (
    <>
      <SiteHeader />
      <main
        data-bleed
        className="flex flex-col gap-(--bm-gap) px-(--bm-px) pt-[max(4px,0.4vw)] pb-[max(48px,5vw)]"
      >
        <header
          className="load-in relative flex aspect-video w-full flex-col justify-between p-[max(16px,4.2%)] max-md:aspect-[4/3]"
          style={{ backgroundColor: company.color, color: company.ink }}
        >
          <h1 className="font-headline text-[clamp(64px,8.2vw,158px)] leading-[0.9] font-extrabold uppercase">
            {company.name}
          </h1>
          <div className="flex flex-col gap-[0.25em] text-(length:--bm-bio) leading-tight font-medium">
            <p>{company.years}</p>
            <p style={{ opacity: company.roleOpacity ?? 0.55 }}>
              {company.role}
            </p>
          </div>
        </header>
        <Reveal />

        {company.sections.map((s) => {
          const v = engVideo(s.video);
          return (
            <section
              key={s.video}
              className="flex flex-col gap-[max(8px,0.7vw)]"
            >
              <h2 className="imm-pad pt-[max(12px,1.6vw)] text-(length:--bm-bio) leading-tight font-medium">
                {s.title}
              </h2>
              <LoopVideo
                src={v.src}
                poster={v.poster}
                width={v.w}
                height={v.h}
                loader
                aria-label={`${company.name}: ${s.title}`}
                className="block aspect-video h-auto w-full object-cover"
              />
              {(s.note || s.credit) && (
                <p className="imm-pad text-(length:--bm-caption) text-ink-secondary">
                  {s.note}
                  {s.note && s.credit && " "}
                  {s.credit &&
                    (s.credit.href ? (
                      <a
                        href={s.credit.href}
                        className="underline underline-offset-2"
                      >
                        {s.credit.text}
                      </a>
                    ) : (
                      s.credit.text
                    ))}
                </p>
              )}
            </section>
          );
        })}

        <nav
          aria-label="Page navigation"
          className="imm-pad mt-[max(12px,1.4vw)] flex items-center justify-between gap-[max(12px,1.1vw)] pt-[max(16px,1.6vw)]"
        >
          <HomeLink aria-label="Back to all work" className={NAV_BUTTON}>
            <svg
              className="h-[0.6em] w-[0.6em] transition-transform group-hover:-translate-x-[0.12em]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              aria-hidden="true"
            >
              <path d="M15 4l-8 8 8 8" />
            </svg>
            Back
          </HomeLink>
          <NdaLabel />
        </nav>
      </main>
    </>
  );
}
