import { v3 } from "../scene/art.js";
import { servings, florets, onTable, forkLead } from "../config/table.js";
import { pulse, step } from "./meal-styles.js";
const mix = (a, b, u) => a + (b - a) * u;

// Lấy tọa độ bàn trong không gian của nhân vật sau khi bé cúi/nhún.
// Tại điểm lấy, đầu dụng cụ theo đĩa. Tại điểm cắn, nó theo miệng.
export function createPickup(body) {
  const spot = v3(),
    edge = v3(),
    previousSpot = v3();
  return function pickup(m, origin, reduced = false) {
    if (!m.food) return;
    const { id, style } = m.food;
    const spec = servings[id];
    if (!spec) return;
    const {
      age: t,
      plan: { bites },
      hands,
      pieces,
    } = m;
    const i = Math.min(
      bites.length - 1,
      bites.filter((b) => t >= b + 0.351).length,
    );
    const b = bites[i],
      last = bites.at(-1);
    const [x, z] =
      id === "broccoli"
        ? florets[i]
        : [id === "curry" ? -0.058 : id === "ramen" ? -0.025 : 0, 0];
    onTable(spot, x, 0.04 + spec.base + spec.level, z);
    body.worldToLocal(spot).sub(origin);
    onTable(edge, 0.453, 0.132, -0.123);
    body.worldToLocal(edge).sub(origin);
    const dish = m.dish;
    Object.assign(dish, { x: spot.x, y: spot.y, z: spot.z, size: 1 });
    const p = pieces[0];
    if (id === "pancake") {
      const up = step(0.065, 0.351, t);
      const shift = mix(spot.y + 0.058, p.y, up) - p.y;
      p.x = mix(spot.x, p.x, up);
      p.y += shift;
      p.z = mix(spot.z, 0.098, up);
      p.size *= 0.77 + 0.23 * up;
      for (let j = 0; j < 2; j++) {
        const h = hands[j];
        h.y += shift;
        h.z = mix(p.z + 0.066, h.z, up);
        h.x = mix(spot.x + (j ? 1 : -1) * 0.236, h.x, up);
      }
      return;
    }
    const noodle = style === "slurp",
      fork = style === "fork";
    const lift = noodle
      ? m.sip
      : pulse(
          b - (fork ? forkLead : 0.363),
          b - 0.056,
          b + 0.032,
          b + 0.354,
          t,
        );
    const waiting = 1 - step(b - 0.654, b - forkLead, t);
    const retreat = step(b + 0.087, b + 0.305, t);
    const back = step(last + 0.265, last + 0.505, t);
    const home = noodle
      ? step(last, last + 0.273, t)
      : Math.max(waiting, retreat);
    const u = lift;
    let x0 = spot.x,
      y0 = spot.y,
      z0 = spot.z;
    if (!fork) {
      x0 -= 0.095 * home;
      y0 += 0.129 * home;
    }
    if (fork && id === "broccoli" && i === 0)
      y0 += 0.129 * (1 - step(0.105, b - forkLead, t));
    if (i > 0 && fork) {
      const previous = bites[i - 1];
      const approach = step(previous + 0.351, b - forkLead, t);
      const [prevX, prevZ] = florets[i - 1];
      onTable(previousSpot, prevX, 0.04 + spec.base + spec.level, prevZ);
      body.worldToLocal(previousSpot).sub(origin);
      x0 = mix(previousSpot.x, spot.x, approach);
      y0 =
        mix(previousSpot.y, spot.y, approach) +
        0.138 * Math.sin(approach * Math.PI);
      z0 = mix(previousSpot.z, spot.z, approach);
    }
    const wobble = noodle && !reduced ? 0.012 * Math.sin(27 * t) * u : 0;
    const parking = step(last + 0.085, last + 0.32, t);
    const off = fork ? 0.15 * parking : 0;
    p.x = mix(x0 - (fork ? 0.13 * parking : 0), noodle ? -0.02 : 0, u);
    p.y = mix(y0 + off, noodle ? -0.072 + wobble : -0.012, u);
    p.z = mix(z0 + (fork ? -0.052 : 0.054), noodle ? 0.215 : 0.135, u);
    p.angle = mix(
      noodle ? -0.46 : fork ? -0.53 : -0.294,
      noodle ? 0.222 : fork ? 0.674 : 0.43,
      u,
    );
    p.size = (1 - back) * step(0.019, 0.073, t);
    const length = fork ? 0.305 : 0.263;
    const settle = step(last + 0.237, last + 0.52, t);
    const gripX = p.x - length * Math.cos(p.angle),
      gripY = p.y - length * Math.sin(p.angle);
    Object.assign(hands[0], {
      x: mix(gripX, -0.414, settle),
      y: mix(gripY, edge.y, settle),
      z: mix(p.z + 0.099, edge.z + 0.03, settle),
    });
    Object.assign(hands[1], { x: edge.x, y: edge.y, z: edge.z + 0.041 });
    // Khi cất dụng cụ, thu cả cán và đầu về lòng bàn tay, không tuột ra giữa không trung.
    p.x = hands[0].x + length * Math.cos(p.angle) * p.size;
    p.y = hands[0].y + length * Math.sin(p.angle) * p.size;
    p.z = hands[0].z - 0.099 * p.size;
  };
}
