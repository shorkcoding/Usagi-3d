import { Vector2, Vector3, Raycaster } from "../../vendor/three.js";

// Chiếu hai má ra màn hình cho ngón tay dễ chạm. Thử tia 3D trên phần còn lại
// để phân biệt trán và bụng theo trục cục bộ, kể cả khi nhảy.
export function createHitTest(rabbit, camera, view) {
  const cheeks = [new Vector3(), new Vector3()];
  const ray = new Raycaster(),
    mouse = new Vector2(),
    local = new Vector3();
  const touchable = [rabbit.base, ...rabbit.ears.map((ear) => ear.children[0])];
  if (rabbit.tail) touchable.push(rabbit.tail);
  const hits = [];
  return function hit(x, y) {
    const { width, height, unit } = view;
    let dist = Math.max(28, unit * 0.195),
      side = -1;
    for (let i = 0; i < 2; i++) {
      const p = rabbit.anchors[i].getWorldPosition(cheeks[i]);
      if (p.z < 0.057) continue;
      p.project(camera);
      const d = Math.hypot(
        x - (p.x + 1) * width * 0.5,
        (y - (1 - p.y) * height * 0.5) * 1.12,
      );
      if (d < dist) {
        dist = d;
        side = i;
      }
    }
    if (side >= 0) return side ? "right" : "left";
    mouse.set((x / width) * 2 - 1, 1 - (y / height) * 2);
    ray.setFromCamera(mouse, camera);
    hits.length = 0;
    ray.intersectObjects(touchable, false, hits);
    while (hits.length && hits[0].object.parent.visible === false) hits.shift();
    if (!hits.length) {
      // Cho phép bắt đầu vuốt ở khe hẹp giữa hai tai.
      local.set(0, 1.31, -0.04);
      rabbit.body.localToWorld(local).project(camera);
      const gap = Math.hypot(
        x - ((1 + local.x) * width) / 2,
        y - ((1 - local.y) * height) / 2,
      );
      return gap < unit * 0.17 ? "pet" : "background";
    }
    if (hits[0].object === rabbit.tail) return "tail";
    if (hits[0].object !== rabbit.base) return "pet";
    rabbit.body.worldToLocal(local.copy(hits[0].point));
    if (local.y > 0.7) return "pet";
    if (local.y < 0.182 && local.z > 0) return "belly";
    return "spin";
  };
}
