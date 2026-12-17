import { sceneForNow } from "./scenes";

/**
 * Warm the court before it opens (on hover or focus of the trigger, or when
 * the page goes idle): the 3D code, the models, and the sky loop for the
 * visitor's time of day, so opening it doesn't stall on downloads.
 */
let started = false;
let videoStarted = false;
export function prefetchHoops(withVideo = true) {
  if (typeof window === "undefined") return;
  if (!started) {
    started = true;
    void import("./engine");
    const scene = sceneForNow();
    for (const href of [
      "/hoops/hoop.glb",
      "/hoops/hands/right.glb",
      "/hoops/hands/left.glb",
      `/hoops/sky-${scene}.webp`,
    ])
      fetch(href, { priority: "low" } as RequestInit).catch(() => {});
  }
  if (withVideo && !videoStarted) {
    videoStarted = true;
    fetch(`/hoops/sky-${sceneForNow()}.mp4`, {
      priority: "low",
    } as RequestInit).catch(() => {});
  }
}
