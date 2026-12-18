"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import type { Hoops, Ring } from "./engine";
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
  // the Play music button, the speaker on the court, or M. The Spotify
  // player loads hidden so that press plays right away.
  const [radio, setRadio] = useState<"open" | "tucked">("tucked");
  const [musicOn, setMusicOn] = useState(false);
  // Ben Dec 18: a hint above the speaker on the court, "Press M to play",
  // moved straight on the DOM as the view changes (no re-render per frame)
  const speakerHint = useRef<HTMLParagraphElement>(null);
  // now playing (Ben, Dec 17): the song's title and cover, from Spotify's
  // public oEmbed for the track the player reports
  const [song, setSong] = useState<{
    uri: string;
    title?: string;
    art?: string;
  } | null>(null);
  const trackUri = song?.uri;
  useEffect(() => {
    if (!trackUri) return;
    const id = trackUri.split(":")[2];
    let alive = true;
    fetch(
      `https://open.spotify.com/oembed?url=${encodeURIComponent(`https://open.spotify.com/track/${id}`)}`,
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { title?: string; thumbnail_url?: string } | null) => {
        if (alive && j)
          setSong((t) =>
            t?.uri === trackUri
              ? { ...t, title: j.title, art: j.thumbnail_url }
              : t,
          );
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [trackUri]);
  const musicToggle = useRef<(() => void) | null>(null);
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
          onSpeaker: () => musicToggle.current?.(),
          onSpeakerSpot: (p) => {
            const el = speakerHint.current;
            if (!el) return;
            el.style.visibility = p ? "" : "hidden";
            if (p) el.style.transform = `translate(${p.x}px, ${p.y}px)`;
          },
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
      {loaded && (
        <SpeakerPlayer
          open={radio === "open"}
          muted={muted}
          toggleRef={musicToggle}
          onClose={() => setRadio("tucked")}
          onStuck={() => setRadio("open")}
          onPlaying={(p) => {
            setMusicOn(p);
            game.current?.setMusic(p);
          }}
          onTrack={(uri) => setSong({ uri })}
        />
      )}
      <div className="absolute bottom-[max(16px,1.4vw)] left-[max(16px,1.4vw)] flex items-center gap-1.5 max-sm:top-[max(16px,env(safe-area-inset-top))] max-sm:bottom-auto">
        {/* Ben, Dec 17: on phones all the media controls sit together at
              the top left (light, sound, music); score goes bottom left */}
        <span className="flex gap-1.5 sm:hidden">{media}</span>
        {loaded && radio !== "open" && (
          <>
            <button
              type="button"
              onClick={() => musicToggle.current?.()}
              aria-pressed={musicOn}
              aria-label={
                musicOn
                  ? `Pause music${song?.title ? `: ${song.title}` : ""}`
                  : "Play music"
              }
              className="flex h-11 max-w-[min(70vw,340px)] max-sm:max-w-[calc(100vw-196px)] cursor-pointer items-center gap-2 rounded-full bg-black/45 pr-3 pl-2 text-left text-[14px] font-semibold text-white shadow-lg backdrop-blur-md"
            >
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-black">
                {musicOn ? <PauseIcon /> : <PlayIcon />}
              </span>
              {song ? (
                <>
                  {song.art && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={song.art}
                      alt=""
                      className="size-7 shrink-0 rounded-[5px] object-cover"
                    />
                  )}
                  <span className="min-w-0 leading-tight">
                    <span className="block text-[11px] font-medium text-white/60 uppercase">
                      {musicOn ? "Now playing" : "Paused"}
                    </span>
                    <span className="block truncate">
                      {song.title ?? "Ben\u2019s court playlist"}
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
            {musicOn && (
              <button
                type="button"
                onClick={() => setRadio("open")}
                className="h-11 cursor-pointer rounded-full bg-black/45 px-3 text-[13px] text-white/85 backdrop-blur-md max-sm:hidden"
              >
                Show player
              </button>
            )}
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
      <p
        ref={speakerHint}
        aria-hidden
        style={{ visibility: "hidden" }}
        className={`pointer-events-none absolute top-0 left-0 transition-opacity duration-300 motion-reduce:transition-none ${loaded && !musicOn && !(nux && !started) ? "opacity-100" : "opacity-0"}`}
      >
        <span className="absolute bottom-[12px] left-0 -translate-x-1/2 rounded-full bg-black/55 px-3 py-1.5 text-[13px] whitespace-nowrap text-white shadow-lg backdrop-blur-md">
          {touch ? (
            "Tap to play music"
          ) : (
            <>
              Press{" "}
              <kbd className="rounded-md bg-white/20 px-1.5 py-0.5 font-sans text-[12px] font-semibold">
                M
              </kbd>{" "}
              to play
            </>
          )}
        </span>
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

const PLAYLIST = "4X5uKJV6dNENYaZKtEBdT6"; // Ben's playlist

type SpotifyController = {
  addListener: (
    ev: "ready" | "playback_update",
    cb: (e: { data: { isPaused: boolean; playingURI?: string } }) => void,
  ) => void;
  play: () => void;
  resume: () => void;
  pause: () => void;
  destroy: () => void;
};
type SpotifyIFrameAPI = {
  createController: (
    el: HTMLElement,
    o: { uri: string; width: string; height: number },
    cb: (c: SpotifyController) => void,
  ) => void;
};
declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyIFrameAPI) => void;
  }
}
let spotifyApiPromise: Promise<SpotifyIFrameAPI> | null = null;
/** Spotify's embed iFrame API, loaded once per page. */
function spotifyApi() {
  spotifyApiPromise ??= new Promise<SpotifyIFrameAPI>((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve;
    const s = document.createElement("script");
    s.src = "https://open.spotify.com/embed/iframe-api/v1";
    s.async = true;
    s.onerror = () => {
      spotifyApiPromise = null;
      reject(new Error("spotify api"));
    };
    document.body.appendChild(s);
  });
  return spotifyApiPromise;
}

/**
 * Ben's playlist in Spotify's own player (Spotify plays full songs to
 * visitors signed in to Spotify, 30-second previews to everyone else, and
 * moves on to the next track by itself). It loads hidden when the court
 * opens and waits: `toggleRef` plays or pauses it. If Spotify's player can't be
 * driven (it didn't load, or the browser held the sound back), the card
 * opens so the visitor can press play in it. The game's sound button
 * pauses it.
 */
function SpeakerPlayer({
  open,
  muted,
  toggleRef,
  onClose,
  onStuck,
  onPlaying,
  onTrack,
}: {
  open: boolean;
  muted: boolean;
  toggleRef: { current: (() => void) | null };
  onClose: () => void;
  onStuck: () => void;
  onPlaying: (p: boolean) => void;
  onTrack?: (uri: string) => void;
}) {
  const slot = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  const cbs = useRef({ onPlaying, onStuck, onTrack });
  useEffect(() => {
    cbs.current = { onPlaying, onStuck, onTrack };
  });
  const ctrlRef = useRef<SpotifyController | null>(null);
  const playing = useRef(false);

  useEffect(() => {
    let alive = true;
    let ctrl: SpotifyController | null = null;
    let started = false;
    let lastUri = "";
    let stuckT = 0;
    const stuck = () => {
      if (alive && !playing.current) cbs.current.onStuck();
    };
    // one press: play, or pause if it's playing. Without Spotify's API the
    // card opens with the plain player and its own play button.
    toggleRef.current = () => {
      if (!ctrl) return stuck();
      if (playing.current) return ctrl.pause();
      if (started) ctrl.resume();
      else ctrl.play();
      started = true;
      clearTimeout(stuckT);
      stuckT = window.setTimeout(stuck, 2500);
    };
    // Spotify's API didn't come: the plain player
    const slow = window.setTimeout(() => {
      if (!alive || ctrl) return;
      setFallback(true);
    }, 6000);
    // the plain player can't report its state: a click into it (its play
    // button) is the best signal we get
    const onBlur = () => {
      const f = document.activeElement;
      if (ctrl || !f || !slot.current?.contains(f) || playing.current) return;
      playing.current = true;
      cbs.current.onPlaying(true);
    };
    window.addEventListener("blur", onBlur);
    spotifyApi()
      .then((api) => {
        if (!alive || !slot.current) return;
        const el = document.createElement("div");
        slot.current.appendChild(el);
        api.createController(
          el,
          { uri: `spotify:playlist:${PLAYLIST}`, width: "100%", height: 152 },
          (c) => {
            if (!alive) return c.destroy();
            ctrl = c;
            ctrlRef.current = c;
            clearTimeout(slow);
            c.addListener("playback_update", (e) => {
              const uri = e.data.playingURI;
              if (uri && uri !== lastUri && uri.startsWith("spotify:track:")) {
                lastUri = uri;
                cbs.current.onTrack?.(uri);
              }
              const p = !e.data.isPaused;
              if (p === playing.current) return;
              playing.current = p;
              cbs.current.onPlaying(p);
            });
          },
        );
      })
      .catch(() => {
        if (alive) setFallback(true);
      });
    return () => {
      alive = false;
      clearTimeout(slow);
      clearTimeout(stuckT);
      toggleRef.current = null;
      window.removeEventListener("blur", onBlur);
      cbs.current.onPlaying(false);
      ctrl?.destroy();
      ctrlRef.current = null;
    };
  }, [toggleRef]);

  // the game's sound button pauses the music too
  useEffect(() => {
    if (muted && playing.current) ctrlRef.current?.pause();
  }, [muted]);

  return (
    <div
      aria-hidden={!open}
      className={`absolute bottom-[max(16px,1.4vw)] left-[max(16px,1.4vw)] w-[min(92vw,380px)] rounded-2xl bg-black/55 p-2 shadow-2xl backdrop-blur-md transition-[opacity,translate] duration-300 motion-reduce:transition-none max-sm:bottom-[96px] ${open ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`}
    >
      <div className="flex items-center justify-between px-1 pb-2 text-[13px] text-white/80">
        <span>Ben&rsquo;s court playlist</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Hide the player (music keeps playing)"
          className="grid size-7 cursor-pointer place-items-center rounded-full bg-white/15 text-white"
        >
          <CloseIcon />
        </button>
      </div>
      <div ref={slot} className="overflow-hidden rounded-xl [&_iframe]:block">
        {fallback && (
          <iframe
            title="Ben's playlist on Spotify"
            src={`https://open.spotify.com/embed/playlist/${PLAYLIST}?utm_source=generator&theme=0`}
            width="100%"
            height="152"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          />
        )}
      </div>
    </div>
  );
}
