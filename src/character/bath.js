import { patches, enough, brushSize } from "../config/bath.js";
const clamp = (x) => Math.min(1, Math.max(0, x));
// Bọt ở mỗi điểm có lượng và kích thước hiển thị riêng. Các lần chà cộng dồn
// theo quãng đường, cả khi trình duyệt chỉ gửi vài điểm cho một lần quét nhanh.
export function createBath() {
  const cells = patches.map(([x, y, r]) => ({
    x,
    y,
    r,
    amount: 0,
    size: 0,
    wet: 0,
  }));
  const s = { cells };
  function reset() {
    Object.assign(s, {
      time: 0,
      tool: "soap",
      holding: false,
      x: 0,
      y: 0,
      contact: 0,
      soap: 0,
      rinsed: 0,
      total: 0,
      peak: 0,
      rinseStart: 0,
      done: false,
      finished: 0,
      ready: false,
      water: 0,
      scrub: 0,
      face: 0,
      direction: 0,
      strokes: 0,
    });
    for (const c of cells) c.wet = c.amount = c.size = 0;
  }
  reset();
  function apply(x, y, d) {
    const spray = s.tool === "shower";
    const onBody =
      (x / 0.768) ** 2 + ((y - 1.1) / 0.612) ** 2 < 1 ||
      (x / 0.629) ** 2 + ((y - 0.55) / 0.433) ** 2 < 1 ||
      (Math.abs(x) < 0.243 && y > 1.52 && y < 2.1);
    if (!onBody && !spray) return;
    let total = 0,
      removed = 0;
    for (const c of cells) {
      const dx = x - c.x,
        dy = y - c.y;
      const dist = Math.hypot(dx, dy * (spray ? 0.83 : 1));
      const w = clamp((brushSize[s.tool] + c.r * 0.4 - dist) / 0.21);
      if (w > 0) {
        if (spray) {
          const was = c.amount;
          c.amount = Math.max(0, was - w * d);
          if (c.amount < 0.075) c.amount = 0;
          removed += was - c.amount;
          if (was > 0.125 && c.amount === 0) c.wet = 1;
        } else c.amount = Math.min(1, c.amount + d * w);
      }
      total += c.amount;
    }
    if (onBody || removed > 0.001) {
      s.contact = 0.21;
      if (spray && y > 0.87 && Math.abs(x) < 0.68) s.face = 0.34;
    }
    if (!spray) {
      if (total > 0) s.strokes += d;
      s.peak = Math.max(s.peak, total);
      // Cả diện tích và số lượt chà đều có ích, không phải tìm một điểm rất nhỏ.
      s.soap = clamp((s.peak + Math.min(14, 1.55 * s.strokes)) / enough);
      s.ready = s.soap >= 1;
    }
    // Những bóng nhỏ cuối cùng trôi đi cùng nước.
    if (spray && removed > 0 && total < Math.min(0.85, s.peak * 0.095)) {
      for (const c of cells) c.amount = 0;
      total = 0;
    }
    s.total = total;
    if (!spray && total > 0) {
      s.rinsed = 0;
      s.rinseStart = total;
    }
    if (spray && s.rinseStart > 0) s.rinsed = clamp(1 - total / s.rinseStart);
    if (spray && !total && !s.ready && s.peak > 0) {
      s.rinsed = 0;
      s.peak = 0;
      s.rinseStart = 0;
      s.strokes = 0;
      s.soap = 0;
    }
    if (spray && s.ready && !total && !s.done) {
      s.done = true;
      s.finished = s.time;
      s.holding = false;
    }
  }
  function begin(tool, x, y) {
    if (s.done && tool === "soap") reset();
    if (s.done) return;
    s.tool = tool;
    s.x = x;
    s.y = y;
    s.holding = true;

    s.contact = 0;
    s.face = 0;
    apply(x, y, tool === "soap" ? 0.32 : 0.94);
  }
  function move(x, y) {
    if (!s.holding) return;
    const dx = x - s.x,
      dy = y - s.y,
      len = Math.hypot(dx, dy);
    if (len < 0.0001) return;
    const n = Math.min(72, Math.ceil(len / 0.045));
    const force = Math.min(0.05, len / n) * (s.tool === "soap" ? 2.03 : 4.68);
    for (let i = 1; i <= n && !s.done; i++)
      apply(s.x + (dx * i) / n, s.y + (dy * i) / n, force);
    s.x = x;
    s.y = y;
    if (Math.abs(dx) > 0.002) s.direction = Math.sign(dx);
  }
  function update(dt, reduced) {
    s.time += dt;
    s.contact = Math.max(0, s.contact - dt);
    s.face = Math.max(0, s.face - dt);
    s.direction *= Math.exp(-dt * 10);
    if (s.holding && s.tool === "shower") apply(s.x, s.y, dt * 4.8);
    const k = reduced ? 1 : 1 - Math.exp(-dt * 17);
    s.water += ((s.holding && s.tool === "shower" ? 1 : 0) - s.water) * k;
    s.scrub += ((s.contact > 0 && s.tool === "soap" ? 1 : 0) - s.scrub) * k;
    for (const c of cells) {
      c.size += (Math.sqrt(c.amount) - c.size) * k;
      c.wet = Math.max(0, c.wet - dt * 1.65);
    }
  }
  function end() {
    s.holding = false;
  }
  return { state: s, reset, begin, move, update, end };
}
