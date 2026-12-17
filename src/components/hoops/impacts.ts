/**
 * The ball's impacts, synthesized sample by sample (Ben picked these by ear
 * on Dec 16 from a listening page of options, all built on a deep thud):
 *  - ground: "heavy dribble", a firmly pumped ball on concrete
 *  - board: "boom with a rattle", a heavy board and pole, bolts rattling
 *  - rim: "deep clunk", a thick steel rim muffled by its bracket
 *
 * Physics (Nickerson, "Thump, ring: the sound of a bouncing ball"): contact
 * lasts ~12-19 ms and makes one full cycle of pressure (the thump); the air
 * inside rings near 1 kHz, kept far underneath here. A steel rod hoop rings
 * at its bending modes, ~163, 461, 883, 1428, 2096 Hz.
 *
 * Each call returns a fresh mono buffer (no two hits identical) and the
 * amount of it to send to the reverb.
 */

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

type Out = { data: Float32Array; sr: number };

/** One full cycle of pressure over the contact time. */
function thump(o: Out, amp: number, T: number, at = 0) {
  const n = Math.floor(T * o.sr);
  const s = Math.floor(at * o.sr);
  for (let i = 0; i < n && s + i < o.data.length; i++) {
    const t = i / n;
    o.data[s + i] += amp * Math.sin(2 * Math.PI * t) * Math.sin(Math.PI * t);
  }
}

/** Decaying sine modes: [Hz, amplitude, decay seconds]. */
function modes(o: Out, list: [number, number, number][], at = 0, onset = 6e-4) {
  const s = Math.floor(at * o.sr);
  for (const [f0, a, tau] of list) {
    const w = (2 * Math.PI * f0 * rnd(0.985, 1.015)) / o.sr;
    const ph = Math.random() * 6.28;
    const k = Math.exp(-1 / (tau * o.sr));
    const on = onset * o.sr;
    let e = a;
    for (let i = 0; s + i < o.data.length && e > 1e-5; i++) {
      o.data[s + i] += e * Math.min(1, i / on) * Math.sin(w * i + ph);
      e *= k;
    }
  }
}

/** A burst of band-limited noise (one-pole high- and low-pass). */
function noise(
  o: Out,
  amp: number,
  hp: number,
  lp: number,
  decay: number,
  at = 0,
  attack = 4e-4,
) {
  const s = Math.floor(at * o.sr);
  const n = Math.floor((attack + decay * 6) * o.sr);
  const ah = Math.exp((-2 * Math.PI * hp) / o.sr);
  const al = Math.exp((-2 * Math.PI * lp) / o.sr);
  let x1 = 0;
  let yh = 0;
  let yl = 0;
  for (let i = 0; i < n && s + i < o.data.length; i++) {
    const x = Math.random() * 2 - 1;
    yh = ah * (yh + x - x1);
    x1 = x;
    yl = (1 - al) * yh + al * yl;
    const t = i / o.sr;
    const env = t < attack ? t / attack : Math.exp(-(t - attack) / decay);
    o.data[s + i] += amp * env * yl;
  }
}

/** The deep "dum": the contact pulse, a low body mode and its harmonics. */
function dum(o: Out, v: number, f: number, tau: number, T = 0.016) {
  thump(o, v, T * rnd(0.95, 1.05));
  modes(
    o,
    [
      [f, 0.7 * v, tau],
      [f * 2.02, 0.22 * v, tau * 0.6],
      [f * 3.1, 0.07 * v, tau * 0.4],
    ],
    0,
    0.002,
  );
  noise(o, 0.18 * v, 40, 420, 0.012, 0, 0.001);
}

const out = (sr: number, sec: number): Out => ({
  data: new Float32Array(Math.floor(sr * sec)),
  sr,
});

/**
 * Outdoor dribble on concrete (Ben, Dec 17: "not smacky enough, too much like
 * a drum"): a short, hard contact with a bright rubber slap on top, the
 * body thud cut short, and the ball's ~1 kHz air ring left audible, the
 * "pank" you hear on a park court. Less room, more snap.
 */
export function groundHit(sr: number, v: number) {
  const o = out(sr, 0.6);
  thump(o, v * 0.95, 0.011 * rnd(0.95, 1.05));
  modes(
    o,
    [
      [118, 0.38 * v, 0.026],
      [240, 0.12 * v, 0.018],
    ],
    0,
    0.001,
  );
  // the smack: rubber slapping the slab, broadband and very short
  noise(o, 0.6 * v, 900, 6500, 0.0055, 0, 2e-4);
  noise(o, 0.32 * v, 2600, 9500, 0.0022, 0, 1e-4);
  // the pang: air inside the ball ringing
  modes(o, [
    [1000, 0.1 * v, 0.032],
    [1590, 0.045 * v, 0.022],
    [2150, 0.02 * v, 0.014],
  ]);
  return { data: o.data, wet: 0.45 };
}

/** Boom with a rattle: the thud into a heavy board, then the bolts. */
export function boardHit(sr: number, v: number) {
  const o = out(sr, 1.1);
  dum(o, v * 0.9, 140, 0.04);
  modes(o, [
    [68, 0.5 * v, 0.2],
    [112, 0.28 * v, 0.14],
  ]);
  for (let i = 0; i < 8; i++)
    noise(
      o,
      0.05 * v * rnd(0.3, 1) * (1 - i / 13),
      1200,
      4000,
      rnd(0.002, 0.006),
      rnd(0.02, 0.14),
    );
  return { data: o.data, wet: 1 };
}

const RIM = [163, 461, 883, 1428, 2096];
/**
 * Deep clunk: the thud into thick steel, its ring muffled by the bracket.
 * Ben (Dec 16): quieter and deeper than the first take.
 */
export function rimHit(sr: number, v: number) {
  const o = out(sr, 1.0);
  const q = v * 0.6; // quieter
  dum(o, q * 0.85, 105, 0.045, 0.018);
  modes(
    o,
    RIM.slice(0, 3).map((f, i) => [
      f,
      (0.045 - i * 0.01) * q,
      0.12 / (1 + i * 0.4),
    ]),
  );
  modes(o, [[78, 0.35 * q, 0.09]]);
  return { data: o.data, wet: 0.9 };
}

/**
 * A breath of air through the trees, 2.5-4.5 s: thousands of tiny leaf
 * ticks (band-limited clicks, 2-9 kHz) whose density swells and fades, with
 * a soft airy wash under them. Stereo, the two sides drawn independently.
 */
export function leafRustle(sr: number) {
  const dur = rnd(2.5, 4.5);
  const n = Math.floor(sr * dur);
  const data = [new Float32Array(n), new Float32Array(n)];
  const peak = rnd(0.35, 0.6); // where the gust is strongest
  const swell = (t: number) => {
    const x = t / dur;
    return x < peak
      ? Math.sin(((x / peak) * Math.PI) / 2) ** 2
      : Math.cos((((x - peak) / (1 - peak)) * Math.PI) / 2) ** 2;
  };
  for (const ch of data) {
    const o: Out = { data: ch, sr };
    // the ticks
    const count = Math.floor(dur * rnd(500, 800));
    for (let i = 0; i < count; i++) {
      const t = Math.random() * dur;
      const e = swell(t);
      if (Math.random() > e) continue;
      noise(
        o,
        0.05 * e * rnd(0.2, 1),
        rnd(1800, 3500),
        rnd(6000, 9000),
        rnd(6e-4, 0.0025),
        t,
        2e-4,
      );
    }
    // the wash: soft filtered noise following the same swell
    const ah = Math.exp((-2 * Math.PI * 900) / sr);
    const al = Math.exp((-2 * Math.PI * 5000) / sr);
    let x1 = 0;
    let yh = 0;
    let yl = 0;
    for (let i = 0; i < n; i++) {
      const x = Math.random() * 2 - 1;
      yh = ah * (yh + x - x1);
      x1 = x;
      yl = (1 - al) * yh + al * yl;
      ch[i] += 0.035 * swell(i / sr) * yl;
    }
  }
  return { data };
}
