import * as THREE from "three";
import { createSound } from "./sound";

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
  /** Desktop power meter: 0-1 while charging, null otherwise. */
  onPower: (p: number | null) => void;
};

export type Hoops = {
  shoot: () => void;
  setMuted: (m: boolean) => void;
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
const ORANGE = "#ef6a2a";
const SEAM = "#1a1410";

const NET_STRANDS = 16;
const NET_ROWS = 8;
const NET_LEN = 0.44;
const NET_BOTTOM_R = 0.6;

type V3 = THREE.Vector3;

export function createHoops(
  canvas: HTMLCanvasElement,
  ev: HoopsEvents,
  opts: { muted: boolean; reduceMotion: boolean; sideView: boolean },
): Hoops {
  const css = (name: string, fb: string) =>
    getComputedStyle(canvas).getPropertyValue(name).trim() || fb;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 60);
  const sound = createSound(opts.muted);

  // --- lights ---------------------------------------------------------------
  scene.add(new THREE.HemisphereLight(0xffffff, 0x888070, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(2.5, 8, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -10;
  sun.shadow.camera.right = 10;
  sun.shadow.camera.top = 10;
  sun.shadow.camera.bottom = -10;
  sun.shadow.camera.far = 30;
  sun.shadow.radius = 4;
  scene.add(sun);

  // --- floor: page color, court lines, a shadow catcher -----------------------
  // A quiet gym to ground the hoop: maple planks (toned toward the page), a
  // back wall with tall panels and a padded base, catching the hoop's shadow.
  const floorMat = new THREE.MeshBasicMaterial({ map: plankTexture() });
  floorMat.map!.wrapS = floorMat.map!.wrapT = THREE.RepeatWrapping;
  floorMat.map!.repeat.set(50, 50);
  const WALL_Z = BOARD_Z - 3.4;
  const wallMat = new THREE.MeshStandardMaterial({ roughness: 0.95 });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(200, 14), wallMat);
  wall.position.set(0, 7, WALL_Z);
  wall.receiveShadow = true;
  scene.add(wall);
  const padMat = new THREE.MeshStandardMaterial({ roughness: 0.8 });
  const pad = new THREE.Mesh(new THREE.BoxGeometry(200, 1.5, 0.08), padMat);
  pad.position.set(0, 0.75, WALL_Z + 0.04);
  pad.receiveShadow = true;
  scene.add(pad);
  const seamMat = new THREE.LineBasicMaterial({ transparent: true });
  const seamPts: THREE.Vector3[] = [];
  for (let x = -96; x <= 96; x += 2.4) {
    seamPts.push(
      new THREE.Vector3(x, 1.5, WALL_Z + 0.01),
      new THREE.Vector3(x, 14, WALL_Z + 0.01),
    );
  }
  seamPts.push(
    new THREE.Vector3(-100, 6.2, WALL_Z + 0.01),
    new THREE.Vector3(100, 6.2, WALL_Z + 0.01),
  );
  scene.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(seamPts),
      seamMat,
    ),
  );
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), floorMat);
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.ShadowMaterial({ opacity: 0.22 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  shadow.receiveShadow = true;
  scene.add(shadow);

  const lineMat = new THREE.LineBasicMaterial({ transparent: true });
  const courtLines = new THREE.Group();
  const addLine = (pts: [number, number][]) => {
    const g = new THREE.BufferGeometry().setFromPoints(
      pts.map(([x, z]) => new THREE.Vector3(x, 0.004, z)),
    );
    courtLines.add(new THREE.Line(g, lineMat));
  };
  // lane, free-throw circle, three-point arc, baseline
  const base = BOARD_Z - 1.2;
  addLine([
    [-2.45, base],
    [-2.45, 4.6],
    [2.45, 4.6],
    [2.45, base],
  ]);
  const arc = (r: number, cz: number, a0: number, a1: number) => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 48; i++) {
      const a = a0 + ((a1 - a0) * i) / 48;
      pts.push([Math.sin(a) * r, cz + Math.cos(a) * r]);
    }
    addLine(pts);
  };
  arc(1.8, 4.6, -Math.PI / 2, Math.PI / 2);
  arc(6.75, 0, -1.35, 1.35);
  addLine([
    [-9, base],
    [9, base],
  ]);
  scene.add(courtLines);

  // --- hoop: pole, backboard, rim --------------------------------------------
  const inkMat = new THREE.MeshStandardMaterial({ roughness: 0.6 });
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.07, BOARD_BOTTOM + 0.5, 16),
    inkMat,
  );
  pole.position.set(0, (BOARD_BOTTOM + 0.5) / 2, BOARD_Z - 1.0);
  pole.castShadow = true;
  scene.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.0), inkMat);
  arm.position.set(0, BOARD_BOTTOM + 0.4, BOARD_Z - 0.53);
  scene.add(arm);

  const boardMat = new THREE.MeshStandardMaterial({
    transparent: true,
    opacity: 0.16,
    roughness: 0.1,
    metalness: 0,
  });
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(BOARD_W, BOARD_H, 0.03),
    boardMat,
  );
  board.position.set(0, BOARD_BOTTOM + BOARD_H / 2, BOARD_Z - 0.015);
  scene.add(board);
  const boardEdgeMat = new THREE.LineBasicMaterial();
  const boardEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(board.geometry),
    boardEdgeMat,
  );
  boardEdges.position.copy(board.position);
  scene.add(boardEdges);
  // the shooter's square, as a flat frame on the glass
  const square = new THREE.Mesh(
    frameGeometry(0.59, 0.45, 0.05),
    new THREE.MeshBasicMaterial({ color: ORANGE }),
  );
  square.position.set(0, RIM_Y + 0.15 + 0.225, BOARD_Z + 0.002);
  scene.add(square);
  // board border, thick
  const border = new THREE.Mesh(
    frameGeometry(BOARD_W, BOARD_H, 0.05),
    new THREE.MeshBasicMaterial(),
  );
  border.position.set(0, board.position.y, BOARD_Z + 0.002);
  scene.add(border);

  const rimMat = new THREE.MeshStandardMaterial({
    color: ORANGE,
    roughness: 0.35,
    metalness: 0.3,
  });
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(RIM_R, RIM_TUBE * 1.6, 10, 48),
    rimMat,
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0, RIM_Y, 0);
  rim.castShadow = true;
  scene.add(rim);
  const bracket = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.03, -BOARD_Z - RIM_R),
    rimMat,
  );
  bracket.position.set(0, RIM_Y - 0.01, BOARD_Z + (-BOARD_Z - RIM_R) / 2);
  scene.add(bracket);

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
  const netMat = new THREE.MeshStandardMaterial({ roughness: 0.95 });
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
  const ballMesh = new THREE.Mesh(
    new THREE.SphereGeometry(BALL_R, 64, 40),
    (() => {
      const t = ballTextures();
      return new THREE.MeshStandardMaterial({
        map: t.map,
        bumpMap: t.bump,
        bumpScale: 2.2,
        roughnessMap: t.rough,
        roughness: 1,
      });
    })(),
  );
  ballMesh.castShadow = true;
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
  let scored = false;
  let touchedRim = false;
  let touchedBoard = false;
  let streak = 0;
  let raf = 0;
  let last = 0;

  const holdPos = () =>
    new THREE.Vector3(spot.x, opts.sideView ? 1.32 : 1.15, spot.z).add(
      new THREE.Vector3(-spot.x, 0, -spot.z).normalize().multiplyScalar(0.5),
    );

  const placeCamera = () => {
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
      const look = new THREE.Vector3(0, RIM_Y - 0.1, 0).lerp(
        holdPos(),
        0.56,
      );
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
    // after a make, a new spot (farther as the streak grows); after a miss,
    // try again from somewhere close
    const far = madeIt ? Math.min(1, 0.25 + streak * 0.12) : 0.2;
    const dist = 3.4 + far * 3 * Math.random() + far;
    const ang = (Math.random() - 0.5) * 1.6;
    spot.set(Math.sin(ang) * dist, 0, Math.cos(ang) * dist);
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
    shotT = 0;
    endT = -1;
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
      ball.v.addScaledVector(n, -vn * 1.55); // restitution 0.55
      ball.v.multiplyScalar(0.94);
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
      ball.v.z = -ball.v.z * 0.6;
      ball.v.x *= 0.9;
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
    const pz = ball.p.z - pole.position.z;
    const pd = Math.hypot(px, pz);
    if (pd < BALL_R + 0.07 && ball.p.y < BOARD_BOTTOM) {
      const nx = px / pd;
      const nz = pz / pd;
      ball.p.x = nx * (BALL_R + 0.07);
      ball.p.z = pole.position.z + nz * (BALL_R + 0.07);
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
      if (
        endT < 0 &&
        (resting || gone || shotT > 4.5 || (scored && shotT > 2.2))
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
        if (endT > 0.7) newSpot(scored);
      }
    }
    chargeTick(now);
    writeNet();
    renderer.render(scene, camera);
    updateArc();
    if (flying || netEnergy > 1e-7 || drag || charge) kick();
    else last = 0;
  };
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };

  // --- theme + size ----------------------------------------------------------
  const applyTheme = () => {
    const page = new THREE.Color(css("--color-page", "#0e0e0e"));
    const ink = new THREE.Color(css("--color-ink", "#f4f1ea"));
    const dark = page.getHSL({ h: 0, s: 0, l: 0 }).l < 0.5;
    scene.background = page;
    scene.fog = new THREE.Fog(page, 24, 70);
    const tone = (c: THREE.Color, amt: number) => page.clone().lerp(c, amt);
    floorMat.color.copy(tone(new THREE.Color("#c98a4b"), dark ? 0.16 : 0.22));
    wallMat.color.copy(tone(ink, dark ? 0.06 : 0.05));
    padMat.color.copy(tone(ink, dark ? 0.14 : 0.3));
    // in light mode, lift the wall back up to paper so it doesn't go grey
    wallMat.emissive.copy(
      dark ? new THREE.Color(0) : wallMat.color.clone().multiplyScalar(0.55),
    );
    padMat.emissive.copy(
      dark ? new THREE.Color(0) : padMat.color.clone().multiplyScalar(0.4),
    );
    seamMat.color.copy(ink);
    seamMat.opacity = 0.07;
    lineMat.color.copy(ink);
    arcMat.color.copy(ink);
    lineMat.opacity = 0.18;
    inkMat.color.copy(ink);
    boardMat.color.copy(
      dark ? new THREE.Color("#ffffff") : new THREE.Color("#dfe7ea"),
    );
    boardEdgeMat.color.copy(ink);
    (border.material as THREE.MeshBasicMaterial).color.copy(ink);
    netMat.color.copy(
      dark ? new THREE.Color("#f4f1ea") : new THREE.Color("#121212"),
    );
    (shadow.material as THREE.ShadowMaterial).opacity = dark ? 0.5 : 0.2;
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
    kick();
  };

  // --- input: flick ----------------------------------------------------------
  let drag: { id: number; pts: { x: number; y: number; t: number }[] } | null =
    null;
  const local = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, t: e.timeStamp };
  };
  const ballOnScreen = () => {
    const v = ball.p.clone().project(camera);
    return {
      x: ((v.x + 1) / 2) * canvas.clientWidth,
      y: ((1 - v.y) / 2) * canvas.clientHeight,
    };
  };
  const onDown = (e: PointerEvent) => {
    if (e.pointerType === "mouse") return onMouseDown(e);
    touchMode = true;
    sound.unlock();
    if (flying || drag) return;
    const p = local(e);
    const b = ballOnScreen();
    const reach = Math.max(70, canvas.clientHeight * 0.16);
    // grab near the ball, or anywhere in the lower part of the court
    if (
      Math.hypot(p.x - b.x, p.y - b.y) > reach &&
      p.y < canvas.clientHeight * 0.55
    )
      return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, pts: [p] };
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "mouse") return onMouseMove(e);
    if (!drag || e.pointerId !== drag.id) return;
    const p = local(e);
    drag.pts.push(p);
    while (drag.pts.length > 2 && p.t - drag.pts[0].t > 110) drag.pts.shift();
    canvas.style.cursor = "grabbing";
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerType === "mouse") return onMouseUp(e);
    if (!drag || e.pointerId !== drag.id) return;
    const pts = drag.pts;
    drag = null;
    canvas.style.cursor = "default";
    if (e.type === "pointercancel" || pts.length < 2) return;
    const a = pts[0];
    const b = pts[pts.length - 1];
    const up = a.y - b.y;
    const side = b.x - a.x;
    if (up < 12) return; // a flick goes up
    const dt = Math.max(0.016, (b.t - a.t) / 1000);
    const speed = Math.hypot(up, side) / dt;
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

  // --- input: desktop arc + power ------------------------------------------
  // First person. Moving the mouse up and down shapes the arc (a higher or
  // flatter launch), left and right aims; the dotted path shows most of the
  // flight.
  // Hold the button and the power meter swings up and down, the path
  // stretching and shrinking with it; let go when it threads the hoop.
  let lift = 0.5; // 0..1 from the mouse's height
  let aimX = 0; // -1..1 from the mouse's left/right
  let hovering = false;
  let charge: { t0: number; p: number } | null = null;
  const meter = (now: number) => {
    const ph = ((now - charge!.t0) / 1150) % 2; // 1.15 s up, 1.15 s down
    return ph < 1 ? ph : 2 - ph;
  };
  const mouseVelocity = (p: number) => {
    const s = idealShot(ball.p);
    const theta = ((38 + lift * 36) * Math.PI) / 180;
    const sp = s.speed * (0.78 + 0.4 * p);
    return s.dir
      .clone()
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), -aimX * 0.22)
      .multiplyScalar(Math.cos(theta) * sp)
      .setY(Math.sin(theta) * sp);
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
  const aimArc = new THREE.Points(arcGeo, arcMat);
  aimArc.frustumCulled = false;
  aimArc.visible = false;
  scene.add(aimArc);
  const updateArc = () => {
    aimArc.visible = hovering && !flying && !touchMode;
    if (!aimArc.visible) return;
    const p = charge ? charge.p : 0;
    const v = mouseVelocity(p);
    // the first part of the flight only; judging the rest is the game
    const flat = Math.hypot(v.x, v.z);
    const tRim = Math.hypot(ball.p.x, ball.p.z) / Math.max(0.1, flat);
    const span = tRim * 0.15;
    const pos = arcGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < arcPts; i++) {
      const t = (span * (i + 1)) / arcPts;
      pos.setXYZ(
        i,
        ball.p.x + v.x * t,
        ball.p.y + v.y * t - 0.5 * G * t * t,
        ball.p.z + v.z * t,
      );
    }
    pos.needsUpdate = true;
  };
  let touchMode = false;

  const onMouseMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    touchMode = false;
    hovering = true;
    const r = canvas.getBoundingClientRect();
    lift = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / r.height));
    aimX = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    kick();
  };
  const onMouseLeave = () => {
    hovering = false;
    kick();
  };
  const onMouseDown = (e: PointerEvent) => {
    sound.unlock();
    if (flying || charge) return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    charge = { t0: performance.now(), p: 0 };
    kick();
  };
  const onMouseUp = (e: PointerEvent) => {
    if (!charge) return;
    const p = charge.p;
    charge = null;
    ev.onPower(null);
    if (e.type === "pointercancel") return kick();
    launch(0, 0.78 + 0.4 * p, mouseVelocity(p));
  };
  const chargeTick = (now: number) => {
    if (!charge) return;
    charge.p = meter(now);
    ev.onPower(charge.p);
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
    shoot: shootForMe,
    setMuted: (m) => sound.setMuted(m),
    redraw: kick,
    destroy: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onMouseLeave);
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

/** A flat rectangular frame of width w, height h and bar thickness t. */
function frameGeometry(w: number, h: number, t: number) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, -h / 2);
  s.lineTo(w / 2, -h / 2);
  s.lineTo(w / 2, h / 2);
  s.lineTo(-w / 2, h / 2);
  s.closePath();
  const hole = new THREE.Path();
  hole.moveTo(-w / 2 + t, -h / 2 + t);
  hole.lineTo(-w / 2 + t, h / 2 - t);
  hole.lineTo(w / 2 - t, h / 2 - t);
  hole.lineTo(w / 2 - t, -h / 2 + t);
  hole.closePath();
  s.holes.push(hole);
  return new THREE.ShapeGeometry(s);
}

/** Faint maple planks: long boards with soft grain, mostly white so the
 * floor color shows through. */
function plankTexture() {
  const S = 512;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, S, S);
  const boards = 8;
  const bw = S / boards;
  for (let i = 0; i < boards; i++) {
    const shade = 242 + Math.floor(Math.random() * 12);
    g.fillStyle = `rgb(${shade},${shade},${shade})`;
    g.fillRect(i * bw, 0, bw, S);
    // grain
    for (let k = 0; k < 14; k++) {
      g.strokeStyle = `rgba(0,0,0,${0.02 + Math.random() * 0.03})`;
      g.lineWidth = 1;
      g.beginPath();
      const x = i * bw + Math.random() * bw;
      g.moveTo(x, 0);
      g.bezierCurveTo(x + 4, S * 0.3, x - 4, S * 0.6, x + 2, S);
      g.stroke();
    }
    // board joints
    g.fillStyle = "rgba(0,0,0,0.07)";
    g.fillRect(i * bw, 0, 1.5, S);
    const end = Math.random() * S;
    g.fillRect(i * bw, end, bw, 1.5);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/**
 * The ball's skin, drawn on equirectangular canvases: a color map (orange
 * with a little tonal variation and dark channel seams), a bump map (the
 * pebbled grain, with the seams pressed in) and a roughness map (pebbles a
 * touch shinier on top, seams matte).
 */
function ballTextures() {
  const W = 2048;
  const H = 1024;
  const mk = () => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    return [c, c.getContext("2d")!] as const;
  };
  const [cc, g] = mk();
  const [bc, bg] = mk();
  const [rc, rg] = mk();

  // base
  g.fillStyle = ORANGE;
  g.fillRect(0, 0, W, H);
  bg.fillStyle = "#606060";
  bg.fillRect(0, 0, W, H);
  rg.fillStyle = "#c8c8c8";
  rg.fillRect(0, 0, W, H);

  // soft tonal blotches, like leather that's been played with
  for (let i = 0; i < 70; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const r = 60 + Math.random() * 180;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    const dark = Math.random() < 0.55;
    grd.addColorStop(
      0,
      dark ? "rgba(120,40,10,0.09)" : "rgba(255,170,110,0.08)",
    );
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // pebbles: a dense field of small domes. Stretch them sideways toward the
  // poles so they stay round on the sphere.
  for (let i = 0; i < 70000; i++) {
    const y = Math.random() * H;
    const lat = (y / H - 0.5) * Math.PI;
    const stretch = 1 / Math.max(0.15, Math.cos(lat));
    if (Math.random() > Math.cos(lat) + 0.1) continue; // fewer near poles
    const x = Math.random() * W;
    const r = 2.2 + Math.random() * 1.6;
    bg.fillStyle = `rgba(255,255,255,${0.35 + Math.random() * 0.3})`;
    bg.beginPath();
    bg.ellipse(x, y, r * stretch, r, 0, 0, Math.PI * 2);
    bg.fill();
    g.fillStyle =
      Math.random() < 0.5 ? "rgba(255,190,140,0.10)" : "rgba(90,30,5,0.10)";
    g.beginPath();
    g.ellipse(x, y, r * stretch * 0.8, r * 0.8, 0, 0, Math.PI * 2);
    g.fill();
    rg.fillStyle = "rgba(150,150,150,0.25)";
    rg.beginPath();
    rg.ellipse(x, y, r * stretch * 0.6, r * 0.6, 0, 0, Math.PI * 2);
    rg.fill();
  }

  // seams: an equator, a great circle through the poles, two curved panels
  const seams = (ctx: CanvasRenderingContext2D, color: string, w: number) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, H / 2);
    ctx.lineTo(W, H / 2);
    for (const u of [W * 0.25, W * 0.75]) {
      ctx.moveTo(u, 0);
      ctx.lineTo(u, H);
    }
    ctx.stroke();
    for (const u0 of [0, W * 0.5])
      for (const side of [-1, 1])
        for (const shift of [0, W]) {
          ctx.beginPath();
          for (let i = 0; i <= 96; i++) {
            const v = (i / 96) * H;
            const x =
              shift + u0 + side * W * 0.11 * Math.sin((i / 96) * Math.PI);
            if (i === 0) ctx.moveTo(x, v);
            else ctx.lineTo(x, v);
          }
          ctx.stroke();
        }
  };
  seams(g, SEAM, 16);
  seams(bg, "#000000", 22); // pressed-in channels, wider than the ink line
  seams(rg, "#ffffff", 16); // matte rubber

  const tex = (c: HTMLCanvasElement, color: boolean) => {
    const t = new THREE.CanvasTexture(c);
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  return { map: tex(cc, true), bump: tex(bc, false), rough: tex(rc, false) };
}
