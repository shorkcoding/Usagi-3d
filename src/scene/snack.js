import {
  CanvasTexture,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
} from "../../vendor/three.js";
import { add, oval, group, v3, paint } from "./art.js";
import { biteTimes } from "../character/meal.js";

const sat = (x) => Math.max(0, Math.min(1, x));
// Dùng lại một tấm hình nhỏ cho mọi món. Mỗi lần cắn chỉ cập nhật họa tiết một lần.
export function createSnack(scene, anchor) {
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = 256;
  const ctx = sheet.getContext("2d");
  const map = new CanvasTexture(sheet);
  map.colorSpace = SRGBColorSpace;
  const plate = add(
    scene,
    new PlaneGeometry(1, 1),
    new MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      alphaTest: 0.03,
    }),
  );
  plate.visible = false;
  const center = v3();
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
  const crumbs = group(scene),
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
      dy: 0.16 + 0.12 * ((i * 3) % 5),
      spin: i * 0.63,
    };
  });
  let image = null,
    last = -1;
  function drawFood(bite) {
    if (!image?.naturalWidth) return;
    ctx.clearRect(0, 0, 256, 256);
    ctx.drawImage(image, 0, 0, 256, 256);
    if (bite === 1) {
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
          ctx.arc(x, y, r + (erase ? 0 : 8), 0, Math.PI * 2);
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
      plate.visible = !!m.food && t < 0.754 && !!image?.naturalWidth;
      crumbs.visible = !!m.food && !reduced && t > 0.18 && t < 1.115;
      if (!plate.visible && !crumbs.visible) return;
      anchor.getWorldPosition(center);
      if (plate.visible) {
        const bitten = m.bite ? 1 : 0;
        if (bitten !== last) drawFood(bitten);
        const nibble = sat((t - 0.58) / 0.16);
        const scale =
          (1 - nibble * nibble) * (0.405 - 0.092 * sat((t - 0.16) / 0.08));
        const y = reduced
          ? 0.062
          : 0.035 + 0.081 * Math.sin(Math.PI * sat((t - 0.145) / 0.46));
        plate.scale.setScalar(scale);
        plate.position.set(
          center.x + 0.018 * m.side,
          center.y - y,
          center.z + 0.22,
        );
        plate.rotation.z = reduced ? 0 : -0.09 + 0.19 * Math.sin(t * 8);
      }
      if (crumbs.visible) {
        const u = sat((t - biteTimes[m.bite - 1]) / 0.45);
        crumbs.position.set(center.x, center.y - 0.02, center.z + 0.255);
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
