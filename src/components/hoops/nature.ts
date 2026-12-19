/**
 * The meditative soundscape under the game (Ben, Dec 17): nature that
 * follows the light (Corona Heights' own birds, recorded: a busy morning
 * chorus by day, fewer at sunset, the odd late sparrow at twilight; Ben
 * removed the crickets Dec 17), a faint hum from the city below with the odd
 * far-off car or dog, and a soft pentatonic tone on each make that climbs
 * with the streak. All quiet, nothing on an audible loop.
 */
import type { SceneName } from "./scenery";

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
/** Exponential wait with a floor, so events feel random but never crowd. */
const waitMs = (min: number, mean: number) =>
  Math.min(min + -Math.log(1 - Math.random()) * mean, min + mean * 4) * 1000;

type Bird = {
  files: string[];
  /** how often it calls in each light (0 = not then) */
  scenes: Record<SceneName, number>;
  /** peak gain into the bed; clips are normalized to the same peak */
  level: number;
  hp: number;
};
// Birds that live around Corona Heights (Ben, Dec 18), cut from field
// recordings on Wikimedia Commons (credits in public/hoops/birds/credits.json)
const clips = (name: string, n: number) =>
  Array.from({ length: n }, (_, i) => `${name}-${i + 1}.mp3`);
const BIRDS: Bird[] = [
  {
    // white-crowned sparrow: the song of SF's hills, morning to dusk
    files: [
      ...clips("wcsp-1", 3).slice(1),
      ...clips("wcsp-2", 2),
      ...clips("wcsp-3", 2),
    ],
    scenes: { day: 4, sunset: 3, twilight: 1 },
    level: 0.1,
    hp: 900,
  },
  {
    // California towhee: a sharp metallic chink from the brush
    files: [...clips("towhee-1", 3), ...clips("towhee-2", 3)],
    scenes: { day: 3, sunset: 2, twilight: 0 },
    level: 0.08,
    hp: 900,
  },
  {
    // chestnut-backed chickadee chatter
    files: clips("chickadee-1", 2),
    scenes: { day: 2, sunset: 0, twilight: 0 },
    level: 0.064,
    hp: 1200,
  },
  {
    // dark-eyed junco trills
    files: [...clips("junco-1", 3), ...clips("junco-2", 3)],
    scenes: { day: 2, sunset: 1, twilight: 0 },
    level: 0.072,
    hp: 1200,
  },
  {
    // Anna's hummingbird chips
    files: clips("hummingbird-1", 3),
    scenes: { day: 1.5, sunset: 0, twilight: 0 },
    level: 0.06,
    hp: 1500,
  },
  {
    // California scrub-jay, now and then
    files: clips("scrubjay-1", 2),
    scenes: { day: 0.6, sunset: 0.4, twilight: 0 },
    level: 0.076,
    hp: 500,
  },
  {
    // a raven croaking over the hill
    files: clips("raven-1", 3),
    scenes: { day: 0.5, sunset: 1, twilight: 0 },
    level: 0.08,
    hp: 300,
  },
  {
    // a red-tailed hawk, high and far, rarely
    files: clips("hawk-1", 1),
    scenes: { day: 0.3, sunset: 0, twilight: 0 },
    level: 0.06,
    hp: 300,
  },
];

export type Nature = {
  setScene: (s: SceneName) => void;
  make: (streak: number) => void;
  close: () => void;
};

export function createNature(
  c: AudioContext,
  dest: AudioNode,
  verb: AudioNode | null,
  noise: AudioBuffer,
  scene: SceneName,
): Nature {
  let current = scene;
  // the bed (birds, crickets, city) sits under one level; the make tone
  // goes straight out
  const bed = c.createGain();
  bed.gain.value = 2;
  bed.connect(dest);
  const timers: number[] = [];
  const later = (fn: () => void, ms: number) => {
    timers.push(window.setTimeout(fn, ms));
  };

  // distance: far sounds lose their highs and sit in the reverb
  const voice = (pan: number, level: number, cutoff: number, wet = 0.6) => {
    const g = c.createGain();
    g.gain.value = level;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = cutoff;
    const p = c.createStereoPanner();
    p.pan.value = pan;
    g.connect(lp).connect(p).connect(bed);
    if (verb) {
      const w = c.createGain();
      w.gain.value = wet;
      p.connect(w).connect(verb);
    }
    return g;
  };

  // --- birds: real recordings of the birds of Corona Heights -------------
  // Ben, Dec 18: "look up native birds in Corona Heights Park and replace
  // the bird sounds with that". Species from the park's bird records; the
  // recordings are field recordings from Wikimedia Commons (most from
  // xeno-canto), cut into single calls and songs. Credits and licenses:
  // public/hoops/birds/credits.json.
  const cache = new Map<string, Promise<AudioBuffer | null>>();
  const load = (file: string) => {
    let p = cache.get(file);
    if (!p) {
      p = fetch(`/hoops/birds/${file}`)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
        .then((b) => c.decodeAudioData(b))
        .catch(() => null);
      cache.set(file, p);
    }
    return p;
  };
  const sing = (b: Bird) => {
    const file = b.files[Math.floor(Math.random() * b.files.length)];
    void load(file).then((buf) => {
      if (!buf) return;
      const src = c.createBufferSource();
      src.buffer = buf;
      // a touch of pitch spread so a repeat never sounds identical
      src.playbackRate.value = rnd(0.97, 1.03);
      // field recordings carry wind and traffic: keep only the bird
      const hp = c.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = b.hp;
      const far = rnd(0, 1);
      const into = voice(
        rnd(-0.85, 0.85),
        b.level * (1 - far * 0.55),
        9000 - far * 4500,
        0.35 + far * 0.4,
      );
      src.connect(hp).connect(into);
      src.start();
    });
  };
  const pickBird = () => {
    const pool = BIRDS.filter((b) => b.scenes[current] > 0);
    let r = Math.random() * pool.reduce((n, b) => n + b.scenes[current], 0);
    for (const b of pool) if ((r -= b.scenes[current]) <= 0) return b;
    return pool[0];
  };
  // warm the cache for this light's birds
  for (const b of BIRDS) if (b.scenes[current] > 0) b.files.forEach(load);

  // --- the city below ------------------------------------------------------
  const hum = c.createBufferSource();
  hum.buffer = noise;
  hum.loop = true;
  const humLp = c.createBiquadFilter();
  humLp.type = "lowpass";
  humLp.frequency.value = 160;
  humLp.Q.value = 0.4;
  const humLp2 = c.createBiquadFilter();
  humLp2.type = "lowpass";
  humLp2.frequency.value = 260;
  const humG = c.createGain();
  humG.gain.value = 0;
  hum.connect(humLp).connect(humLp2).connect(humG).connect(bed);
  hum.start();
  humG.gain.setTargetAtTime(0.03, c.currentTime, 3);
  const humDrift = () => {
    humG.gain.setTargetAtTime(rnd(0.02, 0.04), c.currentTime, 3);
    humLp.frequency.setTargetAtTime(rnd(120, 200), c.currentTime, 3);
    later(humDrift, rnd(5000, 11000));
  };
  humDrift();

  const farCar = () => {
    // a car passing on a street far below: a slow, low swell that pans
    const s = c.createBufferSource();
    s.buffer = noise;
    s.loop = true;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = rnd(260, 420);
    bp.Q.value = 0.7;
    const env = c.createGain();
    const t = c.currentTime;
    const d = rnd(4, 7);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(rnd(0.012, 0.022), t + d * 0.5);
    env.gain.linearRampToValueAtTime(0, t + d);
    const p = c.createStereoPanner();
    const dir = Math.random() < 0.5 ? -1 : 1;
    p.pan.setValueAtTime(-0.7 * dir, t);
    p.pan.linearRampToValueAtTime(0.7 * dir, t + d);
    s.connect(bp).connect(env).connect(p).connect(bed);
    s.start(t);
    s.stop(t + d + 0.1);
  };
  const farDog = () => {
    const into = voice(rnd(-0.9, 0.9), rnd(0.015, 0.028), 800, 1);
    let t = c.currentTime + 0.05;
    const barks = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < barks; i++) {
      const o = c.createOscillator();
      o.type = "sawtooth";
      const f = rnd(340, 440);
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 0.72, t + 0.24);
      const env = c.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(1, t + 0.03);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      o.connect(env).connect(into);
      o.start(t);
      o.stop(t + 0.3);
      t += rnd(0.8, 1.4);
    }
  };

  // --- schedulers ------------------------------------------------------------
  const birds = () => {
    const b = pickBird();
    if (b) sing(b);
    later(
      birds,
      current === "day"
        ? waitMs(3, 7)
        : current === "sunset"
          ? waitMs(5, 11)
          : waitMs(14, 26),
    );
  };
  later(birds, rnd(1500, 4000));
  const city = () => {
    if (Math.random() < 0.65) farCar();
    else if (current !== "day" || Math.random() < 0.5) farDog();
    later(city, waitMs(18, 30));
  };
  later(city, rnd(8000, 20000));

  // --- the make tone ---------------------------------------------------------
  // D major pentatonic, climbing one step per make in the streak
  const PENTA = [0, 2, 4, 7, 9];
  const ROOT = 293.66; // D4
  const bell = (f: number, t: number, a: number) => {
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(a, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
    const p = c.createStereoPanner();
    p.pan.value = rnd(-0.15, 0.15);
    g.connect(p).connect(dest);
    if (verb) {
      const w = c.createGain();
      w.gain.value = 1.4;
      p.connect(w).connect(verb);
    }
    // a soft struck bowl: the fundamental plus faint upper partials
    for (const [ratio, amp, decay] of [
      [1, 1, 3.2],
      [2.0, 0.18, 1.6],
      [3.01, 0.06, 0.9],
    ] as const) {
      const o = c.createOscillator();
      o.type = "sine";
      o.frequency.value = f * ratio;
      const e = c.createGain();
      e.gain.setValueAtTime(amp, t);
      e.gain.exponentialRampToValueAtTime(0.0001, t + decay);
      o.connect(e).connect(g);
      o.start(t);
      o.stop(t + decay + 0.05);
    }
  };
  const note = (step: number) => {
    const oct = Math.floor(step / PENTA.length);
    const semi = PENTA[step % PENTA.length] + 12 * oct;
    return ROOT * Math.pow(2, semi / 12);
  };

  return {
    setScene: (s) => {
      if (s === current) return;
      current = s;
      for (const b of BIRDS) if (b.scenes[current] > 0) b.files.forEach(load);
    },
    make: (streak) => {
      const t = c.currentTime + 0.12; // just after the swish
      const step = Math.min(Math.max(streak, 1) - 1, 9);
      bell(note(step), t, 0.07);
      // from the third make on, a quiet fifth below rings with it
      if (streak >= 3) bell(note(step) * (2 / 3), t + 0.04, 0.035);
    },
    close: () => {
      for (const id of timers) clearTimeout(id);
    },
  };
}
