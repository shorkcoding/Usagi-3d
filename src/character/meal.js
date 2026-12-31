// Đồng hồ chung cho hai lần cắn, nhai, nuốt và biểu cảm cuối.
// Tất cả thời gian tính bằng giây từ lúc đưa món tới miệng.
const step = (a, b, x) => {
  const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const pulse = (a, b, c, d, t) => step(a, b, t) * (1 - step(c, d, t));
export const biteTimes = [0.18, 0.66];
export const swallowAt = 1.58,
  cheerAt = 1.84,
  mealDuration = 2.75;
export function createMeal() {
  const m = {};
  function reset() {
    Object.assign(m, {
      food: null,
      age: 0,
      ready: 0,
      reach: 0,
      lean: 0,
      chew: 0,
      puff: 0,
      side: 0,
      happy: 0,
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
      if (t >= mealDuration) {
        reset();
        return;
      }
      const { mood, texture } = m.food;
      const first = t >= biteTimes[0],
        second = t >= biteTimes[1];
      const active = pulse(0.12, 0.25, 1.45, 1.66, t);
      const phase =
        (t - 0.18) *
        Math.PI *
        (texture === "crisp" ? 8.3 : texture === "juicy" ? 6.6 : 5.3);
      const chew = (0.5 + 0.5 * Math.cos(phase)) * active;
      const surprise = pulse(0.61, 0.79, 1.28, 1.53, t);
      const cheer = pulse(1.7, 1.91, 2.37, 2.72, t);
      const shiver = mood === "cold" || mood === "sour";
      m.bite = second ? 2 : first ? 1 : 0;
      m.ready = !first ? 1 : 0;
      m.reach = pulse(-0.18, 0.14, 1.47, 1.83, t);
      m.chew = reduced ? 0 : chew;
      m.happy = cheer;
      m.gulp = reduced ? 0 : pulse(1.47, 1.62, 1.67, 1.82, t);
      m.jump = reduced ? 0 : Math.sin(Math.PI * step(1.73, 2.24, t));
      m.puff = active * (reduced ? 0.54 : 0.58 + 0.42 * chew);
      m.side = reduced ? 0 : Math.sin(phase * 0.5 + 0.6) * active;
      m.shiver = !reduced && shiver ? surprise * Math.sin(t * 39) : 0;
      m.lean = reduced
        ? 0
        : 0.052 * m.side +
          0.028 * m.shiver +
          cheer * (mood === "love" ? 0.125 : -0.093);
      m.squint = shiver && surprise > 0.3;
      m.sparkle = (mood === "star" || mood === "love") && cheer > 0.35;
      m.close =
        (t > 0.16 && t < 0.39) ||
        (t > 0.655 && t < 1.56 && !m.squint) ||
        (t > 1.59 && t < 1.79) ||
        (cheer > 0.35 && !m.sparkle);
      m.mouth =
        !first || (t > 0.5 && !second)
          ? 4
          : t < 1.76
            ? m.chew < 0.25 && t < 1.48 && !shiver && !reduced
              ? 1
              : 0
            : cheer > 0.25
              ? 2
              : 3;
    },
  };
}
