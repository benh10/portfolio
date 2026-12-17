import * as THREE from "three";
import { paint, outline } from "./paint";

/**
 * First-person hands holding the ball (Ben, Dec 17: "add back some
 * affordance for seeing where we are aiming, maybe try hands"). The
 * shooting hand sits behind the ball with its fingers spread up the back,
 * the guide hand rests on the left side. The pair turns with the aim, so
 * where your hands point is where the shot goes.
 */
const SKIN = "#c98d68";

/** One painted hand: palm facing +z, fingers along +y. */
function hand(mirror: boolean) {
  const g = new THREE.Group();
  const mat = paint(SKIN);
  const add = (geo: THREE.BufferGeometry, m: THREE.Matrix4) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.applyMatrix4(m);
    mesh.add(outline(geo, 1.12));
    g.add(mesh);
  };
  // palm: a flattened rounded pad
  const palm = new THREE.SphereGeometry(1, 20, 14);
  add(palm, new THREE.Matrix4().makeScale(0.046, 0.052, 0.016));
  // four fingers fanning out, slightly curled toward the palm side
  const finger = new THREE.CapsuleGeometry(0.0095, 0.05, 4, 10);
  const spread = [-0.33, -0.11, 0.11, 0.33];
  const lengths = [0.86, 1, 0.97, 0.78];
  spread.forEach((a, i) => {
    const m = new THREE.Matrix4()
      .makeRotationZ(-a)
      .multiply(new THREE.Matrix4().makeTranslation(0, 0.085, 0.006))
      .multiply(new THREE.Matrix4().makeRotationX(0.28))
      .multiply(new THREE.Matrix4().makeScale(1, lengths[i], 1));
    add(finger, m);
  });
  // thumb, off the lower side of the palm
  const thumb = new THREE.CapsuleGeometry(0.011, 0.04, 4, 10);
  add(
    thumb,
    new THREE.Matrix4()
      .makeTranslation(mirror ? 0.05 : -0.05, -0.012, 0.008)
      .multiply(new THREE.Matrix4().makeRotationZ(mirror ? -1.05 : 1.05)),
  );
  // a bit of wrist, so the hand doesn't float
  const wrist = new THREE.CapsuleGeometry(0.03, 0.08, 4, 12);
  add(
    wrist,
    new THREE.Matrix4()
      .makeTranslation(0, -0.095, -0.012)
      .multiply(new THREE.Matrix4().makeScale(1.05, 1, 0.62)),
  );
  g.traverse((o) => {
    o.castShadow = false;
    o.renderOrder = 2;
  });
  return g;
}

export type Hands = {
  group: THREE.Group;
  /**
   * Place the hands on the ball. `forward` is the shot direction (flat),
   * `lift` 0..1 raises the shooting hand under the ball through the jump.
   */
  hold: (ball: THREE.Vector3, forward: THREE.Vector3, lift: number) => void;
};

export function createHands(radius: number): Hands {
  const group = new THREE.Group();
  // shooting hand (right): behind the ball, palm toward the hoop
  const shoot = hand(false);
  shoot.position.set(0.012, -0.02, -(radius + 0.018));
  shoot.rotation.set(-0.12, 0, -0.08);
  // guide hand (left): on the side of the ball, palm facing in
  const guide = hand(true);
  // (+x is your left when the group looks along +z)
  guide.position.set(radius + 0.018, 0.005, 0.0);
  guide.rotation.set(0, -Math.PI / 2, -0.05);
  group.add(shoot, guide);
  const target = new THREE.Vector3();
  return {
    group,
    hold: (ball, forward, lift) => {
      group.position.copy(ball);
      target.copy(ball).add(forward);
      group.lookAt(target);
      // through the jump the shooting hand rolls under the ball
      shoot.rotation.x = -0.12 - 0.5 * lift;
      shoot.position.y = -0.02 - 0.05 * lift;
    },
  };
}
