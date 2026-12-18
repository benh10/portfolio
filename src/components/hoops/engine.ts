import * as THREE from "three";
import { createSound } from "./sound";
import { createMusic, type MusicState } from "./music";
import { createSpeaker } from "./speaker";
import { plantVerge } from "./flora";
import {
  createScenery,
  loadHoop,
  LOOKS,
  SUN_DIR,
  type SceneName,
} from "./scenery";
import { paint, outline, PALETTE } from "./paint";
import { loadGhostHands, lerpPose, POSES } from "./ghostHands";

/**
 * Hoops 3D: a basketball shootaround in three.js, loaded only when the court
 * opens. One hoop seen from behind the ball. Phones flick the ball up at the
 * rim; desktop aims with the mouse and times a swinging power meter. The net
 * is a small cloth simulation, so it whips on a make and rattles off the
 * rim. Units are meters.
 */

export type HoopsEvents = {
  onShot: () => void;
  onResult: (r: { made: boolean; kind: string; streak: number }) => void;
  /** Desktop timing rings around the hoop, in canvas pixels; null hides them. */
  onRing: (r: Ring | null) => void;
  /** The speaker on the court was clicked or tapped. */
  onSpeaker: () => void;
  /** The lo-fi mix started, paused or moved on to the next track. */
  onMusic: (s: MusicState) => void;
  /** Trial shot modes: the mouse stroke so far, for the overlay; null hides it. */
  onStroke?: (s: Stroke | null) => void;
};

/** Desktop shooting, on trial (Ben, Dec 18: "include the motion and keeping
 * your arm straight"). hold = hold and release at the top (the original);
 * dip = pull down, then push straight up; lane = hold to jump and slide up a
 * guide line; swipe = one quick upward swipe. */
export type ShotMode = "hold" | "dip" | "lane" | "swipe";
export type Stroke = {
  mode: ShotMode;
  x0: number;
  y0: number;
  pts: { x: number; y: number }[];
  lane: number;
};

/**
 * The release cue (Ben Dec 17, after GTA 6's hoops): a fixed ring sits on
 * the hoop and a second ring closes in on it while you hold. Let go as they
 * meet. "good" = inside the window (a dead-center release), "early"/"late"
 * otherwise. Makes in a row (focus) widen the window a little.
 */
export type Ring = {
  x: number;
  y: number;
  inner: number;
  outer: number;
  state: "charging" | "good" | "early" | "late";
};

export type Hoops = {
  /** Resolves once the hoop model and scenery have loaded. */
  ready: Promise<void>;
  shoot: () => void;
  /** Start over: streak back to zero, back on the first spot (R key). */
  reset: () => void;
  setMuted: (m: boolean) => void;
  /** Play or pause the lo-fi mix on the speaker (from a click or key). */
  toggleMusic: () => void;
  setShotMode: (m: ShotMode) => void;
  /** Change the light: day, sunset or twilight. */
  setScene: (name: SceneName) => void;
  redraw: () => void;
  destroy: () => void;
};

const BALL_R = 0.12;
const RIM_R = 0.25; // a touch wider than a real rim
const RIM_Y = 3.05;
const RIM_TUBE = 0.011;
const BOARD_Z = -0.42; // backboard face, rim center at z = 0
const BOARD_W = 1.83;
const BOARD_H = 1.07;
const BOARD_BOTTOM = 2.92;
const G = 9.8;

const NET_STRANDS = 16;
const NET_ROWS = 8;
const NET_LEN = 0.44;
const NET_BOTTOM_R = 0.6;

type V3 = THREE.Vector3;
const UP = new THREE.Vector3(0, 1, 0);

/** A soft four-point star for the release glint. */
function starCanvas() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 30);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.18, "rgba(255,250,235,0.85)");
  r.addColorStop(1, "rgba(255,250,235,0)");
  g.fillStyle = r;
  g.beginPath();
  g.moveTo(32, 2);
  g.quadraticCurveTo(35, 29, 62, 32);
  g.quadraticCurveTo(35, 35, 32, 62);
  g.quadraticCurveTo(29, 35, 2, 32);
  g.quadraticCurveTo(29, 29, 32, 2);
  g.fill();
  return c;
}

export function createHoops(
  canvas: HTMLCanvasElement,
  ev: HoopsEvents,
  opts: {
    muted: boolean;
    reduceMotion: boolean;
    sideView: boolean;
    scene: SceneName;
    /** A label that floats over the speaker ("Press M to play"). */
    speakerTag?: HTMLElement | null;
    shotMode?: ShotMode;
  },
): Hoops {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    logarithmicDepthBuffer: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 8000);
  const sound = createSound(opts.muted, opts.scene);

  // --- lights: low golden-hour sun from ahead-right, cool sky fill ----------
  const hemi = new THREE.HemisphereLight(0xc9d2de, 0x6c5a4c, 1.5);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffd2a0, 2.4);
  sun.position.copy(SUN_DIR).multiplyScalar(30);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -14;
  sun.shadow.camera.right = 14;
  sun.shadow.camera.top = 14;
  sun.shadow.camera.bottom = -14;
  sun.shadow.camera.far = 70;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 3;
  scene.add(sun);
  scene.add(sun.target);
  const haze = new THREE.Fog(0xd3d3cb, 120, 1900);
  scene.fog = haze;
  const scenery = createScenery(
    renderer,
    scene,
    opts.scene,
    !opts.reduceMotion,
  );
  // day, sunset or twilight: the loop, the sky and the light on the court
  const light = (name: SceneName) => {
    const l = LOOKS[name];
    hemi.color.set(l.hemi[0]);
    hemi.groundColor.set(l.hemi[1]);
    hemi.intensity = l.hemi[2];
    sun.color.set(l.sun[0]);
    sun.intensity = l.sun[1];
    haze.color.set(l.haze);
  };
  light(opts.scene);

  const grassSway = { value: 0 };

  // --- court: green park asphalt, white lines, a chain-link fence -----------
  const BASE = BOARD_Z - 1.2; // baseline
  const COURT_HALF_W = 7.6;
  const FENCE = { back: BASE - 2.6, side: COURT_HALF_W + 2.2, front: 26 };
  const surface = new THREE.Mesh(
    new THREE.PlaneGeometry(FENCE.side * 2 + 1, FENCE.front - FENCE.back + 1),
    paint("#ffffff", { map: courtTexture() }),
  );
  surface.rotation.x = -Math.PI / 2;
  surface.position.set(0, 0, (FENCE.front + FENCE.back) / 2);
  surface.receiveShadow = true;
  scene.add(surface);

  // painted lines as thin flat ribbons (5 cm), so they hold up close
  const linePaint = paint(PALETTE.cream, {
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const ribbon = (pts: [number, number][], w = 0.1) => {
    const pos: number[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, z0] = pts[i];
      const [x1, z1] = pts[i + 1];
      const l = Math.hypot(x1 - x0, z1 - z0) || 1;
      const nx = (-(z1 - z0) / l) * (w / 2);
      const nz = ((x1 - x0) / l) * (w / 2);
      pos.push(
        x0 - nx,
        0.003,
        z0 - nz,
        x1 - nx,
        0.003,
        z1 - nz,
        x1 + nx,
        0.003,
        z1 + nz,
        x0 - nx,
        0.003,
        z0 - nz,
        x1 + nx,
        0.003,
        z1 + nz,
        x0 + nx,
        0.003,
        z0 + nz,
      );
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, linePaint);
    m.receiveShadow = true;
    scene.add(m);
  };
  const arcAt = (r: number, cz: number, a0: number, a1: number) => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 48; i++) {
      const a = a0 + ((a1 - a0) * i) / 48;
      pts.push([Math.sin(a) * r, cz + Math.cos(a) * r]);
    }
    return pts;
  };
  // the key, painted in a warm clay color with the free-throw circle
  {
    const key = new THREE.Shape();
    key.moveTo(-2.45, BASE);
    key.lineTo(2.45, BASE);
    key.lineTo(2.45, 4.6);
    key.absarc(0, 4.6, 1.8, 0, Math.PI, false);
    key.lineTo(-2.45, 4.6);
    key.lineTo(-2.45, BASE);
    const geo = new THREE.ShapeGeometry(key, 24);
    geo.rotateX(Math.PI / 2);
    const m = new THREE.Mesh(
      geo,
      paint(PALETTE.tan, {
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      }),
    );
    m.position.y = 0.002;
    m.receiveShadow = true;
    scene.add(m);
  }
  // lane, free-throw circle, three-point arc, baseline + sidelines
  ribbon([
    [-2.45, BASE],
    [-2.45, 4.6],
    [2.45, 4.6],
    [2.45, BASE],
  ]);
  ribbon(arcAt(1.8, 4.6, -Math.PI / 2, Math.PI / 2));
  ribbon([[-6.6, BASE], ...arcAt(6.75, 0, -1.33, 1.33), [6.6, BASE]]);
  ribbon([
    [-COURT_HALF_W, 24],
    [-COURT_HALF_W, BASE],
    [COURT_HALF_W, BASE],
    [COURT_HALF_W, 24],
  ]);

  // chain-link fence: posts, a top rail, and see-through mesh
  const fenceH = 3.6;
  const steel = paint(PALETTE.slate);
  const linkTex = chainLinkTexture();
  const fenceRun = (x0: number, z0: number, x1: number, z1: number) => {
    const l = Math.hypot(x1 - x0, z1 - z0);
    const t = linkTex.clone();
    t.repeat.set(l / 0.12, fenceH / 0.12);
    t.needsUpdate = true;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(l, fenceH),
      new THREE.MeshBasicMaterial({
        map: t,
        color: PALETTE.slate,
        opacity: 0.75,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    mesh.position.set((x0 + x1) / 2, fenceH / 2, (z0 + z1) / 2);
    mesh.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
    scene.add(mesh);
    const rail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, l, 8),
      steel,
    );
    rail.rotation.z = Math.PI / 2;
    rail.rotation.y = mesh.rotation.y;
    rail.position.set(mesh.position.x, fenceH, mesh.position.z);
    scene.add(rail);
    const posts = Math.ceil(l / 3);
    for (let i = 0; i <= posts; i++) {
      const f = i / posts;
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, fenceH + 0.05, 10),
        steel,
      );
      post.position.set(x0 + (x1 - x0) * f, fenceH / 2, z0 + (z1 - z0) * f);
      post.castShadow = true;
      scene.add(post);
    }
  };
  // Outside the fence: a flat strip of grass with a footpath along it, then
  // the grass rolls down off the hill, so the court doesn't end in a drop.
  // Nothing stands up out of the ground, so the view stays open.
  {
    const VERGE = 3.4; // grass beyond the fence
    const grass = paint("#ffffff", { map: grassTexture() });
    const flat = new THREE.Mesh(
      new THREE.PlaneGeometry(
        (FENCE.side + VERGE) * 2,
        FENCE.front - FENCE.back + VERGE,
      ),
      grass,
    );
    flat.rotation.x = -Math.PI / 2;
    flat.position.set(0, -0.012, (FENCE.front + FENCE.back - VERGE) / 2);
    flat.receiveShadow = true;
    scene.add(flat);
    // the path: packed sand, 1.1 m wide, a meter and a half past the fence
    const pathMat = paint(PALETTE.sand, {
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    // The verge runs round the fence as a U: up the left side, across the
    // back, down the right. s = meters along it, d = meters out from the
    // fence. The path wanders across the verge rather than running straight.
    const legL = FENCE.front - FENCE.back;
    const legB = FENCE.side * 2;
    const totalS = legL * 2 + legB;
    const vergeAt = (sv: number, d: number, out: THREE.Vector3) => {
      if (sv < legL) return out.set(-FENCE.side - d, 0, FENCE.front - sv);
      if (sv < legL + legB)
        return out.set(-FENCE.side + (sv - legL), 0, FENCE.back - d);
      return out.set(FENCE.side + d, 0, FENCE.back + (sv - legL - legB));
    };
    const pathD = (sv: number) =>
      1.75 + Math.sin(sv * 0.21) * 0.45 + Math.sin(sv * 0.53 + 1.3) * 0.2;
    const pathW = (sv: number) =>
      0.5 + Math.sin(sv * 0.8 + 0.4) * 0.08 + Math.sin(sv * 2.3) * 0.04;
    {
      const pts: number[] = [];
      const a = new THREE.Vector3();
      const b = new THREE.Vector3();
      const c = new THREE.Vector3();
      const d = new THREE.Vector3();
      const STEP = 0.4;
      for (let sv = 0; sv < totalS - STEP; sv += STEP) {
        const s1 = sv + STEP;
        vergeAt(sv, pathD(sv) - pathW(sv), a);
        vergeAt(sv, pathD(sv) + pathW(sv), b);
        vergeAt(s1, pathD(s1) - pathW(s1), c);
        vergeAt(s1, pathD(s1) + pathW(s1), d);
        pts.push(...a.toArray(), ...c.toArray(), ...b.toArray());
        pts.push(...b.toArray(), ...c.toArray(), ...d.toArray());
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      g.computeVertexNormals();
      pathMat.side = THREE.DoubleSide;
      const m = new THREE.Mesh(g, pathMat);
      m.position.y = -0.006;
      m.receiveShadow = true;
      scene.add(m);
    }
    // tall grass in tufts, painted like the hill's foliage (gold where the
    // sun catches it, deep green in shadow), swaying a little in the wind.
    // Kept off the path and away from the fence line.
    {
      const tuftGeo = new THREE.PlaneGeometry(1, 1, 1, 3);
      tuftGeo.translate(0, 0.5, 0);
      const crossed = mergeCross(tuftGeo);
      const tuftMat = new THREE.MeshBasicMaterial({
        map: tuftTexture(),
        alphaTest: 0.45,
        side: THREE.DoubleSide,
      });
      tuftMat.onBeforeCompile = (sh) => {
        sh.uniforms.uSway = grassSway;
        sh.vertexShader = sh.vertexShader
          .replace(
            "#include <common>",
            "#include <common>\nuniform float uSway;",
          )
          .replace(
            "#include <begin_vertex>",
            `#include <begin_vertex>
            #ifdef USE_INSTANCING
            vec4 wp = instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
            #else
            vec4 wp = vec4( 0.0 );
            #endif
            float bend = position.y * position.y;
            transformed.x += sin( uSway * 1.3 + wp.x * 0.7 + wp.z * 0.4 ) * 0.09 * bend;
            transformed.z += cos( uSway * 0.9 + wp.x * 0.5 ) * 0.04 * bend;`,
          );
      };
      // Organic placement: density and height follow slow, overlapping
      // waves (drifts and clumps), the grass thins where it meets the path
      // and the fence, and each tuft gets its own tone, size and lean.
      const spots: THREE.Matrix4[] = [];
      const tints: THREE.Color[] = [];
      const q = new THREE.Quaternion();
      const e = new THREE.Euler();
      const v = new THREE.Vector3();
      const sc = new THREE.Vector3();
      const wave = (sv: number, d: number, k: number) =>
        0.5 +
        0.25 * Math.sin(sv * 0.37 * k + d * 1.3 + k) +
        0.15 * Math.sin(sv * 0.91 * k - d * 2.1 + 2 * k) +
        0.1 * Math.sin(sv * 2.3 * k + d * 3.7);
      const green = new THREE.Color("#cfd9bf");
      const dry = new THREE.Color("#e6d3a6");
      const shade = new THREE.Color("#93a38c");
      const smooth = (a: number, b: number, x: number) => {
        const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
        return t * t * (3 - 2 * t);
      };
      for (let i = 0; i < 9000 && spots.length < 4500; i++) {
        const sv = Math.random() * totalS;
        const d = Math.random() * VERGE;
        const fromPath = Math.abs(d - pathD(sv)) - pathW(sv);
        let p = smooth(0.25, 0.8, wave(sv, d, 1));
        p *= smooth(-0.05, 0.35, fromPath); // a few stray tufts at its edge
        p *= smooth(0.1, 0.6, d);
        if (Math.random() > p) continue;
        const tall = wave(sv + 40, d, 0.7);
        const h = 0.12 + tall * 0.26 + Math.random() * 0.06;
        q.setFromEuler(
          e.set(
            (Math.random() - 0.5) * 0.25,
            Math.random() * Math.PI,
            (Math.random() - 0.5) * 0.25,
          ),
        );
        const w = h * (2.8 + Math.random() * 0.8); // the strip is ~3.3:1
        sc.set(w, h, w);
        vergeAt(sv, d, v).y = -0.02;
        spots.push(new THREE.Matrix4().compose(v, q, sc));
        const t = new THREE.Color().copy(green);
        t.lerp(dry, smooth(0.55, 0.9, wave(sv - 17, d, 0.5)) * 0.8);
        t.lerp(shade, Math.random() * 0.35);
        tints.push(t);
      }
      const tufts = new THREE.InstancedMesh(crossed, tuftMat, spots.length);
      spots.forEach((m, i) => {
        tufts.setMatrixAt(i, m);
        tufts.setColorAt(i, tints[i]);
      });
      tufts.frustumCulled = false;
      scene.add(tufts);
    }
    // the slope down, past the grass's edge
    const fall = (w: number, x: number, z: number, yaw: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 9), grass);
      m.rotation.order = "YXZ";
      m.rotation.y = yaw;
      m.rotation.x = -Math.PI / 2 + 0.5; // tips down and away
      m.translateY(-4.5);
      m.position.x += x;
      m.position.z += z;
      m.position.y -= 0.012;
      scene.add(m);
    };
    const edgeZ = FENCE.back - VERGE;
    const edgeX = FENCE.side + VERGE;
    fall(edgeX * 2, 0, edgeZ, 0);
    fall(FENCE.front - edgeZ, -edgeX, (FENCE.front + edgeZ) / 2, Math.PI / 2);
    fall(FENCE.front - edgeZ, edgeX, (FENCE.front + edgeZ) / 2, -Math.PI / 2);
  }
  fenceRun(-FENCE.side, FENCE.front, -FENCE.side, FENCE.back);
  fenceRun(-FENCE.side, FENCE.back, FENCE.side, FENCE.back);
  fenceRun(FENCE.side, FENCE.back, FENCE.side, FENCE.front);
  // painted trees and shrubs past the path (cards that face you)
  const flora = plantVerge(scene, FENCE, opts.scene);

  // --- hoop: a model built in Blender (gooseneck pole, steel board, rim) ----
  // Physics below uses the same numbers the model was built to.
  const POLE_Z = BOARD_Z - 1.15;
  const hoopReady = loadHoop().then((h) => {
    scene.add(h);
  });

  // --- the speaker: sits on the court left of the post, plays Ben's playlist
  const speaker = createSpeaker();
  speaker.group.position.set(-0.72, speaker.group.position.y, -1.45);
  speaker.group.rotation.y = 0.2;
  scene.add(speaker.group);
  let music = false;
  // the mix plays from the speaker itself (Ben, Dec 17)
  const mix = createMusic((s) => {
    music = s.playing;
    sound.setDuck(s.playing);
    ev.onMusic(s);
    kick();
  });
  mix.at(
    speaker.group.position.x,
    speaker.group.position.y + 0.25,
    speaker.group.position.z,
  );
  const tagAt = new THREE.Vector3(
    speaker.group.position.x,
    speaker.group.position.y + 0.62,
    speaker.group.position.z,
  );
  const tagV = new THREE.Vector3();
  const camF = new THREE.Vector3();
  const camU = new THREE.Vector3();
  const placeTag = () => {
    const el = opts.speakerTag;
    if (!el) return;
    tagV.copy(tagAt).project(camera);
    const vis =
      tagV.z < 1 && Math.abs(tagV.x) < 1.05 && Math.abs(tagV.y) < 1.05;
    el.style.visibility = vis ? "" : "hidden";
    if (!vis) return;
    const x = ((tagV.x + 1) / 2) * canvas.clientWidth;
    const y = ((1 - tagV.y) / 2) * canvas.clientHeight;
    el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
  };
  // first-person ghost hands (desktop), posed like a real jump shot: ball on
  // the shooting hand's finger pads, under and behind it with the wrist
  // cocked, guide hand on the side; at release the arm reaches up toward
  // the rim and the wrist snaps through into the gooseneck, the guide hand
  // comes off sideways, and both hold until the ball lands. See ghostHands.ts.
  let disposed = false;
  let hands: Awaited<ReturnType<typeof loadGhostHands>> | null = null;
  const handsReady = opts.sideView
    ? loadGhostHands()
        .then((h) => {
          if (disposed) return;
          hands = h;
          scene.add(h.right.root, h.left.root);
        })
        .catch(() => {})
    : Promise.resolve();
  const hv = {
    f: new THREE.Vector3(),
    r: new THREE.Vector3(),
    up: new THREE.Vector3(0, 1, 0),
    n: new THREE.Vector3(),
    fing: new THREE.Vector3(),
    at: new THREE.Vector3(),
    c: new THREE.Vector3(),
    shot: new THREE.Vector3(),
  };
  let handsShown = 0;
  let relT = -1;
  const handVec = (x: number, y: number, back: number, out: THREE.Vector3) =>
    out
      .copy(hv.r)
      .multiplyScalar(x)
      .addScaledVector(hv.up, y)
      .addScaledVector(hv.f, -back)
      .normalize();
  const tangentUp = (n: THREE.Vector3, lean: number, out: THREE.Vector3) => {
    out.copy(hv.up).addScaledVector(hv.f, lean);
    return out.addScaledVector(n, -out.dot(n)).normalize();
  };
  const smooth = (x: number) => {
    const t = Math.min(1, Math.max(0, x));
    return t * t * (3 - 2 * t);
  };
  const updateHands = (dt = 0) => {
    if (!hands) return;
    const { right, left } = hands;
    const off = !opts.sideView || touchMode || dribbling;
    if (flying) relT = relT < 0 ? 0 : relT + dt;
    else relT = -1;
    // in while you hold the ball; after the shot, hold the follow-through
    // until the ball has had time to land, then fade
    const want = off ? 0 : flying ? (relT < 0.95 ? 1 : 0) : 1;
    handsShown += (want - handsShown) * Math.min(1, dt / (want ? 0.12 : 0.22));
    if (handsShown < 0.01 && want === 0) {
      right.setOpacity(0);
      left.setOpacity(0);
      return;
    }
    right.setOpacity(handsShown);
    left.setOpacity(handsShown);
    // the shooter's frame: facing the way the camera looks, level
    camera.getWorldDirection(hv.f).setY(0).normalize();
    hv.r.crossVectors(hv.f, hv.up).normalize();
    const R = BALL_R;
    if (relT < 0) hv.at.copy(ball.p);
    // the jump: the wrist loads back a little more toward the top
    const load = charge ? Math.sin(Math.PI * Math.min(1, charge.tau * 1.4)) : 0;
    // release: arm extension (0-0.16 s), wrist snap (0.04-0.16 s)
    const ext = relT < 0 ? 0 : smooth(relT / 0.16);
    const snap = relT < 0 ? 0 : smooth((relT - 0.04) / 0.12);
    // shooting hand behind the ball (the side you see), low and a touch to
    // the right, fingers spread up its back
    handVec(0.2, -0.42, 0.88, hv.n);
    hv.c.copy(hv.at).addScaledVector(hv.n, R + 0.02);
    if (relT >= 0) {
      // the hand chases the ball up toward the rim as the arm straightens
      hv.shot.copy(hv.f).multiplyScalar(0.55).addScaledVector(hv.up, 0.84);
      hv.c.addScaledVector(hv.shot, 0.32 * ext);
    }
    tangentUp(hv.n, 0, hv.fing);
    right.place(
      hv.c,
      hv.n.clone().negate(),
      hv.fing,
      -0.18 * load + 1.75 * snap,
    );
    right.shape(
      snap < 0.5
        ? lerpPose(POSES.shootHold, POSES.shootFlick, snap * 2)
        : lerpPose(POSES.shootFlick, POSES.shootFollow, snap * 2 - 1),
      relT < 0 ? { c: hv.at, r: R } : undefined,
    );
    // guide hand on the left side, fingers up; peels off sideways
    handVec(-0.96, -0.06, 0.16, hv.n);
    hv.c
      .copy(hv.at)
      .addScaledVector(hv.n, R + 0.02 + 0.05 * ext)
      .addScaledVector(hv.up, 0.06 * ext);
    tangentUp(hv.n, 0.25, hv.fing);
    left.place(hv.c, hv.n.clone().negate(), hv.fing);
    left.shape(
      lerpPose(POSES.guideHold, POSES.guideOff, ext),
      relT < 0 ? { c: hv.at, r: R } : undefined,
    );
  };
  let speakerBusy = false;
  const speakerRay = new THREE.Raycaster();
  const onSpeakerAt = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    speakerRay.setFromCamera(
      new THREE.Vector2(
        ((e.clientX - b.left) / b.width) * 2 - 1,
        -((e.clientY - b.top) / b.height) * 2 + 1,
      ),
      camera,
    );
    return speakerRay.intersectObjects(speaker.hit, false).length > 0;
  };

  // --- net: verlet cloth -----------------------------------------------------
  const netN = NET_STRANDS * NET_ROWS;
  const np = new Float32Array(netN * 3); // positions
  const nq = new Float32Array(netN * 3); // previous positions
  const rest: [number, number, number][] = []; // constraints a, b, length
  const netHome = (s: number, r: number, out: number[]) => {
    const f = r / (NET_ROWS - 1);
    const rad = RIM_R * (1 - (1 - NET_BOTTOM_R) * f);
    // strands twist half a step per row: the diamond weave
    const a = ((s + (r % 2) * 0.5) / NET_STRANDS) * Math.PI * 2;
    out[0] = Math.cos(a) * rad;
    out[1] = RIM_Y - f * NET_LEN;
    out[2] = Math.sin(a) * rad;
  };
  const idx = (s: number, r: number) =>
    r * NET_STRANDS + ((s + NET_STRANDS) % NET_STRANDS);
  const tmp = [0, 0, 0];
  for (let r = 0; r < NET_ROWS; r++)
    for (let s = 0; s < NET_STRANDS; s++) {
      netHome(s, r, tmp);
      const i = idx(s, r) * 3;
      np[i] = nq[i] = tmp[0];
      np[i + 1] = nq[i + 1] = tmp[1];
      np[i + 2] = nq[i + 2] = tmp[2];
    }
  const dist = (a: number, b: number) =>
    Math.hypot(
      np[a * 3] - np[b * 3],
      np[a * 3 + 1] - np[b * 3 + 1],
      np[a * 3 + 2] - np[b * 3 + 2],
    );
  const netSegs: [number, number][] = [];
  for (let r = 0; r < NET_ROWS - 1; r++)
    for (let s = 0; s < NET_STRANDS; s++) {
      // diamond weave: each knot ties to two below
      const a = idx(s, r);
      const b1 = idx(r % 2 ? s : s - 1, r + 1);
      const b2 = idx(r % 2 ? s + 1 : s, r + 1);
      rest.push([a, b1, dist(a, b1)], [a, b2, dist(a, b2)]);
      netSegs.push([a, b1], [a, b2]);
    }
  // bottom ring keeps the net's shape
  for (let s = 0; s < NET_STRANDS; s++) {
    const a = idx(s, NET_ROWS - 1);
    const b = idx(s + 1, NET_ROWS - 1);
    rest.push([a, b, dist(a, b)]);
    netSegs.push([a, b]);
  }
  const netGeo = new THREE.BufferGeometry();
  const netPos = new Float32Array(netSegs.length * 6);
  netGeo.setAttribute("position", new THREE.BufferAttribute(netPos, 3));
  // Cords are thin cylinders and knots small beads, instanced, so the net
  // has real thickness and catches the light.
  const netMat = paint(PALETTE.cream);
  const CORD_R = 0.0052;
  const cords = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(CORD_R, CORD_R, 1, 5, 1, true),
    netMat,
    netSegs.length,
  );
  cords.frustumCulled = false;
  cords.castShadow = true;
  scene.add(cords);
  const knots = new THREE.InstancedMesh(
    new THREE.SphereGeometry(CORD_R * 1.9, 6, 4),
    netMat,
    netN,
  );
  knots.frustumCulled = false;
  scene.add(knots);
  const net = new THREE.LineSegments(netGeo, new THREE.LineBasicMaterial());
  net.visible = false;
  net.frustumCulled = false;
  scene.add(net);
  let netEnergy = 0;

  const writeNet = () => {
    let k = 0;
    for (const [a, b] of netSegs) {
      netPos[k++] = np[a * 3];
      netPos[k++] = np[a * 3 + 1];
      netPos[k++] = np[a * 3 + 2];
      netPos[k++] = np[b * 3];
      netPos[k++] = np[b * 3 + 1];
      netPos[k++] = np[b * 3 + 2];
    }
    netGeo.attributes.position.needsUpdate = true;
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    const q = new THREE.Quaternion();
    const m = new THREE.Matrix4();
    const sc = new THREE.Vector3(1, 1, 1);
    netSegs.forEach(([ia, ib], i) => {
      a.fromArray(np, ia * 3);
      b.fromArray(np, ib * 3);
      const len = a.distanceTo(b);
      b.sub(a).normalize();
      q.setFromUnitVectors(up, b);
      sc.set(1, len, 1);
      a.addScaledVector(b, len / 2);
      m.compose(a, q, sc);
      cords.setMatrixAt(i, m);
    });
    cords.instanceMatrix.needsUpdate = true;
    q.identity();
    sc.set(1, 1, 1);
    for (let i = 0; i < netN; i++) {
      a.fromArray(np, i * 3);
      m.compose(a, q, sc);
      knots.setMatrixAt(i, m);
    }
    knots.instanceMatrix.needsUpdate = true;
  };

  const netDamp = opts.reduceMotion ? 0.9 : 0.985;
  const stepNet = (dt: number) => {
    let energy = 0;
    for (let i = NET_STRANDS; i < netN; i++) {
      const j = i * 3;
      for (let c = 0; c < 3; c++) {
        const v = (np[j + c] - nq[j + c]) * netDamp;
        nq[j + c] = np[j + c];
        np[j + c] += v + (c === 1 ? -G * 0.6 * dt * dt : 0);
        energy += v * v;
      }
      // the ball pushes cords aside, and the cords drag on the ball
      const dx = np[j] - ball.p.x;
      const dy = np[j + 1] - ball.p.y;
      const dz = np[j + 2] - ball.p.z;
      const d = Math.hypot(dx, dy, dz);
      const min = BALL_R + 0.012;
      if (d < min && d > 1e-6) {
        const k = (min - d) / d;
        np[j] += dx * k;
        np[j + 1] += dy * k;
        np[j + 2] += dz * k;
        if (flying) {
          ball.v.multiplyScalar(0.9993);
        }
      }
    }
    for (let it = 0; it < 6; it++) {
      for (const [a, b, len] of rest) {
        const ia = a * 3;
        const ib = b * 3;
        const dx = np[ib] - np[ia];
        const dy = np[ib + 1] - np[ia + 1];
        const dz = np[ib + 2] - np[ia + 2];
        const d = Math.hypot(dx, dy, dz) || 1e-6;
        // cords don't stretch, but can go slack
        if (d <= len) continue;
        const diff = (d - len) / d;
        const pinnedA = a < NET_STRANDS;
        const wa = pinnedA ? 0 : 0.5;
        const wb = pinnedA ? 1 : 0.5;
        np[ia] += dx * diff * wa;
        np[ia + 1] += dy * diff * wa;
        np[ia + 2] += dz * diff * wa;
        np[ib] -= dx * diff * wb;
        np[ib + 1] -= dy * diff * wb;
        np[ib + 2] -= dz * diff * wb;
      }
    }
    netEnergy = energy;
  };
  const kickNet = (strength: number, fromX: number, fromZ: number) => {
    // a rim hit shakes the cords outward from the hit
    for (let i = NET_STRANDS; i < netN; i++) {
      const j = i * 3;
      const near = Math.max(
        0,
        1 - Math.hypot(np[j] - fromX, np[j + 2] - fromZ) / (RIM_R * 2),
      );
      nq[j] -= (Math.random() - 0.5) * strength * 0.02 * (0.4 + near);
      nq[j + 1] -= (Math.random() - 0.3) * strength * 0.02 * near;
      nq[j + 2] -= (Math.random() - 0.5) * strength * 0.02 * (0.4 + near);
    }
  };

  // --- ball ------------------------------------------------------------------
  const ballGeo = new THREE.SphereGeometry(BALL_R, 64, 40);
  const ballMesh = new THREE.Mesh(ballGeo, paint("#ffffff", ballSkin()));
  ballMesh.castShadow = true;
  ballMesh.add(outline(ballGeo, 1.045));
  scene.add(ballMesh);
  const ball = {
    p: new THREE.Vector3(),
    v: new THREE.Vector3(),
    spin: new THREE.Vector3(),
  };

  // --- game state ------------------------------------------------------------
  const spot = new THREE.Vector3(0, 0, 4.2); // where the shooter stands
  let flying = false;
  let shotT = 0;
  let endT = -1;
  // when a miss became certain (ball under the rim and falling, outside it)
  let deadT = -1;
  let scored = false;
  let touchedRim = false;
  let touchedBoard = false;
  let streak = 0;
  let raf = 0;
  let last = 0;

  const holdPos = () =>
    new THREE.Vector3(spot.x, opts.sideView ? 1.5 : 1.15, spot.z).add(
      new THREE.Vector3(-spot.x, 0, -spot.z).normalize().multiplyScalar(0.5),
    );

  const placeCamera = () => {
    scenery.face(Math.atan2(spot.x, spot.z));
    const toward = new THREE.Vector3(-spot.x, 0, -spot.z).normalize();
    if (opts.sideView) {
      // desktop: first person, eyes just behind the ball, looking up at the
      // hoop over the dotted arc
      // a touch left of the ball, so the shot curves in from the right
      const left = new THREE.Vector3(toward.z, 0, -toward.x);
      const eye = new THREE.Vector3(spot.x, 1.6, spot.z)
        .addScaledVector(toward, -0.3)
        .addScaledVector(left, 0.2);
      camera.position.copy(eye);
      const look = new THREE.Vector3(0, RIM_Y - 0.1, 0).lerp(holdPos(), 0.72);
      camera.lookAt(look);
      return;
    }
    const eye = new THREE.Vector3(spot.x, 1.45, spot.z).addScaledVector(
      toward,
      -1.5,
    );
    camera.position.copy(eye);
    const look = new THREE.Vector3(0, RIM_Y - 0.35, 0).lerp(holdPos(), 0.45);
    camera.lookAt(look);
  };

  const resetBall = () => {
    flying = false;
    ball.p.copy(holdPos());
    ball.v.set(0, 0, 0);
    ballMesh.position.copy(ball.p);
    placeCamera();
  };

  const newSpot = (madeIt: boolean) => {
    // after a miss you stay put and try again; after a make you move, a bit
    // farther and wider each time (out past the three-point line by 6)
    if (madeIt) {
      const far = Math.min(1, 0.15 + streak * 0.17);
      const dist = 3.6 + far * (2.2 + 1.4 * Math.random());
      const ang = (Math.random() - 0.5) * (1.2 + far * 1.4);
      spot.set(Math.sin(ang) * dist, 0, Math.cos(ang) * dist);
    }
    resetBall();
  };

  // Velocity for a clean make from p, dropping in at about 45°.
  const idealShot = (p: V3) => {
    const target = new THREE.Vector3(0, RIM_Y + 0.02, 0);
    const flat = new THREE.Vector3(target.x - p.x, 0, target.z - p.z);
    const d = flat.length();
    const dy = target.y - p.y;
    const theta = Math.atan(1 + (2 * dy) / d);
    const c = Math.cos(theta);
    const speed = Math.sqrt(
      (G * d * d) / (2 * c * c * (d * Math.tan(theta) - dy)),
    );
    return { dir: flat.normalize(), theta, speed };
  };

  const shotVelocity = (yawErr: number, power: number) => {
    const s = idealShot(ball.p);
    const dir = s.dir
      .clone()
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), yawErr);
    const sp = s.speed * power;
    return dir
      .multiplyScalar(Math.cos(s.theta) * sp)
      .setY(Math.sin(s.theta) * sp);
  };
  const launch = (yawErr: number, power: number, v?: V3) => {
    const s = idealShot(ball.p);
    const dir = s.dir
      .clone()
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), yawErr);
    ball.v.copy(v ?? shotVelocity(yawErr, power));
    // backspin
    ball.spin
      .crossVectors(new THREE.Vector3(0, 1, 0), dir)
      .multiplyScalar(opts.reduceMotion ? 0 : -14);
    flying = true;
    glint.visible = false;
    shotT = 0;
    endT = -1;
    deadT = -1;
    scored = touchedRim = touchedBoard = false;
    sound.whoosh(power);
    ev.onShot();
    kick();
  };

  // --- physics ---------------------------------------------------------------
  const hitRim = () => {
    const c = new THREE.Vector3(ball.p.x, RIM_Y, ball.p.z);
    const L = Math.hypot(c.x, c.z);
    if (L < 1e-5) return;
    c.x = (c.x / L) * RIM_R;
    c.z = (c.z / L) * RIM_R;
    const n = ball.p.clone().sub(c);
    const d = n.length();
    const min = BALL_R + RIM_TUBE;
    if (d >= min) return;
    n.divideScalar(d);
    ball.p.copy(c).addScaledVector(n, min);
    const vn = ball.v.dot(n);
    if (vn < 0) {
      // Ben, Dec 18: a softer, friendlier rim, so shots that catch iron
      // drop in about twice as often (was restitution 0.55, damping 0.94)
      ball.v.addScaledVector(n, -vn * 1.4); // restitution 0.4
      ball.v.multiplyScalar(0.88);
      // a shooter's touch: on top of the rim, a small roll toward the middle
      if (ball.p.y > RIM_Y - 0.03) {
        const h = Math.hypot(ball.p.x, ball.p.z);
        if (h > 1e-4) {
          ball.v.x -= (ball.p.x / h) * 0.15;
          ball.v.z -= (ball.p.z / h) * 0.15;
        }
      }
      const hit = Math.min(1, -vn / 4);
      if (-vn > 0.4) {
        sound.rim(hit);
        sound.rattle(hit);
        kickNet(hit * 2, c.x, c.z);
      }
      touchedRim = true;
    }
  };

  const hitBoard = () => {
    const front = BOARD_Z + BALL_R;
    if (
      ball.p.z < front &&
      ball.p.z > BOARD_Z - 0.2 &&
      Math.abs(ball.p.x) < BOARD_W / 2 + BALL_R * 0.5 &&
      ball.p.y > BOARD_BOTTOM - BALL_R * 0.5 &&
      ball.p.y < BOARD_BOTTOM + BOARD_H + BALL_R * 0.5 &&
      ball.v.z < 0
    ) {
      ball.p.z = front;
      const hit = Math.min(1, -ball.v.z / 6);
      // softer glass that also squares the ball up, so bank shots go in
      // (Ben, Dec 18; was 0.6 and 0.9)
      ball.v.z = -ball.v.z * 0.45;
      ball.v.x *= 0.7;
      ball.v.y *= 0.9;
      sound.board(hit);
      touchedBoard = true;
    }
  };

  const step = (dt: number) => {
    const prevY = ball.p.y;
    ball.v.y -= G * dt;
    ball.p.addScaledVector(ball.v, dt);
    hitRim();
    hitBoard();
    // inside the net: the cords grab the ball and drop it straight down
    if (scored && ball.p.y > RIM_Y - NET_LEN - BALL_R) {
      const f = Math.min(1, (RIM_Y - ball.p.y) / NET_LEN);
      const grab = Math.exp(-9 * dt);
      ball.v.x *= grab;
      ball.v.z *= grab;
      if (ball.v.y < -1.5) ball.v.y *= Math.exp(-2.5 * dt);
      const room = Math.max(
        0.02,
        RIM_R * (1 - (1 - NET_BOTTOM_R) * f) - BALL_R * 0.7,
      );
      const h = Math.hypot(ball.p.x, ball.p.z);
      if (h > room) {
        ball.p.x *= room / h;
        ball.p.z *= room / h;
      }
    }
    // pole
    const px = ball.p.x;
    const pz = ball.p.z - POLE_Z;
    const pd = Math.hypot(px, pz);
    if (pd < BALL_R + 0.07 && ball.p.y < BOARD_BOTTOM) {
      const nx = px / pd;
      const nz = pz / pd;
      ball.p.x = nx * (BALL_R + 0.07);
      ball.p.z = POLE_Z + nz * (BALL_R + 0.07);
      const vn = ball.v.x * nx + ball.v.z * nz;
      if (vn < 0) {
        ball.v.x -= 1.5 * vn * nx;
        ball.v.z -= 1.5 * vn * nz;
        sound.board(Math.min(1, -vn / 5) * 0.6);
      }
    }
    // floor
    if (ball.p.y < BALL_R) {
      ball.p.y = BALL_R;
      if (ball.v.y < 0) {
        const hit = -ball.v.y;
        ball.v.y = hit > 0.6 ? hit * 0.62 : 0;
        ball.v.x *= 0.86;
        ball.v.z *= 0.86;
        if (hit > 0.6) sound.bounce(Math.min(1, hit / 6));
        if (!opts.reduceMotion)
          ball.spin.set(ball.v.z / BALL_R, 0, -ball.v.x / BALL_R);
      }
    }
    // through the rim, going down
    if (
      !scored &&
      prevY >= RIM_Y &&
      ball.p.y < RIM_Y &&
      ball.v.y < 0 &&
      Math.hypot(ball.p.x, ball.p.z) < RIM_R - BALL_R * 0.4
    ) {
      scored = true;
      streak += 1;
      sound.swish(Math.min(1, -ball.v.y / 6));
      sound.make(streak);
      if (touchedRim) sound.rattle(0.6);
      const kind =
        !touchedRim && !touchedBoard
          ? "Swish"
          : touchedBoard && !touchedRim
            ? "Bank"
            : streak >= 3
              ? "On fire"
              : "Bucket";
      ev.onResult({ made: true, kind, streak });
    }
  };

  // --- loop ------------------------------------------------------------------
  const tick = (now: number) => {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
    last = now;
    const sub = Math.max(1, Math.ceil(dt / (1 / 240)));
    for (let i = 0; i < sub; i++) {
      if (flying) step(dt / sub);
      if (i % 2 === 0) stepNet((dt / sub) * 2);
    }
    if (flying) {
      shotT += dt;
      // spin
      const w = ball.spin.length();
      if (w > 0)
        ballMesh.rotateOnWorldAxis(ball.spin.clone().normalize(), w * dt);
      ballMesh.position.copy(ball.p);
      const resting = ball.p.y <= BALL_R + 1e-3 && ball.v.length() < 0.25;
      const gone = Math.hypot(ball.p.x, ball.p.z) > 14;
      // a miss is certain once the ball is well under the rim, falling,
      // and outside it: re-arm a bit sooner, but let the bounce play out
      if (
        !scored &&
        deadT < 0 &&
        ball.p.y < RIM_Y - 0.35 &&
        ball.v.y < 0 &&
        Math.hypot(ball.p.x, ball.p.z) > RIM_R + BALL_R
      )
        deadT = shotT;
      const missDone = deadT >= 0 && shotT - deadT > 0.9;
      if (
        endT < 0 &&
        (resting || gone || missDone || shotT > 4.5 || (scored && shotT > 2.2))
      ) {
        endT = 0;
        if (!scored) {
          streak = 0;
          ev.onResult({
            made: false,
            kind: touchedRim
              ? "So close"
              : touchedBoard
                ? "Off the glass"
                : pick(["Airball", "Brick", "Nope"]),
            streak: 0,
          });
        }
      }
      if (endT >= 0) {
        endT += dt;
        if (endT > (scored ? 0.7 : 0.45)) newSpot(scored);
      }
    }
    chargeTick(now);
    strokeTick();
    moveTick(dt);
    writeNet();
    if (ambient) {
      scenery.update(now / 1000);
      grassSway.value = now / 1000;
      flora.update(now / 1000, camera);
    }
    if (hovering && !touchMode && !dribbling) sway();
    updateHands(dt);
    updateReticle();
    speakerBusy = speaker.update(now, music);
    placeTag();
    if (music) {
      camera.getWorldDirection(camF);
      camU.set(0, 1, 0).applyQuaternion(camera.quaternion);
      mix.listen(camera.position.toArray(), camF.toArray(), camU.toArray());
    }
    renderer.render(scene, camera);
    adapt(dt);
    // the fog keeps drifting while the court is open (not with reduced motion)
    if (
      flying ||
      netEnergy > 1e-7 ||
      drag ||
      charge ||
      ambient ||
      hovering ||
      speakerBusy ||
      dribbling ||
      moving()
    )
      kick();
    else last = 0;
  };
  const ambient = !opts.reduceMotion;
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };

  // --- theme + size ----------------------------------------------------------
  // The court is outdoors in both themes; only the dotted arc and the net
  // stay plain white like the painted lines.
  const applyTheme = () => {
    arcMat.color.set("#ffffff");
    netMat.color.set(PALETTE.cream);
  };
  // adaptive resolution: if frames run slow for a moment, draw a few fewer
  // pixels (down to 1x); speed back up when there's room again
  const maxRatio = Math.min(window.devicePixelRatio || 1, 2);
  let ratio = maxRatio;
  let slow = 0;
  let fast = 0;
  const adapt = (dt: number) => {
    if (dt > 1 / 40) {
      slow++;
      fast = 0;
    } else if (dt < 1 / 58) {
      fast++;
      slow = 0;
    }
    if (slow > 45 && ratio > 1) {
      ratio = Math.max(1, ratio - 0.25);
      slow = 0;
      renderer.setPixelRatio(ratio);
      resize();
    } else if (fast > 600 && ratio < maxRatio) {
      ratio = Math.min(maxRatio, ratio + 0.25);
      fast = 0;
      renderer.setPixelRatio(ratio);
      resize();
    }
  };
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the hoop and ball in frame on tall phones
    camera.fov = w / h < 0.8 ? 64 : opts.sideView ? 54 : 44;
    camera.updateProjectionMatrix();
    scenery.fit(
      2 *
        Math.atan(
          Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect,
        ),
    );
    kick();
  };

  // --- desktop: walk and dribble with the arrow keys (Ben, Dec 17) -------
  // Up/down walk toward or away from the hoop, left/right step around it.
  // While you move the ball goes to the floor and back to your hand; let
  // go of the keys and it comes back up into a shooting hold.
  const keys = new Set<string>();
  const moving = () => keys.size > 0;
  let dribbling = false;
  let dribT = 0;
  let dribLook = 0; // 0 looking at the hoop, 1 glancing down at the ball
  const DRIB = 0.52; // seconds per dribble, hand to floor and back
  const WALK = 2.4; // m/s
  const onKey = (down: boolean) => (e: KeyboardEvent) => {
    if (!opts.sideView || !e.key.startsWith("Arrow")) return;
    if (
      e.target instanceof HTMLElement &&
      e.target.closest("iframe,input,textarea")
    )
      return;
    e.preventDefault();
    if (down) keys.add(e.key);
    else keys.delete(e.key);
    kick();
  };
  const onKeyDown = onKey(true);
  const onKeyUp = onKey(false);
  const onBlur = () => keys.clear();
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);
  const moveTick = (dt: number) => {
    if (!opts.sideView || flying || charge) return;
    if (moving()) {
      const toward = new THREE.Vector3(-spot.x, 0, -spot.z).normalize();
      const right = new THREE.Vector3(-toward.z, 0, toward.x);
      const f = (keys.has("ArrowUp") ? 1 : 0) - (keys.has("ArrowDown") ? 1 : 0);
      const r =
        (keys.has("ArrowRight") ? 1 : 0) - (keys.has("ArrowLeft") ? 1 : 0);
      spot
        .addScaledVector(toward, f * WALK * dt)
        .addScaledVector(right, r * WALK * dt);
      // stay on this half of the court, not under the rim
      const d = Math.hypot(spot.x, spot.z);
      const dd = Math.max(1.6, Math.min(8.5, d));
      spot.multiplyScalar(dd / Math.max(1e-6, d));
      spot.x = Math.max(-6.5, Math.min(6.5, spot.x));
      spot.z = Math.max(0.8, spot.z);
      if (!dribbling) {
        dribbling = true;
        dribT = 0;
      }
    }
    if (!dribbling) return;
    const before = dribT / DRIB;
    dribT += dt;
    const ph = dribT / DRIB;
    // caught at the top with no keys held: back to a shooting hold
    if (!moving() && Math.floor(ph) > Math.floor(before)) {
      dribbling = false;
      dribLook = 0;
      resetBall();
      return;
    }
    // the floor bounce, halfway through each dribble
    if (Math.floor(ph + 0.5) > Math.floor(before + 0.5))
      sound.bounce(0.55 + Math.random() * 0.1);
    const hold = holdPos();
    const toward = new THREE.Vector3(-spot.x, 0, -spot.z).normalize();
    const right = new THREE.Vector3(-toward.z, 0, toward.x);
    const h = Math.abs(Math.cos(Math.PI * ph)); // 1 in the hand, 0 on the floor
    ball.p.copy(hold).addScaledVector(right, 0.2).addScaledVector(toward, 0.12);
    ball.p.y = BALL_R + (hold.y - 0.25 - BALL_R) * h;
    ballMesh.position.copy(ball.p);
    ballMesh.rotateX(dt * 6);
    placeCamera();
    // glance down at the ball while you dribble
    dribLook = Math.min(1, dribLook + dt * 4);
    camera.rotateX(-0.28 * dribLook);
    // a small step bob while you walk
    if (moving())
      camera.position.y += Math.sin((dribT * Math.PI * 2) / DRIB) * 0.012;
  };

  // --- input: flick ----------------------------------------------------------
  let drag: { id: number; pts: { x: number; y: number; t: number }[] } | null =
    null;
  const local = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, t: e.timeStamp };
  };
  const onDown = (e: PointerEvent) => {
    if (!flying && !charge && !drag && onSpeakerAt(e)) {
      sound.unlock();
      e.preventDefault();
      ev.onSpeaker();
      return;
    }
    if (e.pointerType === "mouse") return onMouseDown(e);
    touchMode = true;
    sound.unlock();
    if (flying) return;
    // a touch that never got its up/cancel (iOS can drop one) must not
    // block every flick after it: a new touch simply starts a new flick
    const p = local(e);
    // Ben, Dec 17 ("mobile flicking isn't working"): a flick can start
    // anywhere on the court, not only on the ball or the lower half
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, pts: [p] };
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "mouse") return onMouseMove(e);
    if (!drag || e.pointerId !== drag.id) return;
    const p = local(e);
    drag.pts.push(p);
    canvas.style.cursor = "grabbing";
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerType === "mouse") return onMouseUp(e);
    if (!drag || e.pointerId !== drag.id) return;
    const pts = drag.pts;
    drag = null;
    canvas.style.cursor = "default";
    // iOS sometimes cancels a fast swipe (the system claims the gesture);
    // if it was already a clear upward flick, shoot it anyway
    if (pts.length < 2) return;
    // Real thumbs often stop for a beat before lifting, so judge the flick
    // by its fastest stretch (any 110 ms window), not by the last moment,
    // and its direction by the whole stroke from touch down to its top.
    const a = pts[0];
    let top = a;
    for (const q of pts) if (q.y < top.y) top = q;
    const up = a.y - top.y;
    const side = top.x - a.x;
    if (up < 12) return; // a flick goes up
    let speed = 0;
    for (let j = 1, i = 0; j < pts.length; j++) {
      while (i < j - 1 && pts[j].t - pts[i].t > 110) i++;
      const dt = Math.max(0.016, (pts[j].t - pts[i].t) / 1000);
      const d = Math.hypot(pts[j].x - pts[i].x, pts[i].y - pts[j].y);
      if (pts[i].y > pts[j].y) speed = Math.max(speed, d / dt);
    }
    // Aim is the skill: the flick's sideways lean (softened) steers the
    // shot. Power forgives: any comfortable flick
    // carries the ball to the rim; only a lazy flick falls short and a
    // frantic one flies long.
    const yaw = -Math.max(-0.35, Math.min(0.35, Math.atan2(side, up) * 0.4));
    const n = speed / (canvas.clientHeight * 2.4);
    const power =
      n < 0.5
        ? 1 - (0.5 - n) * 0.5
        : n > 1.8
          ? 1 + (n - 1.8) * 0.12
          : 1 + (n - 1) * 0.008;
    launch(yaw, power);
  };

  // --- input: desktop hold-and-release ------------------------------------
  // First person with the aim locked on the hoop, like a lot of PC shooters
  // do it: the only skill is the release. Hold the button and you rise into
  // the jump shot (the ball and your eyes lift, the meter fills); let go at
  // the top. Early comes up short, late sails long. The mouse only sways the
  // view a touch so it doesn't feel frozen.
  const JUMP = 1000; // ms from leaving the floor to landing
  const JUMP_H = 0.34; // m
  let lookX = 0; // -1..1 from the mouse's left/right
  let lookY = 0;
  let hovering = false;
  let charge: { t0: number; p: number; tau: number; peaked: boolean } | null =
    null;
  let camBase = new THREE.Vector3();
  const releasePower = (tau: number) => 1 + (tau - 0.5) * 0.4;
  // the release window around the top of the jump: tight, a touch wider with
  // focus, tighter the farther out you stand
  const releaseWindow = () =>
    (0.026 + 0.004 * Math.min(streak, 5)) *
    Math.min(1, Math.max(0.75, 4.2 / Math.hypot(spot.x, spot.z)));
  // Ben, Dec 17: the release rings and the rim light are one thing now.
  // A gold loop lies on the rim's own plane, 3x the rim at the start of the
  // jump, closing onto the rim at the top; let go as it lands on the rim.
  // The rim then flashes green (on time) or coral (early or late).
  let ringNow: { tau: number; state: Ring["state"]; at: number } | null = null;
  const showRing = (tau: number, state: Ring["state"]) => {
    ringNow = { tau, state, at: performance.now() };
  };
  // --- aiming (Ben, Dec 17: "a little bit of aiming") ----------------------
  // A small reticle sits on the rim's plane under the pointer. It drifts a
  // little on its own (more the farther out you stand, a touch more while
  // you rise into the jump), so you keep nudging it back onto the rim. Where
  // it is when you let go is where the ball goes, left to right.
  let aimLat = 0; // m, pointer's offset from the rim center along the plane
  const aimRight = () => {
    const toShooter = new THREE.Vector3(spot.x, 0, spot.z).normalize();
    return new THREE.Vector3(-toShooter.z, 0, toShooter.x).negate();
  };
  const aimDrift = (now: number) => {
    if (opts.reduceMotion) return 0;
    const d = Math.hypot(spot.x, spot.z);
    const amp = (0.05 + 0.018 * Math.max(0, d - 3.6)) * (charge ? 1.3 : 1);
    const t = now / 1000;
    return amp * (Math.sin(t * 1.15) + 0.55 * Math.sin(t * 2.6 + 1.3));
  };
  const aimOffset = () => aimLat + aimDrift(performance.now());
  // lateral miss at the rim -> launch yaw (positive yaw turns the shot left)
  const aimYaw = () => {
    const from = new THREE.Vector3(-ball.p.x, 0, -ball.p.z).normalize();
    const t = aimRight().multiplyScalar(aimOffset());
    const to = new THREE.Vector3(t.x - ball.p.x, 0, t.z - ball.p.z).normalize();
    // rotation about +Y that takes the line to the rim onto the line to the aim
    return Math.atan2(from.z * to.x - from.x * to.z, from.dot(to));
  };
  const reticle = new THREE.Group();
  {
    const mat = new THREE.MeshBasicMaterial({
      color: "#ffffff",
      transparent: true,
      opacity: 0.85,
      depthTest: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.075, 0.095, 40), mat);
    const dotM = new THREE.Mesh(new THREE.CircleGeometry(0.018, 16), mat);
    reticle.add(ring, dotM);
    for (const [x, y] of [
      [0.13, 0],
      [-0.13, 0],
      [0, 0.13],
      [0, -0.13],
    ]) {
      const tick = new THREE.Mesh(
        new THREE.PlaneGeometry(x ? 0.05 : 0.012, y ? 0.05 : 0.012),
        mat,
      );
      tick.position.set(x, y, 0);
      reticle.add(tick);
    }
    reticle.renderOrder = 10;
    reticle.visible = false;
    scene.add(reticle);
  }
  // Rim light (Ben, Dec 17: something more interesting than the board
  // shadow): the rim catches a warm glint on the side your shot is headed.
  // Dead center, the whole rim glows softly; aim off and the light gathers
  // on that side. It brightens as the release rings close.
  const rimLight = (() => {
    const shared = {
      uDir: { value: new THREE.Vector2(0, 1) },
      uK: { value: 0 },
      uGlow: { value: 0.6 },
      uTint: { value: new THREE.Color("#7ee0a0") },
      uMix: { value: 0 },
    };
    // the renderer uses a logarithmic depth buffer, so custom shaders must
    // write the same depth or the court hides them (why the first version
    // never showed)
    const vert = `#include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 vP;
      void main() {
        vP = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        #include <logdepthbuf_vertex>
      }`;
    const head = `#include <logdepthbuf_pars_fragment>
      varying vec2 vP;
      uniform vec2 uDir; uniform float uK; uniform float uGlow;
      uniform vec3 uTint; uniform float uMix;
      float lit() {
        float side = max(0.0, dot(normalize(vP), uDir));
        return mix(0.75, pow(side, 3.0) * 1.2, uK) * uGlow;
      }`;
    const g = new THREE.Group();
    // the painted band: a warm gold sleeve over the rim, two flat steps
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(RIM_R, RIM_TUBE * 3.2, 8, 96),
      new THREE.ShaderMaterial({
        uniforms: shared,
        vertexShader: vert,
        fragmentShader: `${head}
          void main() {
            #include <logdepthbuf_fragment>
            float i = lit();
            if (i < 0.22) discard;
            vec3 c = i > 0.6 ? vec3(1.0, 0.86, 0.42) : vec3(1.0, 0.7, 0.25);
            gl_FragColor = vec4(mix(c, uTint, uMix), i > 0.6 ? 1.0 : 0.75);
          }`,
        transparent: true,
        depthWrite: false,
      }),
    );
    // a soft glow around it so it reads from the free-throw line
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(RIM_R, RIM_TUBE * 7, 6, 96),
      new THREE.ShaderMaterial({
        uniforms: shared,
        vertexShader: vert,
        fragmentShader: `${head}
          void main() {
            #include <logdepthbuf_fragment>
            gl_FragColor = vec4(mix(vec3(1.0, 0.78, 0.35), uTint, uMix), 0.28 * lit());
          }`,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    band.renderOrder = 7;
    halo.renderOrder = 8;
    // the timing loop, on the rim's plane
    const closerMat = new THREE.MeshBasicMaterial({
      color: "#ffd56a",
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    const closer = new THREE.Mesh(
      new THREE.TorusGeometry(RIM_R, RIM_TUBE * 2, 6, 96),
      closerMat,
    );
    closer.renderOrder = 9;
    closer.visible = false;
    g.add(halo, band, closer);
    g.rotation.x = -Math.PI / 2;
    g.position.set(0, RIM_Y, 0);
    g.visible = false;
    scene.add(g);
    return { group: g, u: shared, closer, closerMat };
  })();
  const updateReticle = () => {
    reticle.visible = false;
    const now = performance.now();
    const flash =
      ringNow && ringNow.state !== "charging" && now - ringNow.at < 650
        ? ringNow
        : null;
    rimLight.group.visible =
      engaged && !touchMode && !dribbling && ((hovering && !flying) || !!flash);
    if (!rimLight.group.visible) return;
    const u = rimLight.u;
    // the timing loop: closes in during the jump, gone once you let go
    const c = rimLight.closer;
    c.visible = !!charge && !!ringNow;
    if (c.visible && ringNow) {
      const k = Math.max(0.2, 1 + 2 * ((0.5 - ringNow.tau) / 0.5));
      c.scale.set(k, k, 1);
      rimLight.closerMat.opacity =
        0.9 * Math.min(1, Math.abs(k - 1) * 3 + 0.35);
    }
    if (flash) {
      u.uTint.value.set(flash.state === "good" ? "#7ee0a0" : "#ff8a6a");
      u.uMix.value = 1 - Math.max(0, (now - flash.at - 350) / 300);
      u.uK.value = 0;
      u.uGlow.value = 1.4;
      return;
    }
    u.uMix.value = 0;
    // where the shot would come down, relative to the rim's center
    const a = aimRight().multiplyScalar(aimOffset());
    const off = Math.hypot(a.x, a.z);
    // the torus lies flat: its local y is world -z
    if (off > 1e-4) u.uDir.value.set(a.x / off, -a.z / off);
    u.uK.value = Math.min(1, off / (RIM_R * 0.6));
    u.uGlow.value = 0.6 + 0.6 * (charge ? charge.p : 0);
  };

  const arcPts = 9;
  const arcGeo = new THREE.BufferGeometry();
  arcGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(arcPts * 3), 3),
  );
  const dot = document.createElement("canvas");
  dot.width = dot.height = 64;
  {
    const g = dot.getContext("2d")!;
    g.fillStyle = "#fff";
    g.beginPath();
    g.arc(32, 32, 28, 0, Math.PI * 2);
    g.fill();
  }
  const arcMat = new THREE.PointsMaterial({
    size: 0.04,
    map: new THREE.CanvasTexture(dot),
    alphaTest: 0.5,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
  });
  // the release glint: a small soft star on the ball at the top of the jump
  const glint = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(starCanvas()),
      transparent: true,
      opacity: 0,
      depthTest: false,
      depthWrite: false,
    }),
  );
  glint.scale.setScalar(0.14);
  glint.renderOrder = 11;
  glint.visible = false;
  scene.add(glint);
  const glintOffset = () => {
    const toCam = camera.position.clone().sub(ball.p).normalize();
    const right = new THREE.Vector3().crossVectors(toCam, UP).normalize();
    return toCam
      .multiplyScalar(BALL_R)
      .addScaledVector(UP, BALL_R * 0.55)
      .addScaledVector(right, -BALL_R * 0.45);
  };

  const aimArc = new THREE.Points(arcGeo, arcMat);
  aimArc.frustumCulled = false;
  aimArc.visible = false;
  scene.add(aimArc);
  let touchMode = false;
  // Ben, Dec 17: don't take over the mouse right away. Until the first
  // click on the court the pointer is a normal pointer and the view holds
  // still; after that, you look to aim.
  let engaged = false;

  const onMouseMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (stroke) return strokeMove(e);
    touchMode = false;
    hovering = true;
    const r = canvas.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    // the edges are for the controls (music player bottom left, buttons top
    // right): the pointer shows there and the view stops turning, so you can
    // reach them without swinging your aim (Ben, Dec 17)
    const edge =
      nx < 0.1 || nx > 0.9 || ny < 0.1 || ny > 0.86 || (nx < 0.3 && ny > 0.72);
    const overSpeaker = !charge && onSpeakerAt(e);
    speaker.setHover(overSpeaker);
    if (!engaged) {
      canvas.style.cursor = overSpeaker ? "pointer" : "default";
      return kick();
    }
    const clamp = (v: number) => Math.max(-1, Math.min(1, v));
    lookX = clamp(((nx - 0.1) / 0.8) * 2 - 1);
    lookY = clamp(((ny - 0.1) / 0.76) * 2 - 1);
    aimLat = lookX * 0.65;
    sway();
    canvas.style.cursor = overSpeaker
      ? "pointer"
      : edge && !charge
        ? "default"
        : "none";
    kick();
  };
  // a slight head turn toward the pointer (about a degree and a half)
  // look to aim (Ben, Dec 17): you face where you shoot. The view turns
  // with the aim, drift included, so an off-line shot shows as the hoop
  // sitting off center. Called every frame while you hold the ball.
  const sway = () => {
    if (!opts.sideView || flying) return;
    const y = camera.position.y;
    placeCamera();
    if (charge) camera.position.y = y;
    camera.rotateOnWorldAxis(UP, aimYaw() * 0.6);
    camera.rotateX(-lookY * 0.018);
  };
  const onMouseLeave = () => {
    hovering = false;
    canvas.style.cursor = "";
    kick();
  };
  const onMouseDown = (e: PointerEvent) => {
    sound.unlock();
    if (flying || charge) return;
    if (dribbling) {
      dribbling = false;
      keys.clear();
      resetBall();
    }
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    engaged = true;
    camBase = camera.position.clone();
    if (shotMode !== "hold") {
      const p = local(e);
      stroke = { x0: p.x, y0: p.y, pts: [p], low: p, pushing: false };
      if (shotMode === "lane")
        charge = { t0: performance.now(), p: 0, tau: 0, peaked: false };
      emitStroke();
      return kick();
    }
    charge = { t0: performance.now(), p: 0, tau: 0, peaked: false };
    kick();
  };
  const release = (cancel = false, yawExtra = 0, powerMul = 1) => {
    if (!charge) return;
    const tau = charge.tau;
    charge = null;
    if (stroke) {
      stroke = null;
      emitStroke();
    }
    if (cancel) {
      ringNow = null;
      resetBall();
      return kick();
    }
    const good = Math.abs(tau - 0.5) <= releaseWindow();
    showRing(tau, good ? "good" : tau < 0.5 ? "early" : "late");
    // a mistimed release also pulls the ball off line a little
    const off = good
      ? 0
      : (Math.random() < 0.5 ? -1 : 1) *
        Math.min(0.05, Math.abs(tau - 0.5) * 0.25);
    launch(
      off + aimYaw() + yawExtra,
      (good ? 1 : releasePower(tau)) * powerMul,
    );
  };
  const onMouseUp = (e: PointerEvent) => {
    if (stroke) return strokeUp(e.type === "pointercancel");
    release(e.type === "pointercancel");
  };

  // --- trial shot modes (Ben, Dec 18) --------------------------------------
  let shotMode: ShotMode = opts.shotMode ?? "hold";
  type SP = { x: number; y: number; t: number };
  let stroke: {
    x0: number;
    y0: number;
    pts: SP[];
    low: SP;
    pushing: boolean;
  } | null = null;
  const PUSH_PX = 150; // dip: how far up the push goes before the ball leaves
  const LANE_PX = 170; // lane: the length of the guide line
  const emitStroke = () =>
    ev.onStroke?.(
      stroke
        ? {
            mode: shotMode,
            x0: stroke.x0,
            y0: stroke.y0,
            pts: stroke.pts.slice(-80),
            lane: LANE_PX,
          }
        : null,
    );
  const clampN = (v: number, a: number, b: number) =>
    Math.max(a, Math.min(b, v));
  // how far a stroke strays from the straight line between two points
  const wobble = (pts: SP[], a: SP, b: SP) => {
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    let w = 0;
    for (const q of pts)
      w = Math.max(
        w,
        Math.abs((b.x - a.x) * (a.y - q.y) - (a.x - q.x) * (b.y - a.y)) / len,
      );
    return w;
  };
  const endStroke = () => {
    stroke = null;
    emitStroke();
  };
  // dip: the push is a release. Speed sets the power (a comfortable push is
  // right; slow falls short, frantic sails long), the sideways drift and any
  // wobble pull it off line, like a bent elbow would
  const fireDip = (p: SP) => {
    const s = stroke!;
    const push = s.pts.filter((q) => q.t >= s.low.t);
    const up = s.low.y - p.y;
    const dt = Math.max(0.03, (p.t - s.low.t) / 1000);
    const speed = up / dt;
    const k = clampN((speed - 950) / 950, -1, 1);
    let power = Math.abs(k) < 0.3 ? 1 : 1 + (k - Math.sign(k) * 0.3) * 0.16;
    if (s.y0 + 25 > s.low.y) power *= 0.96; // no dip: a flat set shot
    const side = p.x - s.low.x;
    const yaw =
      -Math.atan2(side, up) * 0.35 +
      (Math.random() < 0.5 ? -1 : 1) * wobble(push, s.low, p) * 0.0015;
    endStroke();
    launch(aimYaw() + yaw, power);
  };
  const fireSwipe = () => {
    const pts = stroke!.pts;
    const a = pts[0];
    let top = a;
    for (const q of pts) if (q.y < top.y) top = q;
    const up = a.y - top.y;
    endStroke();
    if (up < 40) return resetBall();
    let speed = 0;
    for (let j = 1, i = 0; j < pts.length; j++) {
      while (i < j - 1 && pts[j].t - pts[i].t > 110) i++;
      const dt = Math.max(0.016, (pts[j].t - pts[i].t) / 1000);
      const d = Math.hypot(pts[j].x - pts[i].x, pts[i].y - pts[j].y);
      if (pts[i].y > pts[j].y) speed = Math.max(speed, d / dt);
    }
    const n = speed / (canvas.clientHeight * 2.4);
    const power =
      n < 0.5
        ? 1 - (0.5 - n) * 0.5
        : n > 1.8
          ? 1 + (n - 1.8) * 0.12
          : 1 + (n - 1) * 0.008;
    const side = top.x - a.x;
    const yaw =
      -Math.max(-0.3, Math.min(0.3, Math.atan2(side, up) * 0.4)) +
      (Math.random() < 0.5 ? -1 : 1) * wobble(pts, a, top) * 0.0012;
    launch(aimYaw() + yaw, power);
  };
  // lane: the jump is the timing (as with hold); the slide up the line is
  // the arm. Off the line, the shot hooks that way; short of the top, short
  const fireLane = (full: boolean) => {
    const s = stroke!;
    const last = s.pts[s.pts.length - 1];
    let dev = 0;
    for (const q of s.pts) dev += q.x - s.x0;
    dev /= s.pts.length;
    const frac = clampN((s.y0 - last.y) / LANE_PX, 0, 1);
    release(false, -dev * 0.004, full ? 1 : 0.86 + 0.14 * frac);
  };
  const strokeMove = (e: PointerEvent) => {
    const s = stroke!;
    const p = local(e);
    s.pts.push(p);
    if (!s.pushing) {
      if (p.y >= s.low.y) s.low = p;
      else if (s.low.y - p.y > 12) s.pushing = true;
    }
    emitStroke();
    if (shotMode === "dip" && s.pushing && s.low.y - p.y >= PUSH_PX)
      return fireDip(p);
    if (shotMode === "lane" && s.y0 - p.y >= LANE_PX) return fireLane(true);
    kick();
  };
  const strokeUp = (cancel: boolean) => {
    const s = stroke!;
    if (cancel) {
      charge = null;
      endStroke();
      return resetBall();
    }
    if (shotMode === "swipe") return fireSwipe();
    if (shotMode === "lane") return fireLane(false);
    // dip let go mid-push: shoot what's there, if it was a real push
    const last = s.pts[s.pts.length - 1];
    if (s.pushing && s.low.y - last.y > 50) return fireDip(last);
    endStroke();
    resetBall();
  };
  // the ball (and the hands on it) follow the stroke
  const strokeTick = () => {
    if (!stroke || flying) return;
    const s = stroke;
    const last = s.pts[s.pts.length - 1];
    const base = charge ? ball.p.clone() : holdPos();
    const dx = clampN((last.x - s.x0) * 0.0009, -0.22, 0.22);
    const dy = clampN((s.y0 - last.y) * 0.0011, -0.28, 0.24);
    ball.p.copy(base).addScaledVector(aimRight(), dx);
    ball.p.y = base.y + dy;
    ballMesh.position.copy(ball.p);
    if (shotMode === "dip" && s.pushing) {
      const frac = clampN((s.low.y - last.y) / PUSH_PX, 0, 1);
      camera.position
        .copy(camBase)
        .setY(camBase.y + JUMP_H * Math.sin(frac * 1.4));
    }
  };
  const chargeTick = (now: number) => {
    if (!charge) return;
    charge.tau = Math.min(1, (now - charge.t0) / JUMP);
    charge.p = Math.sin(Math.PI * charge.tau);
    showRing(charge.tau, "charging");
    // rise and fall with the jump
    const lift = JUMP_H * charge.p;
    ball.p.copy(holdPos()).setY(holdPos().y + lift);
    ballMesh.position.copy(ball.p);
    camera.position.copy(camBase).setY(camBase.y + lift);
    // the cue: a soft glint on the ball right at the top of the jump, and
    // a breath of air as you get there
    const w = releaseWindow();
    const near = Math.exp(-(((charge.tau - 0.5) / (w * 1.6)) ** 2));
    glint.material.opacity = near;
    glint.visible = near > 0.02;
    glint.position.copy(ball.p).add(glintOffset());
    if (!charge.peaked && charge.tau >= 0.5) {
      charge.peaked = true;
      sound.whoosh(0.18);
    }
    // held all the way down: it goes up anyway, late
    if (charge.tau >= 1) release();
  };

  const shootForMe = () => {
    if (flying) return;
    sound.unlock();
    // with a little human error
    const yaw = (Math.random() - 0.5) * 0.03;
    launch(yaw, 1 + (Math.random() - 0.5) * 0.03);
  };

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("pointerleave", onMouseLeave);
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const mo = new MutationObserver(() => {
    applyTheme();
    kick();
  });
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  applyTheme();
  resetBall();
  resize();
  writeNet();

  return {
    // everything loaded, then every shader compiled and every texture on the
    // GPU before the court shows, so the first seconds don't stutter
    ready: Promise.all([hoopReady, scenery.ready, handsReady])
      .then(async () => {
        if (disposed) return;
        resize();
        resetBall();
        updateHands(0);
        scene.traverse((o) => {
          const m = (o as THREE.Mesh).material as
            | THREE.MeshBasicMaterial
            | THREE.MeshBasicMaterial[]
            | undefined;
          for (const x of Array.isArray(m) ? m : m ? [m] : [])
            if (x.map) renderer.initTexture(x.map);
        });
        await renderer.compileAsync(scene, camera).catch(() => {});
        if (!disposed) renderer.render(scene, camera);
      })
      .then(() => kick()),
    shoot: shootForMe,
    reset: () => {
      charge = null;
      dribbling = false;
      keys.clear();
      endT = -1;
      deadT = -1;
      streak = 0;
      spot.set(0, 0, 4.2);
      ringNow = null;
      resetBall();
      kick();
    },
    setMuted: (m) => {
      sound.setMuted(m);
      // the sound button silences the music too
      if (m) mix.pause();
    },
    setShotMode: (m) => {
      shotMode = m;
    },
    toggleMusic: () => {
      sound.unlock();
      const c = sound.context();
      if (!c) return;
      mix.attach(c);
      mix.toggle();
    },
    setScene: (name) => {
      scenery.setScene(name);
      flora.setScene(name);
      light(name);
      sound.setScene(name);
      kick();
    },
    redraw: kick,
    destroy: () => {
      disposed = true;
      scenery.dispose();
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onMouseLeave);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      mix.close();
      sound.close();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
    },
  };
}

function pick<T>(a: T[]): T {
  return a[Math.floor(Math.random() * a.length)];
}

/**
 * The ball's skin (Ben, Dec 17: "more accurate"): a real 8-panel ball, two
 * great-circle seams at right angles plus the two curved seams that bow
 * out across the equator, over a fine pebble grain, still in the painting's
 * flat oranges. Baked by scripts/hoops/bake-ball.py; the bump map sinks the
 * seams into channels and raises the pebbles so the toon light breaks up a
 * little across them.
 */
function ballSkin(): THREE.MeshToonMaterialParameters {
  const loader = new THREE.TextureLoader();
  const map = loader.load("/hoops/ball.webp");
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const bumpMap = loader.load("/hoops/ball-bump.webp");
  bumpMap.anisotropy = 8;
  return { map, bumpMap, bumpScale: 1.2 };
}

/**
 * Park court acrylic, painted like the hillside: a sage green with broad
 * flat patches of the next tones over, as a painter would block it in.
 */
function courtTexture() {
  const S = 1024;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  g.fillStyle = PALETTE.sage;
  g.fillRect(0, 0, S, S);
  const tones = ["#66806d", "#58705f", "#6b846f", "#53695a"];
  for (let i = 0; i < 60; i++) {
    g.fillStyle = tones[i % tones.length];
    g.globalAlpha = 0.6;
    g.beginPath();
    g.ellipse(
      Math.random() * S,
      Math.random() * S,
      40 + Math.random() * 160,
      14 + Math.random() * 40,
      (Math.random() - 0.5) * 0.4,
      0,
      Math.PI * 2,
    );
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 4);
  return t;
}

/** Two planes crossed at right angles, so a tuft reads from any side. */
function mergeCross(g: THREE.PlaneGeometry) {
  const b = g.clone().rotateY(Math.PI / 2);
  const pos = [g, b].flatMap((x) => Array.from(x.attributes.position.array));
  const uv = [g, b].flatMap((x) => Array.from(x.attributes.uv.array));
  const n = g.attributes.position.count;
  const idx = Array.from(g.index!.array);
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  out.setIndex([...idx, ...idx.map((i) => i + n)]);
  return out;
}

/**
 * A tuft of long grass, painted: tapered blades in a few flat greens, the
 * tips catching gold light like the hill's trees at golden hour.
 */
// Painted grass clumps by Midjourney (Ben picked grassclump-1, Dec 17).
function tuftTexture() {
  const t = new THREE.TextureLoader().load("/hoops/flora/grass-clumps.webp");
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Grass outside the fence, blocked in with short strokes like the hill. */
// Painted lawn by Midjourney in the hills' style (Ben picked grasstile-1,
// Dec 17); it tiles seamlessly, about 1.7 m to a repeat.
function grassTexture() {
  const t = new THREE.TextureLoader().load("/hoops/flora/grass.webp");
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(16, 20);
  return t;
}

/** One diamond of chain-link wire, tiled across the fence. */
function chainLinkTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  g.strokeStyle = "#fff";
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(0, 32);
  g.lineTo(32, 0);
  g.lineTo(64, 32);
  g.lineTo(32, 64);
  g.closePath();
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
