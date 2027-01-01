import { palette } from "./palette.js";
// Cửa sổ đổi vị trí theo khung dọc để mặt trăng không nằm sau tai.
export function bedroom(c, W, H, F, U, dark) {
  const { oval, pill, path, grad, star, glow, random } = palette(c);
  const s = Math.min(H / 740, W / 484),
    w = W / s,
    h = H / s,
    edge = (F - 0.55 * U) / s;
  c.save();
  c.scale(s, s);
  const ink = dark ? "#43355d" : "#845573",
    wood = dark ? "#836381" : "#dea080",
    rim = dark ? "#ae8ba4" : "#ffd39a";
  pill(
    0,
    0,
    w,
    edge,
    0,
    dark
      ? grad(0, edge, "#514574", "#786499", "#ad89ad")
      : grad(0, edge, "#f6bdad", "#ffe3ca", "#ffeac2"),
  );
  for (let x = ((w * 0.5) % 56) - 56, i = 0; x < w + 50; x += 56, i++) {
    pill(x, 0, 24, edge, 0, "#fff8ff0e");
    for (let y = 44 + (i % 2) * 54; y < edge - 35; y += 108)
      star(x + 12, y, 6, "#fff1ed43", null, 0, 0, 4);
  }
  pill(
    0,
    edge,
    w,
    h - edge,
    0,
    dark
      ? grad(edge, h, "#966e85", "#b88799", "#86729e")
      : grad(edge, h, "#e5a581", "#ffd096", "#ffc5ab"),
  );
  for (let y = edge + 4, d = 38, i = 0; y < h; y += d, d *= 1.21, i++) {
    pill(0, y, w, 2, 1, "#5d334833");
    pill(0, y + 2, w, 2, 1, "#ffeeeb3d");
    for (
      let x = w / 2 - (i % 2 ? 150 : 22) - 320 * Math.ceil(w / 640);
      x < w;
      x += 320
    ) {
      pill(x, y, 2, d * 1.21, 1, "#63345433");
      pill(x + 28, y + d * 0.55, 38 + random() * 48, 3, 1, "#69435718");
    }
  }
  pill(-5, edge - 22, w + 10, 28, 3, wood, ink, 3);
  pill(-5, edge - 20, w + 10, 5, 2, rim);
  const narrow = w < 850;
  c.save();
  c.translate(
    narrow ? w * 0.23 : Math.max(w * 0.238, w * 0.5 - 490),
    narrow ? Math.min(edge * 0.46, 207) : edge * 0.46,
  );
  const k = Math.min(narrow ? 0.81 : 1.14, edge / 345);
  c.scale(k, k);
  glow(0, 0, 248, "#c4caff89");
  pill(-141, -119, 282, 243, 29, wood, ink, 5);
  pill(-133, -111, 266, 227, 21, rim);
  pill(
    -123,
    -101,
    246,
    206,
    16,
    grad(-104, 105, "#35346d", "#6665ab", "#aaa9f4"),
    ink,
    4,
  );
  for (let i = 0; i < 43; i++) {
    const x = random() * 226 - 113,
      y = random() * 180 - 90;
    if (i % 4 === 0) star(x, y, 4 + 3 * random(), "#fff5b8", null, 0, 0, 4);
    else oval(x, y, 1.6, 1.6, "#fff7d1");
  }
  glow(-51, -54, 72, "#ffd57594");
  path(
    "M-46 -82 C-96 -73 -77 -3 -31 -26 Q-23 -30 -21 -39 C-54 -26 -70 -66 -46 -82Z",
    "#ffe694",
    "#fff7c2",
    3,
  );
  path(
    "M-121 65 Q-86 67 -77 39 Q-49 36 -44 58 Q12 43 38 78 Q60 53 78 62 Q100 40 121 52 V90 Q118 102 108 102 H-110 Q-121 100 -121 90Z",
    "#aca5ee",
  );
  pill(-6, -105, 12, 214, 1, wood, ink, 3);
  pill(-124, 1, 248, 11, 2, wood, ink, 3);
  pill(-157, 112, 314, 20, 8, rim, ink, 4);
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    path(
      "M86 -122 Q86 -49 128 17 Q100 76 103 126 Q123 120 133 136 Q153 125 174 129 L163 -121Z",
      dark ? "#a491d6" : "#ffaaa8",
      ink,
      4,
    );
    path(
      "M117 -111 Q117 -43 138 8 M146 36 L147 108 M129 51 L123 106",
      null,
      "#ffffff50",
      6,
    );
    pill(119, 11, 53, 19, 9, "#ffca76", ink, 3);
    star(125, 20, 16, "#ffe093", ink, 3);
    c.restore();
  }
  pill(-180, -135, 360, 15, 8, rim, ink, 4);
  c.restore();
  const span = Math.min(510, w * 0.62),
    y0 = Math.min(edge * 0.16, 79),
    d = 52;
  for (let i = 0; i < Math.ceil(w / span); i++) {
    const x = w - span * (i + 1),
      length = Math.floor(span / 51);
    c.beginPath();
    c.moveTo(x, y0);
    c.quadraticCurveTo(x + span * 0.5, y0 + 2 * d, x + span, y0);
    c.strokeStyle = ink;
    c.lineWidth = 3;
    c.stroke();
    for (let j = 0; j < length; j++) {
      const f = (j + 0.5) / length,
        u = x + span * f,
        y = y0 + 4 * f * (1 - f) * d;
      pill(u - 1.5, y, 3, 13, 2, ink);
      glow(u, y + 15, 31, dark ? "#fff3818a" : "#fff9cba1");
      if ((i + j) % 2) star(u, y + 20, 12, "#ffe299", ink, 2, 0.18);
      else oval(u, y + 14, 7, 9, "#fff6b3", ink, 2);
    }
  }
  // Tủ thấp, đèn ngủ và sách.
  c.save();
  c.translate(narrow ? w - 53 : Math.min(w * 0.79, w * 0.5 + 460), edge + 32);
  const a = Math.min(narrow ? 0.69 : 1.06, edge / 364);
  c.scale(a, a);
  oval(0, -3, 146, 20, "#4c2b542e");
  for (const x of [-74, 74]) pill(x - 11, -42, 23, 43, 10, wood, ink, 4);
  pill(-104, -144, 208, 122, 17, wood, ink, 4);
  for (const y of [-130, -80]) {
    pill(-92, y, 184, 46, 11, rim, ink, 3);
    oval(0, y + 23, 8, 8, "#ffdb77", ink, 3);
  }
  pill(-114, -156, 228, 21, 10, rim, ink, 4);
  for (let i = 0; i < 3; i++) {
    pill(
      0 - i * 3,
      -175 - i * 18,
      89,
      19,
      6,
      ["#8ba0bb", "#df819a", "#88bcae"][i],
      ink,
      3,
    );
    pill(11 - i * 3, -169 - i * 18, 72, 6, 3, "#fff1d3");
  }
  glow(-57, -241, 150, dark ? "#ffcd6b55" : "#fff2a8fd");
  pill(-63, -244, 14, 80, 6, wood, ink, 3);
  pill(-94, -170, 75, 15, 7, wood, ink, 3);
  path(
    "M-93 -293 Q-57 -304 -21 -293 L1 -220 Q-54 -205 -116 -220Z",
    dark ? "#f7b285" : "#fff4b7",
    ink,
    4,
  );
  star(-57, -252, 19, "#ffda77", ink, 2);
  c.restore();
  const rx = Math.min(0.57 * w, (1.84 * U) / s),
    y = F / s;
  for (const [q, color] of [
    [1, "#56395b44"],
    [0.98, ink],
    [0.968, dark ? "#987eac" : "#dd92a0"],
    [0.91, dark ? "#cec0e2" : "#ffdfbe"],
    [0.894, dark ? "#a991bd" : "#f9b7b2"],
  ])
    oval(w / 2, y, rx * q, rx * 0.21 * q, color);
  for (let i = 0; i < 24; i++) {
    const t = (i * Math.PI) / 12;
    star(
      w / 2 + 0.835 * rx * Math.cos(t),
      y + 0.163 * rx * Math.sin(t),
      rx * 0.017,
      "#fff4cd",
      null,
      0,
      t,
      4,
    );
  }
  c.restore();
}
