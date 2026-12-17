import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { ContactSlide } from "@/components/slides/ContactSlide";

/** Connect layout options for Ben to pick from (Dec 16). Not linked. */
export const metadata: Metadata = {
  title: "Connect options",
  robots: { index: false },
};

export function generateStaticParams() {
  return ["a", "b", "c", "d"].map((v) => ({ v }));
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
