import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { ContactSlide } from "@/components/slides/ContactSlide";

/** Connect layout options for Ben to pick from (Dec 16). Not linked. */
export const metadata: Metadata = {
  title: "Connect options",
  robots: { index: false },
};

export function generateStaticParams() {
  return ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m"].map(
    (v) => ({ v }),
  );
}

const LEAD =
  "text-[clamp(18px,1.7vw,32px)] leading-[1.15] font-medium tracking-[-0.02em]";

/** A Fluent 3D emoji (Microsoft, MIT). */
function Emoji({
  name,
  className = "",
  play = false,
}: {
  name: string;
  className?: string;
  play?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/lab/emoji/${name}.png`}
      alt=""
      className={`inline-block drop-shadow-[0_6px_10px_rgb(0_0_0/0.35)] ${play ? "emoji-bob" : ""} ${className}`}
    />
  );
}

/** Stand-in for the hoops game trigger (PR 156). */
function Hoops({ children = "shoot hoops" }: { children?: React.ReactNode }) {
  return (
    <span className="cursor-pointer text-ink underline decoration-[#ff6a1f] decoration-dotted decoration-2 underline-offset-[0.18em]">
      {children}
    </span>
  );
}

function Hello() {
  return (
    <h1 className="font-headline text-[clamp(64px,8vw,150px)] leading-[0.9] font-extrabold">
      Hello!
    </h1>
  );
}

const PSST = (
  <span className="mt-[0.9em] block text-[0.6em] leading-snug text-ink-tertiary">
    Psst… I wasn’t kidding about the hoops.
  </span>
);

export default async function Page({
  params,
}: {
  params: Promise<{ v: string }>;
}) {
  const { v } = await params;
  return (
    <>
      <SiteHeader />
      <style>{`@keyframes emoji-bob{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-8%) rotate(6deg)}}.emoji-bob{animation:emoji-bob 2.4s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.emoji-bob{animation:none}}`}</style>
      <main className="px-(--bm-tx) pt-[max(28px,3.2vw)] pb-[max(48px,5vw)]">
        {v === "a" && <A />}
        {v === "b" && <B />}
        {v === "c" && <C />}
        {v === "d" && <D />}
        {v === "e" && <E />}
        {v === "f" && <F />}
        {v === "g" && <G />}
        {v === "h" && <H />}
        {v === "i" && <I />}
        {v === "j" && <J />}
        {v === "k" && <K />}
        {v === "l" && <L />}
        {v === "m" && <M />}
      </main>
    </>
  );
}

/** A: today's page, the basketball as a 3D emoji after "shoot hoops". */
function A() {
  return (
    <section className="flex flex-col gap-[max(48px,5vw)]">
      <Hello />
      <ContactSlide />
      <p className={`max-w-[24em] text-ink-secondary ${LEAD}`}>
        Away from the screen, you’ll find me walking my dogs, Archie and Wyatt,
        stalking Zillow for mid&#8209;century houses to renovate and playing
        sports and video games. I also <Hoops />{" "}
        <Emoji
          name="basketball_3d"
          play
          className="-mt-[0.3em] size-[1.3em] align-middle"
        />{" "}
        every day; it’s my version of meditation.
        {PSST}
      </p>
    </section>
  );
}

/** B: sticker line, a 3D emoji after each interest; the ball plays. */
function B() {
  const e = "size-[1.15em] align-[-0.22em] mx-[0.05em]";
  return (
    <section className="flex flex-col gap-[max(48px,5vw)]">
      <Hello />
      <ContactSlide />
      <p className={`max-w-[24em] text-ink-secondary ${LEAD}`}>
        Away from the screen, you’ll find me walking my dogs, Archie and Wyatt{" "}
        <Emoji name="dog_face_3d" className={e} />, stalking Zillow for
        mid&#8209;century houses to renovate{" "}
        <Emoji name="house_with_garden_3d" className={e} /> and playing sports
        and video games <Emoji name="video_game_3d" className={e} />. I also{" "}
        <Hoops /> <Emoji name="basketball_3d" play className={e} /> every day;
        it’s my version of meditation.
        {PSST}
      </p>
    </section>
  );
}

/** C: two columns. Work left, life right, with a big playable ball. */
function C() {
  return (
    <section className="grid gap-[max(48px,5vw)] md:grid-cols-2 md:gap-x-[max(32px,4vw)]">
      <div className="flex flex-col gap-[max(40px,4vw)]">
        <Hello />
        <ContactSlide />
      </div>
      <div className="flex flex-col gap-[max(24px,2vw)] md:pt-[max(16px,1.6vw)]">
        <button
          type="button"
          aria-label="Shoot hoops"
          className="group w-fit cursor-pointer"
        >
          <Emoji
            name="basketball_3d"
            play
            className="size-[clamp(96px,11vw,200px)] transition-transform group-hover:scale-110"
          />
        </button>
        <p className={`max-w-[22em] text-ink-secondary ${LEAD}`}>
          Away from the screen, you’ll find me walking my dogs, Archie and
          Wyatt, stalking Zillow for mid&#8209;century houses to renovate and
          playing sports and video games. I also <Hoops /> every day; it’s my
          version of meditation.
          {PSST}
        </p>
      </div>
    </section>
  );
}

/** D: interest tiles under the line; the tiles with a game say Play. */
function D() {
  const tiles = [
    { e: "dog_face_3d", label: "Archie and Wyatt" },
    { e: "house_with_garden_3d", label: "Mid‑century houses" },
    { e: "video_game_3d", label: "Video games" },
    { e: "basketball_3d", label: "Shoot hoops", play: true },
  ];
  return (
    <section className="flex flex-col gap-[max(48px,5vw)]">
      <Hello />
      <ContactSlide />
      <div className="flex flex-col gap-[max(20px,2vw)]">
        <p className={`max-w-[24em] text-ink-secondary ${LEAD}`}>
          Away from the screen, you’ll find me walking my dogs, Archie and
          Wyatt, stalking Zillow for mid&#8209;century houses to renovate and
          playing sports and video games. I also shoot hoops every day; it’s my
          version of meditation.
        </p>
        <ul className="grid max-w-[64em] grid-cols-2 gap-[max(8px,0.8vw)] md:grid-cols-4">
          {tiles.map((t) => (
            <li
              key={t.e}
              className={`flex flex-col items-start gap-[1.2em] rounded-[max(10px,1vw)] p-[max(14px,1.3vw)] text-[15px] font-medium ${t.play ? "cursor-pointer bg-ink/[0.1] ring-1 ring-[#ff6a1f]/70" : "bg-ink/[0.05]"}`}
            >
              <Emoji
                name={t.e}
                play={t.play}
                className="size-[clamp(48px,4.5vw,84px)]"
              />
              <span className="flex w-full items-center justify-between gap-2">
                <span className={t.play ? "text-ink" : "text-ink-secondary"}>
                  {t.label}
                </span>
                {t.play && (
                  <span className="rounded-full bg-[#ff6a1f] px-[0.7em] py-[0.2em] text-[13px] font-semibold text-[#121212]">
                    Play
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* Typesetting-only options (Ben Dec 16, 10:58 PM: "focus on the
   typesetting, not the activities"). Same copy, no emoji. */

const ROLE =
  "I’m looking for a design engineer role on a brand or product team starting in early 2027. If that sounds like your team, I’d love to chat.";
const LIFE = (
  <>
    Away from the screen, you’ll find me walking my dogs, Archie and Wyatt,
    stalking Zillow for mid&#8209;century houses to renovate and playing sports
    and video games. I also shoot hoops every day; it’s my version of
    meditation.
  </>
);

function Links({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-x-[1.4em] gap-y-[0.4em] ${className}`}>
      <li>
        <a className="underline decoration-from-font underline-offset-[0.15em] hover:decoration-transparent">
          bholland655@gmail.com
        </a>
      </li>
      <li>
        <a className="underline decoration-from-font underline-offset-[0.15em] hover:decoration-transparent">
          LinkedIn
        </a>
      </li>
    </ul>
  );
}

/** E: the role line IS the headline (big, white); life small and grey. */
function E() {
  return (
    <section className="flex flex-col gap-[max(40px,4vw)]">
      <Hello />
      <p className="max-w-[18em] text-[clamp(28px,3.4vw,64px)] leading-[1.05] font-semibold tracking-[-0.035em]">
        {ROLE}
      </p>
      <Links className="text-[clamp(18px,1.4vw,26px)] font-medium" />
      <p className="max-w-[34em] text-[clamp(15px,1.05vw,19px)] leading-[1.45] text-ink-secondary">
        {LIFE}
      </p>
    </section>
  );
}

/** F: one statement, two tones: role white, life grey, run together. */
function F() {
  return (
    <section className="flex flex-col gap-[max(40px,4vw)]">
      <Hello />
      <p className={`max-w-[26em] ${LEAD}`}>
        {ROLE} <span className="text-ink-secondary">{LIFE}</span>
      </p>
      <Links className={`${LEAD} font-semibold`} />
    </section>
  );
}

/** G: editorial grid. Small grey labels in a quarter column. */
function G() {
  const row =
    "grid gap-[0.6em] border-t border-ink/15 pt-[max(14px,1.2vw)] md:grid-cols-4 md:gap-x-[max(16px,1.6vw)]";
  const label = "text-[14px] font-medium text-ink-label";
  return (
    <section className="flex flex-col gap-[max(32px,3.2vw)]">
      <Hello />
      <div className="flex flex-col gap-[max(28px,2.6vw)]">
        <div className={row}>
          <span className={label}>Now</span>
          <p className={`max-w-[24em] md:col-span-3 ${LEAD}`}>{ROLE}</p>
        </div>
        <div className={row}>
          <span className={label}>Contact</span>
          <Links className={`md:col-span-3 ${LEAD} font-semibold`} />
        </div>
        <div className={row}>
          <span className={label}>Off screen</span>
          <p
            className={`max-w-[24em] text-ink-secondary md:col-span-3 ${LEAD}`}
          >
            {LIFE}
          </p>
        </div>
      </div>
    </section>
  );
}

/** H: Hello! and the role as one headline block; life as a quiet aside. */
function H() {
  return (
    <section className="grid gap-[max(40px,4vw)] md:grid-cols-[1fr_minmax(0,22em)] md:items-end md:gap-x-[max(32px,4vw)]">
      <div className="flex flex-col gap-[max(20px,2vw)]">
        <Hello />
        <p className="max-w-[16em] text-[clamp(26px,2.9vw,56px)] leading-[1.05] font-semibold tracking-[-0.035em]">
          {ROLE}
        </p>
        <Links className="text-[clamp(18px,1.4vw,26px)] font-medium" />
      </div>
      <p className="text-[clamp(15px,1.05vw,19px)] leading-[1.45] text-ink-secondary">
        {LIFE}
      </p>
    </section>
  );
}

/** I: the home intro's voice: Big Shoulders, two-tone, sentence case. */
function I() {
  return (
    <section className="flex flex-col gap-[max(36px,3.6vw)]">
      <Hello />
      <p className="max-w-[20em] font-headline text-[clamp(32px,4.2vw,80px)] leading-[0.98] font-extrabold">
        I’m looking for a design engineer role on a brand or product team
        starting in early 2027.{" "}
        <span className="text-ink-secondary">
          If that sounds like your team, I’d love to chat.
        </span>
      </p>
      <Links className="text-[clamp(18px,1.4vw,26px)] font-medium" />
      <p className="max-w-[34em] text-[clamp(15px,1.05vw,19px)] leading-[1.45] text-ink-secondary">
        {LIFE}
      </p>
    </section>
  );
}

/** J: centered and calm, like a letter. */
function J() {
  return (
    <section className="mx-auto flex max-w-[40em] flex-col items-center gap-[max(32px,3.2vw)] pt-[max(20px,3vw)] text-center">
      <Hello />
      <p className={`max-w-[22em] ${LEAD}`}>{ROLE}</p>
      <Links className={`justify-center ${LEAD} font-semibold`} />
      <p className="max-w-[30em] text-[clamp(15px,1.05vw,19px)] leading-[1.45] text-ink-secondary">
        {LIFE}
      </p>
    </section>
  );
}

/** K: the email is the headline: the one thing to do here. */
function K() {
  return (
    <section className="flex flex-col gap-[max(28px,2.8vw)]">
      <Hello />
      <p className={`max-w-[24em] ${LEAD}`}>{ROLE}</p>
      <a className="w-fit font-headline text-[clamp(34px,5.6vw,108px)] leading-[0.95] font-extrabold break-all underline decoration-[0.06em] underline-offset-[0.12em] hover:decoration-transparent">
        bholland655@gmail.com
      </a>
      <a
        className={`w-fit underline decoration-from-font underline-offset-[0.15em] ${LEAD}`}
      >
        LinkedIn
      </a>
      <p className="mt-[max(16px,2vw)] max-w-[34em] text-[clamp(15px,1.05vw,19px)] leading-[1.45] text-ink-secondary">
        {LIFE}
      </p>
    </section>
  );
}

/** L: Hello! runs straight into the role line as one big paragraph. */
function L() {
  return (
    <section className="flex flex-col gap-[max(36px,3.6vw)] pt-[max(12px,1.2vw)]">
      <h1 className="max-w-[17em] text-[clamp(30px,3.8vw,72px)] leading-[1.04] font-semibold tracking-[-0.035em]">
        <span className="font-headline text-[1.25em] leading-[0.8] font-extrabold tracking-normal">
          Hello!
        </span>{" "}
        {ROLE}
      </h1>
      <div className="grid gap-[max(20px,2vw)] md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-x-[max(32px,4vw)]">
        <Links className="flex-col text-[clamp(18px,1.4vw,26px)] font-medium" />
        <p className="max-w-[34em] text-[clamp(15px,1.05vw,19px)] leading-[1.45] text-ink-secondary">
          {LIFE}
        </p>
      </div>
    </section>
  );
}

/** M: F with the role and life lines as separate paragraphs (Ben 11:02 PM). */
function M() {
  return (
    <section className="flex flex-col gap-[max(40px,4vw)]">
      <Hello />
      <div className={`flex max-w-[26em] flex-col gap-[0.9em] ${LEAD}`}>
        <p>{ROLE}</p>
        <p className="text-ink-secondary">{LIFE}</p>
      </div>
      <Links className={`${LEAD} font-semibold`} />
    </section>
  );
}
