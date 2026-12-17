"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import type { Hoops, Ring } from "./engine";
import { SCENE_NAMES, sceneForNow, type SceneName } from "./scenery";

/**
 * The court: a three.js canvas (the engine and three.js load only once the
 * court opens) with the score, power meter and sound switch laid over it.
 *
 * Phones: flick up from the ball toward the hoop. Desktop: a side view; the
 * mouse's height shapes the arc (a dotted path shows it), hold to swing the
 * power meter, let go to shoot. Space or Enter shoots for you.
 */

const BEST_KEY = "bh-hoops-best";
const MUTE_KEY = "bh-hoops-muted";

function stored(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function HoopsGame({ onClose }: { onClose?: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const game = useRef<Hoops | null>(null);
  const [made, setMade] = useState(0);
  const [shots, setShots] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(() => Number(stored(BEST_KEY)) || 0);
  const [muted, setMuted] = useState(() => stored(MUTE_KEY) === "1");
  const [ring, setRing] = useState<Ring | null>(null);
  const [touch] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(hover: none), (pointer: coarse)").matches,
  );
  const [call, setCall] = useState<{ text: string; n: number } | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [started, setStarted] = useState(false);
  const mutedRef = useRef(muted);

  // Metrics: one "Hoops played" event when the court closes, if any shot
  // was taken (custom events record on Vercel Pro only).
  const tally = useRef({ shots: 0, made: 0 });
  useEffect(
    () => () => {
      const t = tally.current;
      if (t.shots > 0) track("Hoops played", { shots: t.shots, made: t.made });
    },
    [],
  );
  // day, sunset or twilight, by the visitor's own clock; the button cycles
  const [scene, setScene] = useState<SceneName>(() => sceneForNow());
  const sceneRef = useRef(scene);

  useEffect(() => {
    let alive = true;
    const canvas = canvasRef.current!;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let bestNow = Number(stored(BEST_KEY)) || 0;
    import("./engine").then(({ createHoops }) => {
      if (!alive) return;
      game.current = createHoops(
        canvas,
        {
          onShot: () => {
            setStarted(true);
            setShots((n) => n + 1);
            tally.current.shots += 1;
          },
          onResult: ({ made, kind, streak }) => {
            setStreak(streak);
            setCall((c) => ({ text: kind, n: (c?.n ?? 0) + 1 }));
            if (!made) return;
            setMade((n) => n + 1);
            tally.current.made += 1;
            if (streak > bestNow) {
              bestNow = streak;
              setBest(streak);
              try {
                localStorage.setItem(BEST_KEY, String(streak));
              } catch {}
            }
          },
          onRing: setRing,
        },
        {
          muted: mutedRef.current,
          reduceMotion,
          sideView: !touch,
          scene: sceneRef.current,
        },
      );
      game.current.ready.then(() => {
        if (!alive) return;
        setLoaded(true);
        canvas.focus({ preventScroll: true });
      });
    });
    return () => {
      alive = false;
      game.current?.destroy();
      game.current = null;
    };
  }, [touch]);

  const nextScene = () => {
    const n =
      SCENE_NAMES[
        (SCENE_NAMES.indexOf(sceneRef.current) + 1) % SCENE_NAMES.length
      ];
    sceneRef.current = n;
    setScene(n);
    game.current?.setScene(n);
  };
  const toggleMute = () => {
    const m = !muted;
    setMuted(m);
    mutedRef.current = m;
    game.current?.setMuted(m);
    try {
      localStorage.setItem(MUTE_KEY, m ? "1" : "0");
    } catch {}
  };

  return (
    // Ben Dec 17: the court fills the screen, with the score and buttons
    // laid over it. Close sits top right on desktop, bottom center on phones.
    <div className="relative size-full overflow-hidden bg-black">
      <canvas
        ref={canvasRef}
        tabIndex={0}
        aria-label="Basketball game. Flick the ball up at the hoop, or press Space or Enter to shoot."
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            game.current?.shoot();
          }
        }}
        className="absolute inset-0 size-full touch-none outline-none select-none"
      />
      {!loaded && (
        <p className="absolute inset-0 grid place-items-center text-white/60">
          Warming up…
        </p>
      )}
      {ring && <ShotRings ring={ring} />}
      <p
        className={`pointer-events-none absolute top-[calc(max(16px,1.4vw)+2.6em)] left-[max(16px,1.4vw)] max-w-[15em] text-[clamp(14px,1.1vw,18px)] leading-snug text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.45)] transition-opacity motion-reduce:transition-none ${started ? "opacity-0" : "opacity-100"}`}
      >
        {touch
          ? "Flick the ball up at the hoop."
          : "Hold to shoot. Let go as the rings meet."}
      </p>
      {/* Ben's note on the setting */}
      <p className="pointer-events-none absolute bottom-[max(16px,1.4vw)] left-[max(16px,1.4vw)] max-w-[22em] max-sm:bottom-[88px] max-sm:max-w-[60%] text-[clamp(12px,0.9vw,14px)] leading-snug text-white/85 [text-shadow:0_1px_6px_rgba(0,0,0,0.5)]">
        This is the States St basketball court in San Francisco, which is
        lovely.
      </p>
      {call && (
        <p
          key={call.n}
          aria-live="polite"
          className="hoops-call pointer-events-none absolute inset-x-0 top-[14%] text-center font-headline text-[clamp(28px,3.6vw,56px)] leading-none font-bold text-white uppercase [text-shadow:0_2px_16px_rgba(0,0,0,0.35)]"
        >
          {call.text}
        </p>
      )}
      <p className="pointer-events-none absolute top-[max(16px,1.4vw)] left-[max(16px,1.4vw)] font-headline text-[clamp(22px,1.9vw,32px)] leading-none font-extrabold text-white uppercase tabular-nums [text-shadow:0_1px_8px_rgba(0,0,0,0.45)]">
        {made}/{shots}
        <span className="ml-3 text-white/70">
          Streak {streak} · Best {best}
        </span>
        {/* focus: makes in a row widen the release window */}
        <span
          aria-hidden="true"
          className="mt-2 block h-1 w-[7.5em] overflow-hidden rounded-full bg-white/25"
        >
          <span
            className="block h-full rounded-full bg-[#7ee0a0] transition-[width] duration-300"
            style={{ width: `${(Math.min(streak, 5) / 5) * 100}%` }}
          />
        </span>
      </p>
      <div className="absolute top-[max(16px,1.4vw)] right-[max(16px,1.4vw)] flex gap-2">
        <button
          type="button"
          onClick={nextScene}
          aria-label={`Light: ${scene}. Change the time of day`}
          title="Change the time of day"
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-black/35 text-white backdrop-blur-sm"
        >
          <SceneIcon scene={scene} />
        </button>
        <button
          type="button"
          onClick={toggleMute}
          aria-pressed={!muted}
          aria-label={muted ? "Sound off" : "Sound on"}
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-black/35 text-white backdrop-blur-sm"
        >
          <SpeakerIcon muted={muted} />
        </button>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-white text-black max-sm:hidden"
          >
            <CloseIcon />
          </button>
        )}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute bottom-[max(20px,env(safe-area-inset-bottom))] left-1/2 grid size-14 -translate-x-1/2 cursor-pointer place-items-center rounded-full bg-white text-black shadow-lg sm:hidden"
        >
          <CloseIcon />
        </button>
      )}
    </div>
  );
}

/** The GTA-style release cue: a ring on the hoop and one closing in on it. */
function ShotRings({ ring }: { ring: Ring }) {
  const color =
    ring.state === "good"
      ? "#7ee0a0"
      : ring.state === "charging"
        ? "#ffffff"
        : "#ff8a6a";
  const near =
    ring.state === "charging" &&
    Math.abs(ring.outer - ring.inner) < ring.inner * 0.12;
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
    >
      <circle
        cx={ring.x}
        cy={ring.y}
        r={ring.inner}
        fill="none"
        stroke={near ? "#7ee0a0" : color}
        strokeOpacity={0.9}
        strokeWidth={3}
      />
      <circle
        cx={ring.x}
        cy={ring.y}
        r={ring.outer}
        fill="none"
        stroke={color}
        strokeOpacity={ring.state === "charging" ? 0.75 : 0.95}
        strokeWidth={ring.state === "charging" ? 2 : 4}
      />
    </svg>
  );
}

function SceneIcon({ scene }: { scene: SceneName }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className="size-[18px]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {scene === "day" && (
        <>
          <circle cx="10" cy="10" r="3.6" />
          <path d="M10 2.2v2M10 15.8v2M2.2 10h2M15.8 10h2M4.5 4.5l1.4 1.4M14.1 14.1l1.4 1.4M4.5 15.5l1.4-1.4M14.1 5.9l1.4-1.4" />
        </>
      )}
      {scene === "sunset" && (
        <>
          <path d="M5.5 13.5a4.5 4.5 0 0 1 9 0" />
          <path d="M2.5 13.5h15M5 16.5h10M10 4v3M4.2 7.2l1.5 1.5M15.8 7.2l-1.5 1.5" />
        </>
      )}
      {scene === "twilight" && (
        <path d="M15.5 12.6A6.5 6.5 0 0 1 7.4 4.5a6.5 6.5 0 1 0 8.1 8.1Z" />
      )}
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-4"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d="M3 3l10 10M13 3 3 13" />
    </svg>
  );
}

function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className="size-[18px]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 8h3l4-3.5v11L6 12H3z" fill="currentColor" />
      {muted ? (
        <path d="M13.5 7.5l4 5M17.5 7.5l-4 5" />
      ) : (
        <path d="M13.5 7a4 4 0 0 1 0 6M15.8 5a7 7 0 0 1 0 10" />
      )}
    </svg>
  );
}
