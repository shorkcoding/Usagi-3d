import {
  CanvasTexture,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
} from "../../vendor/three.js";
import { add, oval, group, paint } from "./art.js";
import { forkLead } from "../config/table.js";
import { step } from "../character/meal-styles.js";
import { createTableware } from "./tableware.js";

const sat = (x) => Math.max(0, Math.min(1, x));
// Dùng lại một tấm hình nhỏ cho mọi món. Mỗi lần cắn chỉ cập nhật họa tiết một lần.
export function createSnack(scene, anchor, body) {
  const root = group(body);
  root.name = "MealProps";
  root.visible = false;
  const ware = createTableware(root, scene);
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = 256;
  const ctx = sheet.getContext("2d");
  const map = new CanvasTexture(sheet);
  map.colorSpace = SRGBColorSpace;
  const plate = add(
    root,
    new PlaneGeometry(1, 1),
    new MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      alphaTest: 0.03,
    }),
  );
  plate.visible = false;
  const twin = add(root, plate.geometry, plate.material);
  const cards = [plate, twin];
  const sigh = group(root),
    mist = paint("#fffdf5", "#f9f5e5");
  for (const [x, y, r] of [
    [0, 0, 0.029],
    [-0.068, 0.02, 0.041],
    [-0.123, 0.04, 0.067],
    [-0.168, 0.003, 0.063],
    [-0.132, -0.028, 0.049],
  ])
    oval(sigh, mist, x, y, 0, r, r, 0.014);
  const flecks = group(root);
  for (const [x, y, r] of [
    [-0.135, -0.03, 0.015],
    [-0.103, -0.088, 0.009],
    [0.127, -0.051, 0.012],
  ]) {
    const fleck = oval(
      flecks,
      paint("#e69847", "#a35431"),
      x,
      y,
      0.007,
      r,
      r * 0.86,
      0.009,
    );
    fleck.rotation.z = x * 10;
  }
  // Ba nét nhấn kiểu truyện tranh bên má đang phồng.
  const marks = group(scene);
  marks.visible = false;
  const stroke = paint("#854831", "#854831");
  for (let i = -1; i <= 1; i++) {
    const line = oval(
      marks,
      stroke,
      0.026 * (1 - i * i),
      0.088 * i,
      0,
      i ? 0.04 : 0.054,
      0.009,
      0.01,
    );
    line.rotation.z = 0.5 * i;
  }
  const crumbs = group(root),
    coating = paint("#ffc159", "#ed9134"),
    filling = paint("#fff9bc", "#ffdfa0");
  crumbs.visible = false;
  const pieces = Array.from({ length: 9 }, (_, i) => {
    const bit = oval(
      crumbs,
      i % 3 ? coating : filling,
      0,
      0,
      0,
      0.018,
      0.018,
      0.013,
    );
    return {
      bit,
      sign: i % 2 ? 1 : -1,
      dx: 0.155 + 0.034 * (i % 5),
      dy: 0.12 + 0.086 * ((i * 3) % 5),
      spin: i * 0.63,
    };
  });
  let image = null,
    last = -1;
  function drawFood(bite) {
    if (!image?.naturalWidth) return;
    ctx.clearRect(0, 0, 256, 256);
    ctx.drawImage(image, 0, 0, 256, 256);
    if (bite > 0) {
      for (const erase of [false, true]) {
        ctx.save();
        ctx.globalCompositeOperation = erase
          ? "destination-out"
          : "source-atop";
        ctx.fillStyle = "#652f25";
        for (const [x, y, r] of [
          [82, 18, 65],
          [140, 31, 69],
          [201, 14, 59],
        ]) {
          ctx.beginPath();
          ctx.arc(
            x + (bite === 1 ? -31 : 12),
            y + (bite === 1 ? -11 : 45),
            r + (erase ? 0 : 8),
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
        ctx.restore();
      }
    }
    map.needsUpdate = true;
    last = bite;
  }
  return {
    start(img, item) {
      ware.select(item);
      image = img;
      last = -1;
      coating.uniforms.lightColor.value.set(item.color).convertLinearToSRGB();
      coating.uniforms.darkColor.value
        .copy(coating.uniforms.lightColor.value)
        .multiplyScalar(0.86);
    },
    update(m, reduced) {
      const t = m.age;
      marks.visible = !reduced && m.chew > 0.24 && Math.abs(m.side) > 0.47;
      if (marks.visible) {
        const sign = Math.sign(m.side);
        const size = Math.min(1, (m.chew - 0.24) * 1.8);
        marks.position.set(sign * (0.875 + 0.033 * m.chew), 0.446, 0.05);
        marks.scale.set(sign * size, size, 1);
      }
      root.visible = !!m.food;
      if (!m.food) {
        ware.draw(m, reduced);
        return;
      }
      const { style, id } = m.food;
      const { bites, gulp } = m.plan;
      // Miệng co giãn khi nhai, kích thước của thìa và bát vẫn giữ nguyên.
      anchor.parent.updateMatrix();
      root.position.copy(anchor.position).applyMatrix4(anchor.parent.matrix);
      ware.draw(m, reduced);
      sigh.visible = m.sigh > 0.015;
      if (sigh.visible) {
        const travel = step(gulp + 0.033, m.plan.cheer + 0.47, t);
        sigh.position.set(
          -0.121 - 0.484 * travel,
          -0.019 + 0.084 * travel,
          0.198,
        );
        sigh.scale.setScalar(m.sigh);
      }
      const elapsed = t - (bites[m.bite - 1] ?? -3);
      const separate = style === "pair" || style === "fork";
      const imageFood =
        id !== "broccoli" &&
        id !== "cherry" &&
        style !== "scoop" &&
        style !== "slurp";
      const bitten = separate ? 0 : Math.min(m.bite, bites.length - 1);
      if (imageFood && last !== bitten) drawFood(bitten);
      cards.forEach((card, i) => {
        const p = m.pieces[i],
          fork = style === "fork";
        let scale = p.size;
        if (fork)
          scale = i
            ? 0
            : 0.285 * (1 - step(bites[0] - 0.097, bites[0] + 0.065, t));
        card.visible = imageFood && scale > 0.002 && !!image?.naturalWidth;
        if (!card.visible) return;
        if (fork && t < bites[0] - forkLead)
          card.position.set(m.dish.x, m.dish.y, m.dish.z + 0.012);
        else card.position.set(p.x, p.y, (p.z ?? 0.098) + (fork ? 0.064 : 0));
        card.rotation.z = fork ? -0.11 * m.lift : p.angle;
        card.rotation.x = m.toss * 0.87;
        card.scale.setScalar(scale);
      });
      flecks.visible =
        (style === "toast" || style === "flip" || style === "slurp") &&
        m.bite > 0 &&
        t < gulp + 0.022;
      crumbs.visible = !reduced && style !== "slurp" && elapsed < 0.415;
      if (crumbs.visible) {
        const u = sat(elapsed / 0.415);
        crumbs.position.set(0, -0.009, 0.323);
        for (const { bit, sign, dx, dy, spin } of pieces) {
          const direction = m.bite === 2 ? -sign : sign;
          const size = 0.018 * (1 - u ** 3);
          bit.position.set(
            direction * (0.057 + dx * u),
            u * dy - 0.65 * u * u,
            0,
          );
          bit.rotation.z = spin + u * direction * 4;
          bit.scale.set(size * 1.36, size, size);
        }
      }
    },
    dispose() {
      map.dispose();
    },
  };
}
