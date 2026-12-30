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
    muted: saved.muted === true,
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
