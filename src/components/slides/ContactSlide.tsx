import { CopyEmail } from "@/components/CopyEmail";

/** The default "I'm looking for" line (Ben's words). */
export const LOOKING =
  "I’m looking for a design engineer role on a brand or product team starting in early 2027. If that sounds like your team, I’d love to chat.";

type ContactLink = { label: string; href: string };

const LINKS: ContactLink[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/benholland1/" },
];

/**
 * Contact (Ben Dec 16, option M): the role line in white, an optional
 * aside (the personal line, grey, same size) as its own paragraph under
 * it, then email and LinkedIn in one row.
 */
export function ContactSlide({
  aside,
  looking,
}: {
  aside?: React.ReactNode;
  /** A role version's own line (src/content/audiences.ts). */
  looking?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-[max(32px,3.2vw)] text-[clamp(18px,1.7vw,32px)] leading-[1.15] font-medium tracking-[-0.02em]">
      <h2 className="sr-only">Contact</h2>
      <div className="flex max-w-[26em] flex-col gap-[0.9em]">
        <p className="text-ink">
          {looking ?? LOOKING}
        </p>
        {aside}
      </div>
      <ul className="flex flex-wrap items-start gap-x-[1em] gap-y-[0.4em]">
        <li>
          <CopyEmail
            email="bholland655@gmail.com"
            arrow={false}
            label="Email"
          />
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
              className="inline-flex items-center gap-[0.35em] font-semibold underline decoration-from-font underline-offset-[0.12em] hover:decoration-transparent"
            >
              {link.label}
              {link.href.startsWith("http") && (
                // Out-link arrow, always shown (Ben Dec 17).
                <svg
                  aria-hidden
                  viewBox="0 0 12 12"
                  className="ml-[0.15em] size-[0.55em] shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 2h6v6M10 2 2 10" />
                </svg>
              )}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
