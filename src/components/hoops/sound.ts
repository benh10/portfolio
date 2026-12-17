import { groundHit, boardHit, rimHit, leafRustle } from "./impacts";
/**
 * Hoops sound effects, synthesized with Web Audio (no sound files, so
 * nothing to license): the throw whoosh, net swish, net rattle, rim clank,
 * backboard thud and court bounce, plus a quiet outdoor bed (leaves rustling now and then over the
 * hill and a far-off foghorn now and then). Each is built the way the real sound is
 * made: a swish is many tiny brushes of cord on cord, a rim is a ringing
 * steel hoop with a few inharmonic modes. The audio context starts on the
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
  close: () => void;
};

export function createSound(muted: boolean): HoopsSound {
  let ctx: AudioContext | null = null;
  let out: GainNode | null = null;
  let verb: ConvolverNode | null = null;
  let noise: AudioBuffer | null = null;
  let isMuted = muted;
  let lastRim = 0;
  let lastRattle = 0;
  let amb: GainNode | null = null;
  let hornTimer = 0;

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
   * Now and then a breath of air through the trees (leaves rustling), and a
   * foghorn somewhere out past the ridge. No constant wind bed (Ben, Dec 16:
   * the wind was annoying).
   */
  let leafTimer = 0;
  const startAmbience = (c: AudioContext, dest: AudioNode) => {
    amb = c.createGain();
    amb.gain.value = isMuted ? 0 : 1;
    amb.connect(dest);
    const leaves = () => {
      if (!ctx || !amb) return;
      const { data } = leafRustle(c.sampleRate);
      const b = c.createBuffer(2, data[0].length, c.sampleRate);
      b.copyToChannel(data[0] as Float32Array<ArrayBuffer>, 0);
      b.copyToChannel(data[1] as Float32Array<ArrayBuffer>, 1);
      const src = c.createBufferSource();
      src.buffer = b;
      const g = c.createGain();
      g.gain.value = 0.5;
      src.connect(g).connect(amb);
      src.start();
      leafTimer = window.setTimeout(leaves, 10000 + Math.random() * 15000);
    };
    leafTimer = window.setTimeout(leaves, 3000 + Math.random() * 4000);
    // foghorn: a low two-tone call, very far away, every half minute or so
    const horn = () => {
      if (!ctx || !amb) return;
      const t = c.currentTime + 0.05;
      const call = (f: number, at: number, dur: number) => {
        const o = c.createOscillator();
        o.type = "sawtooth";
        o.frequency.value = f;
        const f1 = c.createBiquadFilter();
        f1.type = "lowpass";
        f1.frequency.value = 520;
        const g = c.createGain();
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(0.022, at + 0.5);
        g.gain.setValueAtTime(0.022, at + dur - 0.6);
        g.gain.linearRampToValueAtTime(0, at + dur + 0.9);
        o.connect(f1).connect(g).connect(amb!);
        if (verb) g.connect(verb);
        o.start(at);
        o.stop(at + dur + 1);
      };
      call(186, t, 1.6);
      call(148, t + 1.7, 2.2);
      hornTimer = window.setTimeout(horn, 28000 + Math.random() * 24000);
    };
    hornTimer = window.setTimeout(horn, 6000);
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
    setMuted: (m) => {
      isMuted = m;
      if (amb && ctx) amb.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.2);
    },
    whoosh: (power) =>
      grain(0, "bandpass", 380, 0.9, 0.1 * clamp(power), 0.07, 0.24, 1400),
    swish: (speed) => {
      const v = clamp(speed);
      const dur = 0.32 + 0.12 * (1 - v);
      // the body: a soft, airy rush as the ball drops through the cords
      grain(0, "bandpass", 1800, 0.6, 0.16, 0.02, dur, 3800);
      grain(0.01, "highpass", 5200, 0.5, 0.07, 0.015, dur * 0.8);
      // the texture: dozens of tiny cord-on-cord brushes, densest early
      const n = 34;
      for (let i = 0; i < n; i++) {
        const t = Math.pow(Math.random(), 1.7) * dur;
        grain(
          t,
          "bandpass",
          rnd(2400, 7500),
          rnd(1.5, 4),
          rnd(0.05, 0.16) * (1 - t / (dur * 1.3)),
          0.002,
          rnd(0.012, 0.04),
        );
      }
      // the cords snapping back
      grain(dur * 0.85, "bandpass", 3200, 2, 0.06, 0.004, 0.06);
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
    close: () => {
      clearTimeout(hornTimer);
      clearTimeout(leafTimer);
      void ctx?.close();
      ctx = null;
    },
  };
}
