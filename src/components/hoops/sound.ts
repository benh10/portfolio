import { groundHit, boardHit, rimHit, leafRustle } from "./impacts";
import { createNature, type Nature } from "./nature";
import type { SceneName } from "./scenery";
/**
 * Hoops sound effects, synthesized with Web Audio (no sound files, so
 * nothing to license): the throw whoosh, net swish, net rattle, rim clank,
 * backboard thud and court bounce, plus a calm outdoor bed (a soft breeze
 * and leaves stirring now and then). Each is built the way the real sound
 * is made: a swish is many tiny brushes of cord on cord; the ball's impacts
 * are in impacts.ts. The audio context starts on the
 * player's first gesture, as browsers require.
 */
export type HoopsSound = {
  unlock: () => void;
  setMuted: (m: boolean) => void;
  whoosh: (power: number) => void;
  swish: (speed: number) => void;
  rattle: (amount: number) => void;
  rim: (hit: number) => void;
  board: (hit: number) => void;
  bounce: (hit: number) => void;
  /** Birds, gulls or crickets to match the light. */
  setScene: (s: SceneName) => void;
  /** The make tone, climbing with the streak. */
  make: (streak: number) => void;
  /** Music on the speaker: the birds and the city drop back under it. */
  setDuck: (d: boolean) => void;
  /** The audio context, once a tap or key has started it. */
  context: () => AudioContext | null;
  close: () => void;
};

export function createSound(muted: boolean, scene: SceneName): HoopsSound {
  let ctx: AudioContext | null = null;
  let out: GainNode | null = null;
  let verb: ConvolverNode | null = null;
  let noise: AudioBuffer | null = null;
  let isMuted = muted;
  let lastRim = 0;
  let lastRattle = 0;
  let amb: GainNode | null = null;
  let ambWet: GainNode | null = null;
  let nature: Nature | null = null;
  let sceneNow = scene;
  let ducked = false;
  const bedLevel = () => (isMuted ? 0 : ducked ? 0.3 : 1);

  const unlock = () => {
    if (!ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.connect(ctx.destination);
      out = ctx.createGain();
      out.gain.value = 0.8;
      out.connect(comp);
      // white noise, 2 s
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      // outdoors: a soft, open decay (a little bounce off the houses)
      const len = Math.floor(ctx.sampleRate * 1.4);
      const ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const b = ir.getChannelData(ch);
        for (let i = 0; i < len; i++)
          b[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4.5) * 0.5;
      }
      verb = ctx.createConvolver();
      verb.buffer = ir;
      const wet = ctx.createGain();
      wet.gain.value = 0.14;
      verb.connect(wet).connect(comp);
      startAmbience(ctx, comp);
    }
    if (ctx.state === "suspended") void ctx.resume();
  };

  /**
   * A calm, unhurried outdoor bed (Ben, Dec 16: meditative, never on a
   * loop you can hear): a soft breeze whose level and warmth drift by a
   * random walk, so it never repeats, and leaves that stir now and then at
   * random moments, strengths and sides. No foghorn.
   */
  let leafTimer = 0;
  let breezeTimer = 0;
  const startAmbience = (c: AudioContext, dest: AudioNode) => {
    amb = c.createGain();
    amb.gain.value = bedLevel();
    amb.connect(dest);
    // the soundscape's own reverb send, muted along with it
    ambWet = c.createGain();
    ambWet.gain.value = isMuted ? 0 : 1;
    if (verb) ambWet.connect(verb);
    nature = createNature(c, amb, ambWet, noise!, sceneNow);
    // the breeze: pink-ish noise through a gentle low-pass
    const src = c.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    src.loopEnd = noise!.duration * (0.71 + Math.random() * 0.2);
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 420;
    lp.Q.value = 0.3;
    const lp2 = c.createBiquadFilter();
    lp2.type = "lowpass";
    lp2.frequency.value = 900;
    const level = c.createGain();
    level.gain.value = 0;
    src.connect(lp).connect(lp2).connect(level).connect(amb);
    src.start();
    // a random walk: every few seconds glide toward a new level and warmth,
    // with now and then a slow, soft swell
    let l = 0.012;
    const drift = () => {
      if (!ctx) return;
      const now = c.currentTime;
      const swell = Math.random() < 0.18;
      l = Math.min(0.022, Math.max(0.005, l + (Math.random() - 0.5) * 0.008));
      const target = swell ? Math.min(0.03, l * 2) : l;
      const glide = 2.5 + Math.random() * 4;
      level.gain.setTargetAtTime(target, now, glide / 3);
      lp.frequency.setTargetAtTime(
        swell ? 520 + Math.random() * 200 : 280 + Math.random() * 220,
        now,
        glide / 3,
      );
      breezeTimer = window.setTimeout(
        drift,
        glide * 1000 * (0.8 + Math.random() * 0.6),
      );
    };
    drift();
    // leaves: at random moments (mean ~14 s), random strength and side
    const leaves = () => {
      if (!ctx || !amb) return;
      const { data } = leafRustle(c.sampleRate);
      const b = c.createBuffer(2, data[0].length, c.sampleRate);
      b.copyToChannel(data[0] as Float32Array<ArrayBuffer>, 0);
      b.copyToChannel(data[1] as Float32Array<ArrayBuffer>, 1);
      const s = c.createBufferSource();
      s.buffer = b;
      s.playbackRate.value = 0.85 + Math.random() * 0.3;
      const g = c.createGain();
      g.gain.value = 0.15 + Math.random() * 0.35;
      const pan = c.createStereoPanner();
      pan.pan.value = (Math.random() * 2 - 1) * 0.7;
      s.connect(g).connect(pan).connect(amb);
      s.start();
      const wait = 4000 - Math.log(1 - Math.random()) * 10000;
      leafTimer = window.setTimeout(leaves, Math.min(wait, 40000));
    };
    leafTimer = window.setTimeout(leaves, 2000 + Math.random() * 6000);
  };

  const ready = () => (!isMuted && ctx && out && noise ? ctx : null);

  const send = (node: AudioNode, reverb = true) => {
    node.connect(out!);
    if (reverb && verb) node.connect(verb);
  };

  /** One burst of filtered noise. */
  const grain = (
    at: number,
    type: BiquadFilterType,
    freq: number,
    q: number,
    gain: number,
    attack: number,
    decay: number,
    sweepTo?: number,
    reverb = true,
  ) => {
    const c = ready();
    if (!c) return;
    const t = c.currentTime + at;
    const src = c.createBufferSource();
    src.buffer = noise;
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    if (sweepTo)
      f.frequency.exponentialRampToValueAtTime(sweepTo, t + attack + decay);
    f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    src.connect(f).connect(g);
    send(g, reverb);
    src.start(t, Math.random() * 1.5);
    src.stop(t + attack + decay + 0.05);
  };

  const clamp = (v: number) => Math.max(0.05, Math.min(1, v));
  const rnd = (a: number, b: number) => a + Math.random() * (b - a);

  /** Play one of the ball's impacts (see impacts.ts). */
  const impact = (
    make: (sr: number, v: number) => { data: Float32Array; wet: number },
    v: number,
  ) => {
    const c = ready();
    if (!c) return;
    const { data, wet } = make(c.sampleRate, v);
    const b = c.createBuffer(1, data.length, c.sampleRate);
    b.copyToChannel(data as Float32Array<ArrayBuffer>, 0);
    const src = c.createBufferSource();
    src.buffer = b;
    const g = c.createGain();
    src.connect(g).connect(out!);
    if (verb) {
      const w = c.createGain();
      w.gain.value = wet;
      g.connect(w).connect(verb);
    }
    src.start();
  };

  return {
    unlock,
    context: () => ctx,
    setMuted: (m) => {
      isMuted = m;
      if (amb && ctx)
        amb.gain.setTargetAtTime(bedLevel(), ctx.currentTime, 0.2);
      if (ambWet && ctx)
        ambWet.gain.setTargetAtTime(bedLevel(), ctx.currentTime, 0.2);
    },
    setDuck: (d) => {
      ducked = d;
      if (amb && ctx)
        amb.gain.setTargetAtTime(bedLevel(), ctx.currentTime, 0.6);
      if (ambWet && ctx)
        ambWet.gain.setTargetAtTime(bedLevel(), ctx.currentTime, 0.6);
    },
    whoosh: (power) =>
      grain(0, "bandpass", 380, 0.9, 0.1 * clamp(power), 0.07, 0.24, 1400),
    swish: (speed) => {
      const v = clamp(speed);
      const dur = 0.42 + 0.14 * (1 - v);
      // a soft, breathy whoosh as the ball drops through the cords: broad
      // bands of air that swell in and sweep down, no sharp crackle
      grain(0, "bandpass", 1500, 0.45, 0.2 + 0.06 * v, 0.05, dur, 700);
      grain(0.02, "lowpass", 2600, 0.3, 0.12, 0.06, dur * 0.9, 1100);
      grain(0.03, "bandpass", 3600, 0.5, 0.035, 0.07, dur * 0.7, 2000);
      // the cords brushing past: a few soft, wide strokes, not ticks
      const n = 7;
      for (let i = 0; i < n; i++) {
        const t = Math.pow(Math.random(), 1.4) * dur * 0.8;
        grain(
          t,
          "bandpass",
          rnd(1100, 2400),
          rnd(0.7, 1.2),
          rnd(0.03, 0.06) * (1 - t / (dur * 1.2)),
          0.02,
          rnd(0.08, 0.14),
        );
      }
    },
    rattle: (amount) => {
      const c = ready();
      if (!c || c.currentTime - lastRattle < 0.08) return;
      lastRattle = c.currentTime;
      const v = clamp(amount);
      const n = Math.round(6 + 10 * v);
      for (let i = 0; i < n; i++)
        grain(
          Math.random() * 0.18,
          "bandpass",
          rnd(2000, 6000),
          rnd(2, 5),
          0.05 * v,
          0.002,
          rnd(0.01, 0.03),
        );
    },
    rim: (hit) => {
      const c = ready();
      if (!c || c.currentTime - lastRim < 0.05) return;
      lastRim = c.currentTime;
      impact(rimHit, clamp(hit));
    },
    board: (hit) => impact(boardHit, clamp(hit)),
    bounce: (hit) => impact(groundHit, clamp(hit)),
    setScene: (name) => {
      sceneNow = name;
      nature?.setScene(name);
    },
    make: (streak) => {
      if (ready()) nature?.make(streak);
    },
    close: () => {
      nature?.close();
      clearTimeout(breezeTimer);
      clearTimeout(leafTimer);
      void ctx?.close();
      ctx = null;
    },
  };
}
