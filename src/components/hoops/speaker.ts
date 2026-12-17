import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { paint, outline, PALETTE } from "./paint";

/**
 * A little portable speaker sitting on the court, painted like the rest of
 * the scene (Ben, Dec 17: "a little skeuomorphic speaker that plays
 * Spotify"). Tap it to open Ben's playlist; while music plays the two
 * woofers thump gently and the light on top glows.
 */
export type Speaker = {
  group: THREE.Group;
  /** Meshes a click can land on. */
  hit: THREE.Object3D[];
  /** Animate the woofers; returns true while it still needs frames. */
  update: (now: number, playing: boolean) => boolean;
  setHover: (h: boolean) => void;
};

const W = 0.5;
const H = 0.3;
const D = 0.17;

function grilleTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 300;
  const g = c.getContext("2d")!;
  g.fillStyle = "#2d3336";
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = "#454d51";
  const step = 9;
  for (let y = step / 2, r = 0; y < c.height; y += step * 0.866, r++)
    for (let x = (r % 2) * (step / 2); x < c.width; x += step) {
      g.beginPath();
      g.arc(x, y, 2.1, 0, Math.PI * 2);
      g.fill();
    }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function createSpeaker(): Speaker {
  const group = new THREE.Group();
  const body = new RoundedBoxGeometry(W, H, D, 4, 0.045);
  const bodyMesh = new THREE.Mesh(body, paint(PALETTE.cream));
  bodyMesh.position.y = H / 2;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  bodyMesh.add(outline(body, 1.03));
  group.add(bodyMesh);

  // fabric grille across the front
  const grille = new THREE.Mesh(
    new THREE.PlaneGeometry(W - 0.07, H - 0.08),
    paint("#ffffff", { map: grilleTexture() }),
  );
  grille.position.set(0, H / 2, D / 2 + 0.002);
  group.add(grille);

  // two woofers behind the grille: an orange trim ring and a dark cone
  const woofers: THREE.Group[] = [];
  for (const x of [-0.115, 0.115]) {
    const w = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.082, 0.011, 10, 40),
      paint(PALETTE.orange),
    );
    const cone = new THREE.Mesh(
      new THREE.CircleGeometry(0.075, 40),
      paint(PALETTE.slate),
    );
    const cap = new THREE.Mesh(
      new THREE.CircleGeometry(0.026, 24),
      paint(PALETTE.ink),
    );
    cone.position.z = 0.001;
    cap.position.z = 0.003;
    w.add(ring, cone, cap);
    w.position.set(x, H / 2 - 0.005, D / 2 + 0.006);
    group.add(w);
    woofers.push(w);
  }

  // a leather carry strap over the top
  const strap = new THREE.Mesh(
    new THREE.TorusGeometry(0.15, 0.014, 8, 32, Math.PI),
    paint(PALETTE.tan),
  );
  strap.scale.set(1, 0.55, 1.6);
  strap.position.y = H - 0.01;
  strap.castShadow = true;
  group.add(strap);

  // power light: dim when idle, glowing green while music plays
  const ledMat = new THREE.MeshBasicMaterial({ color: "#56614f" });
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.011, 16), ledMat);
  led.rotation.x = -Math.PI / 2;
  led.position.set(W / 2 - 0.06, H + 0.001, D / 2 - 0.04);
  group.add(led);

  // little rubber feet keep it off the court
  group.position.y = 0.012;

  let hover = false;
  let beat = 0;
  return {
    group,
    hit: [bodyMesh, grille, strap],
    setHover: (h) => {
      hover = h;
    },
    update: (now, playing) => {
      const t = now / 1000;
      // a soft thump at about 96 bpm, eased in and out with the music
      beat += ((playing ? 1 : 0) - beat) * 0.08;
      const pulse = Math.pow(Math.max(0, Math.sin(t * Math.PI * 1.6)), 6);
      const s = 1 + 0.07 * beat * pulse;
      for (const w of woofers) w.scale.set(s, s, 1);
      ledMat.color.set(playing ? "#7ee0a0" : "#56614f");
      const lift = hover ? 1.04 : 1;
      group.scale.x += (lift - group.scale.x) * 0.25;
      group.scale.y = group.scale.z = group.scale.x;
      return beat > 0.01 || Math.abs(group.scale.x - lift) > 0.002;
    },
  };
}
