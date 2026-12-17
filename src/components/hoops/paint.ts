import * as THREE from "three";

/**
 * The look of the painted hillside, carried onto the court: flat colors
 * taken from the painting and toon light in three steps (shadow, mid, lit),
 * so the hoop, ball and court read as part of the same picture.
 */

/** Colors sampled from the hillside painting. */
export const PALETTE = {
  cream: "#f5e0c6",
  sand: "#e4b688",
  tan: "#b4845f",
  umber: "#6c4f3f",
  slate: "#383d40",
  ink: "#22282c",
  stone: "#b5b7b9",
  sage: "#5f7766",
  moss: "#4a5c4c",
  orange: "#e0743a",
  seam: "#2b211c",
};

let ramp: THREE.DataTexture | null = null;
/** Three flat steps of light: deep shadow, half light, full sun. */
function toonRamp() {
  if (ramp) return ramp;
  const d = new Uint8Array([105, 175, 255]);
  ramp = new THREE.DataTexture(d, d.length, 1, THREE.RedFormat);
  ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
  ramp.generateMipmaps = false;
  ramp.needsUpdate = true;
  return ramp;
}

export function paint(
  color: THREE.ColorRepresentation,
  extra: THREE.MeshToonMaterialParameters = {},
) {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: toonRamp(),
    ...extra,
  });
}

/** A dark outline: the back faces of a slightly larger copy (inverted hull). */
export function outline(
  geo: THREE.BufferGeometry,
  scale: number,
  color = PALETTE.seam,
) {
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({ color, side: THREE.BackSide }),
  );
  m.scale.setScalar(scale);
  return m;
}
