import { createStage } from "./scene/stage.js";
import { createNotes } from "./scene/notes.js";
import { createUsagi } from "./character/model.js";
import { createPlayer } from "./audio/player.js";
import { createIdleTimer } from "./audio/idle.js";
import { bindGestures } from "./input/gestures.js";
import { bindControls, notify, savePhoto } from "./ui/controls.js";
import { readSettings } from "./ui/settings.js";

const now = () => performance.now() / 1000;
async function main() {
  const canvas = document.getElementById("stage");
  const lifecycle = new AbortController();
  const { signal } = lifecycle;
  const stage = createStage(canvas, document.getElementById("dock"));
  const { scene, camera, view, fx } = stage;
  const rabbit = await createUsagi(scene);
  const notes = createNotes(scene);
  const prefs = readSettings();
  const voice = createPlayer(prefs, notify);
  const idle = createIdleTimer((name) => voice.play(name));
  let pose = 0,
    suit = false,
    time = 0,
    last = now(),
    frameId,
    capture = false;
  fx.setReducedMotion(prefs.reduce);

  // Chỉ mở AudioContext từ thao tác trực tiếp. Một lượt xoa dài không gây phát lặp liên tục.
  function activity() {
    idle.activity(now());
    voice.unlock();
    if (voice.action === "idle") voice.stop();
  }
  function action(name, anchor) {
    if (name === "release") {
      fx.trigger("cheek", anchor);
      return;
    }
    if (name === "tail") rabbit.wag();
    if (name === "pet") fx.trigger("pet", anchor);
    if (name === "belly" && (prefs.muted || !prefs.volume)) {
      notify("Bật loa để nghe Usagi hát nhé!");
      return;
    }
    voice.play(name);
  }
  function pause() {
    input.cancel();
    voice.stop();
  }
  function resume() {
    last = now();
    idle.activity(last);
  }
  const events = {
    pause,
    resume,
    change() {
      voice.sync();
      fx.setReducedMotion(prefs.reduce);
      idle.activity(now());
    },
    unmute() {
      activity();
      voice.play("unmute");
    },
    pose(index, name) {
      input.cancel();
      input.front();
      activity();
      pose = index;
      rabbit.pose(index);
      fx.trigger("pose");
      if (name === "sleep" || name === "stand") voice.stop();
      else voice.play(name);
    },
    suit(on) {
      suit = on;
      activity();
      rabbit.dress(suit);
      fx.trigger("suit");
      voice.play(on ? "dress" : "undress");
    },
    photo() {
      activity();
      voice.shutter();
      capture = true;
    },
  };
  const controls = bindControls({ prefs, events, signal });
  const input = bindGestures({
    canvas,
    rabbit,
    view,
    camera,
    activity,
    action,
    hideHint: controls.hideHint,
    signal,
  });
  function draw(dt) {
    time += dt;
    view.angle +=
      (view.goal - view.angle) *
      (prefs.reduce ? 1 : 1 - Math.exp(-dt * (input.busy ? 31 : 11)));
    rabbit.spin.rotation.y = view.angle;
    idle.tick(
      now(),
      pose !== 0 ||
        input.busy ||
        !voice.ready ||
        voice.busy ||
        !prefs.idle ||
        prefs.muted ||
        !prefs.volume,
    );
    const sound = voice.sample();
    const lift = rabbit.update(dt, time, prefs.reduce, view.jumpHeight, sound);
    notes(dt, sound, view.width / view.unit, prefs.reduce);
    stage.draw(dt, time, lift, prefs.reduce);
    if (capture) {
      capture = false;
      savePhoto(canvas, pose, suit);
    }
  }
  function animate() {
    const clock = now();
    if (!document.hidden && !controls.paused)
      draw(Math.min(0.058, Math.max(0, clock - last)));
    last = clock;
    frameId = requestAnimationFrame(animate);
  }
  document.addEventListener(
    "visibilitychange",
    () => (document.hidden ? pause() : resume()),
    { signal },
  );
  canvas.addEventListener(
    "webglcontextlost",
    (e) => {
      e.preventDefault();
      pause();
      notify("Đang khôi phục hình ảnh…");
    },
    { signal },
  );
  window.addEventListener(
    "pagehide",
    (event) => {
      pause();
      if (event.persisted) return;
      lifecycle.abort();
      cancelAnimationFrame(frameId);
      stage.dispose();
      voice.dispose();
    },
    { signal },
  );
  window.addEventListener("pageshow", resume, { signal });
  draw(0);
  document.body.classList.add("ready");
  frameId = requestAnimationFrame(animate);
}
main().catch((error) => {
  console.error(error);
  document.querySelector("#loading span").textContent =
    location.protocol === "file:" && !document.querySelector("#packed-assets")
      ? "Hãy mở bản HTML độc lập hoặc chạy máy chủ phát triển."
      : "Chưa mở được Usagi. Hãy kiểm tra WebGL 2 và tải lại trang.";
});
