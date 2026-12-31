import { Shape, ShapeGeometry } from "../../vendor/three.js";
import { add, group, paint } from "../scene/art.js";

// Nét ω phía trên luôn giữ nguyên, chỉ thay hình bên dưới.
// Giữ mỗi hình ít nhất 80 ms để tiếng ngân không làm miệng chớp liên tục.
export function createMouthTiming() {
  let drawing = 0,
    hold = 0;
  return (dt, singing, level, reduced) => {
    if (!singing || reduced) {
      drawing = 0;
      hold = 0;
      return singing ? 1 : 3;
    }
    hold = Math.max(0, hold - dt);
    if (hold === 0) {
      const next =
        level < (drawing ? 0.186 : 0.254)
          ? 0
          : level > (drawing === 2 ? 0.414 : 0.585)
            ? 2
            : 1;
      if (next !== drawing) {
        drawing = next;
        hold = 0.08;
      }
    }
    return drawing;
  };
}

export function createMouth(body, line, surface, ink) {
  const smile = group(body);
  smile.name = "Smile";
  const pink = paint("#ffa3a1", "#ffa3a1");
  const cavity = paint("#47221d", "#47221d");
  line(
    smile,
    [
      [-0.082, 0.483],
      [-0.073, 0.459],
      [-0.05, 0.448],
      [-0.019, 0.454],
      [0, 0.491],
      [0.017, 0.456],
      [0.045, 0.446],
      [0.072, 0.455],
      [0.082, 0.48],
    ],
    0.0148,
    ink,
    0.01,
  );
  // Miệng khép như trong những khoảng ngắt của clip mẫu.
  const shut = group(smile);
  line(
    shut,
    [
      [-0.031, 0.444],
      [-0.022, 0.418],
      [-0.004, 0.401],
      [0.019, 0.398],
    ],
    0.012,
    ink,
  );
  function fill(parent, shape, material, dz) {
    const geo = new ShapeGeometry(shape, 8);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++)
      p.setZ(i, surface(p.getX(i), p.getY(i)) + dz);
    add(parent, geo, material);
  }
  function underSmile(depth, width) {
    const cel = group(smile);
    const top = 0.449,
      bottom = top - depth;
    // Hai mép chữ U thu vào dưới hai cung của nét ω.
    const bed = new Shape();
    bed.moveTo(-width, top);
    bed.quadraticCurveTo(-0.01, 0.456, 0, 0.473);
    bed.quadraticCurveTo(0.01, 0.454, width, top);
    bed.bezierCurveTo(
      width - 0.002,
      bottom - 0.031,
      -width + 0.001,
      bottom - 0.031,
      -width,
      top,
    );
    fill(cel, bed, cavity, 0.008);
    const lip = bottom - 0.022 + depth * 0.25;
    line(
      cel,
      [
        [-width, top],
        [-width * 0.85, top - depth * 0.56],
        [-width * 0.5, lip + 0.009],
        [-0.002, lip],
        [width * 0.5, lip + 0.009],
        [width * 0.83, top - depth * 0.54],
        [width, top],
      ],
      0.011,
      ink,
      0.009,
    );
    const tongue = new Shape();
    const y = lip + 0.007,
      w = width * 0.65;
    tongue.moveTo(-w, y + 0.029);
    tongue.bezierCurveTo(
      -w + 0.004,
      y + 0.043,
      -0.009,
      y + 0.034,
      0,
      y + 0.027,
    );
    tongue.bezierCurveTo(0.006, y + 0.039, w, y + 0.042, w, y + 0.029);
    tongue.bezierCurveTo(
      w * 0.76,
      y - 0.01,
      -w * 0.81,
      y - 0.01,
      -w,
      y + 0.029,
    );
    fill(cel, tongue, pink, 0.014);
    line(
      cel,
      [
        [-0.032, lip - 0.035],
        [-0.024, lip - 0.052],
        [-0.004, lip - 0.061],
        [0.011, lip - 0.061],
      ],
      0.0092,
      ink,
      0.005,
    );
    return cel;
  }
  // Môi chúm quanh sợi mì. Khi nhai, hai nếp ngắn sát khóe miệng
  // phồng theo má, để mắt bé vẫn mở như lúc ngậm đầy bánh.
  const sip = group(smile);
  for (const s of [-1, 1])
    line(
      sip,
      [
        [0.04 * s, 0.442],
        [0.035 * s, 0.422],
        [0.026 * s, 0.409],
      ],
      0.01,
      ink,
      0.009,
    );
  const full = group(smile);
  for (const s of [-1, 1])
    line(
      full,
      [
        [0.079 * s, 0.453],
        [0.098 * s, 0.423],
        [0.102 * s, 0.391],
        [0.09 * s, 0.366],
      ],
      0.0107,
      ink,
      0.011,
    );
  line(
    full,
    [
      [-0.026, 0.442],
      [-0.016, 0.417],
      [0.009, 0.408],
    ],
    0.011,
    ink,
    0.009,
  );
  const drawings = [
    shut,
    underSmile(0.041, 0.034),
    underSmile(0.082, 0.042),
    underSmile(0.061, 0.039),
    underSmile(0.121, 0.061),
    sip,
    full,
  ];
  const timing = createMouthTiming();
  return function setMouth(dt, singing, level, reduced, eating = -1) {
    const frame = eating >= 0 ? eating : timing(dt, singing, level, reduced);
    drawings.forEach((cel, index) => {
      cel.visible = index === frame;
    });
  };
}
