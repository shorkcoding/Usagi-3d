import { scenes } from "../config/scenery.js";
import { scenery, prepareScenes } from "../scene/scenery.js";
import { saveSettings } from "./settings.js";
export function bindScenery({ prefs, stage, events, signal, night, notify }) {
  const button = document.getElementById("scenes"),
    panel = document.getElementById("locations"),
    grid = document.getElementById("destinations");
  let available = false,
    cache = "";
  function pick(key) {
    const sleeping = night();
    prefs[sleeping ? "sleepScene" : "scene"] = key;
    saveSettings(prefs);
    stage.location(key, sleeping?.dark ?? false, !!sleeping);
    panel.close();
  }
  function previews() {
    const sleeping = night(),
      dark = sleeping?.dark ?? false;
    const which = sleeping ? prefs.sleepScene : prefs.scene;
    document.getElementById("choose-location").textContent = sleeping
      ? "Nơi ngủ của bé"
      : "Đổi cảnh";
    if (cache !== String(dark)) {
      grid.replaceChildren();
      for (const [key, label] of scenes) {
        const b = document.createElement("button"),
          name = document.createElement("span");
        b.type = "button";
        b.dataset.place = key;
        name.textContent = label;
        const map = scenery(key, dark, 240, 136, 101, 42, 1);
        map.image.setAttribute("aria-hidden", "true");
        b.append(map.image, name);
        map.dispose();
        b.onclick = () => pick(key);
        grid.append(b);
      }
      cache = String(dark);
    }
    for (const b of grid.children)
      b.setAttribute("aria-pressed", b.dataset.place === which);
  }
  const startup = prepareScenes()
    .then(() => {
      available = true;
      if (!night() && prefs.scene !== "meadow")
        stage.location(prefs.scene, false, false);
    })
    .catch(() => notify("Chưa mở được bộ ảnh nền."));
  button.addEventListener(
    "click",
    async () => {
      await startup;
      if (!available) {
        notify("Chưa đọc được ảnh nền.");
        return;
      }
      if (panel.open || document.body.classList.contains("bathing")) return;
      events.pause();
      previews();
      panel.showModal();
      grid.querySelector('[aria-pressed="true"]').focus();
    },
    { signal },
  );
  panel.addEventListener("keydown", (e) => e.stopPropagation(), { signal });
  panel.addEventListener("close", events.resume, { signal });
  panel.addEventListener(
    "click",
    (e) => {
      if (e.target === panel) {
        const r = panel.getBoundingClientRect();
        if (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        )
          panel.close();
      }
    },
    { signal },
  );
  return {
    get paused() {
      return panel.open;
    },
    ready: startup,
  };
}
