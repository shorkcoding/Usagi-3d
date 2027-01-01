// Trọng số ba dáng dùng chung cho xương, chăn, bóng và bong bóng.
export const posesAtNight = ["Nằm nghiêng", "Nằm ngửa", "Ngủ đứng"];
export function nap() {
  return {
    pose: 0,
    time: 0,
    pop: -10,
    pet: -10,
    quilt: true,
    dark: true,
    upright: 1,
    back: 0,
    tuck: 0,
    awake: 0,
    waking: false,
    frame: {},
  };
}
export function breathe(s, dt, reduced, ratio) {
  s.time += dt;
  const ease = reduced ? 1 : 1 - Math.exp(-dt * 5.8);
  const target = s.waking ? 2 : s.pose;
  s.upright += ((target === 2 ? 1 : 0) - s.upright) * ease;
  s.back += ((target === 1 ? 1 : 0) - s.back) * ease;
  s.tuck += ((s.quilt && !s.waking ? 1 : 0) - s.tuck) * ease;
  s.awake = s.waking ? (reduced ? 1 : Math.min(1, s.awake + dt / 0.82)) : 0;
  const lie = 1 - s.upright,
    snore = reduced ? 0.52 : 0.5 - 0.5 * Math.cos(s.time * 2.16);
  const k = 1 + lie * (Math.min(1.03, ratio / 3.03) - 1);
  const wiggle = reduced ? 0 : Math.sin(s.time * 2.16 - 0.83);
  const stroke = Math.max(0, 1 - (s.time - s.pet) / 1.45);
  const stretch = Math.sin(s.awake * Math.PI);
  Object.assign(s.frame, {
    lie,
    k,
    snore,
    stroke,
    stretch,
    wiggle,
    y: 0.566 - lie * (0.053 + 0.32 * (1 - k)) + 0.018 * lie * snore,
    x: -0.013 * lie,
    roll:
      lie * 1.443 - 0.33 * s.back + 0.019 * wiggle + 0.045 * stroke * wiggle,
    tilt: -0.22 * lie - 0.884 * s.back + 0.015 * wiggle,
  });
  return s.frame;
}
