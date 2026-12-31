// Xuất dáng đứng thành GLB tĩnh, không cần WebGL, DOM hoặc phần mềm dựng hình.
// Giữ từng bộ phận dễ chọn. Màu dùng KHR_materials_unlit, viền là vỏ đảo mặt.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { Scene, Vector3, Raycaster, Color } from "../vendor/three.js";
import { createUsagi } from "../src/character/model.js";
const root = new URL("../", import.meta.url);
const input = readFileSync(new URL("assets/models/usagi.glb", root));
const source = JSON.parse(input.subarray(20, 20 + input.readUInt32LE(12)));
const scene = new Scene();
const rig = await createUsagi(scene, new Uint8Array(input).buffer);
rig.update(0, 0, true, 0, { singing: false, level: 0 });
scene.updateMatrixWorld(true);

const gltf = {
  asset: {
    ...source.asset,
    generator:
      "Usagi Studio 7 • hand-drawn expression, revised silhouette, ink outlines and white tail",
  },
  extensionsUsed: ["KHR_materials_unlit"],
  scene: 0,
  scenes: [{ nodes: [] }],
  nodes: [],
  meshes: [],
  materials: [],
  buffers: [],
  accessors: [],
  bufferViews: [],
};
const chunks = [];
let offset = 0;
function push(data, indices = false) {
  const id = gltf.bufferViews.length;
  const bytes = Buffer.from(
    indices ? new Uint16Array(data).buffer : new Float32Array(data).buffer,
  );
  gltf.bufferViews.push({
    buffer: 0,
    byteOffset: offset,
    byteLength: bytes.length,
    target: indices ? 34963 : 34962,
  });
  const a = {
    componentType: indices ? 5123 : 5126,
    type: indices ? "SCALAR" : "VEC3",
    bufferView: id,
    count: data.length / (indices ? 1 : 3),
  };
  if (!indices) {
    a.min = [Infinity, Infinity, Infinity];
    a.max = a.min.map((v) => -v);
    data.forEach((v, i) => {
      const k = i % 3,
        f = Math.fround(v);
      if (!Number.isFinite(f)) throw Error("Đỉnh không hợp lệ");
      a.min[k] = Math.min(a.min[k], f);
      a.max[k] = Math.max(a.max[k], f);
    });
  }
  gltf.accessors.push(a);
  const pad = Buffer.alloc((4 - (bytes.length % 4)) % 4);
  chunks.push(bytes, pad);
  offset += bytes.length + pad.length;
  return id;
}
const mats = new Map(),
  parts = new Map();
function part(name, color) {
  if (!mats.has(color)) {
    mats.set(color, mats.size);
    gltf.materials.push({
      name: color,
      pbrMetallicRoughness: {
        baseColorFactor: [...new Color(color).toArray(), 1],
        roughnessFactor: 1,
        metallicFactor: 0,
      },
      extensions: { KHR_materials_unlit: {} },
    });
  }
  if (!parts.has(name)) parts.set(name, new Map());
  const batch = parts.get(name),
    mat = mats.get(color);
  if (!batch.has(mat)) batch.set(mat, { xyz: [], tri: [] });
  return batch.get(mat);
}
const vertex = new Vector3(),
  normal = new Vector3();
scene.traverseVisible((o) => {
  if (!o.isMesh) return;
  const { geometry: g, material: m } = o;
  const border = !!m.defines.INK;
  let name = o.name;
  for (let parent = o.parent; !name && parent; parent = parent.parent)
    name = parent.name;
  const color =
    "#" +
    m.uniforms.lightColor.value.clone().convertSRGBToLinear().getHexString();
  const { xyz, tri } = part(name || "Face", color),
    base = xyz.length / 3;
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    vertex.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
    if (border) {
      normal
        .fromBufferAttribute(g.attributes.normal, i)
        .transformDirection(o.matrixWorld);
      vertex.addScaledVector(normal, m.uniforms.thickness.value);
      if (o.name === "WhiteTailInk") vertex.z -= 0.008;
    }
    xyz.push(...vertex.toArray());
  }
  const index =
    g.index?.array ?? Array.from({ length: pos.count }, (_, i) => i);
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [index[i], index[i + 1], index[i + 2]];
    tri.push(base + a, base + (border ? c : b), base + (border ? b : c));
  }
});

// Chuyển mảng hồng của shader thành lưới cong bám theo da, kể cả phần tai nghiêng.
const ray = new Raycaster(new Vector3(0, 0, 2), new Vector3(0, 0, -1));
function patch(target, name, point) {
  const { xyz, tri } = part(name, "#ffc7ca");
  function add(x, y) {
    const [px, py] = point(x, y);
    ray.ray.origin.set(px, py, 2);
    const hit = ray.intersectObject(target, false)[0];
    if (!hit) throw Error("Miếng màu nằm ngoài lưới " + name);
    xyz.push(px, py, hit.point.z + 0.0028);
  }
  add(0, 0);
  const count = 44;
  for (let r = 1; r <= 8; r++)
    for (let i = 0; i < count; i++) {
      const t = (i * 2 * Math.PI) / count;
      add((Math.cos(t) * r) / 8, (Math.sin(t) * r) / 8);
      const a = 1 + (r - 1) * count + i,
        b = 1 + (r - 1) * count + ((i + 1) % count);
      if (r === 1) tri.push(0, a, b);
      else tri.push(a - count, a, b, a - count, b, b - count);
    }
}
for (const s of [-1, 1]) {
  const side = s > 0 ? "R" : "L";
  patch(rig.base, "Blush" + side, (x, y) => [
    s * 0.411 + 0.126 * x,
    0.468 + 0.089 * (y - 0.077 * x * s),
  ]);
  patch(scene.getObjectByName("Ear" + side), "PinkEar" + side, (x, y) => [
    s * (0.104 - 0.03 * (y * 0.232 + 0.155)) + 0.037 * x,
    1.389 + 0.23 * y,
  ]);
}
for (const [name, group] of parts) {
  const primitives = [];
  for (const [material, { xyz, tri }] of group) {
    if (xyz.length / 3 > 65535 || tri.some((v) => v < 0 || v >= xyz.length / 3))
      throw Error("Kiểm tra chỉ số " + name);
    primitives.push({
      attributes: { POSITION: push(xyz) },
      indices: push(tri, true),
      material,
    });
  }
  const i = gltf.nodes.length;
  gltf.scenes[0].nodes.push(i);
  gltf.nodes.push({ name, mesh: i });
  gltf.meshes.push({ name, primitives });
}
gltf.buffers.push({ byteLength: offset });
let json = Buffer.from(JSON.stringify(gltf));
json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 32)]);
const uint = (n) => {
  const b = Buffer.alloc(4);
  b.writeUInt32LE(n);
  return b;
};
const file = Buffer.concat([
  Buffer.from("glTF"),
  uint(2),
  uint(offset + json.length + 28),
  uint(json.length),
  Buffer.from("JSON"),
  json,
  uint(offset),
  Buffer.from("BIN\0"),
  ...chunks,
]);
mkdirSync(new URL("dist/", root), { recursive: true });
writeFileSync(new URL("dist/Usagi-Cartoon.glb", root), file);
console.log("Đã xuất Usagi-Cartoon.glb", file.length, "bytes");
