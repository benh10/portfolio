import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/**
 * First-person "ghost" hands, like headset hand tracking: the open WebXR
 * generic hand (MIT, public/hoops/hands/LICENSE.txt), drawn as a pale,
 * see-through toon shape with a painted edge, fading out at the wrist.
 *
 * Posed from how a jump shot actually moves (motion-capture studies and
 * coaching references):
 * - hold / set point: the ball sits on the finger pads of the shooting hand,
 *   under and behind it, wrist cocked back (~70-90°), fingers spread, palm
 *   just off the ball; the guide hand rests on the side, fingers up, thumbs
 *   making a loose "T".
 * - release: the arm extends up toward the rim (~50-55° above horizontal)
 *   and the wrist snaps forward through ~100° in roughly a tenth of a
 *   second; index and middle fingers leave the ball last.
 * - follow-through: wrist fully flexed, fingers hanging toward the rim (the
 *   "gooseneck"); the guide hand stays up and still, coming off the ball
 *   sideways, then both hold until the ball lands.
 */

const FINGERS = ["index", "middle", "ring", "pinky"] as const;
type Finger = (typeof FINGERS)[number];
const SEGS = [
  "metacarpal",
  "phalanx-proximal",
  "phalanx-intermediate",
  "phalanx-distal",
  "tip",
];
const THUMB = [
  "thumb-metacarpal",
  "thumb-phalanx-proximal",
  "thumb-phalanx-distal",
  "thumb-tip",
];

export interface HandPose {
  /** flex at the knuckle, middle and end joints, per finger (rad) */
  curl: Record<Finger, [number, number, number]>;
  /** fan of the fingers away from the middle finger (rad) */
  spread: number;
  /** thumb: out from the palm, then flex at its three joints (rad) */
  thumbOut: number;
  thumb: [number, number, number];
}

const pose = (
  c: [number, number, number],
  spread: number,
  thumbOut: number,
  thumb: [number, number, number],
  ringPinkyExtra = 0,
): HandPose => ({
  curl: {
    index: c,
    middle: c,
    ring: [c[0] + ringPinkyExtra, c[1] + ringPinkyExtra, c[2]],
    pinky: [c[0] + ringPinkyExtra * 1.6, c[1] + ringPinkyExtra * 1.4, c[2]],
  },
  spread,
  thumbOut,
  thumb,
});

/** Finger shapes for each moment of the shot. */
export const POSES = {
  // shooting hand: pads wrapped around the ball, fingers wide
  shootHold: pose([0.55, 0.65, 0.4], 0.13, 0.75, [0.25, 0.3, 0.2], 0.06),
  // just after the ball rolls off the index and middle fingers
  shootFlick: pose([0.08, 0.1, 0.06], 0.08, 0.55, [0.05, 0.1, 0.1], 0.1),
  // hanging relaxed in the gooseneck
  shootFollow: pose([0.32, 0.38, 0.22], 0.05, 0.4, [0.2, 0.25, 0.2], 0.12),
  // guide hand: flat-ish on the side of the ball
  guideHold: pose([0.5, 0.6, 0.35], 0.1, 0.7, [0.2, 0.25, 0.2], 0.04),
  guideOff: pose([0.1, 0.14, 0.1], 0.12, 0.6, [0.05, 0.1, 0.08], 0.06),
} satisfies Record<string, HandPose>;

export function lerpPose(a: HandPose, b: HandPose, t: number): HandPose {
  const l = (x: number, y: number) => x + (y - x) * t;
  const l3 = (
    x: [number, number, number],
    y: [number, number, number],
  ): [number, number, number] => [l(x[0], y[0]), l(x[1], y[1]), l(x[2], y[2])];
  return {
    curl: {
      index: l3(a.curl.index, b.curl.index),
      middle: l3(a.curl.middle, b.curl.middle),
      ring: l3(a.curl.ring, b.curl.ring),
      pinky: l3(a.curl.pinky, b.curl.pinky),
    },
    spread: l(a.spread, b.spread),
    thumbOut: l(a.thumbOut, b.thumbOut),
    thumb: l3(a.thumb, b.thumb),
  };
}

interface Joint {
  o: THREE.Object3D;
  p0: THREE.Vector3;
  q0: THREE.Quaternion;
}

export interface GhostHand {
  root: THREE.Group;
  side: "left" | "right";
  /** set finger shapes; with a ball (world), fingers stop on its surface
   * (call after place) */
  shape(p: HandPose, ball?: { c: THREE.Vector3; r: number }): void;
  /**
   * place the hand: palm facing `palmN` (world), fingers along `fingers`
   * (world), palm surface at `contact`; `wristBend` turns the hand about
   * `bendAxis` through the wrist (positive = flexed toward the palm)
   */
  place(
    contact: THREE.Vector3,
    palmN: THREE.Vector3,
    fingers: THREE.Vector3,
    wristBend?: number,
  ): void;
  setOpacity(a: number): void;
}

// cel shading in the court's painted palette: a pale sage-white hand (no
// skin tone) in three
// flat steps of light with a dark inked edge, like the ball
const LIT = "#e9efe9";
const MID = "#c3d0c9";
const SHADE = "#8fa39b";
const INK = "#2b211c";

function celMaterials() {
  const uniforms = {
    uWrist: { value: new THREE.Vector3() },
    uDir: { value: new THREE.Vector3(0, 1, 0) },
    uAlpha: { value: 1 },
    uLit: { value: new THREE.Color(LIT) },
    uMid: { value: new THREE.Color(MID) },
    uShade: { value: new THREE.Color(SHADE) },
  };
  const worldVarying = (sh: THREE.WebGLProgramParametersWithUniforms) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vW;\nvarying vec3 vN;",
      )
      .replace(
        "#include <worldpos_vertex>",
        `#include <worldpos_vertex>
        vW = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vN = normalize(mat3(modelMatrix) * objectNormal);`,
      );
  };
  // fade out toward the wrist (there is no arm)
  const fade = `float s = dot(vW - uWrist, uDir);
        float a = smoothstep(-0.005, 0.04, s) * uAlpha;`;
  const head = `#include <common>
        #define HAND_ALPHA 0.6
        #define EDGE_ALPHA 0.75
        varying vec3 vW; varying vec3 vN;
        uniform vec3 uWrist; uniform vec3 uDir; uniform float uAlpha;
        uniform vec3 uLit; uniform vec3 uMid; uniform vec3 uShade;`;

  // both sides, so looking into the open wrist shows the hand, not the ink
  const body = new THREE.MeshBasicMaterial({
    transparent: true,
    side: THREE.DoubleSide,
  });
  body.onBeforeCompile = (sh) => {
    worldVarying(sh);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", head)
      .replace(
        "#include <dithering_fragment>",
        `#include <dithering_fragment>
        vec3 N = normalize(vN);
        if (!gl_FrontFacing) N = -N;
        float l = dot(N, normalize(vec3(0.35, 1.0, 0.45)));
        vec3 col = l > 0.35 ? uLit : l > -0.15 ? uMid : uShade;
        ${fade}
        gl_FragColor = vec4(col, a * HAND_ALPHA);`,
      );
  };

  // the outline: the back faces pushed out along the normals (an inverted
  // hull that follows the skinned fingers)
  const ink = new THREE.MeshBasicMaterial({
    color: INK,
    side: THREE.BackSide,
    transparent: true,
  });
  ink.onBeforeCompile = (sh) => {
    worldVarying(sh);
    sh.vertexShader = sh.vertexShader.replace(
      "#include <skinning_vertex>",
      `#include <skinning_vertex>
      transformed += normalize(objectNormal) * 0.0026;`,
    );
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", head)
      .replace(
        "#include <dithering_fragment>",
        `#include <dithering_fragment>
        // starts later than the body's fade, so the open wrist never shows
        // the inside of the outline
        float s = dot(vW - uWrist, uDir);
        gl_FragColor.a *= smoothstep(0.03, 0.06, s) * uAlpha * EDGE_ALPHA;`,
      );
  };
  // drawn with the see-through things (after the ball), color off
  const depthOnly = new THREE.MeshBasicMaterial({
    colorWrite: false,
    transparent: true,
    side: THREE.DoubleSide,
  });
  return { body, ink, depthOnly, uniforms };
}

export async function loadGhostHands(base = "/hoops/hands/") {
  const loader = new GLTFLoader();
  const [r, l] = await Promise.all([
    loader.loadAsync(base + "right.glb"),
    loader.loadAsync(base + "left.glb"),
  ]);
  return {
    right: makeHand(r.scene, "right"),
    left: makeHand(l.scene, "left"),
  };
}

function makeHand(scene: THREE.Object3D, side: "left" | "right"): GhostHand {
  const root = new THREE.Group();
  root.add(scene);
  const { body, ink, depthOnly, uniforms } = celMaterials();
  const skinned: THREE.SkinnedMesh[] = [];
  scene.traverse((o) => {
    if ((o as THREE.SkinnedMesh).isSkinnedMesh)
      skinned.push(o as THREE.SkinnedMesh);
  });
  for (const mesh of skinned) {
    mesh.material = body;
    mesh.frustumCulled = false;
    mesh.renderOrder = 6;
    const edge = new THREE.SkinnedMesh(mesh.geometry, ink);
    edge.bind(mesh.skeleton, mesh.bindMatrix);
    edge.frustumCulled = false;
    edge.renderOrder = 5;
    mesh.parent!.add(edge);
    // see-through hands (Ben: less prominent): a depth-only pass first, so
    // only the nearest surface draws and fingers never stack up inside
    const depth = new THREE.SkinnedMesh(mesh.geometry, depthOnly);
    depth.bind(mesh.skeleton, mesh.bindMatrix);
    depth.frustumCulled = false;
    depth.renderOrder = 4;
    mesh.parent!.add(depth);
  }
  const get = (n: string): Joint => {
    const o = scene.getObjectByName(n)!;
    return { o, p0: o.position.clone(), q0: o.quaternion.clone() };
  };
  const fingers = Object.fromEntries(
    FINGERS.map((f) => [f, SEGS.map((s) => get(`${f}-finger-${s}`))]),
  ) as Record<Finger, Joint[]>;
  const thumb = THUMB.map(get);
  const wrist = get("wrist");
  // rest frame: fingers point -Y, palm faces -X (right) / +X (left)
  const palmL = new THREE.Vector3(side === "right" ? -1 : 1, 0, 0);
  const fingL = new THREE.Vector3(0, -1, 0);
  // the palm's surface, between the knuckles and the heel of the hand
  const mid = fingers.middle;
  const palmPt = mid[0].p0
    .clone()
    .lerp(mid[1].p0, 0.6)
    .addScaledVector(palmL, 0.016);

  const tmpQ = new THREE.Quaternion();
  const accQ = new THREE.Quaternion();
  const v = new THREE.Vector3();
  const axis = new THREE.Vector3();

  // a ball the fingers rest on (in the joints' own space), if any
  const ballL = new THREE.Vector3();
  let ballR = 0;
  const q = new THREE.Vector3();
  const trial = new THREE.Quaternion();
  const ident = new THREE.Quaternion();
  const chain = (js: Joint[], first: number, rots: THREE.Quaternion[]) => {
    // joints before `first` keep their rest pose; each later joint turns the
    // rest of the chain about itself, but never curls a bone into the ball
    accQ.identity();
    const pos = js[first].p0.clone();
    for (let i = first; i < js.length; i++) {
      const j = js[i];
      if (i > first) {
        v.copy(j.p0)
          .sub(js[i - 1].p0)
          .applyQuaternion(accQ);
        pos.add(v);
      }
      const rot = rots[i - first];
      if (rot) {
        if (ballR > 0 && i + 1 < js.length) {
          const seg = v.copy(js[i + 1].p0).sub(j.p0);
          const clear = (t: number) => {
            trial.slerpQuaternions(ident, rot, t).premultiply(accQ);
            q.copy(seg).applyQuaternion(trial).add(pos);
            return q.distanceTo(ballL) >= ballR;
          };
          if (!clear(1)) {
            let lo = 0;
            let hi = 1;
            if (clear(0))
              for (let k = 0; k < 10; k++) {
                const m = (lo + hi) / 2;
                if (clear(m)) lo = m;
                else hi = m;
              }
            accQ.multiply(trial.slerpQuaternions(ident, rot, lo));
          } else accQ.multiply(rot);
        } else accQ.multiply(rot);
      }
      j.o.position.copy(pos);
      j.o.quaternion.copy(accQ).multiply(j.q0);
    }
  };

  const shape = (p: HandPose, ball?: { c: THREE.Vector3; r: number }) => {
    ballR = 0;
    if (ball) {
      // finger pads rest on the surface (bones are ~9 mm thick)
      const parent = fingers.index[0].o.parent!;
      parent.updateMatrixWorld(true);
      ballL.copy(ball.c);
      parent.worldToLocal(ballL);
      ballR = ball.r + 0.0095;
    }
    FINGERS.forEach((f, fi) => {
      const js = fingers[f];
      const fan = (fi - 1) * p.spread * (side === "right" ? 1 : -1);
      const dir = v.copy(js[2].p0).sub(js[1].p0).normalize();
      axis.crossVectors(dir, palmL).normalize();
      const c = p.curl[f];
      const rots = [
        new THREE.Quaternion()
          .setFromAxisAngle(palmL, fan)
          .multiply(tmpQ.setFromAxisAngle(axis, c[0])),
        new THREE.Quaternion().setFromAxisAngle(axis, c[1]),
        new THREE.Quaternion().setFromAxisAngle(axis, c[2]),
      ];
      chain(js, 1, rots);
    });
    // thumb: swing out from the palm at its base, then curl
    const tdir = v.copy(thumb[1].p0).sub(thumb[0].p0).normalize();
    const tAxis = new THREE.Vector3().crossVectors(tdir, palmL).normalize();
    const out = new THREE.Quaternion().setFromAxisAngle(
      fingL,
      (side === "right" ? -1 : 1) * (p.thumbOut - 0.5),
    );
    chain(thumb, 0, [
      out.multiply(tmpQ.setFromAxisAngle(tAxis, p.thumb[0])),
      new THREE.Quaternion().setFromAxisAngle(tAxis, p.thumb[1]),
      new THREE.Quaternion().setFromAxisAngle(tAxis, p.thumb[2]),
    ]);
  };

  const basis = new THREE.Matrix4();
  const bx = new THREE.Vector3();
  const by = new THREE.Vector3();
  const bz = new THREE.Vector3();
  const pivot = new THREE.Vector3();
  const bendQ = new THREE.Quaternion();
  const place: GhostHand["place"] = (contact, palmN, fingersW, bend = 0) => {
    // local +X/-X = palm normal, local -Y = fingers
    bx.copy(palmN).multiplyScalar(palmL.x).normalize();
    by.copy(fingersW).negate();
    by.addScaledVector(bx, -by.dot(bx)).normalize();
    bz.crossVectors(bx, by);
    basis.makeBasis(bx, by, bz);
    root.quaternion.setFromRotationMatrix(basis);
    root.position
      .copy(contact)
      .sub(v.copy(palmPt).applyQuaternion(root.quaternion));
    if (bend) {
      // flex the wrist: turn the whole hand about the wrist joint, toward
      // the palm
      pivot.copy(wrist.p0).applyQuaternion(root.quaternion).add(root.position);
      axis.crossVectors(fingersW, palmN).normalize();
      bendQ.setFromAxisAngle(axis, bend);
      root.quaternion.premultiply(bendQ);
      root.position.sub(pivot).applyQuaternion(bendQ).add(pivot);
    }
    root.updateMatrixWorld(true);
    // fade toward the wrist, along the hand
    uniforms.uWrist.value.copy(wrist.p0).applyMatrix4(scene.matrixWorld);
    uniforms.uDir.value.copy(fingL).applyQuaternion(root.quaternion);
  };

  return {
    root,
    side,
    shape,
    place,
    setOpacity: (a) => {
      uniforms.uAlpha.value = a;
      root.visible = a > 0.01;
    },
  };
}
