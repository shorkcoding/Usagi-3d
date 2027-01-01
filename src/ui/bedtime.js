import { nap, breathe, posesAtNight } from "../character/sleep.js";
import { bedding } from "../scene/bedding.js";
import { dreaming } from "../scene/dream.js";
export function bindBedtime({ rabbit, stage, prefs, events, signal, voice }) {
  const $ = (id) => document.getElementById(id),
    dock = $("dock"),
    panel = $("sleep-panel"),
    layer = $("sleep-area"),
    tip = $("sleep-hint");
  const listen = (id, handler) =>
    $(id).addEventListener("click", handler, { signal });
  let s = null,
    bed,
    dream;
  const { scene, view } = stage;
  function labels() {
    $("tuck").setAttribute("aria-pressed", s.quilt);
    $("tuck").lastElementChild.textContent = s.quilt ? "Gỡ chăn" : "Đắp chăn";
    $("lamp").setAttribute("aria-pressed", !s.dark);
    $("lamp").lastElementChild.textContent = s.dark ? "Bật đèn" : "Tắt đèn";
    $("roll").title = posesAtNight[(s.pose + 1) % 3];
    tip.textContent = posesAtNight[s.pose] + " · Chạm bong bóng";
  }
  function toggle(open) {
    dock.classList.toggle("sleeping", open);
    $("stage").inert = open;
    panel.hidden = tip.hidden = layer.hidden = !open;
    document.body.classList.toggle("bedtime", open);
    $("sleep").setAttribute("aria-expanded", open);
    s = open ? nap() : null;
    if (open) {
      bed ??= bedding(scene);
      dream ??= dreaming(scene, rabbit);
      labels();
      $("roll").focus({ preventScroll: true });
    } else {
      bed(null);
      dream.render(null);
      $("sleep").focus({ preventScroll: true });
    }
    events.bedtime(s);
    stage.location(open ? prefs.sleepScene : prefs.scene, open, open);
  }
  listen("sleep", () => {
    if (!s) toggle(true);
  });
  listen("roll", () => {
    if (!s || s.waking) return;
    s.pose = (s.pose + 1) % 3;
    labels();
  });
  listen("lamp", () => {
    if (!s || s.waking) return;
    s.dark = !s.dark;
    stage.location(prefs.sleepScene, s.dark, true);
    labels();
  });
  listen("tuck", () => {
    if (!s || s.waking) return;
    s.quilt = !s.quilt;
    labels();
  });
  function wake() {
    if (!s || s.waking) return;
    events.activity();
    s.waking = true;
    tip.textContent = "Dậy thôi, Usagi ơi!";
    voice.play("pet");
  }
  listen("wake", wake);
  document.addEventListener(
    "keydown",
    (e) => {
      if (s && e.key === "Escape" && !document.querySelector("dialog[open]"))
        wake();
    },
    { signal },
  );
  layer.addEventListener(
    "pointermove",
    (e) => {
      if (
        !s ||
        !s.frame.k ||
        s.waking ||
        !e.isPrimary ||
        !e.buttons ||
        s.time - s.pop < 0.85
      )
        return;
      const { x, y, k } = s.frame;
      const d = Math.hypot(
        (e.clientX - view.width / 2) / view.unit - x,
        (view.floor - e.clientY) / view.unit - 0.485 - y,
      );
      if (d > 0.96 * k) return;
      if (s.time - s.pet > 1.5) {
        tip.textContent = "Ngủ ngon nhé…";
        stage.fx.trigger("pet", rabbit.crown);
      }
      s.pet = s.time;
    },
    { signal },
  );
  layer.addEventListener(
    "pointerdown",
    (e) => {
      if (!s || s.waking || !e.isPrimary || !s.frame.k) return;
      const { x, y, k } = s.frame,
        u = view.unit;
      if (dream.tap(e.clientX, e.clientY)) {
        s.pop = s.time;
        s.pet = s.time;
        tip.textContent = "Bụp!";
        voice.pop();
      } else if (
        Math.hypot(
          (e.clientX - view.width / 2) / u - x,
          (view.floor - e.clientY) / u - 0.485 - y,
        ) <
        k * 1.06
      ) {
        s.pet = s.time;
        tip.textContent = "Ngủ ngon nhé…";
        stage.fx.trigger("pet", rabbit.crown);
      }
    },
    { signal },
  );
  return {
    get state() {
      return s;
    },
    update(dt) {
      if (!s) return;
      breathe(s, dt, prefs.reduce, view.width / view.unit);
      if (s.time - s.pet > 1.5 && s.time - s.pet < 1.6 && !s.waking) labels();
      if (s.awake >= 1) toggle(false);
    },
    draw() {
      if (s) {
        bed(s);
        dream.render(s, view, prefs.reduce);
      }
    },
  };
}
