import {
  CanvasTexture,
  SRGBColorSpace,
  LinearFilter,
} from "../../vendor/three.js";
export function meadow(w, h, floor, unit, dpr) {
  const canvas = document.createElement("canvas"),
    g = canvas.getContext("2d");
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  g.scale(dpr, dpr);
  let seed = 23832;
  const rand = () =>
    ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 0) / 4294967296;
  function fill(gr, colors) {
    colors.forEach((c, i) => gr.addColorStop(i / (colors.length - 1), c));
    return gr;
  }
  const vert = (y, Y, ...cols) =>
    fill(g.createLinearGradient(0, y, 0, Y), cols);
  const rad = (x, y, r, ...cols) =>
    fill(g.createRadialGradient(x, y, 0, x, y, r), cols);
  function disk(x, y, rx, ry, c, rot = 0) {
    g.beginPath();
    g.ellipse(x, y, rx, ry, rot, 0, 2 * Math.PI);
    g.fillStyle = c;
    g.fill();
  }
  const size = Math.min(w / 1.26, h),
    s = size / 850;
  const line = floor - 0.42 * unit;
  g.fillStyle = vert(0, line, "#9fdafe", "#c1eaff", "#e7f9ff", "#fffdea");
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 50; i++) {
    let x = rand() * w,
      y = rand() * line,
      r = (rand() ** 2 * 3 + 1) * s;
    disk(x, y, r, r, "rgba(255,255,255," + (0.3 + rand() * 0.61) + ")");
  }
  // Soft banks of cloud, each with its own scalloped horizon.
  function cloud(x, y, r, k, alpha = 1) {
    g.save();
    g.translate(x, y);
    g.scale(r / 160, (r / 160) * k);
    g.globalAlpha = alpha;
    const path = new Path2D(
      "M-158 13 C-160 -12 -135 -30 -106 -27 C-101 -63 -75 -75 -48 -68 C-25 -134 74 -125 83 -46 C120 -53 136 -31 136 -17 C177 -19 182 28 143 32 Q51 42 -125 34 Q-157 34 -158 13Z",
    );
    g.fillStyle = vert(-109, 40, "#fffffc", "#fffef9", "#fffcf6", "#e3f1fd");
    g.fill(path);
    g.restore();
  }
  cloud(w * 0.127, line * 0.415, size * 0.165, 0.82, 0.88);
  cloud(w * 0.882, line * 0.369, size * 0.134, 0.89, 0.94);
  cloud(w * 0.286, line * 0.245, size * 0.065, 0.85, 0.68);
  cloud(w * 0.692, line * 0.6, size * 0.081, 0.8, 0.74);
  for (let i = -1; i < w / (size * 0.22) + 2; i++) {
    const x = size * 0.23 * i,
      y =
        line -
        size * (0.009 + rand() * 0.055 + (0.057 * Math.abs(x - w * 0.5)) / w);
    cloud(x, y, size * (0.175 + 0.12 * rand()), 0.91, 0.72);
  }
  // Distant hills and gently rolling open ground.
  function hill(x, y, rx, ry, top, low) {
    disk(x, y + ry, rx, ry, vert(y, y + ry * 0.78, top, low));
  }
  hill(
    w * 0.94,
    line - size * 0.168,
    w * 0.31,
    size * 0.3,
    "#9bdcb5",
    "#daf0be",
  );
  hill(
    w * 0.083,
    line - size * 0.146,
    w * 0.35,
    size * 0.295,
    "#a5dfb9",
    "#dcf0b8",
  );
  hill(
    w * 0.665,
    line - size * 0.066,
    w * 0.29,
    size * 0.186,
    "#bde7ae",
    "#e2f7b0",
  );
  hill(
    w * 0.231,
    line - size * 0.091,
    w * 0.258,
    size * 0.225,
    "#c4e99e",
    "#e4f4ac",
  );
  for (let i = 0; i < 39; i++) {
    let x = w * rand(),
      y = line + size * (0.018 - 0.058 * Math.abs(x / w - 0.5) * 2);
    let r = size * (0.018 + rand() * 0.038);
    if (Math.abs(x - w * 0.5) > unit * 0.87)
      hill(x, y - r, r * 1.05, r * 1.52, "#a8dd88", "#cfee94");
  }
  g.beginPath();
  g.moveTo(0, line - size * 0.022);
  g.bezierCurveTo(
    w * 0.32,
    line + size * 0.016,
    w * 0.65,
    line - size * 0.036,
    w,
    line - size * 0.014,
  );
  g.lineTo(w, h);
  g.lineTo(0, h);
  g.closePath();
  g.fillStyle = vert(line, h, "#d8f3a1", "#d4f3a0", "#c0e98a", "#a1d877");
  g.fill();
  g.fillStyle = rad(
    w / 2,
    floor,
    Math.max(w * 0.47, unit),
    "#fff5b684",
    "#fffbbe00",
  );
  g.fillRect(0, line, w, h - line);
  function tuft(x, y, r, a) {
    g.save();
    g.translate(x, y);
    g.scale(r, r);
    g.globalAlpha = a;
    g.fillStyle = "#75bc64";
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(-1.3, -0.36, -1, -1.12, -0.35, -0.43);
    g.bezierCurveTo(-0.54, -1.58, 0.1, -1.65, 0.11, -0.39);
    g.bezierCurveTo(0.95, -1.37, 1.08, -0.5, 0, 0);
    g.fill();
    g.restore();
  }
  for (let i = 0; i < w / 4; i++) {
    const a = rand(),
      x = w * rand(),
      y = line + (h - line) * a;
    if (Math.abs(x - w * 0.5) < 0.82 * unit && y < floor + 0.51 * unit)
      continue;
    let r = (0.38 + 0.62 * a) * (0.5 + rand()) * size * 0.008;
    if (i % 7 === 0) tuft(x, y, r * 1.86, 0.6);
    else
      disk(
        x,
        y,
        r * 1.32,
        r * 0.48,
        i % 3 ? "#f9ffbd8f" : "#93d06456",
        rand() * 0.2 - 0.1,
      );
  }
  function leaf(x, y, r, tilt, c1, c2) {
    g.save();
    g.translate(x, y);
    g.rotate(tilt);
    disk(0, -r * 0.5, 0.244 * r, 0.57 * r, vert(-r, 0, c1, c2));
    g.restore();
  }
  function flower(x, y, r, col, lean) {
    let pink = col === 1,
      yellow = col === 2;
    disk(
      x,
      y,
      r * 1.45,
      r * 0.36,
      rad(x, y, r * 1.4, "#61a54da6", "#92c74600"),
    );
    g.save();
    g.translate(x, y);
    g.rotate(lean);
    leaf(0, 0, r * 1.37, -0.98, "#91da57", "#61b94e");
    leaf(0, 0, r, 1.05, "#aceb68", "#5db652");
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -1.29 * r);
    g.lineWidth = 0.136 * r;
    g.strokeStyle = "#7cbd4a";
    g.stroke();
    g.translate(0, -r * 1.25);
    let m = 5;
    for (let i = 0; i < m; i++) {
      g.rotate((Math.PI * 2) / m);
      const c = rad(
        -0.08 * r,
        -0.78 * r,
        0.76 * r,
        ...(pink
          ? ["#ffe5e3", "#ffb1b0", "#ee8588"]
          : yellow
            ? ["#fff69a", "#ffdb51", "#ffad2b"]
            : ["#fff", "#fffef7", "#ece4cf"]),
      );
      disk(0, -0.573 * r, 0.411 * r, 0.52 * r, c);
    }
    disk(
      0,
      0,
      r * 0.41,
      r * 0.4,
      rad(-0.084 * r, -0.15 * r, r * 0.57, "#fff281", "#ffcc30", "#f89b25"),
    );
    g.restore();
  }
  for (let i = 0; i < 56; i++) {
    let x = rand() * w,
      y = line + rand() * unit * 0.33;
    if (Math.abs(x - w * 0.5) < unit * 0.9) continue;
    flower(
      x,
      y,
      (rand() * 0.021 + 0.01) * unit,
      i % 4 === 0 ? 2 : 0,
      rand() - 0.5,
    );
  }
  function cluster(side, far) {
    g.save();
    if (side) {
      g.translate(w, 0);
      g.scale(-1, 1);
    }
    const R = Math.min(size, w * 0.62);
    for (let i = 0; i < 18; i++) {
      const x = rand() * 0.4 * R,
        y = h + R * ((0.135 * x) / R + 0.02),
        r = R * (0.04 + rand() * 0.065);
      disk(
        x,
        y - r * 0.7,
        r,
        1.15 * r,
        vert(y - r * 1.8, y, "#a9e57a", "#72c56a"),
      );
    }
    for (let i = 0; i < 26; i++) {
      let x = rand() * 0.4 * R;
      leaf(
        x,
        h + 0.025 * R,
        R * (0.026 + rand() * 0.12),
        rand() * 1.86 - 1,
        "#b2eb76",
        "#66b663",
      );
    }
    flower(R * 0.042, h - R * 0.075, R * 0.043, side ? 0 : 2, -0.28);
    flower(R * 0.135, h - R * 0.026, R * 0.05, side ? 1 : 0, 0.17);
    flower(R * 0.226, h - R * 0.017, R * 0.029, side ? 2 : 1, -0.12);
    flower(R * 0.328, h + 0.005 * R, R * 0.034, side ? 2 : 0, 0.22);
    if (far) {
      flower(
        w * 0.135,
        floor + unit * 0.099,
        unit * 0.099,
        side ? 2 : 0,
        side ? 0.18 : -0.12,
      );
      flower(
        w * 0.135 + unit * 0.165,
        floor + unit * 0.117,
        unit * 0.058,
        side ? 0 : 2,
        0.32,
      );
      flower(
        w * (side ? 0.226 : 0.263),
        floor + unit * (side ? 0.3 : 0.264),
        unit * 0.077,
        0,
        0.17,
      );
      flower(w * 0.036, floor - unit * 0.077, unit * 0.068, side ? 1 : 0, 0.25);
    } else {
      flower(0.053 * w, floor + 0.1 * unit, 0.077 * unit, 0, 0.08);
      flower(0.109 * w, floor + 0.12 * unit, 0.046 * unit, side ? 1 : 2, 0.24);
    }
    g.restore();
  }
  cluster(false, w > unit * 4.15);
  cluster(true, w > unit * 4.15);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.minFilter = LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}
