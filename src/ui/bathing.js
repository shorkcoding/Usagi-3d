import { createBath } from "../character/bath.js";
import { createFoam } from "../scene/foam.js";
import { bathInput } from "../input/bathing.js";
import { setBathArt } from "./bath-art.js";
const $ = (id) => document.getElementById(id);
export function bindBath({ rabbit, stage, prefs, voice, events, signal }) {
  const bath = createBath(),
    s = bath.state,
    area = $("wash-area"),
    cursor = $("bath-cursor"),
    toggle = $("bath"),
    back = $("bath-back"),
    hint = $("bath-hint"),
    panel = $("bath-panel"),
    tools = [$("soap"), $("shower")];
  const levels = [$("suds-level"), $("rinse-level")],
    labels = [$("suds-pct"), $("rinse-pct")];
  let open = false,
    foam,
    celebrated = false,
    nextChirp = 0;
  const on = (node, key, fn) => node.addEventListener(key, fn, { signal });
  setBathArt(toggle, tools[0], tools[1], cursor);
  function select(tool) {
    s.tool = tool;
    for (const b of tools)
      b.setAttribute("aria-pressed", String(b.dataset.tool === tool));
    if (s.done && tool === "soap") restart();
  }
  function restart() {
    bath.reset();
    celebrated = false;
    nextChirp = 0;
    stage.fx.evaluateAt(2);
  }
  const input = bathInput({
    area,
    cursor,
    bath,
    tools,
    view: stage.view,
    on,
    select,
    activity: events.wet,
    enabled: () => open,
  });
  function message(phase, words) {
    if (hint.dataset.phase !== phase) hint.dataset.phase = phase;
    if (hint.textContent !== words) hint.textContent = words;
  }
  function percent(index, n) {
    const v = n >= 1 ? 100 : Math.min(99, Math.round(n * 100));
    if (levels[index].value !== v) {
      levels[index].value = v;
      labels[index].value = v + "%";
    }
  }
  function status() {
    percent(0, s.soap);
    percent(1, s.rinsed);
    if (s.done)
      message(
        "done",
        s.time - s.finished < 2.7
          ? "Sạch thơm rồi! ✨"
          : "Chọn xà phòng để tắm lại",
      );
    else if (s.tool === "shower" && s.total > 0.01)
      message("rinse", "Đưa vòi sen qua chỗ còn bọt");
    else if (s.ready) message("ready", "Đủ bọt rồi! Kéo vòi sen để xả");
    else if (s.tool === "shower" && !s.total)
      message("need", "Chà xà phòng lên bé trước nhé!");
    else if (s.total > 0.01)
      message(
        "scrub",
        s.scrub > 0.2 ? "Hí hí… nhột quá!" : "Chà thêm lên tai và bụng bé",
      );
    else message("start", "Kéo xà phòng chà lên bé");
  }
  function cancel() {
    input.cancel();
    voice.wash(null);
  }
  function expand(on) {
    cancel();
    open = on;
    if (on && !foam) foam = createFoam(stage.scene, rabbit.body, rabbit.ears);
    restart();
    select("soap");
    status();
    document.body.classList.toggle("bathing", open);
    $("dock").classList.toggle("washing", open);
    $("stage").inert = open;
    $("scenes").hidden = open;
    panel.hidden = area.hidden = hint.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    events.bathing(open ? s : null);
    stage.bath(open);
    foam?.show(open);
    (open ? tools[0] : toggle).focus({ preventScroll: true });
  }
  on(toggle, "click", () => expand(true));
  on(back, "click", () => expand(false));
  on(document, "keydown", (e) => {
    if (!open || e.key !== "Escape" || $("guide").open) return;
    if (input.busy) cancel();
    else expand(false);
  });
  signal.addEventListener(
    "abort",
    () => {
      cancel();
      foam?.dispose();
    },
    { once: true },
  );
  return {
    get active() {
      return open;
    },
    cancel,
    update(dt) {
      if (!open) return;
      input.update(dt);
      bath.update(dt, prefs.reduce);
      voice.wash(
        s.holding && (s.tool === "shower" || s.contact > 0) ? s.tool : null,
      );
      if (s.done && !celebrated) {
        celebrated = true;
        cancel();
        rabbit.wag();
        voice.play("joy");
        stage.fx.trigger("pet", rabbit.crown);
      } else if (!s.done && s.contact > 0 && s.time > nextChirp) {
        voice.play(s.tool === "soap" ? "pet" : "cheek");
        nextChirp = s.time + 2.48;
      }
      status();
    },
    draw() {
      if (open) foam.draw(s, prefs.reduce);
    },
  };
}
