/**
 * The court's three lights, kept apart from the three.js scenery so the page
 * that holds the trigger never pulls in the 3D code.
 */
export type SceneName = "day" | "sunset" | "twilight";
export const SCENE_NAMES: SceneName[] = ["day", "sunset", "twilight"];

/** The light that fits the visitor's own clock. */
export function sceneForNow(d = new Date()): SceneName {
  const h = d.getHours() + d.getMinutes() / 60;
  if (h >= 7 && h < 16.5) return "day";
  if (h >= 16.5 && h < 19) return "sunset";
  return "twilight";
}
