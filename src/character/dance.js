// Mốc tiếp đất (giây từ lúc bắt đầu đoạn hát, vị trí ngang).
// Nhịp ngắn ở đầu và cuối đưa bé từ giữa ra sân rồi về lại giữa.
export const landings = [
  [0, 0],
  [0.205, -0.56],
  [0.588, 1],
  [1.102, -1],
  [1.603, 1],
  [2.018, -1],
  [2.404, 0.91],
  [2.725, 0],
];
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (v) => {
  const u = clamp(v);
  return u * u * (3 - 2 * u);
};
const bell = (v) => 1 - ease(Math.abs(v));
const mix = (a, b, f) => a + (b - a) * f;

// Dùng thời gian của AudioContext. Bỏ qua một khung hình không làm lệch nhịp.
// Tỉ lệ theo độ dài cho phép thay đoạn hát mà vẫn có bước về giữa ở cuối.
export function danceFrame(seconds, duration = 2.77) {
  const t = clamp(seconds / (duration || 2.77)) * 2.77;
  let index = 1;
  while (index < landings.length - 1 && t > landings[index][0]) index++;
  const [from, a] = landings[index - 1],
    [to, b] = landings[index];
  const phase = clamp((t - from) / (to - from));
  const u = clamp((phase - 0.25) / 0.64);
  const side = mix(a, b, ease(u));
  const dir = Math.sign(b - a);
  const span = Math.min(1, Math.abs(b - a) * 0.72);
  const lift = 4 * u * (1 - u) * span;
  const dash = dir * span * Math.sin(Math.PI * u) ** 2;
  const load = bell((phase - 0.18) / 0.137);
  const land = bell((phase - 0.945) / 0.104);
  const accent = load * 0.69 + land;
  // Tai trễ theo quán tính, bật nảy nhẹ sau lúc chạm đất.
  const recoil = dir * bell((phase - 0.893) / 0.105);
  const ears = -0.3 * side - 0.62 * dash + 0.21 * recoil;
  const tail = -0.89 * side - 0.46 * dash + 0.22 * recoil;
  return { side, dir, lift, dash, load, land, accent, ears, tail, phase };
}

// Điệu lắc lư của v3. Bắt đầu từ giữa ở mỗi lần hát để hai bên
// luôn đổi theo cùng một phách, kể cả khi trình duyệt vẽ chậm.
export function swayFrame(seconds, duration = 2.77) {
  const t = clamp(seconds / (duration || 2.77)) * 2.77;
  const phase = 8.7 * t;
  const side = -Math.sin(phase);
  return {
    side,
    phase,
    lift: 0,
    dash: 0,
    land: 0,
    accent: 0,
    // Ngọn tai đi sau gốc một chút. Đuôi lắc ngược phía bé nghiêng.
    ears: -0.12 * Math.sin(phase - 0.52),
    tail: 0.49 * Math.sin(phase - 0.38),
  };
}

export function createDance() {
  let wide = false;
  let beat = swayFrame(0);
  return function sample(voice, weight, reduced, ratio = 6, style = "sway") {
    if (voice.singing) {
      wide = style === "jump";
      beat = (wide ? danceFrame : swayFrame)(
        voice.seconds ?? 0,
        voice.duration,
      );
    }
    const amount = reduced ? 0 : weight;
    if (!wide)
      return { beat, amount, size: 1, wide, x: 0.093 * beat.side * amount };
    const narrow = 1 - ease((ratio - 2.12) / 1.02);
    // Thu nhẹ quanh điểm đặt chân trên màn hình dọc để không cắt mất tay.
    const size = 1 - narrow * 0.15 * amount;
    const travel = Math.min(
      0.535,
      Math.max(0.17, ratio * 0.5 - 0.97 * (1 - 0.15 * narrow)),
    );
    const x = travel * beat.side * amount;
    return { beat, amount, size, wide, x };
  };
}
