// Các nét vẽ trang trí dùng tọa độ CSS, độc lập với mật độ điểm ảnh.
export function palette(c) {
  function fill(color, line, w) {
    if (color) {
      c.fillStyle = color;
      c.fill();
    }
    if (line) {
      c.strokeStyle = line;
      c.lineWidth = w;
      c.stroke();
    }
  }
  function oval(x, y, r, h, color, line, w = 1, rotation = 0) {
    c.beginPath();
    c.ellipse(x, y, r, h, rotation, 0, Math.PI * 2);
    fill(color, line, w);
  }
  function pill(x, y, w, h, r, color, line, t = 1) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    fill(color, line, t);
  }
  function path(commands, color, line, w = 1) {
    const p = new Path2D(commands);
    if (color) {
      c.fillStyle = color;
      c.fill(p);
    }
    if (line) {
      c.strokeStyle = line;
      c.lineWidth = w;
      c.stroke(p);
    }
  }
  function grad(y1, y2, ...colors) {
    const g = c.createLinearGradient(0, y1, 0, y2);
    colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s));
    return g;
  }
  function glow(x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    oval(x, y, r, r, g);
  }
  function star(x, y, r, color, line, w = 1, angle = 0, points = 5) {
    c.beginPath();
    for (let i = 0; i < 2 * points; i++) {
      const a = (Math.PI * i) / points + angle,
        b = r * (i % 2 ? (points === 4 ? 0.31 : 0.56) : 1);
      c.lineTo(x + Math.sin(a) * b, y - Math.cos(a) * b);
    }
    c.closePath();
    fill(color, line, w);
  }
  let state = 47;
  const random = () =>
    (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  c.lineJoin = c.lineCap = "round";
  return { oval, pill, path, grad, star, glow, random };
}
