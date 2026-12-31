import { collection } from "./wardrobe/collection.js";
import * as T from "../../vendor/three.js";
import { group, oval, paint } from "../scene/art.js";
const sat = (x) => Math.max(0, Math.min(1, x)),
  smooth = (x) => sat(x) ** 2 * (3 - 2 * sat(x));
export function fitSuit(geo) {
  const p = geo.attributes.position,
    n = geo.attributes.normal;
  const deltas = new Float32Array(p.array.length);
  const jacket = geo.clone(),
    q = jacket.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const h =
      (Math.abs(x / 0.574) ** 2.23 + Math.abs((y - 0.6) / 0.407) ** 2.23) **
      (1 / 2.23);
    const d = Math.max(h, 1.6 - smooth((z + 0.1) / 0.3));
    const height =
      (0.041 + 0.014 * Math.exp(-(((d - 1.085) / 0.069) ** 2))) *
      smooth((d - 0.966) / 0.132);
    const k = i * 3;
    for (let j = 0; j < 3; j++)
      q.array[k + j] += deltas[k + j] = n.array[k + j] * height;
  }
  jacket.computeVertexNormals();
  geo.setAttribute("jacket", new T.BufferAttribute(deltas, 3));
  geo.setAttribute("jacketNormal", jacket.attributes.normal.clone());
  jacket.dispose();
}
export function attachOutfit(body, surface, arms, ears) {
  const extras = group(body);
  extras.name = "Look-gold";
  const toast = paint("#44261d", "#632d28"),
    pearl = paint("#fffdf3", "#e3cfb0");
  for (let y of [0.035, -0.125]) {
    const b = group(extras, 0, y, surface(0, y) + 0.049);
    b.rotation.x = y < 0 ? 0.42 : 0;
    oval(b, toast, 0, 0, 0, 0.053, 0.053, 0.021);
    oval(b, pearl, 0, 0, 0.012, 0.032, 0.032, 0.016);
  }
  return { extras, wardrobe: collection(body, surface, arms, ears, extras) };
}
