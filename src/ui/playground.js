import { createPoseButtons } from "./poses.js";
import { poses } from "../config/poses.js";

// Mỗi hoạt động tự quản lý nút, bảng con và sự kiện của mình.
// Gập bảng không làm mất dáng đang chọn hoặc dừng bài hát.
export function bindPlayground({ on, events, showHint, hideHint }) {
  const toggle = document.getElementById("playground");
  const panel = document.getElementById("play-panel");
  const sing = document.getElementById("sing");
  const dock = document.getElementById("dock");
  const buttons = createPoseButtons(document.getElementById("poses"));
  let singing = false;
  function expand(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute(
      "aria-label",
      open ? "Thu gọn Playground" : "Playground",
    );
    toggle.title = open ? "Thu gọn Playground" : "Mở Playground";
    panel.hidden = !open;
    dock.classList.toggle("playing", open);
  }
  on(toggle, "click", () => {
    events.openPlayground();
    expand(panel.hidden);
  });
  on(document, "keydown", (e) => {
    if (
      e.key === "Escape" &&
      !dock.classList.contains("dressing") &&
      !panel.hidden &&
      !document.querySelector("dialog[open]")
    ) {
      expand(false);
      toggle.focus({ preventScroll: true });
    }
  });
  buttons.forEach((button, i) =>
    on(button, "click", () => {
      buttons.forEach((b, j) =>
        b.setAttribute("aria-pressed", String(i === j)),
      );
      if (i === 0) showHint();
      else hideHint();
      events.pose(i, poses[i].id);
    }),
  );
  on(sing, "click", () => {
    hideHint();
    events.sing();
  });
  return function setSinging(active) {
    if (active === singing) return;
    singing = active;
    if (active) hideHint();
    sing.setAttribute("aria-pressed", String(active));
    sing.querySelector("span").textContent = active ? "Dừng" : "Hát";
    sing.title = active ? "Dừng hát" : "Hát và nhảy";
  };
}
