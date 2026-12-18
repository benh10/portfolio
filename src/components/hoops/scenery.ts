import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { paint, PALETTE } from "./paint";

/**
 * The court's surroundings: an outdoor park court on a San Francisco hill at
 * golden hour, houses stacked up the hills beyond the fence, fog rolling
 * over the ridge.
 *
 * The hills are a painted backdrop (Midjourney), animated with fog pouring
 * over the ridge toward the court (Dreamina/Seedance loops, Ben Dec 17), in
 * three lights: day, sunset and twilight. The sky is a gradient dome tinted
 * to match whichever loop is playing.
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

import type { SceneName } from "./scenes";
export { SCENE_NAMES, sceneForNow, type SceneName } from "./scenes";

type Look = {
  /** the sky dome, matched to the top of the loop */
  zenith: string;
  mid: string;
  horizon: string;
  glow: string;
  haze: string;
  hemi: [sky: string, ground: string, intensity: number];
  sun: [color: string, intensity: number];
};

/** One fog loop per light, plus the lighting that goes with it. */
export const LOOKS: Record<SceneName, Look> = {
  day: {
    zenith: "#a5cde9",
    mid: "#b4d6ec",
    horizon: "#dce7ec",
    glow: "#fff4dc",
    haze: "#d9e3e8",
    hemi: ["#cfe2f2", "#6c624f", 1.7],
    sun: ["#fff3df", 2.6],
  },
  sunset: {
    zenith: "#a5626a",
    mid: "#b16d66",
    horizon: "#d18c7f",
    glow: "#ffd09a",
    haze: "#e6b393",
    hemi: ["#e8b49a", "#5e4a44", 1.4],
    sun: ["#ffb27a", 2.4],
  },
  twilight: {
    zenith: "#355bab",
    mid: "#6a7bb5",
    horizon: "#8a8fb8",
    glow: "#f0b48a",
    haze: "#6f7aa6",
    hemi: ["#8a9cd0", "#2c2a3a", 1.1],
    sun: ["#ffc08a", 0.7],
  },
};

export type Scenery = {
  group: THREE.Group;
  face: (yaw: number) => void;
  /** Swap the loop and sky to another light. */
  setScene: (name: SceneName) => void;
  /** Hold the loop on its first frame (reduced motion) or let it play. */
  setPlaying: (on: boolean) => void;
  /** Sway the trees, wheel the gulls; t in seconds. */
  update: (t: number) => void;
  ready: Promise<void>;
  dispose: () => void;
};

export function createScenery(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  initial: SceneName,
  playing: boolean,
): Scenery {
  const group = new THREE.Group();
  scene.add(group);

  // --- sky: a gradient dome, warmer toward the sun --------------------------
  const skyGeo = new THREE.SphereGeometry(3800, 48, 24);
  const pos = skyGeo.attributes.position as THREE.BufferAttribute;
  const cols = new Float32Array(pos.count * 3);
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
  const paintSky = (look: Look) => {
    const v = new THREE.Vector3();
    const c = new THREE.Color();
    const zen = new THREE.Color(look.zenith);
    const mid = new THREE.Color(look.mid);
    const hor = new THREE.Color(look.horizon);
    const glow = new THREE.Color(look.glow);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).normalize();
      const h = Math.max(0, v.y);
      if (h < 0.33) c.copy(hor).lerp(mid, Math.pow(h / 0.33, 0.8));
      else c.copy(mid).lerp(zen, Math.min(1, (h - 0.33) / 0.6));
      const sun = Math.max(0, v.dot(SUN_DIR));
      c.lerp(glow, Math.pow(sun, 6) * 0.55 * (1 - h));
      cols.set([c.r, c.g, c.b], i * 3);
    }
    (skyGeo.attributes.color as THREE.BufferAttribute).needsUpdate = true;
    // an environment map from the sky, so the steel and the ball pick it up
    const envScene = new THREE.Scene();
    envScene.add(sky.clone());
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment?.dispose();
    scene.environment = pmrem.fromScene(envScene, 0.04).texture;
    scene.environmentIntensity = 0.8;
    pmrem.dispose();
  };

  // --- the hillside: a painted backdrop (Midjourney, chosen by Ben) --------
  // Hills of pastel houses with fog pouring over the right ridge, on the
  // inside of a wide cylinder. It turns with the view so it always fills it,
  // like a skybox: from up here everything is far enough away for that.
  const R = 400;
  // narrower and lower than the old painting so the hills read as far off
  // across the valley (Ben Dec 17: the backdrop felt too close)
  const SPAN = THREE.MathUtils.degToRad(100);
  const ASPECT = 992 / 396; // the loops' width / height (all three are 3328x1328, same ratio)
  const arcLen = R * SPAN;
  const bottom = -R * Math.tan(THREE.MathUtils.degToRad(15));
  // Ben, Dec 17: the loop's top edge showed as a curved band across the sky
  // (the dome there is lighter than the loop's own sky). So the cylinder
  // now runs on up to 65 degrees: above the loop it carries the loop's own
  // top-edge sky color, softly, and only melts into the dome near the
  // zenith, where the dome matches it.
  const loopH = arcLen / ASPECT;
  const totalH = R * Math.tan(THREE.MathUtils.degToRad(65)) - bottom;
  const hillsGeo = new THREE.CylinderGeometry(
    R,
    R,
    totalH,
    64,
    1,
    true,
    Math.PI - SPAN / 2,
    SPAN,
  );
  // Trees sway: the dark, leafy parts of the painting (low light, more green
  // or umber than blue) wobble a pixel or two, slow, like a light wind.
  const sway = { value: 0 };
  const hazeU = { value: new THREE.Color(LOOKS[initial].horizon) };
  const hillsMat = new THREE.MeshBasicMaterial({
    side: THREE.BackSide,
    transparent: true,
    toneMapped: false,
    depthWrite: false,
    fog: false,
    visible: false,
  });
  hillsMat.onBeforeCompile = (sh) => {
    sh.uniforms.uSway = sway;
    sh.uniforms.uHaze = hazeU;
    sh.uniforms.uK = { value: totalH / loopH };
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform float uSway;\nuniform vec3 uHaze;\nuniform float uK;",
      )
      .replace(
        "#include <map_fragment>",
        `float vv = vMapUv.y * uK; // 0..1 over the loop, more above it
        vec2 luv = vec2( vMapUv.x, min( vv, 1.0 ) );
        vec4 base = texture2D( map, luv );
        float lum = dot( base.rgb, vec3( 0.3, 0.59, 0.11 ) );
        float leafy = smoothstep( 0.42, 0.18, lum )
          * smoothstep( -0.02, 0.05, max( base.g, base.r * 0.8 ) - base.b );
        vec2 w = vec2(
          sin( uSway * 1.1 + vMapUv.y * 90.0 + vMapUv.x * 40.0 ),
          cos( uSway * 0.8 + vMapUv.x * 70.0 )
        ) * vec2( 0.0007, 0.0012 ) * leafy * ( 1.0 - luv.y );
        vec4 sampledDiffuseColor = texture2D( map, luv + w );
        // the sky above the loop: its own top edge, blurred wide
        vec3 cap = vec3( 0.0 );
        for ( int i = -4; i <= 4; i++ ) {
          cap += texture2D( map, vec2( vMapUv.x + float( i ) * 0.02, 0.97 ) ).rgb;
          cap += texture2D( map, vec2( vMapUv.x + float( i ) * 0.02, 0.92 ) ).rgb;
        }
        cap /= 18.0;
        sampledDiffuseColor.rgb = mix(
          sampledDiffuseColor.rgb, cap, smoothstep( 0.9, 1.0, vv ) );
        diffuseColor *= sampledDiffuseColor;
        // well above the loop it melts into the dome, which matches it there
        diffuseColor.a *= 1.0 - smoothstep( 1.0, uK * 0.92, vv );
        // and at the far left and right, so no edge ever shows
        float ex = fract( vMapUv.x );
        diffuseColor.a *= smoothstep( 0.0, 0.06, ex ) * smoothstep( 1.0, 0.94, ex );
        // aerial perspective: a little of the sky's haze over the far hills
        diffuseColor.rgb = mix( diffuseColor.rgb, uHaze, 0.14 );`,
      );
  };
  const hills = new THREE.Mesh(hillsGeo, hillsMat);
  hills.position.y = bottom + totalH / 2;
  hills.renderOrder = -1;
  const backdrop = new THREE.Group();
  backdrop.add(hills);
  group.add(backdrop);

  // the loop: a muted, inline video; its first frame (a still) stands in
  // until it plays, and for reduced motion
  const video = document.createElement("video");
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.crossOrigin = "anonymous";
  video.preload = "auto";
  const vidTex = new THREE.VideoTexture(video);
  const loader = new THREE.TextureLoader();
  const flip = (t: THREE.Texture) => {
    t.colorSpace = THREE.SRGBColorSpace;
    // the cylinder's inside reads mirrored; flip it back
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.x = -1;
    return t;
  };
  flip(vidTex);
  let wantPlay = playing;
  let current: SceneName = initial;
  const useMap = (t: THREE.Texture) => {
    hillsMat.map = t;
    hillsMat.visible = true;
    hillsMat.needsUpdate = true;
  };
  const show = (name: SceneName) => {
    current = name;
    paintSky(LOOKS[name]);
    hazeU.value.set(LOOKS[name].horizon);
    const still = loader.loadAsync(`/hoops/sky-${name}.webp`).then((t) => {
      if (current === name && hillsMat.map !== vidTex) useMap(flip(t));
    });
    video.pause();
    video.src = `/hoops/sky-${name}.mp4`;
    video.oncanplay = () => {
      if (current !== name || !wantPlay) return;
      video.play().then(
        () => current === name && useMap(vidTex),
        () => {},
      );
    };
    video.load();
    return still;
  };
  const firstStill = show(initial);

  // a few gulls, wheeling slowly over the hill
  const gullMat = new THREE.LineBasicMaterial({
    color: PALETTE.slate,
    fog: false,
    transparent: true,
    opacity: 0.8,
  });
  const gulls = Array.from({ length: 4 }, (_, i) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(9), 3),
    );
    geo.setIndex([0, 1, 1, 2]);
    const line = new THREE.LineSegments(geo, gullMat);
    line.renderOrder = -1;
    backdrop.add(line);
    return {
      line,
      deg: -40 + i * 26 + Math.random() * 10,
      pitch: 9 + Math.random() * 7,
      speed: (Math.random() < 0.5 ? -1 : 1) * (0.6 + Math.random() * 0.6),
      phase: Math.random() * 10,
      size: 1.2 + Math.random() * 0.6,
    };
  });
  const placeGulls = (t: number) => {
    for (const gl of gulls) {
      const deg = gl.deg + Math.sin(t * 0.03 * gl.speed + gl.phase) * 30;
      const pitch = gl.pitch + Math.sin(t * 0.11 + gl.phase) * 1.5;
      const p = toward(deg, pitch).multiplyScalar(300);
      const flap = Math.sin(t * 5 + gl.phase * 3) * 0.6 * gl.size;
      const s = gl.size;
      const a = gl.line.geometry.attributes.position as THREE.BufferAttribute;
      a.setXYZ(0, -s, flap, 0);
      a.setXYZ(1, 0, -0.25 * s, 0);
      a.setXYZ(2, s, flap, 0);
      a.needsUpdate = true;
      gl.line.position.copy(p);
      gl.line.lookAt(0, p.y, 0);
    }
  };
  placeGulls(0);

  return {
    group,
    ready: firstStill,
    /** Turn the backdrop to face where the camera looks (yaw, radians). */
    face: (yaw: number) => {
      backdrop.rotation.y = yaw;
    },
    setScene: (name) => {
      if (name !== current) void show(name);
    },
    setPlaying: (on) => {
      wantPlay = on;
      if (!on) video.pause();
      else if (video.readyState >= 2)
        video.play().then(
          () => useMap(vidTex),
          () => {},
        );
    },
    update: (t) => {
      sway.value = t;
      placeGulls(t);
    },
    dispose: () => {
      video.pause();
      video.removeAttribute("src");
      video.load();
      vidTex.dispose();
    },
  };
}

const HOOP_PAINT: Record<string, string> = {
  pole: PALETTE.ink,
  board: PALETTE.cream,
  trim: PALETTE.orange,
  rim: PALETTE.orange,
  bolt: PALETTE.umber,
  footing: PALETTE.stone,
};

/** The hoop model (built in Blender, see public/hoops/hoop.glb). */
export function loadHoop(): Promise<THREE.Group> {
  return new GLTFLoader().loadAsync("/hoops/hoop.glb").then((g) => {
    g.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      // repaint in the hillside's colors, flat-lit like the painting
      const name = (m.material as THREE.Material).name;
      const color = HOOP_PAINT[name] ?? PALETTE.stone;
      // the board faces you with the sun behind it, so it sat in shadow and
      // read dark (Ben, Dec 17): give it a soft glow of its own color
      // Ben (Dec 17 10 AM): it still looked dingy, so it's a clean bright
      // white now and doesn't pick up the fence's mottled shadow
      const board = name === "board";
      m.material = board
        ? paint("#fbf8f1", { emissive: "#fbf8f1", emissiveIntensity: 0.62 })
        : paint(color);
      m.castShadow = true;
      m.receiveShadow = !board;
    });
    return g.scene;
  });
}
