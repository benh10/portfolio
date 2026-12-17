/**
 * Hoops sound effects, synthesized with Web Audio (no sound files, so
 * nothing to license): the throw whoosh, net swish, net rattle, rim clank,
 * backboard thud and court bounce, plus a quiet outdoor bed (wind over the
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

  /** Wind over the hill, and a foghorn somewhere out past the ridge. */
  const startAmbience = (c: AudioContext, dest: AudioNode) => {
    amb = c.createGain();
    amb.gain.value = isMuted ? 0 : 1;
    amb.connect(dest);
    // wind: looped noise, low-passed, its level and color breathing slowly
    const src = c.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 380;
    lp.Q.value = 0.4;
    const level = c.createGain();
    level.gain.value = 0.035;
    const lfo = c.createOscillator();
    lfo.frequency.value = 0.06;
    const lfoAmt = c.createGain();
    lfoAmt.gain.value = 0.02;
    lfo.connect(lfoAmt).connect(level.gain);
    const lfo2 = c.createOscillator();
    lfo2.frequency.value = 0.037;
    const lfo2Amt = c.createGain();
    lfo2Amt.gain.value = 140;
    lfo2.connect(lfo2Amt).connect(lp.frequency);
    src.connect(lp).connect(level).connect(amb);
    src.start();
    lfo.start();
    lfo2.start();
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

  /** A decaying sine mode. */
  const mode = (
    at: number,
    freq: number,
    gain: number,
    decay: number,
    drop = 1,
  ) => {
    const c = ready();
    if (!c) return;
    const t = c.currentTime + at;
    const o = c.createOscillator();
    o.frequency.setValueAtTime(freq, t);
    if (drop !== 1)
      o.frequency.exponentialRampToValueAtTime(freq * drop, t + decay);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    o.connect(g);
    send(g);
    o.start(t);
    o.stop(t + decay + 0.05);
  };

  const clamp = (v: number) => Math.max(0.05, Math.min(1, v));
  const rnd = (a: number, b: number) => a + Math.random() * (b - a);

  /**
   * A basketball's own impact: a pebbled-rubber click, a dull thump, and the
   * "pang" of the air inside it ringing (the cavity of a 24 cm ball rings
   * near 950 Hz, with a weaker mode above), which is what makes a
   * basketball sound like a basketball.
   */
  /**
   * The ball itself on impact, built from what a real outdoor dribble
   * sounds like: a short, bright rubber slap (pebbled skin on concrete), a
   * quick low "dum" of the shell flexing, and the air inside ringing
   * briefly (a basketball's cavity rings near 2 kHz, with a weaker partner
   * above). Softer hits are duller as well as quieter.
   */
  const ballHit = (v: number) => {
    const f = rnd(0.97, 1.03);
    const tone = 0.55 + 0.45 * v;
    // the slap: a broadband snap, brighter on harder hits
    grain(
      0,
      "bandpass",
      2400 * tone,
      0.6,
      0.32 * v,
      0.0005,
      0.012,
      undefined,
      false,
    );
    grain(0, "lowpass", 900, 0.7, 0.28 * v, 0.0008, 0.022);
    // the shell flexing: a short low thump that drops in pitch
    mode(0, 150 * f, 0.55 * v, 0.07, 0.65);
    mode(0, 310 * f, 0.18 * v, 0.045, 0.85);
    // the air inside: the "pang"
    mode(0.002, 2030 * f, 0.07 * v * tone, 0.09);
    mode(0.002, 2600 * f, 0.03 * v * tone, 0.06);
    mode(0.002, 1180 * f, 0.03 * v, 0.05);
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
      const v = clamp(hit);
      // the ball's side of it, lighter than a bounce
      ballHit(v * 0.6);
      // a solid steel ring on a bracket: a hard, short "clank", not a bell.
      // Bright inharmonic modes that die fast over a duller body.
      const f = rnd(0.97, 1.03);
      grain(
        0,
        "bandpass",
        2600 * f,
        1.2,
        0.22 * v,
        0.0008,
        0.03,
        undefined,
        false,
      );
      mode(0, 1240 * f, 0.16 * v, 0.22);
      mode(0, 1870 * f, 0.09 * v, 0.16);
      mode(0, 2960 * f, 0.07 * v, 0.11);
      mode(0, 4410 * f, 0.04 * v, 0.07);
      mode(0, 455 * f, 0.13 * v, 0.28);
      // the bracket and board shudder
      mode(0, 190, 0.1 * v, 0.12, 0.85);
    },
    board: (hit) => {
      const v = clamp(hit);
      ballHit(v);
      // a glass-and-steel board on an arm: a hard slap with a low, boomy
      // body and a short rattle from the mount
      grain(0, "bandpass", 850, 0.9, 0.34 * v, 0.0015, 0.06);
      mode(0, 78, 0.5 * v, 0.32, 0.92);
      mode(0, 141, 0.22 * v, 0.2, 0.95);
      mode(0, 233, 0.1 * v, 0.12);
      for (let i = 0; i < 5; i++)
        grain(
          0.02 + i * 0.018 + Math.random() * 0.01,
          "bandpass",
          rnd(1800, 3200),
          3,
          0.04 * v,
          0.001,
          0.012,
        );
    },
    bounce: (hit) => {
      const v = clamp(hit);
      ballHit(v);
      // the court slab under it, and the slap coming back off the fence
      // and the houses across the street
      mode(0, 70, 0.22 * v, 0.06, 0.8);
      grain(0.07, "bandpass", 1600, 0.8, 0.05 * v, 0.002, 0.03);
      grain(0.19, "bandpass", 1100, 0.8, 0.025 * v, 0.004, 0.05);
    },
    close: () => {
      clearTimeout(hornTimer);
      void ctx?.close();
      ctx = null;
    },
  };
}
