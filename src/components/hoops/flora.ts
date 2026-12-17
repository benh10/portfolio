import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { paint, outline, PALETTE } from "./paint";

/**
 * Stylized trees and shrubs for the verge past the fence (Ben, Dec 17: real
 * models, since you walk right up to them now). Built like the rest of the
 * court: chunky painted shapes, three-step toon light and a dark outline.
 * After Ben's photo of the court: a big leafy tree behind the left side, a
 * dark flat-topped cypress on the right, and low shrubs along the path, some
 * with pink flowers.
 */

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** A lumpy foliage blob: an icosphere with its surface pushed in and out. */
function blobGeo(seed: number) {
  const g = new THREE.IcosahedronGeometry(1, 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n =
      1 +
      0.09 * Math.sin(v.x * 4.1 + seed) * Math.sin(v.y * 3.7 + seed * 1.7) +
      0.06 * Math.sin(v.z * 6.3 - seed * 0.6);
    v.multiplyScalar(n);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

/** Leafy clumps merged into one mesh (one draw) with one outline. */
function foliage(
  blobs: { p: THREE.Vector3; s: THREE.Vector3 }[],
  color: string,
) {
  const geos = blobs.map((b, i) => {
    const g = blobGeo(i * 1.37 + Math.random() * 10);
    g.scale(b.s.x, b.s.y, b.s.z);
    g.translate(b.p.x, b.p.y, b.p.z);
    return g;
  });
  const geo = mergeGeometries(geos)!;
  const mesh = new THREE.Mesh(geo, paint(color));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.add(outline(geo, 1.0, PALETTE.seam));
  // an inverted hull scaled about the tree's own origin would drift off the
  // outer clumps, so push the outline out along the normals instead
  const hull = mesh.children[0] as THREE.Mesh;
  hull.material = new THREE.MeshBasicMaterial({
    color: "#2a3328",
    side: THREE.BackSide,
  });
  (hull.material as THREE.MeshBasicMaterial).onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace(
      "#include <begin_vertex>",
      "vec3 transformed = position + normal * 0.045;",
    );
  };
  return mesh;
}

function trunk(
  path: [number, number, number][],
  r0: number,
  r1: number,
  color = PALETTE.umber,
) {
  const curve = new THREE.CatmullRomCurve3(
    path.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  );
  const geo = new THREE.TubeGeometry(curve, 16, 1, 8);
  // taper from r0 at the base to r1 at the tip
  const p = geo.attributes.position as THREE.BufferAttribute;
  const n = geo.attributes.normal as THREE.BufferAttribute;
  const segs = 17;
  for (let i = 0; i < p.count; i++) {
    const ring = Math.floor(i / 9);
    const t = ring / (segs - 1);
    const r = r0 + (r1 - r0) * t;
    const c = curve.getPoint(Math.min(1, t));
    p.setXYZ(i, c.x + n.getX(i) * r, c.y + n.getY(i) * r, c.z + n.getZ(i) * r);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, paint(color));
  mesh.castShadow = true;
  return mesh;
}

/** The big leafy street tree from Ben's photo: wide, rounded, a bit loose. */
export function leafyTree(height = 6) {
  const g = new THREE.Group();
  const k = height / 6;
  g.add(
    trunk(
      [
        [0, 0, 0],
        [0.1, 1.4, 0],
        [-0.15, 2.6, 0.1],
      ],
      0.2 * k,
      0.1 * k,
    ),
  );
  g.add(
    trunk(
      [
        [0, 1.6, 0],
        [0.8, 2.6, 0.2],
        [1.5, 3.4, 0.1],
      ],
      0.1 * k,
      0.05 * k,
    ),
  );
  g.add(
    trunk(
      [
        [0, 1.9, 0],
        [-0.9, 2.9, -0.2],
        [-1.5, 3.6, 0],
      ],
      0.1 * k,
      0.05 * k,
    ),
  );
  const blobs: { p: THREE.Vector3; s: THREE.Vector3 }[] = [];
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * Math.PI * 2 + rnd(-0.3, 0.3);
    const rr = rnd(0.6, 1.9);
    const s = rnd(0.8, 1.25);
    blobs.push({
      p: new THREE.Vector3(
        Math.cos(a) * rr,
        rnd(3.3, 4.9),
        Math.sin(a) * rr * 0.75,
      ),
      s: new THREE.Vector3(s * 1.1, s * 0.85, s),
    });
  }
  blobs.push({
    p: new THREE.Vector3(0, 5.1, 0),
    s: new THREE.Vector3(1.3, 1, 1.2),
  });
  const top = foliage(blobs, "#6f8f5a");
  top.scale.setScalar(k);
  // a few lighter clumps catching the sun on top
  const lit = foliage(
    [0, 1, 2, 3].map(() => ({
      p: new THREE.Vector3(rnd(-1.2, 1.2), rnd(4.6, 5.4), rnd(-0.6, 0.6)),
      s: new THREE.Vector3(0.75, 0.55, 0.7),
    })),
    "#9db26e",
  );
  lit.scale.setScalar(k);
  g.add(top, lit);
  return g;
}

/** Monterey cypress: dark, windswept, foliage in flat shelves. */
export function cypress(height = 7) {
  const g = new THREE.Group();
  const k = height / 7;
  g.add(
    trunk(
      [
        [0, 0, 0],
        [0.2, 2.5, 0],
        [-0.1, 5.5, 0],
      ],
      0.22 * k,
      0.08 * k,
      "#4a3a30",
    ),
  );
  const blobs: { p: THREE.Vector3; s: THREE.Vector3 }[] = [];
  const shelves = [2.4, 3.4, 4.3, 5.2, 6.1, 6.8];
  shelves.forEach((y, i) => {
    const w = 1.9 - i * 0.22;
    for (let j = 0; j < 3; j++)
      blobs.push({
        p: new THREE.Vector3(rnd(-w * 0.6, w * 0.6) - 0.35, y, rnd(-0.5, 0.5)),
        s: new THREE.Vector3(w * 0.8, 0.42, w * 0.55),
      });
  });
  const f = foliage(blobs, "#3f5540");
  f.scale.setScalar(k);
  g.add(f);
  return g;
}

/** A low rounded shrub; with flowers it gets pink blossom dots. */
export function shrub(size = 1, flowers = false) {
  const g = new THREE.Group();
  const n = 4 + Math.floor(Math.random() * 3);
  const blobs = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const s = rnd(0.32, 0.5);
    return {
      p: new THREE.Vector3(
        Math.cos(a) * rnd(0.2, 0.45),
        s * 0.8 + rnd(0, 0.15),
        Math.sin(a) * rnd(0.15, 0.35),
      ),
      s: new THREE.Vector3(s * 1.15, s, s),
    };
  });
  const tones = ["#5f7a50", "#6c8656", "#56704c"];
  const f = foliage(blobs, tones[Math.floor(Math.random() * tones.length)]);
  g.add(f);
  if (flowers) {
    const dots: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 26; i++) {
      const b = blobs[Math.floor(Math.random() * blobs.length)];
      const d = new THREE.Vector3(rnd(-1, 1), rnd(0.2, 1), rnd(-1, 1))
        .normalize()
        .multiply(b.s)
        .multiplyScalar(1.02)
        .add(b.p);
      const s = new THREE.IcosahedronGeometry(rnd(0.035, 0.06), 0);
      s.translate(d.x, d.y, d.z);
      dots.push(s);
    }
    const bloom = new THREE.Mesh(mergeGeometries(dots)!, paint("#e58bb0"));
    g.add(bloom);
  }
  g.scale.setScalar(size);
  return g;
}

/**
 * Plant the verge. `fence` is the fence line (court half width and back
 * line); trees go past the path, shrubs along the outer edge, nothing on
 * the path itself. Returns a sway update for the breeze.
 */
export function plantVerge(
  scene: THREE.Scene,
  fence: { side: number; back: number },
) {
  const root = new THREE.Group();
  const swayers: { o: THREE.Object3D; ph: number; amp: number }[] = [];
  const place = (o: THREE.Object3D, x: number, z: number, amp: number) => {
    o.position.set(x, -0.02, z);
    o.rotation.y = rnd(0, Math.PI * 2);
    root.add(o);
    swayers.push({ o, ph: rnd(0, 6.28), amp });
  };
  // the big leafy tree behind the left half, as in the photo
  place(leafyTree(6.4), -6.2, fence.back - 3.0, 0.012);
  place(leafyTree(5.2), -fence.side - 2.9, fence.back + 3.5, 0.014);
  // dark cypresses on the right
  place(cypress(7.5), fence.side + 2.8, fence.back + 1.2, 0.008);
  place(cypress(6.2), 6.8, fence.back - 3.1, 0.009);
  // shrubs on the outer side of the path, flowering here and there
  const back = fence.back - 2.9;
  for (let x = -fence.side - 1; x < fence.side + 1; x += rnd(1.6, 2.8)) {
    if (Math.abs(x + 6.2) < 1.2 || Math.abs(x - 6.8) < 1) continue;
    place(
      shrub(rnd(0.8, 1.25), Math.random() < 0.35),
      x,
      back + rnd(-0.3, 0.3),
      0.02,
    );
  }
  for (const sx of [-1, 1])
    for (let z = fence.back + 2; z < 14; z += rnd(2.2, 3.4))
      place(
        shrub(rnd(0.8, 1.2), Math.random() < 0.3),
        sx * (fence.side + 2.9 + rnd(-0.3, 0.3)),
        z,
        0.02,
      );
  scene.add(root);
  return (t: number) => {
    for (const s of swayers) {
      s.o.rotation.z = Math.sin(t * 0.9 + s.ph) * s.amp;
      s.o.rotation.x = Math.sin(t * 0.7 + s.ph * 1.3) * s.amp * 0.6;
    }
  };
}
