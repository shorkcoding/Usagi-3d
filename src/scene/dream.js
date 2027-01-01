import {
  CanvasTexture,
  SRGBColorSpace,
  MeshBasicMaterial,
  PlaneGeometry,
} from "../../vendor/three.js";
import { group, add, v3, paint, badge } from "./art.js";
import { palette } from "./palette.js";
// Đặt gốc bong bóng ngay trên mũi sau khi chiếu xương qua camera trực giao.
function sprite(root, draw) {
  const c = document.createElement("canvas");
  c.width = c.height = 192;
  const g = c.getContext("2d");
  g.scale(1.92, 1.92);
  draw(g, palette(g));
  const map = new CanvasTexture(c);
  map.colorSpace = SRGBColorSpace;
  return add(
    root,
    new PlaneGeometry(1, 1),
    new MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
}
export function dreaming(scene, rabbit) {
  const root = group(scene),
    tip = v3(),
    nose = v3();
  root.visible = false;
  const bubble = sprite(root, (c, { path, grad, oval, star }) => {
    path(
      "M50 98 C39 76 13 79 13 44 C13 -5 87 -5 87 44 C87 77 60 79 50 98Z",
      grad(4, 98, "#b6f6ffea", "#a0dcffc6", "#ddfcff86"),
      "#526681",
      3.4,
    );
    path("M24 38 Q25 24 42 19", null, "#fff", 5.6);
    oval(23, 47, 2.8, 3.4, "white");
    star(66, 53, 9, "#fffce2", null, 0, 0.07, 4);
    path("M44 71 Q54 74 64 67", null, "#ffffffc6", 3.2);
  });
  const marks = [0, 1, 2].map(() =>
    sprite(root, (c, { path }) => {
      for (const [ink, r] of [
        ["#63476b", 21],
        ["#fff1bd", 12],
      ])
        path("M25 26 L74 26 L25 74 L78 74", null, ink, r);
    }),
  );
  const stars = Array.from({ length: 7 }, (_, i) =>
    badge(
      root,
      true,
      paint(i % 2 ? "#fff7cd" : "#a7f4ff", "#f7d0e3"),
      0,
      0,
      1.62,
      0.04,
      0,
    ),
  );
  const hit = { x: 0, y: 0, r: 0 };
  function render(s, view, reduced) {
    root.visible = !!s;
    if (!s) return;
    const { lie, k, snore } = s.frame;
    const age = s.time - s.pop;
    rabbit.lip.getWorldPosition(nose);
    nose.y += 0.039 * k;
    nose.x -= 0.027 * k;
    const angle =
      1.41 * (1 - lie) -
      0.92 * lie +
      1.19 * s.back +
      0.073 * Math.sin(s.time * 2.16) * (reduced ? 0 : 1);
    const size =
      k *
      (0.205 + 0.294 * snore) *
      Math.min(1, Math.max(0, (age - 0.64) * 1.77)) *
      (1 - s.awake);
    bubble.visible = size > 0.005;
    bubble.position.set(
      nose.x - 0.465 * size * Math.sin(angle),
      nose.y + 0.465 * size * Math.cos(angle),
      1.56,
    );
    bubble.rotation.z = angle;
    bubble.scale.setScalar(Math.max(0.001, size));
    hit.x = view.width / 2 + view.unit * bubble.position.x;
    hit.y = view.floor - view.unit * (0.485 + bubble.position.y);
    hit.r = bubble.visible ? Math.max(24, 0.48 * size * view.unit) : 0;
    for (let i = 0; i < 3; i++) {
      const p = marks[i],
        u = reduced ? 0.35 : (s.time * 0.53 + i * 0.32) % 1;
      p.position.set(
        k * (0.443 + 0.2 * i + 0.036 * Math.sin(u * 5)),
        s.frame.y + k * (0.79 + 0.143 * i + 0.131 * u - 0.06 * lie),
        1.61,
      );
      p.rotation.z = (i % 2 ? 0.18 : -0.21) + 0.063 * u;
      p.scale.setScalar(k * (0.138 + 0.061 * i));
      p.material.opacity =
        (0.74 + 0.26 * Math.sin(Math.PI * u)) * (1 - s.awake);
    }
    for (let i = 0; i < stars.length; i++) {
      const b = stars[i],
        a = (i * 6.28) / stars.length;
      b.visible = age < 0.54 && !reduced;
      if (b.visible) {
        const r = 0.08 + 0.4 * (1 - (1 - age / 0.54) ** 2);
        b.position.set(tip.x + r * Math.sin(a), tip.y + r * Math.cos(a), 1.63);
        b.rotation.z = a + age * 4;
        b.scale.setScalar(0.058 * (1 - age / 0.54));
      }
    }
  }
  return {
    render,
    tap(x, y) {
      if (hit.r && Math.hypot(hit.x - x, hit.y - y) < hit.r) {
        tip.copy(bubble.position);
        hit.r = 0;
        return true;
      }
      return false;
    },
  };
}
