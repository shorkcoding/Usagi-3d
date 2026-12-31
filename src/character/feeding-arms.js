import { createPickup } from "./pickup.js";
import { BufferGeometry, Float32BufferAttribute } from "../../vendor/three.js";
import { v3, add, paint, outline } from "../scene/art.js";

// Một ống liên tục từ vai xuyên vào thân tới đầu bàn tay tròn.
// Tọa độ dọc tay cũng dùng để vẽ cổ tay áo, độc lập độ cong của tay.
const rows = 26,
  cap = 7,
  cols = 20,
  count = (rows + cap + 1) * cols;
function sleeve(body, sign) {
  const geometry = new BufferGeometry();
  const pos = new Float32BufferAttribute(new Float32Array(count * 3), 3);
  const longitudinal = new Float32BufferAttribute(new Float32Array(count), 1);
  geometry.setAttribute("position", pos);
  geometry.setAttribute("alongArm", longitudinal);
  const indices = [];
  for (let i = 0; i <= rows + cap; i++) {
    for (let j = 0; j < cols; j++) {
      const a = i * cols + j,
        b = i * cols + ((j + 1) % cols);
      longitudinal.setX(
        a,
        i <= rows ? (0.205 * i) / rows : 0.205 + (0.061 * (i - rows)) / cap,
      );
      if (i) indices.push(a - cols, b - cols, a, a, b - cols, b);
    }
  }
  geometry.setIndex(indices);
  const material = paint("#fff0c7", "#f9d899", "PLUSH ARM FLEX");
  const mesh = add(body, geometry, material);
  mesh.name = sign < 0 ? "FeedingArmL" : "FeedingArmR";
  const ink = outline(mesh, 0.0185);
  mesh.frustumCulled = ink.frustumCulled = false;
  mesh.visible = false;
  const shoulder = v3(0.435 * sign, 0.118, 0.095),
    upper = v3(),
    lower = v3(),
    tip = v3();
  const tangent = v3(),
    up = v3(),
    across = v3(),
    point = v3(),
    temp = v3();
  const cross = Array.from({ length: cols }, (_, j) => [
    Math.cos((j * 2 * Math.PI) / cols),
    Math.sin((j * 2 * Math.PI) / cols),
  ]);
  function bend(hand, reach, wide) {
    tip.copy(hand);
    const s = sign,
      w = wide ? 0.047 : 0;
    // Vai nằm trong thân, khuỷu tay đưa ra trước khi nhấc món.
    upper.set(
      s * (0.5 + 0.04 * reach + w * reach),
      0.096 + 0.097 * reach,
      0.063 + 0.28 * reach,
    );
    lower.set(
      s * (0.57 + 0.012 * reach + w * reach),
      0.042 + reach * (0.016 + 0.42 * (tip.y - 0.117)),
      Math.max(0.018, tip.z * 0.89),
    );
    for (let i = 0; i <= rows + cap; i++) {
      const k = Math.min(1, i / rows),
        v = 1 - k;
      point
        .copy(shoulder)
        .multiplyScalar(v * v * v)
        .addScaledVector(upper, 3 * v * v * k)
        .addScaledVector(lower, 3 * v * k * k)
        .addScaledVector(tip, k * k * k);
      tangent
        .subVectors(upper, shoulder)
        .multiplyScalar(v * v)
        .addScaledVector(temp.subVectors(lower, upper), 2 * k * v)
        .addScaledVector(temp.subVectors(tip, lower), k * k)
        .normalize();
      if (i === 0) up.set(0, 1, 0);
      across.crossVectors(up, tangent).normalize();
      up.crossVectors(tangent, across).normalize();
      const a = ((Math.max(0, i - rows) / cap) * Math.PI) / 2;
      const radius =
        0.056 +
        reach * (0.008 + 0.009 * (1 - k * k) + 0.004 * Math.sin(k * Math.PI));
      const r = Math.max(0.00004, Math.cos(a) * radius);
      point.addScaledVector(tangent, Math.sin(a) * radius);
      for (let j = 0; j < cols; j++) {
        const [x, y] = cross[j];
        temp
          .copy(point)
          .addScaledVector(across, x * r)
          .addScaledVector(up, y * r);
        pos.setXYZ(i * cols + j, temp.x, temp.y, temp.z);
      }
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
  }
  return { mesh, bend };
}
export function createFeedingArms({ body, arms, wardrobe, lip, mouth }) {
  const sides = [sleeve(body, -1), sleeve(body, 1)];
  const pickup = createPickup(body);
  const origin = v3(),
    target = v3(),
    hand = v3();
  return function update(m, reduced) {
    mouth.updateMatrix();
    origin.copy(lip.position).applyMatrix4(mouth.matrix);
    pickup(m, origin, reduced);
    for (let i = 0; i < 2; i++) {
      const { mesh, bend } = sides[i],
        s = i ? 1 : -1;
      const arm = arms[i],
        native = arm.children[0];
      const reach = m.reach;
      mesh.visible = arm.visible && reach > 0.002;
      native.visible = !mesh.visible;
      if (!mesh.visible) continue;
      // Nội suy từ đúng điểm bàn tay của tư thế gốc khi bắt đầu và kết thúc.
      arm.updateMatrix();
      hand.set(s * 0.168, -0.116, -0.013).applyMatrix4(arm.matrix);
      if (m.food) {
        const held = m.hands[i];
        target.set(held.x, held.y, held.z).add(origin);
      } else target.set(s * 0.257, 0.296, 0.69);
      hand.lerp(target, reach);
      bend(hand, reach, wardrobe.id === "raincoat" || wardrobe.id === "squid");
    }
  };
}
