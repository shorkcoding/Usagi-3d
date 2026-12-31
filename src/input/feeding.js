// Tâm miệng được chiếu lại từ vị trí thật của nhân vật. Khớp cả khi đổi
// kích thước màn hình hoặc khi Usagi đang nghiêng mình đón đồ ăn.
import { Vector3 } from "../../vendor/three.js";
export function mouthTarget(lip, camera, view) {
  const p = new Vector3(),
    out = { x: 0, y: 0, rx: 0, ry: 0 };
  return () => {
    lip.getWorldPosition(p).project(camera);
    out.x = (1 + p.x) * view.width * 0.5;
    out.y = (1 - p.y) * view.height * 0.5;
    out.rx = Math.max(30, view.unit * 0.238);
    out.ry = Math.max(26, view.unit * 0.204);
    return out;
  };
}
export function acceptsFood(target, x, y) {
  return (
    ((x - target.x) / target.rx) ** 2 + ((y - target.y) / target.ry) ** 2 <= 1
  );
}

export function foodDrag({
  on,
  slot,
  ghost,
  getTarget,
  enabled,
  begin,
  aim,
  serve,
  miss,
  finish,
  reduce,
}) {
  let hand = null,
    flight = null;
  function put(x, y, scale = 1, angle = 0) {
    ghost.style.transform =
      "translate3d(" +
      x +
      "px," +
      y +
      "px,0) translate(-50%,-50%) rotate(" +
      angle +
      "deg) scale(" +
      scale +
      ")";
  }
  function hide() {
    hand?.button.classList.remove("held");
    if (hand && hand.button.hasPointerCapture(hand.id))
      hand.button.releasePointerCapture(hand.id);
    flight?.button.classList.remove("held");
    hand = flight = null;
    ghost.hidden = true;
    ghost.classList.remove("near");
    aim(false, 0);
    finish();
  }
  function place(e) {
    const p = getTarget();
    const { x, y } = hand;
    const dx = e.clientX - x,
      dy = e.clientY - y;
    if (dx * dx + dy * dy > 36) hand.moved = true;
    if (!hand.moved) return false;
    const offset = e.pointerType === "touch" ? Math.min(p.ry * 0.73, 32) : 0;
    const near =
      acceptsFood(p, e.clientX, e.clientY) ||
      acceptsFood(p, e.clientX, e.clientY - offset);
    const look = Math.max(
      -1,
      Math.min(1, (e.clientX - p.x) / Math.max(100, p.rx * 4)),
    );
    hand.px = e.clientX;
    hand.py = e.clientY - offset;
    ghost.hidden = false;
    ghost.classList.toggle("near", near);
    put(
      near ? p.x : hand.px,
      near ? p.y + p.ry * 0.41 : hand.py,
      near ? 0.8 : 1,
      reduce() ? 0 : look * 14,
    );
    aim(near, look);
    return near;
  }
  function content(button) {
    const img = button.querySelector("img");
    ghost.replaceChildren(img.cloneNode());
    button.classList.add("held");
  }
  function auto(button) {
    const rect = button.getBoundingClientRect();
    const x = rect.x + rect.width * 0.5,
      y = rect.y + rect.height * 0.43;
    if (reduce()) {
      serve(button);
      return;
    }
    content(button);
    ghost.hidden = false;
    flight = { button, x, y, age: 0 };
    put(x, y, 0.84);
  }
  on(slot, "pointerdown", (e) => {
    const button = e.target.closest("button");
    if (
      !button ||
      hand ||
      flight ||
      !enabled() ||
      e.button !== 0 ||
      !e.isPrimary
    )
      return;
    e.preventDefault();
    begin();
    hand = {
      button,
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      moved: false,
    };
    button.setPointerCapture(e.pointerId);
    content(button);
  });
  on(slot, "pointermove", (e) => {
    if (e.pointerId === hand?.id) place(e);
  });
  on(slot, "pointerup", (e) => {
    if (e.pointerId !== hand?.id) return;
    const button = hand.button,
      near = place(e),
      moved = hand.moved;
    hide();
    if (!moved) auto(button);
    else if (near) serve(button);
    else miss();
  });
  for (const name of ["pointercancel", "lostpointercapture"])
    on(slot, name, (e) => {
      if (e.pointerId === hand?.id) hide();
    });
  on(slot, "contextmenu", (e) => e.preventDefault());
  // Enter, phím cách và thao tác kích hoạt của trình đọc màn hình.
  on(slot, "click", (e) => {
    const b = e.target.closest("button");
    if (b && !hand && !flight && enabled() && e.detail === 0) {
      begin();
      auto(b);
    }
  });
  return {
    cancel() {
      if (hand || flight) hide();
    },
    get busy() {
      return !!hand || !!flight;
    },
    tick(dt) {
      if (!flight) return;
      const p = getTarget(),
        q = flight,
        t = Math.min(1, (q.age += dt) / 0.36);
      const u = t * t * (3 - 2 * t);
      aim(t > 0.5, 0);
      put(
        q.x + (p.x - q.x) * u,
        q.y + (p.y - q.y) * u - 48 * Math.sin(Math.PI * t),
        0.85 + 0.12 * Math.sin(Math.PI * t),
        -17 * Math.sin(Math.PI * t),
      );
      if (t >= 1) {
        const b = q.button;
        hide();
        serve(b);
      }
    },
  };
}
