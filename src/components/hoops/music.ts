/**
 * The court's lo-fi mix (Ben, Dec 17: "localize and cross fade the songs").
 * Eight licensed tracks from Pixabay (Pixabay Content License, no
 * attribution required; credits in public/hoops/music/credits.json), played
 * through the game's own audio so they come from the speaker on the court:
 * a 3D panner at the speaker, the listener riding the camera. Two decks
 * crossfade into each other so the mix never stops, and it starts soft and
 * swells in.
 */

export const TRACKS = [
  { file: "01-golden-haze.mp3", title: "Golden Haze", artist: "Coma-Media" },
  { file: "02-barefoot.mp3", title: "Barefoot", artist: "Coma-Media" },
  { file: "03-city-stroll.mp3", title: "City Stroll", artist: "9JackJack8" },
  {
    file: "04-jazzy-coffee-shop.mp3",
    title: "Jazzy Coffee Shop",
    artist: "alex-morgan",
  },
  {
    file: "05-mellow-restaurant.mp3",
    title: "Mellow Restaurant",
    artist: "alex-morgan",
  },
  {
    file: "06-rhythm-rainy-night.mp3",
    title: "Rhythm Rainy Night",
    artist: "alex-morgan",
  },
  {
    file: "07-lofi-hip-hop-sub-clair.mp3",
    title: "Lofi Hip Hop",
    artist: "Sub_Clair",
  },
  {
    file: "08-lofi-hip-hop-zephira.mp3",
    title: "Lofi Hip-Hop",
    artist: "ZephiraMusic",
  },
];

export type MusicState = { playing: boolean; title: string; artist: string };

export type Music = {
  /** Wire into the game's audio (call once the AudioContext exists). */
  attach: (ctx: AudioContext) => void;
  /** Play or pause. Call from a click or key press (browsers need one). */
  toggle: () => void;
  pause: () => void;
  playing: () => boolean;
  /** Where the speaker stands, in meters. */
  at: (x: number, y: number, z: number) => void;
  /** The listener: the camera's position, forward and up. */
  listen: (p: number[], f: number[], u: number[]) => void;
  close: () => void;
};

const LEVEL = 0.85; // into the panner; distance takes it down from there
const SWELL = 4; // s to fade in on play
const XF = 7; // s of crossfade between tracks

export function createMusic(onChange: (s: MusicState) => void): Music {
  let ctx: AudioContext | null = null;
  let bus: GainNode | null = null;
  let panner: PannerNode | null = null;
  const decks = [0, 1].map(() => {
    const el = new Audio();
    el.preload = "none";
    el.crossOrigin = "anonymous";
    return { el, g: null as GainNode | null, i: -1 };
  });
  let cur = 0;
  let idx = Math.floor(Math.random() * TRACKS.length);
  let on = false;
  let fading = false;
  let primed = false;
  let poll = 0;
  let stopT = 0;
  const pos = [0, 0.3, 0];

  const emit = () =>
    onChange({
      playing: on,
      title: TRACKS[idx].title,
      artist: TRACKS[idx].artist,
    });
  const load = (d: (typeof decks)[number], i: number) => {
    if (d.i === i) return;
    d.i = i;
    d.el.src = `/hoops/music/${TRACKS[i].file}`;
    d.el.preload = "auto";
  };
  const next = (i: number) => (i + 1) % TRACKS.length;

  const crossfade = () => {
    if (!ctx || fading) return;
    fading = true;
    const a = decks[cur];
    const b = decks[1 - cur];
    idx = next(idx);
    load(b, idx);
    const t = ctx.currentTime;
    b.g?.gain.cancelScheduledValues(t);
    b.g?.gain.setValueAtTime(0, t);
    b.g?.gain.linearRampToValueAtTime(1, t + XF);
    a.g?.gain.cancelScheduledValues(t);
    a.g?.gain.setValueAtTime(a.g.gain.value, t);
    a.g?.gain.linearRampToValueAtTime(0, t + XF);
    void b.el.play().catch(() => {});
    cur = 1 - cur;
    emit();
    window.setTimeout(
      () => {
        a.el.pause();
        fading = false;
        // have the one after next ready to go
        load(a, next(idx));
      },
      XF * 1000 + 100,
    );
  };

  const tick = () => {
    const el = decks[cur].el;
    if (!on || fading || !el.duration || !isFinite(el.duration)) return;
    if (el.duration - el.currentTime < XF + 0.3) crossfade();
  };

  return {
    attach: (c) => {
      if (ctx) return;
      ctx = c;
      panner = c.createPanner();
      panner.panningModel = "HRTF";
      panner.distanceModel = "inverse";
      panner.refDistance = 2;
      panner.rolloffFactor = 0.8;
      panner.positionX.value = pos[0];
      panner.positionY.value = pos[1];
      panner.positionZ.value = pos[2];
      bus = c.createGain();
      bus.gain.value = 0;
      bus.connect(panner);
      // straight out, past the effects compressor, so ball hits don't pump it
      panner.connect(c.destination);
      for (const d of decks) {
        const src = c.createMediaElementSource(d.el);
        d.g = c.createGain();
        d.g.gain.value = 0;
        src.connect(d.g);
        d.g.connect(bus);
      }
    },
    toggle() {
      if (on) return this.pause();
      if (!ctx || !bus) return;
      on = true;
      clearTimeout(stopT);
      const d = decks[cur];
      load(d, idx);
      const t = ctx.currentTime;
      d.g?.gain.cancelScheduledValues(t);
      d.g?.gain.setValueAtTime(1, t);
      bus.gain.cancelScheduledValues(t);
      bus.gain.setValueAtTime(bus.gain.value, t);
      bus.gain.linearRampToValueAtTime(LEVEL, t + SWELL);
      void d.el.play().catch(() => {
        on = false;
        emit();
      });
      // iOS lets an audio element play only after a tap: start and stop
      // the other deck now, inside this tap, so the crossfade can use it
      if (!primed) {
        primed = true;
        const o = decks[1 - cur];
        load(o, next(idx));
        o.el
          .play()
          .then(() => o.el.pause())
          .catch(() => {});
      }
      clearInterval(poll);
      poll = window.setInterval(tick, 250);
      emit();
    },
    pause: () => {
      if (!on || !ctx || !bus) return;
      on = false;
      const t = ctx.currentTime;
      bus.gain.cancelScheduledValues(t);
      bus.gain.setValueAtTime(bus.gain.value, t);
      bus.gain.linearRampToValueAtTime(0, t + 0.4);
      clearInterval(poll);
      stopT = window.setTimeout(() => {
        for (const d of decks) d.el.pause();
      }, 450);
      emit();
    },
    playing: () => on,
    at: (x, y, z) => {
      pos[0] = x;
      pos[1] = y;
      pos[2] = z;
      if (!panner) return;
      panner.positionX.value = x;
      panner.positionY.value = y;
      panner.positionZ.value = z;
    },
    listen: (p, f, u) => {
      const l = ctx?.listener;
      if (!l) return;
      if (l.positionX) {
        l.positionX.value = p[0];
        l.positionY.value = p[1];
        l.positionZ.value = p[2];
        l.forwardX.value = f[0];
        l.forwardY.value = f[1];
        l.forwardZ.value = f[2];
        l.upX.value = u[0];
        l.upY.value = u[1];
        l.upZ.value = u[2];
      } else {
        l.setPosition(p[0], p[1], p[2]);
        l.setOrientation(f[0], f[1], f[2], u[0], u[1], u[2]);
      }
    },
    close: () => {
      clearInterval(poll);
      clearTimeout(stopT);
      for (const d of decks) {
        d.el.pause();
        d.el.removeAttribute("src");
        d.el.load();
      }
    },
  };
}
