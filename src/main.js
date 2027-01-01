import { bindBedtime } from "./ui/bedtime.js";
import { bindScenery } from "./ui/scenery.js";
import { bindBath } from "./ui/bathing.js";
import { createStage } from "./scene/stage.js";
import { createDanceMarks } from "./scene/dance-marks.js";
import { createNotes } from "./scene/notes.js";
import { createUsagi } from "./character/model.js";
import { createPlayer } from "./audio/player.js";
import { createIdleTimer } from "./audio/idle.js";
import { bindGestures } from "./input/gestures.js";
import { bindControls, notify, savePhoto } from "./ui/controls.js";
import { readSettings } from "./ui/settings.js";
import { bindFeeding } from "./ui/feeding.js";

const now = () => performance.now() / 1000;
async function main() {
  const canvas = document.getElementById("stage");
  const lifecycle = new AbortController();
  const { signal } = lifecycle;
  const stage = createStage(canvas, document.getElementById("dock"));
  const { scene, camera, view, fx } = stage;
  const rabbit = await createUsagi(scene);
  const notes = createNotes(scene);
  const marks = createDanceMarks(scene);
  const prefs = readSettings();
  const voice = createPlayer(prefs, notify);
  const idle = createIdleTimer((name) => voice.play(name));
  let pose = 0,
    suit = prefs.look,
    time = 0,
    last = now(),
    frameId,
    capture = false;
  rabbit.dress(suit, prefs.tools[suit]);
  fx.setReducedMotion(prefs.reduce);
  document.body.classList.toggle("restrained", prefs.reduce);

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
    feeding.cancel();
    bath.cancel();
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
      document.body.classList.toggle("restrained", prefs.reduce);
      fx.setReducedMotion(prefs.reduce);
      idle.activity(now());
    },
    unmute() {
      activity();
      if (!feeding.active && !bath.active && !bedtime.state)
        voice.play("unmute");
    },
    touchFood() {
      activity();
      voice.stop();
    },
    fitting(active) {
      input.cancel();
      activity();
      controls.hideHint();
      if (active) input.front();
    },
    wet: activity,
    activity,
    bedtime(state) {
      input.cancel();
      activity();
      if (state) voice.stop();
      controls.hideHint();
      if (state) {
        input.front();
        view.angle = view.goal;
        fx.evaluateAt(2);
      }
      rabbit.sleeping(state);
      rabbit.dress(state ? "plain" : suit, !state && prefs.tools[suit]);
      rabbit.pose(state ? 0 : pose);
      rabbit.reset();
    },
    bathing(state) {
      input.cancel();
      activity();
      voice.stop();
      controls.hideHint();
      if (state) {
        input.front();
        view.angle = view.goal;
      }
      rabbit.bathe(state);
      rabbit.dress(state ? "plain" : suit, !state && prefs.tools[suit]);
      rabbit.pose(state ? 0 : pose);
      rabbit.reset();
    },
    dining(active) {
      rabbit.wardrobe.dining(active);
      input.cancel();
      activity();
      voice.stop();
      controls.hideHint();
      if (active) input.front();
      rabbit.pose(active ? 0 : pose);
    },
    openPlayground() {
      idle.activity(now());
      voice.unlock();
    },
    sing() {
      if (voice.singing) {
        voice.stop();
        idle.activity(now());
        return;
      }
      activity();
      action("belly");
    },
    pose(index, name) {
      input.cancel();
      input.front();
      activity();
      pose = index;
      rabbit.pose(index);
      fx.trigger("pose");
      if (name === "stand") voice.stop();
      else voice.play(name);
    },
    suit(id, withProp, propOnly = false) {
      suit = id;
      activity();
      rabbit.dress(suit, withProp);
      fx.trigger("suit");
      if (!voice.singing && !propOnly)
        voice.play(id !== "plain" ? "dress" : "undress");
    },
    photo() {
      activity();
      voice.shutter();
      capture = true;
    },
  };
  const controls = bindControls({ prefs, events, signal });
  const feeding = bindFeeding({ rabbit, stage, prefs, voice, events, signal });
  const bath = bindBath({ rabbit, stage, prefs, voice, events, signal });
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
  const bedtime = bindBedtime({ rabbit, stage, prefs, events, signal, voice });
  const scenery = bindScenery({
    prefs,
    stage,
    events,
    signal,
    night: () => bedtime.state,
    notify,
  });
  await scenery.ready;
  function draw(dt) {
    time += dt;
    view.angle +=
      (view.goal - view.angle) *
      (prefs.reduce ? 1 : 1 - Math.exp(-dt * (input.busy ? 31 : 11)));
    rabbit.spin.rotation.y = view.angle;
    idle.tick(
      now(),
      !!bedtime.state ||
        bath.active ||
        feeding.active ||
        controls.fitting() ||
        pose !== 0 ||
        input.busy ||
        !voice.ready ||
        voice.busy ||
        !prefs.idle ||
        prefs.muted ||
        !prefs.volume,
    );
    feeding.update(dt);
    bath.update(dt);
    bedtime.update(dt);
    const sound = voice.sample();
    const ratio = view.width / view.unit;
    const lift = rabbit.update(
      dt,
      time,
      prefs.reduce,
      view.jumpHeight,
      sound,
      ratio,
      prefs.dance,
    );
    controls.setSinging(sound.singing);
    feeding.draw();
    bath.draw();
    bedtime.draw();
    notes(sound, ratio, prefs.reduce, rabbit.travel);
    marks(rabbit.travel, lift);
    stage.draw(dt, time, lift, prefs.reduce, rabbit.travel);
    if (capture) {
      capture = false;
      savePhoto(
        canvas,
        bedtime.state?.pose ?? (feeding.active || bath.active ? 0 : pose),
        bedtime.state ? "sleep" : bath.active ? "bath" : suit,
      );
    }
  }
  function animate() {
    const clock = now();
    if (!document.hidden && !controls.paused && !scenery.paused)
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
