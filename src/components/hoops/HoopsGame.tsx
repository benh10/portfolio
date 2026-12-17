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
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "m" && e.key !== "M") return;
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      musicToggle.current?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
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
      {loaded && radio !== "open" && (
        <div className="absolute bottom-[max(16px,1.4vw)] left-[max(16px,1.4vw)] flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => musicToggle.current?.()}
            aria-pressed={musicOn}
            aria-label={
              musicOn
                ? `Pause music${song?.title ? `: ${song.title}` : ""}`
                : "Play music"
            }
            className="flex h-11 max-w-[min(70vw,340px)] cursor-pointer items-center gap-2 rounded-full bg-black/45 pr-3 pl-2 text-left text-[14px] font-semibold text-white shadow-lg backdrop-blur-md"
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
        </div>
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
            aria-label="Back to the site (Esc)"
            className="flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-white pr-2 pl-4 text-[14px] font-semibold text-black max-sm:hidden"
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

/** First-visit how-to-play card: three short steps, then out of the way. */
function HowToPlay({ touch, onDone }: { touch: boolean; onDone: () => void }) {
  const steps = touch
    ? [
        ["Drag", "Put your finger on the ball."],
        [
          "Flick",
          "Flick up toward the hoop. Aim left or right with your flick.",
        ],
        ["Streak", "Every make moves you farther back."],
      ]
    : [
        ["Hold", "Press and hold on the court to jump."],
        ["Release", "Let go at the top of your jump, as the ball glints."],
        ["Aim", "After your first shot, the mouse turns you to aim."],
      ];
  return (
    <div
      role="dialog"
      aria-label="How to play"
      className="hoops-nux absolute inset-x-0 bottom-[max(72px,9vh)] mx-auto w-[min(92vw,560px)] rounded-2xl bg-black/55 p-[max(16px,1.3vw)] text-white shadow-2xl backdrop-blur-md max-sm:top-[84px] max-sm:bottom-auto"
    >
      <p className="font-headline text-[clamp(18px,1.5vw,24px)] leading-none font-extrabold uppercase">
        How to play
      </p>
      <ol className="mt-3 grid gap-2.5 sm:grid-cols-3 sm:gap-4">
        {steps.map(([head, body], i) => (
          <li key={head} className="flex gap-2.5 sm:block">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white text-[13px] font-semibold text-black tabular-nums sm:mb-2">
              {i + 1}
            </span>
            <span className="text-[14px] leading-snug">
              <span className="font-semibold">{head}.</span>{" "}
              <span className="text-white/80">{body}</span>
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-[13px] text-white/70">
          {touch
            ? "Tap Play music or the speaker for music."
            : "Arrow keys walk and dribble. M or the speaker plays music. Esc takes you back to the site."}
        </span>
        <button
          type="button"
          onClick={onDone}
          className="cursor-pointer rounded-full bg-white px-4 py-2 text-[14px] font-semibold text-black"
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
