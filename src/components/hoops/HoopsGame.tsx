"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Hoops: a tiny side-on basketball shootaround drawn on a canvas.
 *
 * Mouse: pull back from the ball and let go (a dotted arc shows the shot).
 * Touch: flick up from the ball toward the hoop.
 * Keyboard: Space or Enter takes a shot for you.
 *
 * Nothing moves until the player shoots. With reduced motion the ball still
 * flies (the player asked for it) but it doesn't spin, the net doesn't sway
 * and the score pop doesn't float.
 */

const BALL = "#ef6a2a";
const SEAM = "#1a1410";
const BEST_KEY = "bh-hoops-best";

type Vec = { x: number; y: number };

type Court = {
  w: number;
  h: number;
  r: number; // ball radius
  floorY: number;
  rimX: number; // rim center
  rimY: number;
  half: number; // rim half-width
  rr: number; // rim end radius
  bbX: number; // backboard face
  bbTop: number;
  bbBot: number;
  g: number;
  vmax: number;
  pull: number; // max slingshot pull
};

function makeCourt(w: number, h: number): Court {
  const r = Math.max(13, Math.min(34, h * 0.05, w * 0.045));
  const half = 2.4 * r;
  const bbX = w - Math.max(18, w * 0.05);
  const rimX = bbX - 0.45 * r - half;
  const floorY = h - Math.max(18, h * 0.06);
  // On a tall phone court the hoop stays within reach: no higher than 0.55x
  // the court width above the floor.
  const rimY = floorY - Math.min(floorY * 0.58, w * 0.55);
  const g = 2.4 * Math.min(h, w * 1.4);
  const c = {
    w,
    h,
    r,
    floorY,
    rimX,
    rimY,
    half,
    rr: 0.2 * r,
    bbX,
    bbTop: rimY - 3.6 * r,
    bbBot: rimY + 0.9 * r,
    g,
    vmax: 0,
    pull: Math.min(h * 0.32, 180),
  };
  // Top speed: a bit more than a clean make from the farthest spot needs.
  const from = { x: r * 2.5, y: floorY - r };
  const far = solveShot(c, from, arcFor(c, from));
  c.vmax = Math.hypot(far.x, far.y) * 1.3 || Math.sqrt(g * (w + h));
  return c;
}

type Ball = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
};

type Shot = {
  live: boolean;
  t: number;
  scored: boolean;
  touchedRim: boolean;
  doneAt: number; // seconds since end, -1 while live
};

/**
 * A good launch angle from (x, y): one that drops the ball into the rim at
 * about 45°, steep enough to clear the front of the rim.
 */
function arcFor(c: Court, from: Vec) {
  const dx = Math.max(1, c.rimX - from.x);
  const dy = from.y - c.rimY;
  return Math.atan(1 + (2 * dy) / dx);
}

/** Velocity for a clean make from (x, y) at launch angle theta. */
function solveShot(c: Court, from: Vec, theta: number): Vec {
  const dx = c.rimX - from.x;
  const dy = from.y - (c.rimY - c.r * 0.2); // up is positive
  const cos = Math.cos(theta);
  const denom = 2 * cos * cos * (dx * Math.tan(theta) - dy);
  const v = denom > 0 ? Math.sqrt((c.g * dx * dx) / denom) : c.vmax;
  return { x: v * cos, y: -v * Math.sin(theta) };
}

function cssVar(el: Element, name: string, fallback: string) {
  const v = getComputedStyle(el).getPropertyValue(name).trim();
  return v || fallback;
}

export function HoopsGame({ autoFocus = false }: { autoFocus?: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [made, setMade] = useState(0);
  const [shots, setShots] = useState(0);
  const [streak, setStreak] = useState(0);
  // Only mounted on the client, once the court opens.
  const [best, setBest] = useState(() => {
    try {
      return Number(localStorage.getItem(BEST_KEY)) || 0;
    } catch {
      return 0;
    }
  });
  const [touch] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(hover: none), (pointer: coarse)").matches,
  );
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const wrap = wrapRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    let court = makeCourt(1, 1);
    const ball: Ball = { x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0 };
    const shot: Shot = {
      live: false,
      t: 0,
      scored: false,
      touchedRim: false,
      doneAt: -1,
    };
    let spawnFrac = 0.25; // spawn x as a fraction of the shooting range
    let drag: {
      id: number;
      kind: "sling" | "flick";
      p: Vec;
      samples: { x: number; y: number; t: number }[];
    } | null = null;
    let netKick = 0; // net sway energy
    let pop: { text: string; t: number } | null = null;
    let raf = 0;
    let last = 0;
    let runStreak = 0;
    let runBest = 0;
    try {
      runBest = Number(localStorage.getItem(BEST_KEY)) || 0;
    } catch {}

    const spawnRange = () => {
      const min = court.r * 2.5;
      const max = Math.max(
        min + 1,
        court.rimX - Math.max(court.w * 0.28, court.r * 7),
      );
      return { min, max };
    };
    const placeBall = () => {
      const { min, max } = spawnRange();
      ball.x = min + (max - min) * spawnFrac;
      ball.y = court.floorY - court.r;
      ball.vx = ball.vy = ball.va = 0;
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      court = makeCourt(rect.width, rect.height);
      if (!shot.live) placeBall();
      draw();
    };

    const launch = (v: Vec) => {
      const s = Math.hypot(v.x, v.y);
      if (s < 120) return; // a nudge, not a shot
      const k = s > court.vmax ? court.vmax / s : 1;
      ball.vx = v.x * k;
      ball.vy = v.y * k;
      ball.va = reduce.matches ? 0 : (-ball.vx / court.r) * 0.6;
      shot.live = true;
      shot.t = 0;
      shot.scored = false;
      shot.touchedRim = false;
      shot.doneAt = -1;
      setStarted(true);
      setShots((n) => n + 1);
      kick();
    };

    // --- physics -----------------------------------------------------------

    const bouncePoint = (px: number, py: number, rad: number, e: number) => {
      const dx = ball.x - px;
      const dy = ball.y - py;
      const d = Math.hypot(dx, dy);
      const min = court.r + rad;
      if (d >= min || d === 0) return false;
      const nx = dx / d;
      const ny = dy / d;
      ball.x = px + nx * min;
      ball.y = py + ny * min;
      const vn = ball.vx * nx + ball.vy * ny;
      if (vn < 0) {
        const tx = -ny;
        const ty = nx;
        const vt = ball.vx * tx + ball.vy * ty;
        ball.vx = tx * vt * 0.92 - nx * vn * e;
        ball.vy = ty * vt * 0.92 - ny * vn * e;
        if (!reduce.matches) ball.va = vt / court.r;
      }
      return true;
    };

    const step = (dt: number) => {
      const c = court;
      const prevY = ball.y;
      ball.vy += c.g * dt;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      ball.a += ball.va * dt;

      // rim ends
      if (bouncePoint(c.rimX - c.half, c.rimY, c.rr, 0.5))
        shot.touchedRim = true;
      if (bouncePoint(c.rimX + c.half, c.rimY, c.rr, 0.5))
        shot.touchedRim = true;

      // backboard (a vertical segment)
      const cy = Math.min(c.bbBot, Math.max(c.bbTop, ball.y));
      bouncePoint(c.bbX, cy, 2, 0.6);

      // floor
      if (ball.y > c.floorY - c.r) {
        ball.y = c.floorY - c.r;
        if (ball.vy > 0) ball.vy = -ball.vy * 0.55;
        ball.vx *= 0.86;
        if (Math.abs(ball.vy) < 60) ball.vy = 0;
        if (!reduce.matches) ball.va = ball.vx / c.r;
      }
      // left wall
      if (ball.x < c.r) {
        ball.x = c.r;
        ball.vx = Math.abs(ball.vx) * 0.6;
      }

      // through the hoop, going down
      if (
        !shot.scored &&
        prevY < c.rimY &&
        ball.y >= c.rimY &&
        ball.vy > 0 &&
        ball.x > c.rimX - c.half + c.rr &&
        ball.x < c.rimX + c.half - c.rr
      ) {
        shot.scored = true;
        netKick = 1;
        runStreak += 1;
        pop = {
          text: shot.touchedRim
            ? runStreak > 2
              ? "On fire"
              : "Bucket"
            : "Swish",
          t: 0,
        };
        setMade((n) => n + 1);
        setStreak(runStreak);
        if (runStreak > runBest) {
          runBest = runStreak;
          setBest(runBest);
          try {
            localStorage.setItem(BEST_KEY, String(runBest));
          } catch {}
        }
      }
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
      last = now;
      if (shot.live) {
        const n = Math.ceil(dt / (1 / 240));
        for (let i = 0; i < n; i++) step(dt / n);
        shot.t += dt;
        const resting =
          ball.vy === 0 &&
          Math.abs(ball.vx) < 25 &&
          ball.y >= court.floorY - court.r - 0.5;
        const gone =
          ball.x > court.w + court.r * 2 || ball.y > court.h + court.r * 2;
        if (shot.doneAt < 0 && (resting || gone || shot.t > 5)) {
          shot.doneAt = 0;
          if (!shot.scored) {
            runStreak = 0;
            setStreak(0);
            pop = {
              text: shot.touchedRim
                ? "So close"
                : pick(["Brick", "Airball", "Nope"]),
              t: 0,
            };
          }
        }
        if (shot.doneAt >= 0) {
          shot.doneAt += dt;
          if (shot.doneAt > 0.6) {
            shot.live = false;
            // after a make, step back (somewhere farther out); after a
            // miss, anywhere
            spawnFrac =
              shot.scored && spawnFrac > 0.15
                ? Math.random() * spawnFrac
                : Math.random();
            placeBall();
          }
        }
      }
      if (netKick > 0) netKick = Math.max(0, netKick - dt * 1.4);
      if (pop) {
        pop.t += dt;
        if (pop.t > 1.1) pop = null;
      }
      draw();
      if (shot.live || netKick > 0 || pop || drag) kick();
      else last = 0;
    };

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    // --- drawing -----------------------------------------------------------

    const draw = () => {
      const c = court;
      const ink = cssVar(canvas, "--color-ink", "#f4f1ea");
      const faint = cssVar(canvas, "--color-ink-tertiary", "#f4f1ea59");
      const hair = cssVar(canvas, "--color-hairline", "#f4f1ea26");
      ctx.clearRect(0, 0, c.w, c.h);

      // floor
      ctx.strokeStyle = hair;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, c.floorY + 0.5);
      ctx.lineTo(c.w, c.floorY + 0.5);
      ctx.stroke();

      // pole + backboard
      ctx.strokeStyle = ink;
      ctx.lineWidth = Math.max(2, c.r * 0.16);
      ctx.beginPath();
      ctx.moveTo(c.bbX, c.bbBot - c.r * 0.6);
      ctx.lineTo(c.bbX + c.r * 0.6, c.bbBot - c.r * 0.6);
      ctx.lineTo(c.bbX + c.r * 0.6, c.floorY);
      ctx.stroke();
      ctx.lineWidth = Math.max(2, c.r * 0.22);
      ctx.beginPath();
      ctx.moveTo(c.bbX, c.bbTop);
      ctx.lineTo(c.bbX, c.bbBot);
      ctx.stroke();
      // the little square, seen side-on as a tick
      ctx.lineWidth = Math.max(1, c.r * 0.08);
      ctx.beginPath();
      ctx.moveTo(c.bbX - c.r * 0.35, c.rimY - c.r * 1.6);
      ctx.lineTo(c.bbX, c.rimY - c.r * 1.6);
      ctx.stroke();

      // aim preview (mouse)
      if (drag && drag.kind === "sling") {
        const v = slingVel(drag.p);
        if (v) {
          ctx.fillStyle = faint;
          let x = ball.x;
          let y = ball.y;
          const vx = v.x;
          let vy = v.y;
          const dt = 1 / 30;
          for (let i = 0; i < 26; i++) {
            vy += c.g * dt;
            x += vx * dt;
            y += vy * dt;
            if (y > c.floorY || x > c.bbX) break;
            if (i % 2 === 1) {
              ctx.beginPath();
              ctx.arc(x, y, Math.max(1.5, c.r * 0.09), 0, Math.PI * 2);
              ctx.fill();
            }
          }
          // the pull band
          ctx.strokeStyle = faint;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(ball.x, ball.y);
          const pv = clampPull(drag.p);
          ctx.lineTo(ball.x + pv.x, ball.y + pv.y);
          ctx.stroke();
        }
      }
      if (drag && drag.kind === "flick" && drag.samples.length > 1) {
        ctx.strokeStyle = faint;
        ctx.lineWidth = Math.max(2, c.r * 0.12);
        ctx.lineCap = "round";
        ctx.beginPath();
        drag.samples.forEach((s, i) =>
          i ? ctx.lineTo(s.x, s.y) : ctx.moveTo(s.x, s.y),
        );
        ctx.stroke();
      }

      drawBall(ctx, ball.x, ball.y, c.r, ball.a);

      // net
      const sway = reduce.matches
        ? 0
        : Math.sin(netKick * 18) * netKick * c.r * 0.35;
      const stretch = reduce.matches ? 0 : netKick * c.r * 0.5;
      const top = c.rimY;
      const bot = c.rimY + c.r * 2.1 + stretch;
      const bl = c.rimX - c.half * 0.55 + sway;
      const br = c.rimX + c.half * 0.55 + sway;
      const tl = c.rimX - c.half;
      const tr = c.rimX + c.half;
      ctx.strokeStyle = faint;
      ctx.lineWidth = 1;
      ctx.beginPath();
      const strands = 5;
      for (let i = 0; i <= strands; i++) {
        const f = i / strands;
        const xt = tl + (tr - tl) * f;
        const xb = bl + (br - bl) * f;
        const xb2 = bl + (br - bl) * Math.min(1, f + 1 / strands);
        ctx.moveTo(xt, top);
        ctx.lineTo(xb, bot);
        if (i < strands) {
          ctx.moveTo(xt, top);
          ctx.lineTo(xb2, bot);
        }
      }
      ctx.moveTo(bl, bot);
      ctx.lineTo(br, bot);
      ctx.stroke();

      // rim, in front of the ball
      ctx.strokeStyle = BALL;
      ctx.lineWidth = Math.max(2.5, c.rr * 1.6);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(c.rimX - c.half, c.rimY);
      ctx.lineTo(c.bbX, c.rimY);
      ctx.stroke();

      if (pop) {
        const p = Math.min(1, pop.t / 1.1);
        const rise = reduce.matches ? 0 : p * c.r * 1.5;
        ctx.globalAlpha = p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3;
        ctx.fillStyle = ink;
        ctx.textAlign = "center";
        ctx.font = `800 ${Math.round(c.r * 1.5)}px ${cssVar(canvas, "--font-headline", "sans-serif")}`;
        ctx.fillText(
          pop.text.toUpperCase(),
          Math.min(c.rimX - c.r, c.w - c.r * 4),
          c.bbTop - c.r * 0.6 - rise,
        );
        ctx.globalAlpha = 1;
      }
    };

    // --- input -------------------------------------------------------------

    const local = (e: PointerEvent): Vec => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const clampPull = (p: Vec): Vec => {
      let x = p.x - ball.x;
      let y = p.y - ball.y;
      const d = Math.hypot(x, y);
      if (d > court.pull) {
        x = (x / d) * court.pull;
        y = (y / d) * court.pull;
      }
      return { x, y };
    };
    const slingVel = (p: Vec): Vec | null => {
      const pv = clampPull(p);
      const d = Math.hypot(pv.x, pv.y);
      if (d < court.r * 0.6) return null;
      const k = court.vmax / court.pull;
      return { x: -pv.x * k, y: -pv.y * k };
    };

    const onDown = (e: PointerEvent) => {
      if (shot.live || drag) return;
      const p = local(e);
      const kind = e.pointerType === "mouse" ? "sling" : "flick";
      // generous grab zone, bigger for fingers
      const reach = court.r * (kind === "flick" ? 4 : 2.6);
      if (Math.hypot(p.x - ball.x, p.y - ball.y) > reach) return;
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, kind, p, samples: [{ ...p, t: e.timeStamp }] };
      kick();
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) {
        const p = local(e);
        canvas.style.cursor =
          !shot.live && Math.hypot(p.x - ball.x, p.y - ball.y) < court.r * 2.6
            ? "grab"
            : "default";
        return;
      }
      drag.p = local(e);
      drag.samples.push({ ...drag.p, t: e.timeStamp });
      while (drag.samples.length > 2 && e.timeStamp - drag.samples[0].t > 120)
        drag.samples.shift();
      canvas.style.cursor = "grabbing";
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      canvas.style.cursor = "default";
      if (e.type === "pointercancel") return draw();
      if (d.kind === "sling") {
        const v = slingVel(local(e));
        if (v) launch(v);
      } else {
        const s = d.samples;
        const a = s[0];
        const b = s[s.length - 1];
        const dt = Math.max(0.016, (b.t - a.t) / 1000);
        // A flick has to go up. Its angle sets the arc (eased halfway toward
        // a good one; too flat clips the rim) and finger speed sets the power
        // around the speed of a clean make at that arc, so a thumb on glass
        // can still hit: within about a third of the right speed goes in.
        const fx = b.x - a.x;
        const fy = b.y - a.y;
        if (fy < 0) {
          const finger = Math.hypot(fx, fy) / dt;
          const arc = arcFor(court, ball);
          const raw = Math.atan2(-fy, Math.max(1, fx));
          const theta = raw + (arc - raw) * 0.5;
          const ideal = solveShot(court, ball, theta);
          const power = Math.min(
            1.15,
            Math.max(0.85, 1 + (finger / (court.h * 2.5) - 1) * 0.12),
          );
          const speed = Math.hypot(ideal.x, ideal.y) * power;
          launch({ x: Math.cos(theta) * speed, y: -Math.sin(theta) * speed });
        }
      }
      draw();
    };

    const onKey = (e: KeyboardEvent) => {
      if ((e.key === " " || e.key === "Enter") && !shot.live) {
        e.preventDefault();
        const v = solveShot(
          court,
          ball,
          arcFor(court, ball) + (Math.random() - 0.5) * 0.12,
        );
        const wobble = 1 + (Math.random() - 0.5) * 0.06;
        launch({ x: v.x * wobble, y: v.y * wobble });
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("keydown", onKey);
    // redraw on theme switch
    const mo = new MutationObserver(() => draw());
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    if (autoFocus) canvas.focus({ preventScroll: true });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("keydown", onKey);
    };
  }, [autoFocus]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-baseline justify-between gap-4 pb-3 font-headline uppercase">
        <p className="text-[clamp(18px,1.6vw,26px)] leading-none font-extrabold tabular-nums">
          {made}/{shots}
          <span className="ml-3 text-ink-tertiary">
            Streak {streak} · Best {best}
          </span>
        </p>
      </div>
      <div ref={wrapRef} className="relative min-h-0 flex-1">
        <canvas
          ref={canvasRef}
          tabIndex={0}
          aria-label="Basketball game. Press Space or Enter to shoot."
          className="absolute inset-0 size-full touch-none outline-none select-none"
        />
        <p
          aria-hidden={started}
          className={`pointer-events-none absolute top-0 left-0 max-w-[16em] text-[clamp(14px,1.1vw,18px)] leading-snug text-ink-secondary transition-opacity motion-reduce:transition-none ${started ? "opacity-0" : "opacity-100"}`}
        >
          {touch
            ? "Flick the ball up at the hoop."
            : "Grab the ball, pull back, let go."}
        </p>
      </div>
    </div>
  );
}

function pick<T>(a: T[]): T {
  return a[Math.floor(Math.random() * a.length)];
}

function drawBall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  a: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.fillStyle = BALL;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = SEAM;
  ctx.lineWidth = Math.max(1, r * 0.07);
  ctx.beginPath();
  ctx.moveTo(-r, 0);
  ctx.lineTo(r, 0);
  ctx.moveTo(0, -r);
  ctx.lineTo(0, r);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-r * 1.25, 0, r * 0.8, -Math.PI / 3.2, Math.PI / 3.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(
    r * 1.25,
    0,
    r * 0.8,
    Math.PI - Math.PI / 3.2,
    Math.PI + Math.PI / 3.2,
  );
  ctx.stroke();
  ctx.restore();
}
