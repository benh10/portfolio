type ContactLink = { label: string; href: string };

// Figma also has "Email" and "Website" rows: add them here once their
// addresses are settled.
const LINKS: ContactLink[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/benholland1/" },
];

/** Figma "Contact - 27". */
export function ContactSlide() {
  return (
    <div className="flex flex-1 flex-col justify-between gap-gap-lg pb-[clamp(24px,5.8333vw,112px)]">
      <h2 className="font-headline text-headline leading-none font-extrabold">Let’s Meet</h2>
      <div className="flex max-w-[52rem] flex-col gap-[clamp(24px,2.4479vw,47px)]">
        <div className="flex flex-col gap-[1.15em] text-subhead text-ink-secondary">
          <p>
            I’m looking for a design engineering role on a product, design or brand
            team, starting in early 2027.
          </p>
          <p>If that sounds like your team, I’d love to chat.</p>
        </div>
        <ul className="flex flex-col gap-gutter">
          {LINKS.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                target="_blank"
                rel="noreferrer"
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

/** Figma "Reply arrow": a long thin arrow, 48.5 × 10 on the 1920 slide. */
function ReplyArrow() {
  return (
    <svg
      viewBox="0 0 49 10"
      className="h-[0.25em] w-[1.2125em] shrink-0 transition-transform group-hover:translate-x-1"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      aria-hidden="true"
    >
      <path d="M0 5h48M43.5 0.5 48 5l-4.5 4.5" />
    </svg>
  );
}
