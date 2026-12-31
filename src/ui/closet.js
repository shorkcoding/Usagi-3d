import { closets, looks, findLook } from "../config/looks.js";
import { saveSettings } from "./settings.js";
const $ = (id) => document.getElementById(id);
const pressed = (b, on) => b.setAttribute("aria-pressed", String(on));

export function bindCloset({ prefs, events, on, hideHint }) {
  const toggle = $("suit"),
    dock = $("dock"),
    panel = $("closet"),
    back = $("rack-back");
  const tabs = $("shelves"),
    rail = $("outfits"),
    remove = $("undress");
  const current = $("wearing"),
    prop = $("prop");
  let fromPlay = false;
  let page = findLook(prefs.look).page ?? 0;
  const buttons = looks.slice(1).map((look, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.look = look.id;
    b.setAttribute("aria-label", look.name);
    b.style.setProperty("--tint", look.tint);
    const icon = document.createElement("i");
    icon.setAttribute("aria-hidden", "true");
    icon.style.backgroundPosition =
      (i % 5) * 25 + "% " + Math.floor(i / 5) * 100 + "%";
    const label = document.createElement("span");
    label.textContent = look.name;
    b.append(icon, label);
    on(b, "click", () => wear(look.id));
    return b;
  });
  function refresh() {
    const item = findLook(prefs.look),
      plain = item.id === "plain";
    for (const b of buttons) pressed(b, b.dataset.look === item.id);
    current.querySelector("span").textContent = plain
      ? "Chọn đồ cho Usagi"
      : item.name;
    remove.disabled = plain;
    prop.hidden = !item.prop;
    if (item.prop) {
      prop.textContent =
        (prefs.tools[item.id] ? "Cất " : "Cầm ") + item.prop.toLowerCase();
      pressed(prop, prefs.tools[item.id]);
    }
    toggle.title = plain ? "Mở tủ đồ" : "Đang mặc " + item.name;
  }
  function show(i) {
    page = i;
    Array.from(tabs.children).forEach((tab, k) => pressed(tab, k === i));
    rail.replaceChildren(
      ...buttons.filter((b) => findLook(b.dataset.look).page === page),
    );
    rail.setAttribute("aria-label", closets[page]);
  }
  function wear(id) {
    if (prefs.look === id) return;
    prefs.look = id;
    refresh();
    saveSettings(prefs);
    events.suit(id, prefs.tools[id] ?? false);
  }
  function expand(open) {
    hideHint();
    toggle.setAttribute("aria-expanded", String(open));
    if (open) fromPlay = dock.classList.contains("playing");
    dock.classList.toggle("playing", !open && fromPlay);
    dock.classList.toggle("dressing", open);
    document.body.classList.toggle("fitting", open);
    current.hidden = panel.hidden = !open;
    if (open) {
      show(findLook(prefs.look).page ?? page);
      refresh();
      if (toggle.matches(":focus-visible")) back.focus({ preventScroll: true });
    } else toggle.focus({ preventScroll: true });
    events.fitting(open);
  }
  closets.forEach((name, i) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.textContent = name;
    tab.setAttribute("aria-controls", "outfits");
    on(tab, "click", () => show(i));
    tabs.append(tab);
  });
  on(toggle, "click", () => expand(true));
  on(back, "click", () => expand(false));
  on(remove, "click", () => wear("plain"));
  on(prop, "click", () => {
    const id = prefs.look;
    if (!findLook(id).prop) return;
    prefs.tools[id] = !prefs.tools[id];
    refresh();
    saveSettings(prefs);
    events.suit(id, prefs.tools[id], true);
  });
  on(document, "keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden && !$("guide").open) expand(false);
  });
  on(rail, "keydown", (e) => {
    const sign = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!sign) return;
    e.preventDefault();
    const i = buttons.indexOf(e.target.closest("button"));
    const target = buttons[(i + sign + buttons.length) % buttons.length];
    const next = findLook(target.dataset.look).page;
    if (page !== next) show(next);
    target.focus({ preventScroll: true });
  });
  refresh();
  return () => !panel.hidden;
}
