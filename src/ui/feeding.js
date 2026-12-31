import { forkLead } from "../config/table.js";
import { menus } from "../config/foods.js";
import { foodSVG } from "./food-art.js";
import { foodDrag, mouthTarget } from "../input/feeding.js";
import { createSnack } from "../scene/snack.js";

const $ = (id) => document.getElementById(id);
export function bindFeeding({ rabbit, stage, prefs, voice, events, signal }) {
  const { scene, camera, view, fx } = stage;
  const { meal, lip } = rabbit;
  const deck = $("dock"),
    tray = $("feed-panel"),
    toggle = $("feed"),
    courses = $("courses"),
    slot = $("foods");
  const hint = $("meal-hint"),
    label = hint.querySelector("span"),
    bubble = $("tasty");
  const on = (node, type, fn) => node.addEventListener(type, fn, { signal });
  const snack = createSnack(scene, lip, rabbit.body);
  const getTarget = mouthTarget(lip, camera, view);
  let open = false,
    group = 0,
    missTimer;
  const bowl = document.createElement("template");
  bowl.innerHTML = foodSVG("bowl");
  bowl.content.firstElementChild.classList.add("bowl");
  toggle.prepend(bowl.content);
  const cards = menus.map(({ items }) =>
    items.map((food) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.food = food.id;
      button.setAttribute("aria-label", food.name);
      const img = new Image();
      img.alt = "";
      img.draggable = false;
      img.src =
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(foodSVG(food.id));
      const label = document.createElement("span");
      label.textContent = food.name;
      button.append(img, label);
      return button;
    }),
  );
  const captions = {
    pick: "Kéo món vào miệng Usagi",
    near: "Thả ra nào!",
    miss: "Kéo sát miệng bé hơn nhé!",
    chew: "Măm măm…",
    gulp: "Ực!",
    done: "Ngon quá!",
  };
  function say(phase, custom) {
    clearTimeout(missTimer);
    const msg = custom ?? captions[phase];
    if (label.textContent !== msg) label.textContent = msg;
    if (hint.dataset.phase !== phase) hint.dataset.phase = phase;
  }
  function refresh() {
    const eating = meal.state.food;
    for (const button of slot.children) {
      button.setAttribute("aria-disabled", String(!!eating));
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.food === eating?.id),
      );
    }
    tray.setAttribute("aria-busy", String(!!eating));
  }
  function choose(index) {
    group = index;
    for (let i = 0; i < menus.length; i++)
      courses.children[i].setAttribute("aria-pressed", String(i === index));
    slot.dataset.group = index;
    slot.replaceChildren(...cards[index]);
    refresh();
  }
  menus.forEach(({ title }, i) => {
    const tab = document.createElement("button");
    tab.textContent = title;
    tab.type = "button";
    tab.setAttribute("aria-controls", "foods");
    on(tab, "click", () => {
      if (!drag.busy) choose(i);
    });
    courses.append(tab);
  });
  choose(group);
  const drag = foodDrag({
    on,
    slot,
    ghost: $("morsel"),
    getTarget,
    enabled: () => open && !meal.state.food,
    begin: events.touchFood,
    reduce: () => prefs.reduce,
    aim(near, look) {
      meal.aim(near, look);
      say(near ? "near" : "pick");
    },
    finish() {
      say("pick");
    },
    miss() {
      say("miss");
      missTimer = setTimeout(() => say("pick"), 1400);
    },
    serve(button) {
      const food = menus[group].items[cards[group].indexOf(button)];
      if (!food || !open || !meal.start(food)) return;
      snack.start(button.querySelector("img"), food);
      say("chew", meal.state.plan.label);
      refresh();
    },
  });
  function expand(next) {
    drag.cancel();
    meal.reset();
    open = next;
    document.body.classList.toggle("dining", open);
    deck.classList.toggle("feeding", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.title = open ? "Quay lại" : "Cho ăn";
    toggle.setAttribute("aria-label", toggle.title);
    $("stage").inert = open;
    tray.hidden = hint.hidden = !open;
    bubble.hidden = true;
    say("pick");
    refresh();
    events.dining(open);
  }
  // Chặn click tổng hợp trước khi đổi giao diện. Nút ở sau khay không
  // được nhận tiếp lần chạm vừa dùng để đóng khay.
  toggle.addEventListener(
    "touchend",
    (e) => {
      if (e.touches.length || e.changedTouches.length !== 1) return;
      e.preventDefault();
      const finger = e.changedTouches[0];
      const b = toggle.getBoundingClientRect();
      if (
        finger.clientX >= b.left &&
        finger.clientX <= b.right &&
        finger.clientY >= b.top &&
        finger.clientY <= b.bottom
      )
        expand(!open);
    },
    { passive: false, signal },
  );
  on(toggle, "click", () => expand(!open));
  on(document, "keydown", (e) => {
    if (!open || e.key !== "Escape" || $("guide").open) return;
    if (drag.busy) drag.cancel();
    else {
      expand(false);
      toggle.focus({ preventScroll: true });
    }
  });
  on(window, "blur", drag.cancel);
  on(window, "resize", drag.cancel);
  signal.addEventListener(
    "abort",
    () => {
      clearTimeout(missTimer);
      snack.dispose();
    },
    { once: true },
  );
  return {
    get active() {
      return open;
    },
    cancel: drag.cancel,
    update(dt) {
      if (!open) return;
      drag.tick(dt);
      const m = meal.state,
        last = m.age,
        previous = m.bite,
        food = m.food;
      meal.update(dt, prefs.reduce);
      if (!food) return;
      if (!m.food) {
        bubble.hidden = true;
        say("pick");
        refresh();
        return;
      }
      const { gulp: swallowAt, cheer: cheerAt, bites } = m.plan;
      if (food.style === "slurp" && last < 0.345 && m.age >= 0.345)
        voice.chew("slurp", food.texture);
      const lead = food.style === "fork" ? forkLead : 0.408;
      if (
        (food.style === "scoop" || food.style === "fork") &&
        bites.some((time) => last < time - lead && m.age >= time - lead)
      )
        voice.chew("clink", food.texture);
      if (previous !== m.bite) {
        voice.chew("bite", food.texture);
        if (m.bite === bites.length) say("chew");
      }
      if (last < swallowAt && m.age >= swallowAt) {
        voice.chew("gulp", food.texture);
        say("gulp");
      }
      if (last < cheerAt && m.age >= cheerAt) {
        say("done", "Ăn xong " + food.name.toLowerCase() + " rồi!");
        bubble.textContent = food.reply;
        bubble.hidden = false;
        rabbit.wag();
        fx.trigger("pet", rabbit.crown);
        voice.play(
          food.mood === "sour" || food.mood === "cold"
            ? "sour"
            : food.mood === "star"
              ? "joy"
              : "yummy",
        );
      }
    },
    draw() {
      snack.update(meal.state, prefs.reduce);
    },
  };
}
