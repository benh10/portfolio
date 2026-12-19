"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import type { Hoops, Ring, ShotMode, Stroke } from "./engine";
import { BIRD_CREDITS } from "./birdCredits";
import { SCENE_NAMES, sceneForNow, type SceneName } from "./scenes";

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
const NUX_KEY = "bh-hoops-nux";
const SHOT_KEY = "bh-hoops-shot";
// Ben, Dec 18: trial shooting styles on desktop, picked with ?shotlab
const SHOT_MODES: { id: ShotMode; label: string; hint: string }[] = [
  { id: "hold", label: "Hold", hint: "Hold to jump, let go at the top" },
  {
    id: "dip",
    label: "Dip & push",
    hint: "Press, pull down a little, then push straight up",
  },
  {
    id: "lane",
    label: "Lane",
    hint: "Hold and slide straight up the line to release",
  },
  { id: "swipe", label: "Swipe", hint: "One quick, straight swipe up" },
];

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
  // Ben, Dec 17: music doesn't start by itself, but one press starts it:
  // the Play music button, the speaker on the court, or M. It's our own
  // lo-fi mix (music.ts), playing from the speaker on the court.
  const [musicOn, setMusicOn] = useState(false);
  const [song, setSong] = useState<{ title: string; artist: string } | null>(
    null,
  );
  const speakerTag = useRef<HTMLDivElement>(null);
  const musicToggle = useRef<(() => void) | null>(() =>
    game.current?.toggleMusic(),
  );
  useEffect(() => {
    // M plays or pauses the music; R starts the game over
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === "m") musicToggle.current?.();
      else if (k === "r") {
        game.current?.reset();
        setMade(0);
        setShots(0);
        setStreak(0);
        setCall(null);
        setRing(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  // Ben, Dec 17: notice when someone seems stuck trying to get out, and
  // show them the way. Signals inside a few seconds: the pointer heading for
  // the top edge or corners again and again, a fast shake, keys people try
  // when looking for an exit (Backspace, Q, X, W, Tab), or a long while
  // without a single shot. Then a hint points at the close button.
  const [stuck, setStuck] = useState(false);
  const shownStuck = useRef(0);
  const startedRef = useRef(false);
  useEffect(() => {
    if (!loaded || !onClose) return;
    let hits: number[] = [];
    let atTop = false;
    let lastX = 0;
    let lastDir = 0;
    let lastT = 0;
    let hideT = 0;
    const show = () => {
      if (shownStuck.current >= 3) return;
      shownStuck.current++;
      hits = [];
      setStuck(true);
      clearTimeout(hideT);
      hideT = window.setTimeout(() => setStuck(false), 9000);
    };
    const hit = (n = 1) => {
      const now = performance.now();
      hits = hits.filter((t) => now - t < 6000);
      for (let i = 0; i < n; i++) hits.push(now);
      if (hits.length >= 4) show();
    };
    const onMove = (e: PointerEvent) => {
      const top = e.clientY < window.innerHeight * 0.05;
      if (top && !atTop) hit();
      atTop = top;
      // a quick back-and-forth shake
      const now = e.timeStamp;
      const dx = e.clientX - lastX;
      const dt = Math.max(1, now - lastT);
      const dir = Math.sign(dx);
      if (Math.abs(dx) / dt > 3 && dir && lastDir && dir !== lastDir) hit();
      if (dir) lastDir = dir;
      lastX = e.clientX;
      lastT = now;
    };
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (["backspace", "q", "x", "w", "tab", "delete"].includes(k)) hit(2);
    };
    // a minute in with no shot at all: maybe they just want out
    const idle = window.setTimeout(() => {
      if (!startedRef.current) show();
    }, 60000);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(idle);
      clearTimeout(hideT);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("keydown", onKey);
    };
  }, [loaded, onClose]);
  // first visit: a short how-to-play card until the first shot or "Got it"
  const [nux, setNux] = useState(() => stored(NUX_KEY) !== "1");
  const closeNux = () => {
    setNux(false);
    try {
      localStorage.setItem(NUX_KEY, "1");
    } catch {}
    canvasRef.current?.focus({ preventScroll: true });
  };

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
  // the shot lab: only with ?shotlab in the address, desktop only
  const [lab] = useState(
    () =>
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).has("shotlab"),
  );
  const [shotMode, setShotMode] = useState<ShotMode>(() => {
    const m = stored(SHOT_KEY) as ShotMode | null;
    return lab && m && SHOT_MODES.some((x) => x.id === m) ? m : "hold";
  });
  const shotModeRef = useRef(shotMode);
  const [stroke, setStroke] = useState<Stroke | null>(null);
  const [credits, setCredits] = useState(false);
  const pickShot = (m: ShotMode) => {
    setShotMode(m);
    shotModeRef.current = m;
    game.current?.setShotMode(m);
    try {
      localStorage.setItem(SHOT_KEY, m);
    } catch {}
    canvasRef.current?.focus({ preventScroll: true });
  };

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
            startedRef.current = true;
            setStarted(true);
            setNux(false);
            try {
              localStorage.setItem(NUX_KEY, "1");
            } catch {}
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
          onStroke: setStroke,
          onSpeaker: () => musicToggle.current?.(),
          onMusic: (m) => {
            setMusicOn(m.playing);
            setSong({ title: m.title, artist: m.artist });
          },
        },
        {
          muted: mutedRef.current,
          reduceMotion,
          sideView: !touch,
          scene: sceneRef.current,
          speakerTag: speakerTag.current,
          shotMode: shotModeRef.current,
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

  const media = (
    <>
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
    </>
  );
  return (
    // Ben Dec 17: the court fills the screen, with the score and buttons
    // laid over it. Close sits top right; on phones the media controls sit
    // top left and the score bottom left.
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
        className={`absolute inset-0 size-full touch-none transition-opacity duration-500 outline-none select-none motion-reduce:transition-none ${loaded ? "opacity-100" : "opacity-0"}`}
      />
      {!loaded && (
        <p className="absolute inset-0 grid place-items-center text-white/60">
          Warming up…
        </p>
      )}
      {ring && <ShotRings ring={ring} />}
      {stroke && <StrokeTrace stroke={stroke} />}
      {/* the bird recordings are CC BY-SA: their recordists are credited
          here (public/hoops/birds/credits.json) */}
      {loaded && (
        <div className="absolute right-[max(16px,1.4vw)] bottom-[max(16px,1.4vw)] z-10 flex flex-col items-end gap-2 max-sm:bottom-[max(20px,env(safe-area-inset-bottom))]">
          {credits && (
            <div className="max-h-[50dvh] w-[min(320px,80vw)] overflow-y-auto rounded-xl bg-black/70 p-3 text-[12px] leading-snug text-white/85 shadow-xl backdrop-blur-md">
              <p className="mb-2 font-semibold text-white">
                Bird recordings from Wikimedia Commons, edited
              </p>
              <ul className="space-y-1">
                {BIRD_CREDITS.map((c) => (
                  <li key={c.url}>
                    <a
                      href={c.url}
                      target="_blank"
                      rel="noreferrer"
                      className="underline decoration-white/30 underline-offset-2 hover:decoration-white"
                    >
                      {c.species}
                    </a>{" "}
                    by {c.by}, {c.license}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <button
            type="button"
            onClick={() => setCredits((v) => !v)}
            aria-expanded={credits}
            className="cursor-pointer rounded-full bg-black/35 px-2.5 py-1 text-[11px] font-medium text-white/70 backdrop-blur-sm hover:text-white"
          >
            Sound credits
          </button>
        </div>
      )}
      {lab && !touch && loaded && (
        <div className="absolute bottom-[max(16px,1.4vw)] left-1/2 flex -translate-x-1/2 flex-col items-center gap-2">
          <p className="rounded-full bg-black/45 px-3 py-1 text-[13px] font-medium text-white backdrop-blur-md">
            {SHOT_MODES.find((m) => m.id === shotMode)?.hint}
          </p>
          <div
            role="radiogroup"
            aria-label="Shooting style"
            className="flex gap-1 rounded-full bg-black/45 p-1 backdrop-blur-md"
          >
            {SHOT_MODES.map((m, i) => (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={shotMode === m.id}
                onClick={() => pickShot(m.id)}
                className={`h-9 cursor-pointer rounded-full px-3.5 text-[14px] font-semibold ${shotMode === m.id ? "bg-white text-black" : "text-white/80 hover:text-white"}`}
              >
                <span className="mr-1.5 text-[12px] opacity-50">{i + 1}</span>
                {m.label}
              </button>
            ))}
          </div>
        </div>
      )}
      {/* Ben, Dec 17: a hint over the speaker itself; the game moves it
          to sit above the speaker as the view turns */}
      <div
        ref={speakerTag}
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-0 transition-opacity duration-500 ${loaded && !musicOn ? "opacity-100" : "opacity-0"}`}
      >
        <span className="hoops-tag flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-[13px] font-semibold whitespace-nowrap text-white shadow-lg backdrop-blur-md">
          {touch ? (
            "Tap for music"
          ) : (
            <>
              Press
              <kbd className="rounded-md bg-white px-1.5 py-0.5 font-sans text-[12px] font-bold text-black">
                M
              </kbd>
              to play music
            </>
          )}
        </span>
      </div>
      <div className="absolute bottom-[max(16px,1.4vw)] left-[max(16px,1.4vw)] flex items-center gap-1.5 max-sm:top-[max(16px,env(safe-area-inset-top))] max-sm:bottom-auto">
        {/* Ben, Dec 17: on phones all the media controls sit together at
              the top left (light, sound, music); score goes bottom left */}
        <span className="flex gap-1.5 sm:hidden">{media}</span>
        {loaded && (
          <>
            <button
              type="button"
              onClick={() => musicToggle.current?.()}
              aria-pressed={musicOn}
              aria-label={
                musicOn
                  ? `Pause music${song ? `: ${song.title}` : ""}`
                  : "Play music"
              }
              className="flex h-11 max-w-[min(70vw,340px)] max-sm:max-w-[calc(100vw-196px)] cursor-pointer items-center gap-2 rounded-full bg-black/45 pr-3 pl-2 text-left text-[14px] font-semibold text-white shadow-lg backdrop-blur-md"
            >
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-black">
                {musicOn ? <PauseIcon /> : <PlayIcon />}
              </span>
              {song ? (
                <>
                  <span className="min-w-0 leading-tight">
                    <span className="block text-[11px] font-medium text-white/60 uppercase">
                      {musicOn ? "Now playing" : "Paused"}
                    </span>
                    <span className="block truncate">
                      {song.title}
                      <span className="font-medium text-white/60">
                        {" "}
                        · {song.artist}
                      </span>
                    </span>
                  </span>
                  <span
                    className={`hoops-eq ${musicOn ? "" : "hoops-eq-off"}`}
                    aria-hidden="true"
                  >
                    <span />
                    <span />
                    <span />
                  </span>
                </>
              ) : (
                <>
                  Play music
                  <kbd className="rounded-md bg-white/15 px-1.5 py-0.5 font-sans text-[12px] font-medium text-white/75 max-sm:hidden">
                    M
                  </kbd>
                </>
              )}
            </button>
          </>
        )}
      </div>
      {stuck && onClose && (
        <p
          role="status"
          className="hoops-nux pointer-events-none absolute top-[calc(max(16px,1.4vw)+56px)] right-[max(16px,1.4vw)] rounded-xl bg-black/65 sm:whitespace-nowrap px-3 py-2 text-[14px] text-white shadow-xl backdrop-blur-md max-sm:top-[calc(max(16px,env(safe-area-inset-top))+56px)]"
        >
          <span className="max-sm:hidden">
            Want to leave? Press{" "}
            <kbd className="rounded-md bg-white/20 px-1.5 py-0.5 font-sans text-[12px] font-semibold">
              Esc
            </kbd>{" "}
            or click Back to site ↑
          </span>
          <span className="sm:hidden">Want to leave? Tap ✕ above</span>
        </p>
      )}
      {loaded && nux && !started && (
        <HowToPlay touch={touch} onDone={closeNux} />
      )}
      {call && (
        <p
          key={call.n}
          aria-live="polite"
          className="hoops-call pointer-events-none absolute inset-x-0 top-[14%] text-center font-headline text-[clamp(28px,3.6vw,56px)] leading-none font-bold text-white uppercase [text-shadow:0_2px_16px_rgba(0,0,0,0.35)]"
        >
          {call.text}
        </p>
      )}
      <p className="pointer-events-none absolute top-[max(16px,1.4vw)] left-[max(16px,1.4vw)] max-sm:top-auto max-sm:bottom-[max(20px,env(safe-area-inset-bottom))] font-headline text-[clamp(22px,1.9vw,32px)] leading-none font-extrabold text-white uppercase tabular-nums [text-shadow:0_1px_8px_rgba(0,0,0,0.45)]">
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
        <span className="flex gap-2 max-sm:hidden">{media}</span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to the site (Esc)"
            className={`${stuck ? "hoops-exit-pulse" : ""} flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-white pr-2 pl-4 text-[14px] font-semibold text-black max-sm:hidden`}
          >
            <span>Back to site</span>
            <kbd className="rounded-md bg-black/10 px-1.5 py-0.5 font-sans text-[12px] font-medium text-black/70">
              Esc
            </kbd>
            <span className="grid size-7 place-items-center">
              <CloseIcon />
            </span>
          </button>
        )}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className={`${stuck ? "hoops-exit-pulse" : ""} absolute top-[max(16px,env(safe-area-inset-top))] right-[max(16px,1.4vw)] grid size-11 cursor-pointer place-items-center rounded-full bg-white text-black shadow-lg sm:hidden`}
        >
          <CloseIcon />
        </button>
      )}
    </div>
  );
}

/** The GTA-style release cue: a ring on the hoop and one closing in on it. */
/** The mouse stroke for the trial shooting styles, drawn as it happens. */
function StrokeTrace({ stroke }: { stroke: Stroke }) {
  const pts = stroke.pts.map((p) => `${p.x},${p.y}`).join(" ");
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full"
    >
      {stroke.mode === "lane" && (
        <g stroke="white" strokeLinecap="round">
          <line
            x1={stroke.x0}
            y1={stroke.y0}
            x2={stroke.x0}
            y2={stroke.y0 - stroke.lane}
            strokeWidth={22}
            strokeOpacity={0.14}
          />
          <line
            x1={stroke.x0}
            y1={stroke.y0}
            x2={stroke.x0}
            y2={stroke.y0 - stroke.lane}
            strokeWidth={2}
            strokeOpacity={0.6}
            strokeDasharray="2 8"
          />
        </g>
      )}
      <polyline
        points={pts}
        fill="none"
        stroke="white"
        strokeOpacity={0.85}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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

function PlayIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
      <path d="M5 3.2v9.6L12.6 8z" fill="currentColor" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
      <path d="M4.5 3h2.6v10H4.5zM8.9 3h2.6v10H8.9z" fill="currentColor" />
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

/**
 * First-visit card (Ben, Dec 17: "vastly simplify"): one line on shooting,
 * then three big keys: Esc closes, M plays music, R resets.
 */
function HowToPlay({ touch, onDone }: { touch: boolean; onDone: () => void }) {
  const keys: [string, string][] = [
    ["Esc", "Close"],
    ["M", "Music"],
    ["R", "Reset"],
  ];
  return (
    <div
      role="dialog"
      aria-label="How to play"
      className="hoops-nux absolute inset-x-0 bottom-[max(72px,9vh)] mx-auto w-fit max-w-[92vw] rounded-2xl bg-black/55 p-[max(18px,1.4vw)] text-white shadow-2xl backdrop-blur-md max-sm:top-[84px] max-sm:bottom-auto"
    >
      <p className="text-center text-[15px] leading-snug text-white/85">
        {touch
          ? "Flick the ball up at the hoop."
          : "Hold to jump, let go at the top to shoot."}
      </p>
      <div className="mt-4 flex items-end justify-center gap-[max(14px,1.4vw)]">
        {!touch &&
          keys.map(([k, label]) => (
            <div key={k} className="flex flex-col items-center gap-2">
              <kbd className="grid h-16 min-w-16 place-items-center rounded-xl border border-white/25 bg-white/10 px-3 font-headline text-[26px] leading-none font-extrabold text-white uppercase shadow-[inset_0_-4px_0_rgba(0,0,0,0.35)]">
                {k}
              </kbd>
              <span className="text-[13px] text-white/75">{label}</span>
            </div>
          ))}
        <button
          type="button"
          onClick={onDone}
          className="mb-7 shrink-0 cursor-pointer rounded-full bg-white px-5 py-2.5 text-[15px] font-semibold whitespace-nowrap text-black max-sm:mb-0"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
