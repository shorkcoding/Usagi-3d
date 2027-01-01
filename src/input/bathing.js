import { pathForKeys } from "../config/bath.js";
// Mỗi lượt chỉ một dụng cụ. Không nối vệt khi đổi tab, xoay màn hình hay mất ngón tay.
export function bathInput({
  area,
  tools,
  cursor,
  on,
  select,
  bath,
  view,
  enabled,
  activity,
}) {
  const s = bath.state;
  let pointer = null,
    origin = null,
    ox = 0,
    oy = 0,
    auto = -1;
  function show() {
    const x = view.width / 2 + s.x * view.unit,
      y = view.floor - s.y * view.unit;
    const show = s.holding && y < view.floor + view.unit * 0.25;
    cursor.hidden = !show;
    if (show) {
      cursor.dataset.tool = s.tool;
      cursor.style.transform =
        "translate3d(" + x + "px," + y + "px,0) translate(-50%,-50%)";
      cursor.classList.toggle(
        "flip",
        x > view.width - Math.min(143, 0.61 * view.unit),
      );
    }
    document.body.classList.toggle("washing-now", show);
  }
  function cancel() {
    auto = -1;
    const id = pointer;
    pointer = null;
    if (origin?.hasPointerCapture(id)) origin.releasePointerCapture(id);
    origin = null;
    bath.end();
    show();
  }
  function down(e) {
    if (!enabled() || e.button !== 0 || pointer !== null) return;
    cancel();
    activity();
    origin = e.currentTarget;
    pointer = e.pointerId;
    origin.setPointerCapture(pointer);
    ox = e.clientX;
    oy = e.clientY;
    const tool = origin.dataset.tool ?? s.tool;
    select(tool);
    if (origin === area)
      bath.begin(
        tool,
        (ox - view.width / 2) / view.unit,
        (view.floor - oy) / view.unit,
      );
    show();
    e.preventDefault();
  }
  function move(e) {
    if (e.pointerId !== pointer) return;
    const x = (e.clientX - view.width / 2) / view.unit,
      y = (view.floor - e.clientY) / view.unit;
    if (!s.holding) {
      if (
        (s.done && s.tool === "shower") ||
        Math.hypot(e.clientX - ox, e.clientY - oy) < 4
      )
        return;
      bath.begin(
        s.tool,
        (ox - view.width / 2) / view.unit,
        (view.floor - oy) / view.unit,
      );
    }
    bath.move(x, y);
    show();
  }
  function end(e) {
    if (e.pointerId === pointer) {
      if (e.type === "pointerup") move(e);
      cancel();
    }
  }
  for (const target of [area, ...tools]) {
    on(target, "pointerdown", down);
    on(target, "pointermove", move);
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
      on(target, type, end);
  }
  for (const tool of tools)
    on(tool, "click", (e) => {
      if (e.detail !== 0 || !enabled()) return;
      cancel();
      activity();
      select(tool.dataset.tool);
      auto = 0;
      bath.begin(s.tool, ...pathForKeys[0]);
      show();
    });
  on(window, "blur", cancel);
  on(window, "resize", cancel);
  return {
    cancel,
    get busy() {
      return pointer !== null || auto >= 0;
    },
    update(dt) {
      if (auto < 0) return;
      auto += dt * 5.6;
      if (auto >= pathForKeys.length - 1 || s.done) {
        cancel();
        return;
      }
      const i = Math.floor(auto),
        f = auto - i,
        a = pathForKeys[i],
        b = pathForKeys[i + 1];
      bath.move(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f);
      show();
    },
  };
}
