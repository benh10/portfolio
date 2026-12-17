import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/**
 * The court's surroundings: an outdoor park court on a San Francisco hill at
 * golden hour, houses stacked up the hills beyond the fence, fog rolling
 * over the ridge.
 *
 * The hills and houses come from public map data around a real court
 * (terrain from the AWS Terrain Tiles, building footprints and heights from
 * Overture Maps), packed by a build script into /hoops/corona.bin as boxes.
 * It's there for the feel, not as a survey: the houses are simple boxes in a
 * pastel palette and the sky is a painted gradient with a cloud plate.
 *
 * Game axes: the hoop is at the origin, the shooter stands at +z and looks
 * toward -z; +x is to the shooter's right. Units are meters.
 */

// packed by the prep script (see corona.bin): terrain grid, buildings, trees
const GRID = { step: 20, x0: -1600, z0: -1700, nx: 161, nz: 89 };
const N_BUILDINGS = 8743;
const N_TREES = 134;

/** Direction for a compass-ish angle: 0 = straight past the hoop, + = right. */
export const toward = (deg: number, pitch = 0) => {
  const a = THREE.MathUtils.degToRad(deg);
  const p = THREE.MathUtils.degToRad(pitch);
  return new THREE.Vector3(
    Math.sin(a) * Math.cos(p),
    Math.sin(p),
    -Math.cos(a) * Math.cos(p),
  );
};

/** Sun low over the hills, ahead and to the right. */
export const SUN_DIR = toward(66, 9).normalize();

const SKY = {
  zenith: new THREE.Color("#8a9fbb"),
  mid: new THREE.Color("#a6b5c8"),
  horizon: new THREE.Color("#d6d6cc"),
  glow: new THREE.Color("#f7c99a"),
};
export const HAZE = new THREE.Color("#d3d3cb");

const HOUSE_COLORS = [
  "#e8e3d8",
  "#e4ddcd",
  "#d9d0bd",
  "#eeeae2",
  "#c9ccc9",
  "#bcc5cc",
  "#d8c3b4",
  "#c5d0c2",
  "#d7cfb0",
  "#a9adb0",
  "#e9d9c9",
].map((c) => new THREE.Color(c));

export type Scenery = {
  group: THREE.Group;
  /** Put the fog where it ends up, without the roll (reduced motion). */
  settle: () => void;
  /** Drift the fog; t in seconds. */
  update: (t: number) => void;
  ready: Promise<void>;
};

export function createScenery(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
): Scenery {
  const group = new THREE.Group();
  scene.add(group);

  // --- sky: a gradient dome, warmer toward the sun --------------------------
  const skyGeo = new THREE.SphereGeometry(3800, 48, 24);
  const pos = skyGeo.attributes.position as THREE.BufferAttribute;
  const cols = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    const h = Math.max(0, v.y);
    if (h < 0.33) c.copy(SKY.horizon).lerp(SKY.mid, Math.pow(h / 0.33, 0.8));
    else c.copy(SKY.mid).lerp(SKY.zenith, Math.min(1, (h - 0.33) / 0.6));
    const sun = Math.max(0, v.dot(SUN_DIR));
    c.lerp(SKY.glow, Math.pow(sun, 6) * 0.55 * (1 - h));
    cols.set([c.r, c.g, c.b], i * 3);
  }
  skyGeo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
  const sky = new THREE.Mesh(
    skyGeo,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    }),
  );
  sky.renderOrder = -2;
  group.add(sky);

  // an environment map from the sky, so the steel and the ball pick it up
  const envScene = new THREE.Scene();
  envScene.add(sky.clone());
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(envScene, 0.04).texture;
  scene.environmentIntensity = 0.8;
  pmrem.dispose();

  // --- cloud plate: a sunset cumulus, far off, above the ridge ---------------
  const loader = new THREE.TextureLoader();
  const plateDist = 2600;
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      fog: false,
      visible: false,
    }),
  );
  plate.renderOrder = -1;
  const plateLoaded = loader.loadAsync("/hoops/clouds.webp").then((t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    const m = plate.material as THREE.MeshBasicMaterial;
    m.map = t;
    m.visible = true;
    m.needsUpdate = true;
  });
  {
    // ~46° wide, just left of the hoop, its base tucked behind the skyline
    const w = 2 * plateDist * Math.tan(THREE.MathUtils.degToRad(32));
    const h = w * (1052 / 2048);
    const dir = toward(-14, 17);
    plate.position.copy(dir.multiplyScalar(plateDist));
    plate.scale.set(w, h, 1);
    plate.lookAt(0, plate.position.y, 0);
  }
  group.add(plate);

  // --- fog banks rolling over the ridge -------------------------------------
  type Bank = {
    mesh: THREE.Mesh;
    speed: number;
    repeat: number;
    dist: number;
    /** rolls in from `from` degrees to `to` over `secs` after the court opens */
    roll?: { from: number; to: number; secs: number };
  };
  const banks: Bank[] = [];
  const bank = (
    deg: number,
    dist: number,
    y: number,
    w: number,
    h: number,
    opacity: number,
    speed: number,
    tint: THREE.Color,
    roll?: Bank["roll"],
  ) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: tint,
        visible: false,
        transparent: true,
        opacity,
        depthWrite: false,
        fog: false,
      }),
    );
    const p = toward(deg).multiplyScalar(dist);
    m.position.set(p.x, y + h / 2, p.z);
    m.lookAt(0, m.position.y, 0);
    group.add(m);
    banks.push({ mesh: m, speed, repeat: w / 900, dist, roll });
    if (roll) place(m, roll.from, dist);
  };
  const place = (m: THREE.Mesh, deg: number, dist: number) => {
    const p = toward(deg).multiplyScalar(dist);
    m.position.x = p.x;
    m.position.z = p.z;
    m.lookAt(0, m.position.y, 0);
  };
  const fogLit = new THREE.Color("#fff3e6");
  const fogShade = new THREE.Color("#dfe4ea");
  // the big one: fog pouring over the peaks off to the right
  // it rolls in from off to the right over the first couple of minutes
  bank(38, 1500, 60, 1800, 300, 1, 0.0012, fogLit, {
    from: 75,
    to: 38,
    secs: 100,
  });
  bank(22, 1650, 10, 1500, 200, 0.95, 0.0018, fogLit, {
    from: 62,
    to: 24,
    secs: 150,
  });
  bank(48, 1150, 40, 900, 170, 0.75, 0.0026, fogShade, {
    from: 80,
    to: 46,
    secs: 75,
  });
  // a low bank settling over the far side of the city, and thinner wisps
  bank(-16, 1500, -10, 2600, 170, 0.95, 0.0022, fogLit);
  bank(8, 900, -20, 1400, 60, 0.5, 0.0032, fogShade);
  bank(-34, 700, -26, 1100, 50, 0.4, 0.004, fogShade);

  const fogLoaded = loader.loadAsync("/hoops/fog.webp").then((tex) => {
    tex.wrapS = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    for (const b of banks) {
      const t = tex.clone();
      t.repeat.set(b.repeat, 1);
      t.offset.x = Math.random();
      t.needsUpdate = true;
      const m = b.mesh.material as THREE.MeshBasicMaterial;
      m.map = t;
      m.visible = true;
      m.needsUpdate = true;
    }
  });

  // --- terrain + houses + trees from the packed map data ---------------------
  const data = fetch("/hoops/corona.bin")
    .then((r) => r.arrayBuffer())
    .then((buf) => {
      const nGrid = GRID.nx * GRID.nz;
      const H = new Int16Array(buf, 0, nGrid);
      const B = new Int16Array(buf, nGrid * 2, N_BUILDINGS * 7);
      const T = new Int16Array(buf, nGrid * 2 + N_BUILDINGS * 14, N_TREES * 3);

      // terrain: a height grid, toned from dry grass to dark scrub
      const tg = new THREE.PlaneGeometry(
        (GRID.nx - 1) * GRID.step,
        (GRID.nz - 1) * GRID.step,
        GRID.nx - 1,
        GRID.nz - 1,
      );
      tg.rotateX(-Math.PI / 2);
      const tp = tg.attributes.position as THREE.BufferAttribute;
      const tc = new Float32Array(tp.count * 3);
      const ground = new THREE.Color("#7d806b");
      const scrub = new THREE.Color("#4f5a48");
      for (let j = 0; j < GRID.nz; j++)
        for (let i = 0; i < GRID.nx; i++) {
          const k = j * GRID.nx + i;
          const x = GRID.x0 + i * GRID.step;
          const z = GRID.z0 + j * GRID.step;
          const y = H[k] / 10;
          tp.setXYZ(k, x, y, z);
          c.copy(ground).lerp(scrub, THREE.MathUtils.clamp(y / 90, 0, 1));
          tc.set([c.r, c.g, c.b], k * 3);
        }
      tg.setAttribute("color", new THREE.BufferAttribute(tc, 3));
      tg.computeVertexNormals();
      const terrain = new THREE.Mesh(
        tg,
        new THREE.MeshLambertMaterial({ vertexColors: true }),
      );
      terrain.position.y = -0.4; // tuck the court pad edge under our floor
      group.add(terrain);

      // houses: one instanced box each, pastel, shaded by the low sun
      const box = new THREE.BoxGeometry(1, 1, 1);
      box.translate(0, 0.5, 0);
      const houses = new THREE.InstancedMesh(
        box,
        new THREE.MeshLambertMaterial(),
        N_BUILDINGS,
      );
      const m4 = new THREE.Matrix4();
      const q = new THREE.Quaternion();
      const up = new THREE.Vector3(0, 1, 0);
      const s = new THREE.Vector3();
      const p = new THREE.Vector3();
      for (let i = 0; i < N_BUILDINGS; i++) {
        const o = i * 7;
        p.set(B[o] / 4, B[o + 5] / 10 - 0.4, B[o + 1] / 4);
        q.setFromAxisAngle(up, -B[o + 4] / 1e4);
        s.set(B[o + 2] / 10, B[o + 6] / 10, B[o + 3] / 10);
        m4.compose(p, q, s);
        houses.setMatrixAt(i, m4);
        // stable pseudo-random color per house
        const r =
          Math.abs(Math.sin(i * 12.9898 + B[o] * 0.13) * 43758.5453) % 1;
        houses.setColorAt(i, HOUSE_COLORS[Math.floor(r * HOUSE_COLORS.length)]);
      }
      houses.instanceMatrix.needsUpdate = true;
      group.add(houses);

      // trees: soft dark blobs (mapped street trees)
      const pts: [number, number, number][] = [];
      for (let i = 0; i < N_TREES; i++)
        pts.push([T[i * 3] / 4, T[i * 3 + 1] / 4, T[i * 3 + 2] / 4]);
      const blob = new THREE.IcosahedronGeometry(1, 2);
      const trees = new THREE.InstancedMesh(
        blob,
        new THREE.MeshLambertMaterial({ color: "#3c4a38" }),
        pts.length * 2,
      );
      let n = 0;
      pts.forEach(([x, z, y], i) => {
        const r = 4 + (i % 4);
        // trunk-less canopy, two lumps so it doesn't read as a ball
        p.set(x, y + r * 1.3, z);
        s.set(r, r * 0.9, r);
        trees.setMatrixAt(n++, m4.compose(p, q.identity(), s));
        p.set(x + r * 0.5, y + r * 1.8, z - r * 0.2);
        s.set(r * 0.7, r * 0.65, r * 0.7);
        trees.setMatrixAt(n++, m4.compose(p, q.identity(), s));
      });
      trees.castShadow = true;
      group.add(trees);
    });

  const ready = Promise.all([data, plateLoaded, fogLoaded]).then(() => {});
  let t0 = -1;
  return {
    group,
    ready,
    settle: () => {
      for (const b of banks) if (b.roll) place(b.mesh, b.roll.to, b.dist);
    },
    update: (t) => {
      for (const b of banks) {
        const map = (b.mesh.material as THREE.MeshBasicMaterial).map;
        if (!map) continue;
        map.offset.x = (map.offset.x + b.speed * 0.016) % 1;
        b.mesh.position.y += Math.sin(t * 0.07 + b.speed * 900) * 0.004;
        if (b.roll) {
          if (t0 < 0) t0 = t;
          const k = Math.min(1, (t - t0) / b.roll.secs);
          const e = 1 - Math.pow(1 - k, 2.2); // slows as it settles
          place(b.mesh, b.roll.from + (b.roll.to - b.roll.from) * e, b.dist);
        }
      }
    },
  };
}

/** The hoop model (built in Blender, see public/hoops/hoop.glb). */
export function loadHoop(): Promise<THREE.Group> {
  return new GLTFLoader().loadAsync("/hoops/hoop.glb").then((g) => {
    g.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      m.receiveShadow = true;
    });
    return g.scene;
  });
}
