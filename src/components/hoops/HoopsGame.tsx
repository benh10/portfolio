"use client";

import { useEffect, useRef, useState } from "react";
import type { Hoops } from "./engine";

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

export function HoopsGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const game = useRef<Hoops | null>(null);
  const [made, setMade] = useState(0);
  const [shots, setShots] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(() => Number(stored(BEST_KEY)) || 0);
  const [muted, setMuted] = useState(() => stored(MUTE_KEY) === "1");
  const [power, setPower] = useState<number | null>(null);
  const [touch] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(hover: none), (pointer: coarse)").matches,
  );
  const [call, setCall] = useState<{ text: string; n: number } | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [started, setStarted] = useState(false);
  const mutedRef = useRef(muted);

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
          },
          onResult: ({ made, kind, streak }) => {
            setStreak(streak);
            setCall((c) => ({ text: kind, n: (c?.n ?? 0) + 1 }));
            if (!made) return;
            setMade((n) => n + 1);
            if (streak > bestNow) {
              bestNow = streak;
              setBest(streak);
              try {
                localStorage.setItem(BEST_KEY, String(streak));
              } catch {}
            }
          },
          onPower: setPower,
        },
        { muted: mutedRef.current, reduceMotion, sideView: !touch },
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
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-4 pb-3">
        <p className="font-headline text-[clamp(18px,1.6vw,26px)] leading-none font-extrabold uppercase tabular-nums">
          {made}/{shots}
          <span className="ml-3 text-ink-tertiary">
            Streak {streak} · Best {best}
          </span>
        </p>
        <button
          type="button"
          onClick={toggleMute}
          aria-pressed={!muted}
          aria-label={muted ? "Sound off" : "Sound on"}
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-hairline text-ink"
        >
          <SpeakerIcon muted={muted} />
        </button>
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-[4px]">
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
          <p className="absolute inset-0 grid place-items-center text-ink-tertiary">
            Warming up…
          </p>
        )}
        {power !== null && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-4 bottom-4 h-[38%] w-3 overflow-hidden rounded-full border border-hairline"
          >
            <div
              className="absolute inset-x-0 bottom-0 bg-[#ef6a2a]"
              style={{ height: `${power * 100}%` }}
            />
          </div>
        )}
        <p
          className={`pointer-events-none absolute top-3 left-3 max-w-[15em] text-[clamp(14px,1.1vw,18px)] leading-snug text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.45)] transition-opacity motion-reduce:transition-none ${started ? "opacity-0" : "opacity-100"}`}
        >
          {touch
            ? "Flick the ball up at the hoop."
            : "Hold to rise into your shot. Let go at the top."}
        </p>
        {/* Ben's note on the setting */}
        <p className="pointer-events-none absolute bottom-3 left-3 max-w-[22em] max-sm:max-w-[38%] text-[clamp(12px,0.9vw,14px)] leading-snug text-white/85 [text-shadow:0_1px_6px_rgba(0,0,0,0.5)]">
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
      </div>
    </div>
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
