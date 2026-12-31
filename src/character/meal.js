import { styles, step, pulse, targets, choreograph } from "./meal-styles.js";
export const mealDuration = Math.max(
  ...Object.values(styles).map((s) => s.end),
);
export function createMeal() {
  const m = {};
  function reset() {
    Object.assign(m, {
      food: null,
      plan: null,
      ...targets(),
      age: 0,
      ready: 0,
      reach: 0,
      lean: 0,
      chew: 0,
      puff: 0,
      side: 0,
      happy: 0,
      sigh: 0,
      jump: 0,
      shiver: 0,
      gulp: 0,
      mouth: -1,
      close: false,
      squint: false,
      sparkle: false,
      bite: 0,
      look: 0,
    });
  }
  reset();
  return {
    state: m,
    start(food) {
      if (m.food) return false;
      reset();
      m.food = food;
      m.plan = styles[food.id] ?? styles[food.style] ?? styles.hold;
      return true;
    },
    reset,
    aim(near, look = 0) {
      if (m.food) return;
      m.ready = near ? 1 : 0;
      m.look = look;
      m.mouth = near ? 4 : -1;
    },
    update(dt, reduced) {
      if (!m.food) {
        m.reach += (m.ready - m.reach) * (reduced ? 1 : 1 - Math.exp(-dt * 20));
        return;
      }
      const t = (m.age += dt);

      const { bites, gulp, cheer, end } = m.plan;
      if (t >= end) {
        reset();
        return;
      }
      const { mood, texture, style } = m.food;
      const first = bites[0],
        last = bites[bites.length - 1];
      const count = bites.filter((time) => t >= time).length;
      const since = t - (bites[count - 1] ?? first);
      const next = bites[count] ?? end + 1;
      const anticipate =
        style === "slurp" ? 0 : step(next - 0.24, next - 0.04, t);
      const active = pulse(
        first - 0.027,
        first + 0.098,
        gulp - 0.089,
        gulp + 0.07,
        t,
      );
      const rate =
        texture === "crisp" ? 3.84 : texture === "juicy" ? 3.22 : 2.81;
      const phase = 2 * Math.PI * rate * since;
      const chew = (0.5 + 0.5 * Math.cos(phase)) * active * (1 - anticipate);
      const surprise = pulse(
        first + 0.17,
        first + 0.36,
        last + 0.39,
        last + 0.62,
        t,
      );
      const shiver = mood === "cold" || mood === "sour";
      const joy = pulse(cheer - 0.14, cheer + 0.1, end - 0.34, end - 0.018, t);
      m.bite = count;
      m.ready = anticipate;
      m.reach = pulse(-0.091, 0.066, gulp - 0.14, gulp + 0.19, t);
      m.chew = reduced ? 0 : chew;
      m.happy = joy;
      m.sigh =
        !reduced && (style === "scoop" || style === "fork")
          ? pulse(gulp + 0.022, cheer, cheer + 0.163, cheer + 0.486, t)
          : 0;
      m.gulp = reduced
        ? 0
        : pulse(gulp - 0.118, gulp + 0.024, gulp + 0.084, gulp + 0.239, t);
      m.jump = reduced
        ? 0
        : Math.sin(Math.PI * step(cheer - 0.086, cheer + 0.46, t)) *
          (1 - 0.78 * m.sigh);
      m.puff =
        active *
        (reduced ? 0.54 : 0.61 + 0.39 * chew) *
        (1 - 0.57 * anticipate);
      m.side = reduced
        ? 0
        : Math.sin(0.5 * phase + 0.87) * (count % 2 ? 1 : -1) * active;
      m.shiver = !reduced && shiver ? surprise * Math.sin(t * 39) : 0;
      choreograph(m, reduced);
      m.lean = reduced
        ? 0
        : 0.054 * m.side +
          0.15 * m.sigh +
          0.028 * m.shiver -
          0.58 * m.yaw +
          0.069 * m.toss +
          joy * (mood === "love" ? 0.125 : -0.093);
      m.squint = shiver && surprise > 0.3;
      m.sparkle = (mood === "star" || mood === "love") && joy > 0.35;
      // Trong clip mẫu, bé nhai mở mắt, chớp nhanh khi cắn rồi ngửa đầu nuốt.
      const blink = count > 0 && since < 0.129;
      m.close =
        !m.squint &&
        (blink ||
          (t > gulp - 0.057 && t < gulp + 0.188) ||
          (joy > 0.35 && !m.sparkle && style !== "fork"));
      const slurping = style === "slurp" && t > 0.295 && t < first;
      m.mouth = slurping
        ? 5
        : anticipate > 0.24
          ? 4
          : t > gulp + 0.183
            ? joy > 0.24
              ? 4
              : 3
            : count === 0
              ? 3
              : m.puff > 0.46
                ? 6
                : 0;
    },
  };
}
