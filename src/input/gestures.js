import { createHitTest } from "./hit-test.js";
import { timing } from "../config/voices.js";

const seconds = () => performance.now() * 0.001;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export function bindGestures({
  canvas,
  rabbit,
  camera,
  view,
  activity,
  action,
  hideHint,
  signal,
}) {
  const hit = createHitTest(rabbit, camera, view);
  const drags = new Map(),
    pinching = [false, false],
    timers = [0, 0];
  let lastTap = -2,
    lastPet = -2,
    keyboardPet,
    hoverFrame = 0;
  const front = () => {
    view.goal = Math.round(view.goal / (Math.PI * 2)) * Math.PI * 2;
  };
  function pull(i, dx, dy) {
    const a = rabbit.turn.rotation.z,
      c = Math.cos(view.angle),
      r = Math.sin(view.angle),
      u = view.unit;
    const s = i ? 1 : -1;
    const x =
      s *
      clamp(
        (s * (Math.cos(a) * dx * c - Math.sin(a) * dy)) / u + 0.078,
        -0.084,
        0.4,
      );
    const y = clamp(
      (-Math.sin(a) * dx * c - Math.cos(a) * dy) / u,
      -0.18,
      0.205,
    );
    rabbit.targets[i].set(
      x,
      y,
      0.096 + 0.28 * Math.abs(x) + clamp((dx * r) / u, -0.08, 0.25),
    );
  }
  function quickPinch(i, amount, ms) {
    clearTimeout(timers[i]);
    pull(i, (i ? 1 : -1) * view.unit * amount, -view.unit * 0.034);
    timers[i] = setTimeout(() => {
      if (!pinching[i]) rabbit.targets[i].setScalar(0);
    }, ms);
  }
  function startPet() {
    clearTimeout(keyboardPet);
    rabbit.reactions.touch();
    lastPet = seconds();
    action("pet", rabbit.crown);
  }
  function down(e) {
    if (e.button !== 0) return;
    const region = hit(e.clientX, e.clientY);
    const side = region === "left" ? 0 : region === "right" ? 1 : -1;
    if (
      drags.size &&
      (side < 0 || pinching[side] || (!pinching[0] && !pinching[1]))
    )
      return;
    canvas.setPointerCapture(e.pointerId);
    cancelAnimationFrame(hoverFrame);
    hoverFrame = 0;
    activity();
    hideHint();
    drags.set(e.pointerId, {
      region,
      x: e.clientX,
      y: e.clientY,
      side,
      origin: view.goal,
      start: seconds(),
      distance: 0,
      previousX: e.clientX,
      previousY: e.clientY,
      moved: false,
    });
    canvas.style.cursor = region === "pet" ? "pointer" : "grabbing";
    if (side >= 0) {
      clearTimeout(timers[side]);
      pinching[side] = true;
      pull(side, 0, 0);
      action("cheek");
    } else if (region === "pet") startPet();
  }
  function move(e) {
    const d = drags.get(e.pointerId);
    if (!d) {
      if (!hoverFrame && e.pointerType === "mouse")
        hoverFrame = requestAnimationFrame(() => {
          hoverFrame = 0;
          const key = hit(e.clientX, e.clientY);
          canvas.style.cursor =
            key === "background" || key === "spin" ? "grab" : "pointer";
        });
      return;
    }
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    if (Math.hypot(dx, dy) > 7) d.moved = true;
    if (d.side >= 0) {
      pull(d.side, dx, dy);
      return;
    }
    if (d.region === "pet") {
      const scale = view.unit;
      d.distance +=
        Math.hypot(e.clientX - d.previousX, e.clientY - d.previousY) / scale;
      d.previousX = e.clientX;
      d.previousY = e.clientY;
      rabbit.reactions.stroke(dx / (scale * 0.32));
      if (d.distance > 0.64 && seconds() - lastPet > timing.petRepeat) {
        d.distance = 0;
        lastPet = seconds();
        action("pet", rabbit.crown);
      }
      return;
    }
    if (d.moved) view.goal = d.origin + (dx / view.unit) * 2.75;
  }
  function end(e) {
    const d = drags.get(e.pointerId);
    if (!d) return;
    drags.delete(e.pointerId);
    canvas.style.cursor = "grab";
    const finished = e.type === "pointerup",
      now = seconds();
    if (d.side >= 0) {
      const i = d.side;
      pinching[i] = false;
      if (finished && now - d.start < 0.105) quickPinch(i, 0.09, 135);
      else rabbit.targets[i].setScalar(0);
      if (finished) action("release", rabbit.anchors[i]);
    } else if (d.region === "pet") rabbit.reactions.release();
    else if (finished && !d.moved && now - d.start < 0.52) {
      if (d.region === "belly") action("belly");
      else if (d.region === "tail") action("tail", rabbit.tail);
      else {
        if (now - lastTap < 0.35) front();
        lastTap = now;
      }
    }
    if (finished) activity();
  }
  function key(e) {
    if (
      ![
        "ArrowRight",
        "ArrowLeft",
        "Home",
        "Space",
        "KeyX",
        "KeyH",
        "KeyT",
      ].includes(e.code) ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey
    )
      return;
    e.preventDefault();
    if (e.repeat && !e.code.startsWith("Arrow")) return;
    activity();
    hideHint();
    switch (e.code) {
      case "ArrowRight":
        view.goal += 0.34;
        break;
      case "ArrowLeft":
        view.goal -= 0.34;
        break;
      case "Home":
        front();
        break;
      case "Space":
        front();
        quickPinch(1, 0.18, 330);
        action("cheek");
        action("release", rabbit.anchors[1]);
        break;
      case "KeyX":
        startPet();
        keyboardPet = setTimeout(() => rabbit.reactions.release(), 620);
        break;
      case "KeyT":
        view.goal =
          Math.round((view.goal - Math.PI) / (2 * Math.PI)) * 2 * Math.PI +
          Math.PI;
        action("tail", rabbit.tail);
        break;
      case "KeyH":
        action("belly");
        break;
    }
  }
  function cancel() {
    clearTimeout(keyboardPet);
    cancelAnimationFrame(hoverFrame);
    hoverFrame = 0;
    for (const id of drags.keys())
      if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    drags.clear();
    rabbit.reactions.cancel();
    canvas.style.cursor = "grab";
    for (const i of [0, 1]) {
      clearTimeout(timers[i]);
      rabbit.targets[i].setScalar(0);
      pinching[i] = false;
    }
  }
  canvas.addEventListener("pointerdown", down, { signal });
  canvas.addEventListener("pointermove", move, { signal });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
    canvas.addEventListener(type, end, { signal });
  canvas.addEventListener("keydown", key, { signal });
  window.addEventListener("blur", cancel, { signal });
  signal.addEventListener("abort", cancel);
  return {
    front,
    cancel,
    get busy() {
      return drags.size > 0;
    },
  };
}
