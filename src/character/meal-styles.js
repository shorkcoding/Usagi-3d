// Mỗi kiểu có mốc thức ăn chạm miệng riêng. Nhân vật, món ăn và tiếng
// động đều đọc cùng một đồng hồ, kể cả khi trình duyệt bỏ qua một khung.
export const step = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const pulse = (a, b, c, d, t) => step(a, b, t) * (1 - step(c, d, t));
const plan = (bites, gulp, label) => ({
  bites,
  gulp,
  cheer: gulp + 0.29,
  end: gulp + 1.22,
  label,
});
export const styles = {
  toast: plan([0.36, 1.07, 1.77], 2.52, "Ngoạm… rộp rộp!"),
  scoop: plan([0.63, 1.62], 2.48, "Xúc một thìa nào!"),
  pair: plan([0.47, 1.27], 2.08, "Mỗi tay một miếng!"),
  slurp: plan([1.43], 2.27, "Xì xụp…"),
  flip: plan([0.46, 1.21], 2.16, "Ngoạm một miếng to!"),
  broccoli: plan([0.85, 1.86, 2.87], 3.72, "Măm từng bông!"),
  fork: plan([0.79], 1.75, "A… măm!"),
  hold: plan([0.34, 1.03], 1.88, "Măm măm…"),
};
export function targets() {
  return {
    hands: [{}, {}],
    pieces: [{}, {}],
    dish: {},
    pitch: 0,
    yaw: 0,
    lift: 0,
    toss: 0,
    sip: 0,
    focus: 0,
  };
}
// Tọa độ tương đối so với điểm ở giữa miệng, cùng hệ trục với thân.
const place = (item, x, y, angle = 0, size = 1) =>
  Object.assign(item, { x, y, angle, size });
const grip = (m, i, x, y, z = 0.13) => Object.assign(m.hands[i], { x, y, z });
export function choreograph(m, reduced) {
  const {
    age: t,
    plan: { bites },
    food: { style },
    pieces,
    dish,
  } = m;
  const last = bites[bites.length - 1],
    after = step(last + 0.03, last + 0.28, t);
  const up = (at, duration = 0.25) =>
    pulse(at - duration - 0.045, at - 0.045, at + 0.02, at + 0.26, t);
  const lift = (m.lift = Math.max(...bites.map((at) => up(at))));
  const drift = reduced ? 0 : m.side * 0.016;
  const head = reduced ? 0 : 1;
  const down = 0.014 * m.chew,
    rest = -0.25 - down;
  m.toss = m.pitch = m.yaw = m.sip = m.focus = 0;
  for (let i = 0; i < 2; i++) grip(m, i, (i ? 1 : -1) * 0.202, rest, 0.041);
  place(dish, 0, -0.38, 0, 0);
  place(pieces[1], 0, 0, 0, 0);
  if (style === "pair") {
    for (let i = 0; i < 2; i++) {
      const sign = i ? 1 : -1,
        at = bites[i],
        show = 1 - step(at - 0.045, at + 0.068, t);
      const a = up(at, 0.32),
        back = step(at, at + 0.23, t);
      const x = sign * (0.197 - 0.151 * a) + drift * show,
        y = rest + 0.034 + 0.193 * a;
      place(pieces[i], x, y, sign * (0.23 - 0.42 * a), 0.231 * show);
      grip(
        m,
        i,
        x + sign * (0.083 + 0.024 * a),
        y - 0.054 - 0.026 * back,
        0.192 - 0.142 * back,
      );
      m.yaw += head * 0.093 * sign * a;
    }
    m.focus = (up(bites[1]) - up(bites[0])) * 0.85;
  } else if (style === "scoop" || style === "slurp") {
    const noodle = style === "slurp",
      sip = (m.sip = noodle ? pulse(0.24, 0.46, 1.38, 1.52, t) : 0);
    const scoop = Math.max(
      ...bites.map((at) => pulse(at - 0.58, at - 0.4, at - 0.29, at - 0.12, t)),
    );
    const a = noodle ? sip : Math.max(...bites.map((at) => up(at, 0.32)));
    const dip = noodle ? pulse(0.02, 0.19, 0.24, 0.36, t) : scoop;
    m.pitch = head * (0.108 * dip - 0.078 * a + 0.04 * sip);
    m.yaw = -head * (0.095 * dip + 0.08 * a);
    m.focus = -0.4 * (1 - a);
  } else if (style === "fork") {
    // Đầu theo từng miếng. pickup.js tính vị trí tay sau khi thân chuyển động.
    const a = Math.max(...bites.map((at) => up(at, 0.39)));
    m.pitch = head * (0.047 - 0.13 * a) * (1 - after);
    m.yaw = -head * 0.094 * a;
    m.focus = -0.62 * (1 - a) * (1 - after);
  } else {
    const flip = style === "flip",
      large = style === "toast";
    const toss = (m.toss =
      flip && !reduced ? pulse(0.74, 1.14, 1.22, 1.59, t) : 0);
    const bite = step(bites[0], bites[0] + 0.076, t);
    const n = large ? step(bites[1], bites[1] + 0.07, t) : 0;
    const scale =
      (flip ? 0.715 : large ? 0.575 : 0.45) * (1 - 0.18 * bite - 0.17 * n);
    const size = scale * (1 - step(last - 0.116, last + 0.06, t));
    const sweep = large ? -0.061 * up(bites[0]) + 0.06 * up(bites[1]) : 0;
    const x = drift + sweep,
      y =
        rest -
        0.035 +
        (0.291 - scale * 0.3 + 0.073 * bite + 0.052 * n) * lift +
        0.11 * toss +
        0.053 * after;
    const rot =
      (reduced ? 0 : 0.12 * Math.sin(t * 6.8)) +
      (large ? sweep * 2.45 : 0) -
      0.28 * toss;
    place(pieces[0], x, y, rot, size);
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1;
      const width = 0.39 * scale,
        spread = after * 0.19;
      grip(
        m,
        i,
        x + s * ((width + 0.028) * (1 - after) + spread),
        y - 0.036 + s * rot * width - 0.063 * after,
        0.188 - after * 0.147,
      );
    }
    m.yaw = head * sweep * 1.16;
    m.pitch =
      head *
      (0.067 * lift -
        0.375 * toss +
        0.062 * pulse(0.58, 0.76, 0.8, 0.97, t) * (flip ? 1 : 0));
  }
  if (reduced) {
    m.focus = 0;
    for (const piece of pieces)
      if (style !== "fork" && style !== "scoop" && style !== "slurp")
        piece.angle = 0;
  }
}
