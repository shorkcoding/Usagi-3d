import * as T from "../../vendor/three.js";
import { add, group, oval, v3, paint } from "../scene/art.js";
import { createMouth } from "./mouth.js";
export function createFace(body, base) {
  const ink = paint("#3c211a", "#25131a", "SOFT"),
    brown = paint("#40261e", "#3f1c19", "SOFT");
  const velvet = paint("#38201a", "#190f13"),
    milk = paint("#fffefa", "#fff6d8");
  const cheekM = paint("#5f2b2b", "#5f2b2b", "SOFT");
  const ray = new T.Raycaster(v3(0, 0, 2), v3(0, 0, -1));
  function surface(x, y) {
    ray.ray.origin.set(x, y, 2);
    const hit = ray.intersectObject(base, false)[0];
    if (!hit) throw Error("face out of bounds");
    return hit.point.z;
  }
  function line(parent, pts, r, material = ink, dz = 0.006) {
    const path = pts.map(([x, y]) => v3(x, y, surface(x, y) + dz));
    const tube = new T.TubeGeometry(
      new T.CatmullRomCurve3(path),
      Math.max(10, pts.length * 4),
      r,
      10,
      false,
    );
    add(parent, tube, material);
    for (const p of [path[0], path[path.length - 1]]) {
      const cap = new T.SphereGeometry(r, 12, 10);
      cap.translate(p.x, p.y, p.z);
      add(parent, cap, material);
    }
  }
  const setMouth = createMouth(body, line, surface, ink);
  const resting = [];
  const eyes = [],
    closed = [],
    anchors = [];
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1;
    line(
      body,
      [
        [0.15, 0.926],
        [0.203, 0.928],
        [0.27, 0.903],
        [0.335, 0.851],
        [0.389, 0.78],
        [0.414, 0.697],
      ].map(([x, y]) => [x * s, y]),
      0.0128,
      brown,
    );
    const eye = group(
      body,
      0.209 * s,
      0.613,
      surface(0.209 * s, 0.613) + 0.002,
    );
    eye.name = i ? "EyeR" : "EyeL";
    eye.rotation.y = 0.257 * s;
    eye.rotation.x = -0.096;
    oval(eye, velvet, 0, 0, 0, 0.072, 0.073, 0.031);
    oval(eye, milk, -0.009, 0.019, 0.029, 0.026, 0.024, 0.004);
    const gleam = new T.CatmullRomCurve3([
      v3(-0.032, -0.024, 0.026),
      v3(-0.018, -0.032, 0.028),
      v3(0.003, -0.035, 0.028),
      v3(0.02, -0.031, 0.027),
      v3(0.03, -0.025, 0.025),
    ]);
    add(eye, new T.TubeGeometry(gleam, 14, 0.0059, 8, false), milk);
    eyes.push(eye);
    const lid = group(body);
    line(
      lid,
      [
        [0.153, 0.603],
        [0.181, 0.626],
        [0.21, 0.635],
        [0.24, 0.625],
        [0.268, 0.601],
      ].map(([x, y]) => [x * s, y]),
      0.0145,
    );
    closed.push(lid);
    const sleepy = group(body);
    line(
      sleepy,
      [
        [0.151, 0.615],
        [0.178, 0.596],
        [0.213, 0.589],
        [0.246, 0.597],
        [0.268, 0.615],
      ].map(([x, y]) => [x * s, y]),
      0.013,
    );
    resting.push(sleepy);
    for (let j = -1; j < 2; j++) {
      const x = 0.411 * s + 0.046 * j,
        y = 0.47 - 0.005 * Math.abs(j);
      line(
        body,
        [
          [x - 0.012, y - 0.025],
          [x - 0.003, y + 0.001],
          [x + 0.014, y + 0.024],
        ],
        0.0117,
        cheekM,
        0.0045,
      );
    }
    anchors.push(group(body, 0.411 * s, 0.467, surface(0.411 * s, 0.467)));
  }
  return { eyes, closed, anchors, resting, setMouth, surface };
}
