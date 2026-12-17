import { CopyEmail } from "@/components/CopyEmail";
import { ReplyArrow } from "@/components/ReplyArrow";

type ContactLink = { label: string; href: string };

const LINKS: ContactLink[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/benholland1/" },
];

/**
 * Contact: what I'm looking for (white, the top line of the Connect page,
 * Ben Dec 16), then email and LinkedIn, each on its own line. Set at the
 * bio lead size.
 */
export function ContactSlide() {
  return (
    <div className="flex flex-col gap-[0.8em] text-[clamp(18px,1.7vw,32px)] leading-[1.15] font-medium tracking-[-0.02em]">
      <h2 className="sr-only">Contact</h2>
      <p className="max-w-[24em] text-ink">
        I’m looking for a design engineer role on a brand or product team
        starting in early 2027. If that sounds like your team, I’d love to chat.
      </p>
      <ul className="flex flex-col items-start gap-y-[0.4em]">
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
  );
}
