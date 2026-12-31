import {
  group,
  puff,
  rings,
  seam,
  milk,
  patch,
} from "../character/wardrobe/tailoring.js";
import { dining, servings, florets, forkLead } from "../config/table.js";
import { step } from "../character/meal-styles.js";

function buildTable(parent) {
  const base = group(parent, 0, dining.height, dining.depth);
  base.name = "DiningTable";
  for (const s of [-1, 1]) {
    const leg = group(base, 0.6 * s, -0.105, 0.13);
    rings(
      leg,
      "#d98d55",
      [
        [-0.201, 0.042, 0.043, s * 0.033],
        [-0.19, 0.056, 0.055, s * 0.031],
        [-0.036, 0.074, 0.065],
        [0.04, 0.074, 0.066],
      ],
      0.014,
    );
  }
  const top = group(base);
  top.rotation.x = dining.tilt;
  top.name = "Tabletop";
  rings(
    top,
    "#e5a167",
    [
      [-0.09, 0.848, 0.336],
      [-0.075, 0.883, 0.354],
      [-0.017, 0.888, 0.363],
      [0.004, 0.87, 0.354],
    ],
    0.016,
  );
  rings(
    top,
    "#ffda96",
    [
      [0.001, 0.868, 0.355],
      [0.012, 0.882, 0.36],
      [0.023, 0.856, 0.347],
    ],
    0.009,
  );
  // Vân gỗ trên mặt bàn và nét sáng chạy dọc dưới mép.
  for (const s of [-1, 1]) {
    seam(
      top,
      [
        [s * 0.7, 0.029, -0.036],
        [s * 0.63, 0.029, -0.019],
        [s * 0.533, 0.029, -0.031],
      ],
      0.005,
      "#e6ac65",
    );
    seam(
      top,
      [
        [s * 0.61, 0.031, 0.153],
        [s * 0.672, 0.031, 0.14],
        [s * 0.75, 0.031, 0.136],
      ],
      0.005,
      "#e5ab66",
    );
    seam(
      top,
      [
        [s * 0.735, 0.031, -0.077],
        [s * 0.685, 0.031, -0.074],
      ],
      0.0045,
      "#fff1bc",
    );
    seam(
      top,
      [
        [s * 0.36, -0.057, 0.329],
        [s * 0.499, -0.057, 0.299],
        [s * 0.63, -0.057, 0.255],
      ],
      0.0055,
      "#ffcf85",
    );
  }
  rings(
    top,
    "#f58e76",
    [
      [0.025, 0.5, 0.271],
      [0.032, 0.521, 0.278],
    ],
    0.005,
    null,
    "GINGHAM MAT",
  );
  rings(
    top,
    "#fff6d7",
    [
      [0.033, 0.423, 0.216],
      [0.036, 0.424, 0.217],
    ],
    0,
  );
  puff(top, "#e6b991", 0, 0.039, 0.017, 0.314, 0.004, 0.166, 0);
  return group(top, 0, 0.04, 0);
}
function plate(top) {
  const g = group(top, 0, servings.broccoli.base, 0);
  g.name = "Porcelain";
  rings(
    g,
    milk,
    [
      [-0.064, 0.16, 0.082],
      [-0.054, 0.217, 0.125],
      [-0.014, 0.311, 0.168],
      [0.009, 0.325, 0.179],
      [0.018, 0.317, 0.177],
    ],
    0.01,
  );
  rings(
    g,
    "#8bcabc",
    [
      [0.018, 0.305, 0.163],
      [0.022, 0.306, 0.165],
    ],
    0,
  );
  rings(
    g,
    "#fffcf6",
    [
      [0.022, 0.281, 0.147],
      [0.025, 0.284, 0.148],
    ],
    0,
  );
  return g;
}
function floret(g) {
  const stem = "#a9d96f",
    dark = "#478e4e",
    light = "#70bf59";
  const f = group(g);
  patch(
    f,
    stem,
    [
      [-0.033, -0.06],
      [0.023, -0.06],
      [0.032, -0.006],
      [0.067, 0.035],
      [0.007, 0.051],
      [-0.029, 0.024],
      [-0.067, 0.031],
      [-0.032, -0.011],
    ],
    0,
    0,
    0,
    0.024,
    0.007,
    0.004,
  );
  for (const [x, y, z, r, c] of [
    [-0.047, 0.033, -0.009, 0.043, dark],
    [0.046, 0.034, -0.009, 0.043, dark],
    [0.002, 0.063, -0.006, 0.049, light],
    [-0.023, 0.031, 0.022, 0.037, light],
    [0.027, 0.033, 0.019, 0.032, light],
  ]) {
    puff(f, c, x, y, z, r, 0.87 * r, r, 0.006);
  }
  puff(f, "#bce47c", -0.015, 0.078, 0.036, 0.015, 0.009, 0.004, 0, 0.32);
  puff(f, "#bce47c", -0.049, 0.047, 0.036, 0.007, 0.007, 0.004, 0);
  return f;
}
export function placeSetting(scene, mealRoot, mealBowl) {
  let top, china, greens, activeBowl, loaded;
  const cache = new Map();
  const show = (item) => {
    const spec = servings[item.id];
    if (!spec) return;
    if (!top) top = buildTable(scene);
    if (activeBowl) activeBowl.dish.visible = false;
    if (china) china.visible = false;
    if (greens) for (const f of greens) f.visible = false;
    if (loaded) loaded.visible = false;
    activeBowl = null;
    if (spec.dish === "plate") {
      if (!china) china = plate(top);
      china.visible = true;
      if (item.id === "broccoli" && !greens) {
        greens = florets.map(([x, z, tilt], i) => {
          const f = floret(china);
          f.name = "Broccoli" + i;
          f.position.set(x, spec.level, z);
          f.rotation.z = tilt;
          return f;
        });
        loaded = floret(mealRoot);
        loaded.name = "Forkful";
      }
    } else {
      if (!cache.has(spec.dish)) {
        const bowl = mealBowl(top, spec.dish === "ramen");
        bowl.dish.name = "Bowl-" + spec.dish;
        bowl.dish.position.y = spec.base;
        cache.set(spec.dish, bowl);
      }
      activeBowl = cache.get(spec.dish);
      activeBowl.dish.visible = true;
    }
  };
  function draw(m, reduced) {
    if (!top) return;
    const table = top.parent.parent;
    const item = m.food;
    table.visible = !!item && !!servings[item.id];
    if (loaded) loaded.visible = false;
    if (!table.visible) return;
    const {
      age: t,
      plan: { bites, end },
    } = m;
    const last = bites.at(-1);
    const rise = reduced
      ? 1
      : (0.94 + 0.06 * step(0, 0.1, t)) * (1 - step(end - 0.19, end, t));
    table.scale.setScalar(Math.max(0.0001, rise));
    table.position.y = dining.height - (1 - rise) * 0.315;
    if (activeBowl) {
      const { food } = activeBowl;
      const amount =
        item.id === "ramen"
          ? 1 - step(last - 0.21, last + 0.04, t)
          : 1 -
            0.5 * bites.reduce((n, b) => n + step(b - 0.445, b - 0.334, t), 0);
      food.visible = amount > 0.007;
      food.scale.y = 0.12 + 0.88 * amount;
    }
    if (item.id === "broccoli") {
      for (let i = 0; i < bites.length; i++) {
        const b = bites[i],
          picked = t >= b - forkLead;
        greens[i].visible = !picked;
        if (picked && t < b + 0.045) {
          const p = m.pieces[0];
          loaded.visible = true;
          loaded.position.set(p.x, p.y, p.z + 0.052);
          loaded.rotation.z = florets[i][2] * (1 - m.lift) + 0.09 * m.lift;
          loaded.scale.setScalar(
            Math.max(0.001, 1 - step(b - 0.068, b + 0.045, t)),
          );
        }
      }
    }
  }
  return { show, draw };
}
