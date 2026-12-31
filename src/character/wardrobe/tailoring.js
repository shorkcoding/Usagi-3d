// Lưới phụ kiện. Các vòng cắt từ dưới lên, độ sâu và độ rộng có thể khác nhau.
// Nét mực dùng lại lớp vỏ đảo mặt và ánh sáng hai tông của nhân vật.
import {
  BufferGeometry,
  Float32BufferAttribute,
  CatmullRomCurve3,
  TubeGeometry,
  Shape,
  ExtrudeGeometry,
  SphereGeometry,
} from "../../../vendor/three.js";
import { add, paint, outline, v3, group } from "../../scene/art.js";
export { group };
const cache = new Map();
const ball = new SphereGeometry(1, 22, 14);
export const ink = "#41271f",
  milk = "#fffef7",
  butter = "#fff0c7",
  red = "#ed5558",
  gold = "#ffca67",
  navy = "#3557a3",
  black = "#28212a",
  leaf = "#73bd76";
function cloth(color, pattern = "") {
  const key = color + pattern;
  if (!cache.has(key)) {
    const c = parseInt(color.slice(1), 16);
    const dim = (n, w) =>
      Math.round((n & 255) * w)
        .toString(16)
        .padStart(2, "0");
    cache.set(
      key,
      paint(
        color,
        "#" + dim(c >> 16, 0.87) + dim(c >> 8, 0.83) + dim(c, 0.8),
        "CANDY GARMENT " + pattern,
      ),
    );
  }
  return cache.get(key);
}
function fabric(p, g, color, x, y, z, line, pattern) {
  const m = add(p, g, cloth(color, pattern), x, y, z);
  if (line) outline(m, line, ink);
  return m;
}
export function puff(p, c, x, y, z, w, h, d, line = 0.015, angle = 0) {
  const a = fabric(p, ball, c, x, y, z, line);
  a.scale.set(w, h, d);
  a.rotation.z = angle;
  return a;
}
export function rings(p, c, rows, stroke = 0.017, variation = null, pattern) {
  const n = 60,
    points = [],
    tri = [];
  for (let i = 0; i < rows.length; i++) {
    const [y, w, d = w, cx = 0, cz = 0] = rows[i];
    for (let j = 0; j < n; j++) {
      const a = (j * 2 * Math.PI) / n;
      const v = [cx + Math.sin(a) * w, y, cz + Math.cos(a) * d];
      if (variation) variation(v, a, i);
      points.push(...v);
      const k = i * n + j,
        l = i * n + ((j + 1) % n);
      if (i) tri.push(k - n, l - n, k, k, l - n, l);
    }
  }
  const last = n * (rows.length - 1);
  for (let j = 1; j < n - 1; j++)
    tri.push(0, j + 1, j, last, last + j, last + j + 1);
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(points, 3));
  g.setIndex(tri);
  g.computeVertexNormals();
  if (pattern === "GINGHAM" || pattern === "EDGE" || pattern === "APRON") {
    const distances = [];
    for (let j = 0; j < points.length / 3; j++) {
      const base = (j % n) * 3 + 1;
      distances.push(
        points[j * 3 + 1] - points[base],
        points[last * 3 + base] - points[j * 3 + 1],
      );
    }
    g.setAttribute("seamDist", new Float32BufferAttribute(distances, 2));
    pattern += " BAND";
  }
  return fabric(p, g, c, 0, 0, 0, stroke, pattern);
}
export function seam(p, points, r = 0.009, c = ink, border = 0, loop = false) {
  const path = points.map((v) => v3(...v));
  const geo = new TubeGeometry(
    new CatmullRomCurve3(path, loop),
    Math.max(10, path.length * 4),
    r,
    9,
    loop,
  );
  const thread = fabric(p, geo, c, 0, 0, 0, border);
  if (!loop)
    for (const i of [0, path.length - 1])
      puff(p, c, ...points[i], r, r, r, border);
  return thread;
}
// Cắt vải bo tròn cạnh, đùn khối để có thể xem từ phía sau.
export function patch(
  p,
  c,
  xy,
  x,
  y,
  z,
  depth = 0.03,
  line = 0.012,
  bevel = 0.005,
  pattern,
) {
  const face = new Shape();
  const n = xy.length;
  for (let i = 0; i < n; i++) {
    let [a, b] = xy[i],
      prev = xy[(i + n - 1) % n],
      next = xy[(i + 1) % n];
    const off = (v, k) => k * 0.79 + v * 0.21;
    face[i ? "lineTo" : "moveTo"](off(prev[0], a), off(prev[1], b));
    face.quadraticCurveTo(a, b, off(next[0], a), off(next[1], b));
  }
  face.closePath();
  const geo = new ExtrudeGeometry(face, {
    depth,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 3,
    curveSegments: 4,
  });
  geo.translate(0, 0, -depth / 2);
  // Làm mịn pháp tuyến tại chỗ ghép giữa cạnh vát và hai mặt của chi tiết.
  const { position, normal } = geo.attributes,
    groups = new Map();
  for (let i = 0; i < position.count; i++) {
    const k = [position.getX(i), position.getY(i), position.getZ(i)]
      .map((t) => Math.round(t * 1e6))
      .join(",");
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(i);
  }
  for (const list of groups.values()) {
    const dir = v3();
    for (const i of list) dir.add(v3().fromBufferAttribute(normal, i));
    dir.normalize();
    for (const i of list) normal.setXYZ(i, dir.x, dir.y, dir.z);
  }
  return fabric(p, geo, c, x, y, z, line, pattern);
}
export function tab(p, c, x, y, z, w, h, d = 0.045, l = 0.012) {
  return patch(
    p,
    c,
    [
      [-w, h],
      [w, h],
      [w, -h],
      [-w, -h],
    ],
    x,
    y,
    z,
    d,
    l,
    Math.min(0.008, h * 0.28),
  );
}
export function bow(p, x, y, z, c, scale = 1, knot = c) {
  const b = group(p, x, y, z);
  b.scale.setScalar(scale);
  for (const s of [-1, 1]) {
    patch(
      b,
      c,
      [
        [s * 0.018, 0.031],
        [s * 0.127, 0.068],
        [s * 0.122, -0.058],
        [s * 0.018, -0.028],
      ],
      0,
      0,
      0,
      0.043,
      0.014,
    );
    seam(
      b,
      [
        [s * 0.035, 0.006, 0.03],
        [s * 0.066, 0.013, 0.03],
      ],
      0.004,
    );
  }
  puff(b, knot, 0, 0, 0.032, 0.034, 0.044, 0.026, 0.011);
  return b;
}
export function stripe(p, y, w, d, h, c, l = 0) {
  return rings(
    p,
    c,
    [
      [y - h / 2, w, d],
      [y + h / 2, w, d],
    ],
    l,
  );
}
export function markRabbit(p, x, y, z, s = 1, c = milk) {
  let m = group(p, x, y, z);
  m.scale.setScalar(s);
  for (let i of [-1, 1])
    puff(m, c, i * 0.013, 0.038, 0, 0.011, 0.033, 0.009, 0, -i * 0.08);
  puff(m, c, 0, 0, 0, 0.053, 0.041, 0.015, 0);
  return m;
}
