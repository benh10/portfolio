import { CopyEmail } from "@/components/CopyEmail";
import { ReplyArrow } from "@/components/ReplyArrow";

type ContactLink = { label: string; href: string };

const LINKS: ContactLink[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/benholland1/" },
];

/** Figma "Contact - 27". */
export function ContactSlide() {
  return (
    <div className="flex flex-1 flex-col justify-between gap-gap-lg pb-[clamp(24px,5.8333vw,112px)]">
      <h2 className="font-headline text-headline leading-none font-extrabold">
        Let’s Meet
      </h2>
      <div className="flex max-w-[52rem] flex-col gap-[clamp(24px,2.4479vw,47px)]">
        <div className="flex flex-col gap-[1.15em] text-subhead text-ink-secondary">
          <p>
            I’m looking for a role on a product or brand team starting in early
            2027.
          </p>
          <p>If that sounds like your team, I’d love to chat.</p>
        </div>
        <ul className="flex flex-col gap-gutter">
          <li>
            <CopyEmail email="bholland655@gmail.com" />
          </li>
          {LINKS.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                data-track="Contact click"
                data-track-link={link.label}
                {...(link.href.startsWith("http")
                  ? { target: "_blank", rel: "noreferrer" }
                  : {})}
                className="group inline-flex items-center gap-[0.35em] text-copy-m font-bold underline decoration-from-font underline-offset-[0.12em] hover:decoration-transparent"
              >
                <ReplyArrow />
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
