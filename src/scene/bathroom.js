import {
  CanvasTexture,
  LinearFilter,
  SRGBColorSpace,
} from "../../vendor/three.js";
// Vẽ lại nền tĩnh theo đúng khung hình mỗi lần đổi kích thước.
export function bathroom(w, h, floor, u, dpr) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const g = canvas.getContext("2d");
  g.scale(dpr, dpr);
  g.translate(w * 0.5, floor);
  g.scale(u, u);
  g.lineJoin = g.lineCap = "round";
  const width = w / u,
    H = h / u,
    F = floor / u,
    W = width / 2;
  function fill(c, line, sw = 0.012) {
    if (c) {
      g.fillStyle = c;
      g.fill();
    }
    if (line) {
      g.strokeStyle = line;
      g.lineWidth = sw;
      g.stroke();
    }
  }
  function rect(x, y, a, b, r, c, l, sw) {
    g.beginPath();
    g.roundRect(x, y, a, b, r);
    fill(c, l, sw);
  }
  function oval(x, y, a, b, c, l, t = 0) {
    g.beginPath();
    g.ellipse(x, y, a, b, t, 0, 2 * Math.PI);
    fill(c, l);
  }
  function path(s, c, l, sw) {
    g.beginPath();
    const p = new Path2D(s);
    if (c) {
      g.fillStyle = c;
      g.fill(p);
    }
    if (l) {
      g.lineWidth = sw || 0.013;
      g.strokeStyle = l;
      g.stroke(p);
    }
  }
  function gradient(y, y1, a, b) {
    const c = g.createLinearGradient(0, y, 0, y1);
    c.addColorStop(0, a);
    c.addColorStop(1, b);
    return c;
  }
  const seam = "#fffdf2",
    wall = "#a9e9e8",
    sky = "#ace1ff",
    ink = "#986544",
    blue = "#79b7c5";
  rect(-W, -F, width, H + 0.02, 0, seam);
  const tile = Math.max(0.323, Math.min(0.485, width / 9));
  for (let j = 0; j < (F - 0.41) / tile; j++)
    for (let i = -Math.ceil(W / tile); i < Math.ceil(W / tile); i++) {
      const x = i * tile + 0.006,
        y = -0.414 - (j + 1) * tile;
      rect(
        x,
        y,
        tile - 0.012,
        tile - 0.012,
        0.024,
        gradient(
          y,
          y + tile,
          j % 2 ? "#bcf2ec" : "#b7efeb",
          j % 2 ? wall : "#a8e4e5",
        ),
      );
      rect(x + 0.018, y + 0.018, tile * 0.31, 0.011, 0.006, "#f3fffccc");
      oval(x + tile * 0.4, y + 0.024, 0.008, 0.006, "#ffffffcc");
    }
  rect(-W, -0.44, width, 0.077, 0, "#f8fffa");
  rect(
    -W,
    -0.365,
    width,
    H + 0.03,
    0,
    gradient(-0.365, H - F, "#83d3df", "#c2f1fa"),
  );
  for (let i = -Math.ceil(W / 0.62); i <= Math.ceil(W / 0.62); i++) {
    g.beginPath();
    g.moveTo(i * 0.62, -0.365);
    g.lineTo(i * 0.62 * 2.2, 1.55);
    fill(null, "#dbfaf8aa", 0.008);
  }
  for (let v = -0.247, d = 0.188; v < H - F; v += d, d *= 1.42)
    rect(-W, v, width, 0.009, 0, "#dbfaf8aa");
  rect(-W, -0.398, width, 0.019, 0, "#c0ebea");
  const narrow = width < 3.25;
  const fixtureScale = narrow
    ? Math.min(0.71, (W - 0.317) / 1.38)
    : Math.min(1, (W - 0.86) / 0.79);
  const left = -Math.min(2.18, W * 0.72, W - 0.696 * fixtureScale);
  const base = narrow
    ? Math.min(-1.58, -F + 0.53 + 1.053 * fixtureScale)
    : -1.043;
  g.save();
  g.translate(left, base);
  g.scale(fixtureScale, fixtureScale);
  rect(-0.577, -0.998, 1.157, 1.084, 0.106, "#52aaa733");
  rect(-0.572, -1.053, 1.144, 1.075, 0.101, "#ffdd98", "#d8985f", 0.016);
  rect(-0.542, -1.028, 1.084, 1.014, 0.074, "#fff9d5");
  rect(
    -0.496,
    -0.974,
    0.992,
    0.906,
    0.055,
    gradient(-0.935, -0.22, sky, "#ecffff"),
    "#c38958",
  );
  g.save();
  g.clip();
  oval(0.193, -0.727, 0.137, 0.137, "#fff6a2");
  for (const [x, y] of [
    [-0.329, -0.641],
    [0.384, -0.513],
  ]) {
    for (const [dx, dy, r] of [
      [0, -0.05, 0.113],
      [-0.142, -0.013, 0.076],
      [0.119, 0, 0.053],
    ])
      oval(x + dx, y + dy, r, r, "#fffff8");
    rect(x - 0.254, y, 0.485, 0.061, 0.03, "#fffff8");
  }
  oval(-0.28, -0.027, 0.515, 0.278, "#b9ede2");
  oval(0.356, -0.052, 0.54, 0.215, "#d3f6c4");
  path(
    "M-.416 -1 L-.124 -1 L-.65 -.15 L-.89 -.15Z M-.01 -1 H.055 L-.52 -.13 H-.59Z",
    "#fff9",
  );
  g.restore();
  rect(-0.029, -0.999, 0.058, 0.942, 0.013, "#fff9e0");
  rect(-0.514, -0.552, 1.02, 0.044, 0.01, "#fff9e0");
  rect(-0.643, -0.071, 1.286, 0.082, 0.036, "#ffce90", "#c78d64");
  rect(-0.623, -0.068, 1.246, 0.023, 0.013, "#fff1c6");
  // Chậu cây ở bậu cửa.
  g.translate(0.179, -0.08);
  for (const [x, y, t, c] of [
    [0.07, -0.319, 0.34, "#5fc7a5"],
    [-0.055, -0.328, -0.3, "#99d678"],
    [0.153, -0.239, 0.908, "#8fda88"],
    [-0.157, -0.246, -0.91, "#72c585"],
  ]) {
    oval(x, y, 0.067, 0.132, c, "#66aa81", t);
  }
  path(
    "M-.15 -.178H.15L.121 -.038Q.117 .002 .071 0H-.076Q-.117 0 -.123 -.038Z",
    "#fff8d9",
    ink,
  );
  rect(-0.173, -0.205, 0.346, 0.058, 0.026, "#ffac98", ink);
  oval(0, -0.084, 0.033, 0.032, "#ffb35d");
  g.restore();
  // Kệ dầu gội
  g.save();
  g.translate(-left, narrow ? base - 0.006 : -1.316);
  g.scale(fixtureScale * 1.08, fixtureScale * 1.08);
  rect(-0.472, -0.011, 0.959, 0.113, 0.039, "#56959744");
  rect(-0.49, -0.066, 0.98, 0.09, 0.036, "#ffcb86", "#bd885d");
  rect(-0.463, -0.056, 0.923, 0.024, 0.012, "#fff2cd");
  function bottle(x, y, s, col, edge) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    rect(-0.029, -0.457, 0.058, 0.149, 0.013, "#fff6d4", ink);
    rect(-0.118, -0.478, 0.197, 0.044, 0.018, "#fff5dc", ink);
    rect(-0.079, -0.413, 0.158, 0.067, 0.021, edge, ink);
    rect(-0.131, -0.36, 0.262, 0.359, 0.061, col, ink);
    rect(-0.106, -0.323, 0.033, 0.08, 0.02, "#fff9");
    oval(0, -0.166, 0.094, 0.083, "#fffceb");
    for (let i = 0; i < 5; i++)
      oval(
        0.031 * Math.sin(i * 1.257),
        -0.169 + 0.031 * Math.cos(i * 1.257),
        0.024,
        0.024,
        edge,
      );
    oval(0, -0.167, 0.023, 0.023, "#ffda71");
    g.restore();
  }
  bottle(-0.266, -0.066, 0.8, "#ffbdb7", "#fb8682");
  bottle(0.012, -0.066, 1.04, "#a1def8", "#6bafdb");
  rect(0.186, -0.237, 0.216, 0.169, 0.036, "#fff1b4", ink);
  rect(0.182, -0.267, 0.224, 0.064, 0.026, "#ffa47e", ink);
  rect(0.21, -0.177, 0.166, 0.034, 0.016, "#ffcb76");
  g.restore();
  if (!narrow) {
    g.save();
    g.translate(-left, -1.035);
    g.scale(0.91, 0.91);
    for (const x of [-0.404, 0.404])
      oval(x, 0, 0.067, 0.066, "#ffdb95", "#b3875b");
    rect(-0.418, -0.027, 0.836, 0.054, 0.025, "#fff5d8", "#b3875b");
    rect(-0.272, -0.041, 0.589, 0.599, 0.05, "#7caca526");
    rect(-0.29, -0.06, 0.58, 0.577, 0.036, "#fa918a", "#bd7461");
    rect(-0.29, -0.06, 0.54, 0.601, 0.032, "#ffb9ac", "#bd7461");
    rect(-0.273, -0.042, 0.509, 0.037, 0.017, "#ffd7cd");
    for (const y of [0.409, 0.461]) rect(-0.286, y, 0.533, 0.028, 0, "#fff9da");
    for (let i = 0; i < 5; i++)
      oval(
        -0.027 + 0.075 * Math.sin(i * 1.257),
        0.206 + 0.075 * Math.cos(i * 1.257),
        0.054,
        0.054,
        "#fff9e4",
      );
    oval(-0.027, 0.207, 0.045, 0.045, "#ffc858");
    g.restore();
  }
  for (const s of [-1, 1]) {
    const x = s * Math.min(W * 0.86, 1.97);
    oval(x, 0.116, 0.27, 0.032, "#dffdf6ad");
    oval(x - s * 0.158, 0.182, 0.093, 0.018, "#edfff9bd");
  }
  oval(0, 0.001, 1.02, 0.123, "#469bb76e");
  oval(0, 0.024, 0.86, 0.075, "#539bc459");
  // Vệt sáng trên gạch
  for (const [x, y, k] of [
    [-0.91, -0.826, 0.071],
    [0.896, -1.715, 0.072],
    [0.837, -0.673, 0.057],
    [-0.57, -1.975, 0.047],
    [-0.754, -0.48, 0.042],
    [0.68, -2.01, 0.053],
    [1.16, -0.421, 0.059],
  ]) {
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    path(
      "M0 -1.25Q.12 -.115 .96 0Q.12 .104 0 1.25Q-.13 .115 -.96 0Q-.12 -.12 0 -1.25",
      "#fffefa",
    );
    g.restore();
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}
