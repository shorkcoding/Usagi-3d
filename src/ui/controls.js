import { createPoseButtons } from "./poses.js";
import { poses } from "../config/poses.js";
import { saveSettings } from "./settings.js";
import { timing } from "../config/voices.js";
const $ = (id) => document.getElementById(id);
let toast;
export function notify(text) {
  clearTimeout(toast);
  $("notice").textContent = text;
  $("notice").classList.add("show");
  toast = setTimeout(() => $("notice").classList.remove("show"), 1750);
}

export function bindControls({ prefs, events, signal }) {
  const icons = createPoseButtons($("poses"));
  const bubble = $("bubble"),
    guide = $("guide"),
    volume = $("volume"),
    audio = $("audio");
  const on = (element, event, fn) =>
    element.addEventListener(event, fn, { signal });
  let tips = ["Xoa đầu tớ!", "Véo má tớ!", "Chạm bụng tớ!", "Xoay xem đuôi!"],
    tip = 0;
  function showHint() {
    tip = 0;
    bubble.querySelector("span").textContent = tips[tip];
    bubble.classList.remove("hidden");
  }
  function hideHint() {
    bubble.classList.add("hidden");
  }
  function render() {
    const enabled = !prefs.muted && prefs.volume > 0;
    audio.setAttribute("aria-pressed", String(enabled));
    audio.title = enabled ? "Tắt âm thanh" : "Bật âm thanh";
    audio.setAttribute("aria-label", audio.title);
    $("reduce").checked = prefs.reduce;
    $("idle").checked = prefs.idle;
    volume.value = String(enabled ? Math.round(100 * prefs.volume) : 0);
    $("level").value = volume.value + "%";
  }
  function change() {
    saveSettings(prefs);
    render();
    events.change();
  }
  icons.forEach((button, i) =>
    on(button, "click", () => {
      icons.forEach((b, n) => b.setAttribute("aria-pressed", String(i === n)));
      if (!i) showHint();
      else hideHint();
      events.pose(i, poses[i].id);
    }),
  );
  on($("suit"), "click", () => {
    hideHint();
    const enabled = $("suit").getAttribute("aria-pressed") !== "true";
    $("suit").setAttribute("aria-pressed", String(enabled));
    $("suit").querySelector("span").textContent = enabled ? "Cởi đồ" : "Mặc đồ";
    events.suit(enabled);
  });
  on(audio, "click", () => {
    if (prefs.volume === 0) {
      prefs.volume = timing.defaultVolume;
      prefs.muted = false;
    } else prefs.muted = !prefs.muted;
    change();
    if (!prefs.muted) events.unmute();
  });
  on(volume, "input", () => {
    prefs.volume = Number(volume.value) / 100;
    prefs.muted = !prefs.volume;
    change();
  });
  on(volume, "change", () => {
    if (!prefs.muted) events.unmute();
  });
  on($("idle"), "change", () => {
    prefs.idle = $("idle").checked;
    change();
  });
  on($("reduce"), "change", () => {
    prefs.reduce = $("reduce").checked;
    change();
  });
  on($("photo"), "click", events.photo);
  on($("help"), "click", () => {
    events.pause();
    guide.showModal();
  });
  on(guide, "close", events.resume);
  on(guide, "click", (e) => {
    if (e.target !== guide) return;
    const rect = guide.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    )
      guide.close();
  });
  const interval = setInterval(() => {
    if (
      bubble.classList.contains("hidden") ||
      guide.open ||
      document.hidden ||
      prefs.reduce
    )
      return;
    tip = (tip + 1) % tips.length;
    bubble.querySelector("span").textContent = tips[tip];
  }, 5200);
  signal.addEventListener("abort", () => {
    clearInterval(interval);
    clearTimeout(toast);
  });
  render();
  return {
    hideHint,
    get paused() {
      return guide.open;
    },
  };
}
export function savePhoto(canvas, pose, dressed) {
  const shot = document.createElement("a");
  shot.href = canvas.toDataURL("image/png");
  shot.download = "Usagi-" + (pose + 1) + (dressed ? "-tho-vang" : "") + ".png";
  shot.click();
  notify("Đã chụp ảnh!");
}
