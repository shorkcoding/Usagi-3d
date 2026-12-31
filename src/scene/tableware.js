import {
  group,
  puff,
  rings,
  seam,
  patch,
  ink,
  milk,
} from "../character/wardrobe/tailoring.js";
import {
  BufferGeometry,
  Float32BufferAttribute,
  DoubleSide,
} from "../../vendor/three.js";
import { placeSetting } from "./dining-table.js";
import { add, paint } from "./art.js";
import { step, pulse } from "../character/meal-styles.js";

const silver = "#cedce4",
  curry = "#af5229";
const put = (obj, p, z) => {
  obj.position.set(p.x, p.y, z);
  obj.rotation.z = p.angle;
  obj.scale.setScalar(Math.max(0.0001, p.size));
  obj.visible = p.size > 0.005;
};
function utensils(root, fork) {
  const obj = group(root);
  seam(
    obj,
    [
      [-0.36, 0, 0],
      [-0.267, -0.006, 0],
      [-0.16, 0.003, 0],
      [-0.044, 0, 0],
    ],
    0.014,
    silver,
    0.009,
  );
  puff(obj, silver, -0.352, 0.001, 0, 0.037, 0.021, 0.016, 0.008);
  if (fork) {
    patch(
      obj,
      silver,
      [
        [-0.116, 0.013],
        [-0.078, 0.054],
        [0.004, 0.054],
        [0.004, 0.038],
        [-0.05, 0.034],
        [-0.05, 0.014],
        [0.007, 0.01],
        [0.007, -0.01],
        [-0.05, -0.014],
        [-0.05, -0.034],
        [0.004, -0.038],
        [0.004, -0.054],
        [-0.078, -0.054],
        [-0.116, -0.013],
      ],
      -0.015,
      0,
      0.013,
      0.009,
      0.007,
      0.002,
    );
  } else {
    puff(obj, silver, 0, -0.013, 0, 0.089, 0.041, 0.049, 0.009);
    puff(obj, "#fffdf8", 0.016, -0.028, 0.041, 0.041, 0.008, 0.005, 0, 0.09);
  }
  return obj;
}
export function mealBowl(parent, noodle) {
  const dish = group(parent),
    food = group(dish);
  const tint = noodle ? "#eb5a48" : "#fff4e4";
  rings(
    dish,
    tint,
    noodle
      ? [
          [-0.155, 0.105, 0.083],
          [-0.13, 0.118, 0.09],
          [-0.112, 0.182, 0.125],
          [-0.057, 0.243, 0.154],
          [0.004, 0.268, 0.173],
        ]
      : [
          [-0.102, 0.169, 0.1],
          [-0.083, 0.19, 0.118],
          [-0.043, 0.291, 0.158],
          [0.001, 0.305, 0.174],
        ],
    0.013,
  );
  if (noodle)
    rings(
      dish,
      "#ffe8a2",
      [
        [-0.084, 0.226, 0.148],
        [-0.054, 0.254, 0.16],
      ],
      0.003,
    );
  puff(dish, tint, 0, 0.006, 0, noodle ? 0.268 : 0.305, 0.026, 0.174, 0.009);
  puff(
    dish,
    noodle ? "#e9983e" : curry,
    0,
    0.025,
    0.002,
    noodle ? 0.24 : 0.278,
    0.02,
    0.153,
    0.007,
  );

  if (!noodle) {
    for (let i = 0; i < 8; i++) {
      puff(
        food,
        milk,
        0.036 + 0.062 * (i % 3),
        0.059 + 0.037 * Math.sin(i * 1.4),
        -0.04 + 0.059 * (i % 3),
        0.076,
        0.058,
        0.076,
        0,
      );
    }
    for (const [x, z] of [
      [-0.109, 0.045],
      [-0.18, -0.035],
      [-0.067, -0.097],
    ]) {
      puff(food, "#ffac46", x, 0.058, z, 0.039, 0.033, 0.035, 0.007, x * 3);
    }
  } else {
    for (let j = 0; j < 3; j++) {
      const z = -0.057 + j * 0.06;
      seam(
        food,
        [
          [-0.157, 0.05, z],
          [-0.101, 0.072, z + 0.024],
          [-0.022, 0.055, z],
          [0.062, 0.07, z - 0.03],
          [0.156, 0.048, z],
        ],
        0.014,
        "#ffe088",
        0.005,
      );
    }
    const egg = group(food, 0.135, 0.086, -0.017);
    egg.rotation.z = -0.6;
    puff(egg, milk, 0, 0, 0, 0.049, 0.074, 0.025, 0.008);
    puff(egg, "#ffac30", 0, -0.011, 0.025, 0.032, 0.033, 0.012, 0);
  }
  for (const [x, z] of [
    [-0.142, 0.024],
    [-0.17, 0.06],
    [0.052, 0.086],
    [0.08, 0.08],
  ]) {
    puff(food, "#7bba4d", x, 0.082, z, 0.022, 0.019, 0.018, 0.004);
  }
  return { dish, food };
}
// Cập nhật viền và ruột từng sợi mì tại chỗ, thu từ dưới lên môi.
function strand(parent, index) {
  const points = 44;
  const layers = [0.014, 0.0084].map((w, i) => {
    const geo = new BufferGeometry();
    const p = new Float32BufferAttribute(new Float32Array((points + 1) * 6), 3);
    geo.setAttribute("position", p);
    const tri = [];
    for (let j = 0; j < points; j++) {
      const a = j * 2;
      tri.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
    }
    geo.setIndex(tri);
    const normals = new Float32Array(p.count * 3);
    for (let j = 2; j < normals.length; j += 3) normals[j] = 1;
    geo.setAttribute("normal", new Float32BufferAttribute(normals, 3));
    const color = i ? "#ffdc76" : ink;
    const mat = paint(color, color);
    mat.side = DoubleSide;
    const mesh = add(parent, geo, mat);
    mesh.frustumCulled = false;
    return { p, w, i };
  });
  return function draw(m, reduced) {
    const t = m.age,
      top = m.pieces[0];
    const rest = m.dish.y;
    const tip = Math.max(top.y + 0.016, rest + 0.003) + m.sip * 0.055;
    const finish = m.plan.bites[0];
    const pull = step(finish - 0.35 + index * 0.071, finish, t);
    const bottom = rest + (tip - rest) * pull;
    const offset = index * 0.032;
    const wave = m.sip && !reduced ? m.sip * Math.sin(t * 18 + index) : 0;
    for (let j = 0; j <= points; j++) {
      const u = j / points;
      const y = tip + (bottom - tip) * u;
      const x =
        offset +
        (top.x + 0.02) * (1 - u) +
        u * m.dish.x +
        0.011 * Math.sin(index + 19 * u * (1 - pull) + wave * 2.3) +
        0.012 * wave * Math.sin(u * Math.PI);
      for (const { p, w, i } of layers) {
        const z =
          (top.z ?? 0.213) -
          0.025 +
          u * ((m.dish.z ?? 0.2) - (top.z ?? 0.213) + 0.025) +
          i * 0.004;
        p.setXYZ(j * 2, x - w, y, z);
        p.setXYZ(j * 2 + 1, x + w, y, z);
      }
    }
    for (const layer of layers) layer.p.needsUpdate = true;
  };
}
function buildSupper(root, noodle) {
  const steam = Array.from({ length: 3 }, (_, i) => {
    const cloud = group(root);
    for (let j = -1; j <= 1; j++)
      puff(
        cloud,
        "#fffdf3",
        j * 0.029,
        0.015 * (1 - j * j),
        0,
        0.032,
        0.031,
        0.018,
        0,
      );
    return cloud;
  });
  const tool = noodle ? group(root) : utensils(root, false);
  const portion = group(tool);
  let threads, spaghetti;
  if (noodle) {
    for (const s of [-1, 1])
      seam(
        tool,
        [
          [0.049, s * 0.009, 0],
          [-0.15, s * 0.019, 0],
          [-0.44, s * 0.032, 0],
        ],
        0.011,
        "#ffe2a9",
        0.008,
      );
    spaghetti = group(root);
    threads = [-1, 0, 1].map((i) => strand(spaghetti, i));
  } else {
    puff(portion, milk, 0.006, 0.023, 0, 0.075, 0.038, 0.044, 0.007);
    puff(portion, curry, -0.035, 0.031, 0.024, 0.038, 0.027, 0.026, 0.005);
    puff(portion, "#ffa72b", -0.022, 0.052, 0.043, 0.017, 0.016, 0.012, 0);
  }
  return (m, reduced) => {
    const {
      age: t,
      plan: { bites },
    } = m;
    put(tool, m.pieces[0], m.pieces[0].z ?? 0.241);
    if (noodle) {
      spaghetti.visible = t < bites[0];
      if (spaghetti.visible) for (const draw of threads) draw(m, reduced);
    } else {
      const amount = Math.max(
        ...bites.map((at) =>
          pulse(at - 0.445, at - 0.334, at - 0.049, at + 0.044, t),
        ),
      );
      portion.scale.setScalar(Math.max(0.001, amount));
    }
    steam.forEach((c, i) => {
      const f = (t * 1.44 + i / 3) % 1;
      c.visible = !reduced && t < bites.at(-1);
      c.position.set(
        (i === 1 ? -0.18 : 0.19) + Math.sin(f * 3 + i * 2) * 0.038,
        m.dish.y + 0.073 + f * 0.245,
        -0.001,
      );
      c.scale.setScalar(Math.max(0.001, 0.6 * Math.sin(f * Math.PI)));
    });
  };
}
function buildCherry(parent) {
  const fruits = [-1, 1].map((s) => {
    const g = group(parent);
    puff(g, "#f04456", 0, 0, 0, 0.094, 0.095, 0.089, 0.011);
    puff(g, "#ffefe1", -0.029, 0.033, 0.077, 0.023, 0.018, 0.009, 0, 0.52);
    seam(
      g,
      [
        [0.006, 0.081, 0],
        [s * 0.026, 0.123, 0],
        [s * 0.036, 0.157, 0],
      ],
      0.007,
      ink,
    );
    puff(
      g,
      "#8acc58",
      s * 0.072,
      0.137,
      0,
      0.043,
      0.019,
      0.016,
      0.006,
      -s * 0.25,
    );
    return g;
  });
  return (m) =>
    fruits.forEach((fruit, i) => {
      const p = m.pieces[i];
      put(fruit, p, 0.069);
      fruit.scale.setScalar(Math.max(0.001, p.size / 0.231));
    });
}
export function createTableware(parent, scene = parent) {
  const table = placeSetting(scene, parent, mealBowl);
  // Chỉ dựng dụng cụ khi dùng lần đầu, giữ lại để dùng cho lần kế tiếp.
  const builders = {
    scoop: (p) => buildSupper(p, false),
    slurp: (p) => buildSupper(p, true),
    cherry: buildCherry,
    fork: (p) => {
      const fork = utensils(p, true);
      return (m) => put(fork, m.pieces[0], m.pieces[0].z ?? 0.102);
    },
  };
  const cache = new Map();
  let active;
  function select(item) {
    table.show(item);
    if (active) active.root.visible = false;
    const key = item.id === "cherry" ? "cherry" : item.style;
    active = cache.get(key);
    if (!active && builders[key]) {
      const root = group(parent);
      root.name = "Serving-" + key;
      active = { root, draw: builders[key](root) };
      cache.set(key, active);
    }
    if (active) active.root.visible = true;
  }
  return {
    select,
    draw(m, reduced) {
      table.draw(m, reduced);
      if (m.food) active?.draw(m, reduced);
    },
  };
}
