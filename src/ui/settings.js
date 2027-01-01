import { sceneKey } from "../config/scenery.js";
import { findLook } from "../config/looks.js";
import { timing } from "../config/voices.js";
const key = "usagi.settings.v2";
export function readSettings() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(key)) || {};
  } catch {}
  return {
    volume: Number.isFinite(saved.volume)
      ? Math.min(1, Math.max(0, saved.volume))
      : timing.defaultVolume,
    scene: sceneKey(saved.scene),
    sleepScene: sceneKey(saved.sleepScene, true),
    look: findLook(saved.look).id,
    tools: {
      moon: saved.tools?.moon !== false,
      matsuri: saved.tools?.matsuri !== false,
    },
    muted: saved.muted === true,
    dance: saved.dance === "jump" ? "jump" : "sway",
    idle: saved.idle !== false,
    reduce:
      typeof saved.reduce === "boolean"
        ? saved.reduce
        : matchMedia("(prefers-reduced-motion:reduce)").matches,
  };
}
export function saveSettings(value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Chế độ riêng tư có thể khóa bộ nhớ. */
  }
}
