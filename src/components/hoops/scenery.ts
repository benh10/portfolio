import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/**
 * The court's surroundings: an outdoor park court on a San Francisco hill at
 * golden hour, houses stacked up the hills beyond the fence, fog rolling
 * over the ridge.
 *
 * The hills are a painted backdrop (Midjourney); the sky is a gradient dome
 * with a cloud plate from Ben's own photo of the view from the court.
 *
 * Game axes: the hoop is at the origin, the shooter stands at +z and looks
 * toward -z; +x is to the shooter's right. Units are meters.
 */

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

export type Scenery = {
  group: THREE.Group;
  face: (yaw: number) => void;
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
  // soft ends and a soft base, so a bank never shows its rectangle
  const bankEdges = (() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 64;
    const g = c.getContext("2d")!;
    const h = g.createLinearGradient(0, 0, 256, 0);
    h.addColorStop(0, "#000");
    h.addColorStop(0.25, "#fff");
    h.addColorStop(0.75, "#fff");
    h.addColorStop(1, "#000");
    g.fillStyle = h;
    g.fillRect(0, 0, 256, 64);
    const v = g.createLinearGradient(0, 0, 0, 64);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(0.7, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,0,0,1)");
    g.fillStyle = v;
    g.fillRect(0, 0, 256, 64);
    return new THREE.CanvasTexture(c);
  })();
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
        alphaMap: bankEdges,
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
  bank(38, 380, 46, 560, 130, 0.95, 0.0016, fogLit, {
    from: 80,
    to: 36,
    secs: 100,
  });
  bank(24, 390, 26, 480, 95, 0.85, 0.0022, fogLit, {
    from: 70,
    to: 22,
    secs: 150,
  });
  bank(50, 330, 30, 300, 80, 0.7, 0.003, fogShade, {
    from: 85,
    to: 48,
    secs: 75,
  });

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

  // --- the hillside: a painted backdrop (Midjourney, chosen by Ben) --------
  // Hills of pastel houses with fog pouring over the right ridge, on the
  // inside of a wide cylinder. It turns with the view so it always fills it,
  // like a skybox: from up here everything is far enough away for that.
  const R = 400;
  const SPAN = THREE.MathUtils.degToRad(124);
  const ASPECT = 3; // the painting's width / height
  const arcLen = R * SPAN;
  const bottom = -R * Math.tan(THREE.MathUtils.degToRad(13));
  const hillsGeo = new THREE.CylinderGeometry(
    R,
    R,
    arcLen / ASPECT,
    64,
    1,
    true,
    Math.PI - SPAN / 2,
    SPAN,
  );
  const hills = new THREE.Mesh(
    hillsGeo,
    new THREE.MeshBasicMaterial({
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      fog: false,
      visible: false,
    }),
  );
  hills.position.y = bottom + arcLen / ASPECT / 2;
  hills.renderOrder = -1;
  const backdrop = new THREE.Group();
  backdrop.add(hills);
  // the clouds and fog turn with it, so the picture holds together
  backdrop.add(plate);
  for (const b of banks) backdrop.add(b.mesh);
  group.add(backdrop);
  const hillsLoaded = loader.loadAsync("/hoops/hills.webp").then((t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    // the cylinder's inside reads mirrored; flip it back
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.x = -1;
    const m = hills.material as THREE.MeshBasicMaterial;
    m.map = t;
    m.visible = true;
    m.needsUpdate = true;
  });

  // ground beyond the fence, falling away off the hill
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(16, 48),
    new THREE.MeshLambertMaterial({ color: "#4c5845" }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.05;
  group.add(ground);

  const ready = Promise.all([hillsLoaded, plateLoaded, fogLoaded]).then(
    () => {},
  );
  let t0 = -1;
  return {
    group,
    ready,
    /** Turn the backdrop to face where the camera looks (yaw, radians). */
    face: (yaw: number) => {
      backdrop.rotation.y = yaw;
    },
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
