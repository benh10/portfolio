/**
 * The meditative soundscape under the game (Ben, Dec 17): nature that
 * follows the light (sparrows and finches by day, far-off gulls at sunset,
 * crickets at twilight), a faint hum from the city below with the odd
 * far-off car or dog, and a soft pentatonic tone on each make that climbs
 * with the streak. All synthesized, all quiet, nothing on an audible loop.
 */
import type { SceneName } from "./scenery";

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
/** Exponential wait with a floor, so events feel random but never crowd. */
const waitMs = (min: number, mean: number) =>
  Math.min(min + -Math.log(1 - Math.random()) * mean, min + mean * 4) * 1000;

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

  // --- day: sparrows and finches ------------------------------------------
  const chirp = (
    into: AudioNode,
    t: number,
    f0: number,
    f1: number,
    d: number,
    a: number,
  ) => {
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + d);
    // a fast warble, as a syrinx does
    const lfo = c.createOscillator();
    lfo.frequency.value = rnd(40, 90);
    const depth = c.createGain();
    depth.gain.value = f0 * rnd(0.02, 0.06);
    lfo.connect(depth).connect(o.frequency);
    const env = c.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(a, t + d * 0.2);
    env.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(env).connect(into);
    o.start(t);
    lfo.start(t);
    o.stop(t + d + 0.02);
    lfo.stop(t + d + 0.02);
  };
  const songbird = () => {
    const into = voice(rnd(-0.8, 0.8), rnd(0.012, 0.03), rnd(5000, 8000));
    let t = c.currentTime + 0.05;
    const base = rnd(3200, 5200);
    const kind = Math.random();
    const notes = 2 + Math.floor(Math.random() * 6);
    for (let i = 0; i < notes; i++) {
      if (kind < 0.4) {
        // a sparrow's quick repeated chips
        chirp(into, t, base * 1.1, base * 0.8, 0.05, 1);
        t += rnd(0.08, 0.12);
      } else if (kind < 0.75) {
        // a finch's rising and falling twitter
        const up = i % 2 === 0;
        chirp(
          into,
          t,
          up ? base * 0.8 : base * 1.3,
          up ? base * 1.3 : base * 0.9,
          rnd(0.07, 0.12),
          1,
        );
        t += rnd(0.1, 0.16);
      } else {
        // a single clear whistle, sometimes two
        chirp(into, t, base * 0.7, base * 0.62, rnd(0.25, 0.4), 0.8);
        t += rnd(0.45, 0.7);
        if (i > 0) break;
      }
    }
  };

  // --- sunset: gulls far over the hill -------------------------------------
  const gull = () => {
    const into = voice(rnd(-0.9, 0.9), rnd(0.008, 0.016), 2400, 0.9);
    let t = c.currentTime + 0.05;
    const calls = 2 + Math.floor(Math.random() * 3);
    const f = rnd(1000, 1400);
    for (let i = 0; i < calls; i++) {
      const d = i === 0 ? rnd(0.45, 0.6) : rnd(0.18, 0.3);
      const o = c.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(f * 1.15, t);
      o.frequency.linearRampToValueAtTime(f * 1.25, t + d * 0.3);
      o.frequency.exponentialRampToValueAtTime(f * 0.75, t + d);
      const bp = c.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = f * 1.6;
      bp.Q.value = 1.4;
      const env = c.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(1, t + 0.04);
      env.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(bp).connect(env).connect(into);
      o.start(t);
      o.stop(t + d + 0.02);
      t += d + rnd(0.08, 0.2);
    }
  };

  // --- twilight: crickets ----------------------------------------------------
  // each cricket is a looping buffer of chirps at its own pace; the loop
  // lengths differ, so together they never line up the same way twice
  let crickets: { src: AudioBufferSourceNode; g: GainNode }[] = [];
  const cricketBuffer = (pace: number, freq: number) => {
    const len = Math.floor(c.sampleRate * rnd(5.3, 8.7));
    const b = c.createBuffer(1, len, c.sampleRate);
    const d = b.getChannelData(0);
    const sr = c.sampleRate;
    let t = rnd(0, pace);
    while (t < len / sr - 0.2) {
      const pulses = 2 + Math.floor(Math.random() * 3);
      for (let p = 0; p < pulses; p++) {
        const start = Math.floor((t + p * 0.033) * sr);
        const n = Math.floor(0.018 * sr);
        for (let i = 0; i < n && start + i < len; i++) {
          const e = Math.sin((Math.PI * i) / n);
          d[start + i] += Math.sin((2 * Math.PI * freq * i) / sr) * e * e;
        }
      }
      t += pace * rnd(0.85, 1.2);
    }
    return b;
  };
  const startCrickets = () => {
    if (crickets.length) return;
    for (let i = 0; i < 3; i++) {
      const src = c.createBufferSource();
      src.buffer = cricketBuffer(rnd(0.45, 0.9), rnd(4200, 4900));
      src.loop = true;
      const g = voice(rnd(-0.8, 0.8), 0, 7000, 0.5);
      src.connect(g);
      src.start(c.currentTime + rnd(0, 2));
      g.gain.setTargetAtTime(
        rnd(0.006, 0.014) * (i === 0 ? 1 : 0.6),
        c.currentTime,
        2,
      );
      crickets.push({ src, g });
    }
  };
  const stopCrickets = () => {
    for (const { src, g } of crickets) {
      g.gain.setTargetAtTime(0, c.currentTime, 1.2);
      src.stop(c.currentTime + 6);
    }
    crickets = [];
  };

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
    const into = voice(rnd(-0.9, 0.9), rnd(0.02, 0.035), 900, 1);
    let t = c.currentTime + 0.05;
    const barks = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < barks; i++) {
      const o = c.createOscillator();
      o.type = "sawtooth";
      const f = rnd(380, 520);
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 0.7, t + 0.14);
      const env = c.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(1, t + 0.015);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      o.connect(env).connect(into);
      o.start(t);
      o.stop(t + 0.2);
      t += rnd(0.3, 0.55);
    }
  };

  // --- schedulers ------------------------------------------------------------
  const birds = () => {
    if (current === "day") songbird();
    else if (current === "sunset") {
      if (Math.random() < 0.6) gull();
      else songbird();
    }
    later(birds, current === "day" ? waitMs(2, 6) : waitMs(6, 14));
  };
  later(birds, rnd(1500, 4000));
  const city = () => {
    if (Math.random() < 0.65) farCar();
    else if (current !== "day" || Math.random() < 0.5) farDog();
    later(city, waitMs(18, 30));
  };
  later(city, rnd(8000, 20000));
  if (current === "twilight") startCrickets();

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
      if (s === "twilight") startCrickets();
      else stopCrickets();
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
      stopCrickets();
    },
  };
}
