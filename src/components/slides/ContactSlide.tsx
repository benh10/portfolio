import { CopyEmail } from "@/components/CopyEmail";
import { ReplyArrow } from "@/components/ReplyArrow";

type ContactLink = { label: string; href: string };

const LINKS: ContactLink[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/benholland1/" },
];

/** Contact, as the Beaumont-style footer: small text, email and LinkedIn. */
export function ContactSlide() {
  return (
    <div className="flex flex-col gap-[0.6em] text-(length:--bm-caption) leading-snug">
      <h2 className="font-medium">Let’s Meet</h2>
      <div className="flex max-w-[34rem] flex-col gap-[1em]">
        <p className="text-ink-secondary">
          I’m looking for a role on a product or brand team starting in early
          2027. If that sounds like your team, I’d love to chat.
        </p>
        <ul className="flex flex-col gap-[0.4em]">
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
                className="group inline-flex items-center gap-[0.35em] font-semibold underline decoration-from-font underline-offset-[0.12em] hover:decoration-transparent"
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
