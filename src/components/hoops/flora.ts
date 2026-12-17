import * as THREE from "three";
import type { SceneName } from "./scenery";

/**
 * Trees and shrubs past the fence, painted by Midjourney in the hills'
 * style (Ben, Dec 17: "AI to stylize the basic objects"; picks shrubs-1,
 * cypress-4, oak-3, and a smaller fig-1 in front). Each is a cut-out card standing on the ground that
 * turns about its trunk to face you, so it always reads as the painting,
 * and sways from the top in the breeze. Sources and keying script:
 * project files hoops/30-ai-flora/.
 */

type Card = { file: string; h: number; aspect: number };
const CARDS = {
  oak: { file: "oak", h: 6.4, aspect: 858 / 1024 },
  cypress: { file: "cypress", h: 7.5, aspect: 579 / 1024 },
  fig: { file: "fig", h: 3.4, aspect: 1191 / 914 },
  shrub1: { file: "shrub-1", h: 1.3, aspect: 537 / 512 },
  shrub2: { file: "shrub-2", h: 1.5, aspect: 592 / 512 },
  shrub3: { file: "shrub-3", h: 1.3, aspect: 572 / 512 },
} satisfies Record<string, Card>;
type CardName = keyof typeof CARDS;
const SHRUBS: CardName[] = ["shrub1", "shrub2", "shrub3"];

// light per time of day, multiplied over the painting (it is painted in
// warm late light, so day only cools it a touch and twilight dims it)
const TINT: Record<SceneName, string> = {
  day: "#f4f6f2",
  sunset: "#ffe6d6",
  twilight: "#8d93b4",
};

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const windTime = { value: 0 };

export function plantVerge(
  scene: THREE.Scene,
  fence: { side: number; back: number },
  initial: SceneName,
) {
  const loader = new THREE.TextureLoader();
  const tint = new THREE.Color(TINT[initial]);
  const mats = new Map<CardName, THREE.MeshBasicMaterial>();
  const material = (name: CardName) => {
    let m = mats.get(name);
    if (m) return m;
    const map = loader.load(`/hoops/flora/${CARDS[name].file}.webp`);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    m = new THREE.MeshBasicMaterial({
      map,
      color: tint,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
    });
    // sway: the top moves, the base stays planted
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = windTime;
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uWind;")
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          vec4 wp = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float ph = wp.x * 0.37 + wp.z * 0.21;
          float bend = uv.y * uv.y;
          transformed.x += (sin(uWind * 0.8 + ph) * 0.6 + sin(uWind * 1.9 + ph * 2.0) * 0.25) * bend * 0.05 * position.y;`,
        );
    };
    mats.set(name, m);
    return m;
  };

  const root = new THREE.Group();
  const cards: THREE.Mesh[] = [];
  const place = (name: CardName, x: number, z: number, scale = 1) => {
    const c = CARDS[name];
    const h = c.h * scale;
    const geo = new THREE.PlaneGeometry(h * c.aspect, h);
    geo.translate(0, h / 2, 0);
    const mesh = new THREE.Mesh(geo, material(name));
    mesh.position.set(x, -0.04, z);
    if (Math.random() < 0.5) mesh.scale.x = -1; // mirror for variety
    root.add(mesh);
    cards.push(mesh);
  };

  // the big leafy tree behind the left half, as in the photo
  place("oak", -6.2, fence.back - 3.0);
  place("oak", -fence.side - 2.9, fence.back + 3.5, 0.8);
  // a smaller fig in front, outside the left fence, nearer to you
  place("fig", -fence.side - 2.3, fence.back + 6.5);
  // dark cypresses on the right
  place("cypress", fence.side + 2.8, fence.back + 1.2);
  place("cypress", 6.8, fence.back - 3.1, 0.83);
  // shrubs on the outer side of the path
  const pick = () => SHRUBS[Math.floor(Math.random() * SHRUBS.length)];
  const back = fence.back - 2.9;
  for (let x = -fence.side - 1; x < fence.side + 1; x += rnd(1.5, 2.4)) {
    if (Math.abs(x + 6.2) < 1.2 || Math.abs(x - 6.8) < 1) continue;
    place(pick(), x, back + rnd(-0.3, 0.3), rnd(0.8, 1.15));
  }
  for (const sx of [-1, 1])
    for (let z = fence.back + 2; z < 14; z += rnd(2, 3))
      place(pick(), sx * (fence.side + 2.9 + rnd(-0.3, 0.3)), z, rnd(0.8, 1.1));
  scene.add(root);

  return {
    /** breeze + turn every card about its trunk to face the camera */
    update(t: number, camera: THREE.Camera) {
      windTime.value = t;
      for (const m of cards)
        m.rotation.y = Math.atan2(
          camera.position.x - m.position.x,
          camera.position.z - m.position.z,
        );
    },
    setScene(name: SceneName) {
      tint.set(TINT[name]);
      for (const m of mats.values()) m.color.copy(tint);
    },
  };
}
