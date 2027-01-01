import {
  CanvasTexture,
  SRGBColorSpace,
  LinearFilter,
} from "../../vendor/three.js";
import { pictures } from "../config/scenery.js";
import { assetBytes } from "../assets.js";
import { meadow } from "./meadow.js";
import { palette } from "./palette.js";
import { bedroom } from "./bedroom.js";

const art = {};
let loading;
export function prepareScenes() {
  return (loading ??= Promise.all(
    pictures.map(async (file) => {
      const name = file.split("/")[1].split(".")[0];
      const url = URL.createObjectURL(
        new Blob([await assetBytes(file)], { type: "image/webp" }),
      );
      try {
        const image = new Image();
        image.src = url;
        await image.decode();
        art[name] = image;
      } finally {
        URL.revokeObjectURL(url);
      }
    }),
  ).catch((error) => {
    loading = null;
    throw error;
  }));
}
export function scenery(id, dark, w, h, floor, unit, dpr) {
  if (!art.sky && id !== "room") id = "meadow";
  if (id === "meadow" && !dark) return meadow(w, h, floor, unit, dpr);
  const canvas = document.createElement("canvas");
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const c = canvas.getContext("2d");
  c.scale(dpr, dpr);
  const { oval, pill, star, random, grad, glow, path } = palette(c);
  const full = (img, y, b, x = 0.5) => {
    const a = Math.max(w, (b * img.width) / img.height);
    c.drawImage(img, (w - a) * x, y, a, b);
  };
  // Trộn rìa mây để không lộ đường ghép ngang.
  const sky = (y, end) => {
    const band = document.createElement("canvas");
    band.width = canvas.width;
    band.height = Math.ceil(end * dpr);
    const g = band.getContext("2d");
    g.scale(dpr, dpr);
    const width = Math.max(w, end * 1.855);
    g.drawImage(art.sky, (w - width) * 0.28, 0, width, end);
    g.globalCompositeOperation = "destination-in";
    const fade = g.createLinearGradient(0, y, 0, end);
    fade.addColorStop(0, "white");
    fade.addColorStop(1, "#ffffff00");
    g.fillStyle = fade;
    g.fillRect(0, 0, w, end);
    c.drawImage(band, 0, 0, w, end);
  };
  if (id === "room") bedroom(c, w, h, floor, unit, dark);
  else {
    if (id === "meadow") {
      const m = meadow(w, h, floor, unit, dpr);
      c.drawImage(m.image, 0, 0, w, h);
      m.dispose();
    } else if (id === "pond" || id === "sakura") {
      const bottom = floor + 0.16 * h,
        top = bottom - Math.min(bottom, h * 0.86);

      full(art.grassland, top, bottom - top, 0.4);
      pill(
        0,
        top,
        w,
        h * 0.38,
        0,
        grad(top, top + h * 0.38, "#caedff", "#bee7ff00"),
      );
      pill(
        0,
        bottom - 0.08 * h,
        w,
        h - bottom + 0.09 * h,
        0,
        grad(
          bottom - 0.08 * h,
          bottom + 0.04 * h,
          "#81b74f00",
          "#79ab50",
          "#608f4f",
        ),
      );
      sky(top + 0.07 * h, 0.415 * h);
      if (id === "sakura") {
        pill(0, 0, w, h, 0, grad(0, h, "#ff9cb397", "#ffe0b630", "#ffb5bb57"));
        for (const sign of [-1, 1]) {
          c.save();
          c.translate(sign === 1 ? 0 : w, 0);
          c.scale(sign * unit, unit);
          const t = (floor - 0.27 * unit) / unit;
          c.translate(0, t);
          path(
            "M-.22 0 Q.17 -.1 .095 -.61 L-.03 -1.32 L.07 -1.36 L.225 -.86 Q.63 -1.07 .67 -1.37 L.75 -1.34 Q.71 -.98 .32 -.71 Q.23 -.16 .55 0 Q.16 -.06 -.22 0Z",
            "#8b6276",
            "#6d5267",
            0.015,
          );
          for (let i = 0; i < 145; i++) {
            const x = random() * 1.18 - 0.15,
              y = -1.15 - 0.67 * random() - 0.33 * x;
            oval(
              x,
              y,
              0.083 + random() * 0.18,
              0.09 + random() * 0.14,
              i < 45 ? "#e79eb6" : i < 95 ? "#f8b3bf" : "#ffccd3",
            );
          }
          for (let i = 0; i < 140; i++) {
            const x = 1.19 * random(),
              y = -1.04 - 0.76 * random() - 0.31 * x;
            oval(
              x,
              y,
              0.012 + random() * 0.024,
              0.014,
              i % 2 ? "#fff0e9" : "#ffede299",
              null,
              0,
              random() * 3,
            );
          }
          c.restore();
        }
        for (let i = 0; i < 49; i++)
          oval(
            w * random(),
            h * random(),
            unit * (0.012 + 0.02 * random()),
            unit * 0.013,
            i % 2 ? "#fff1f6db" : "#ffb7ce",
            null,
            0,
            random() * Math.PI,
          );
      }
    } else if (id === "beach") {
      const bank = floor - 0.32 * unit;
      full(art.bay, 0.16 * h, bank - 0.16 * h + 0.094 * h);
      pill(
        0,
        0.16 * h,
        w,
        0.1 * h,
        0,
        grad(0.16 * h, 0.26 * h, "#d9f2ff", "#e8f8ff00"),
      );
      sky(0.161 * h, 0.265 * h);
      for (let i = 0; i < 47; i++)
        star(
          random() * w,
          bank - random() * 0.18 * h,
          0.01 * unit + random() * 0.019 * unit,
          "#fff8d5c5",
          null,
          0,
          0.16,
          4,
        );
      for (const [delta, tint] of [
        [-0.047, "#a3f8f4a0"],
        [-0.014, "#f0ffff"],
        [0.002, "#ffd396"],
        [0.028, grad(bank, h, "#fff0bc", "#ffe7b5", "#ffc68c")],
      ]) {
        c.beginPath();
        c.moveTo(-1, h);
        for (let i = 0; i <= 140; i++)
          c.lineTo(
            (w * i) / 140,
            bank +
              (delta + 0.023 * Math.sin(i * 0.13) + 0.008 * Math.cos(i * 0.4)) *
                h,
          );
        c.lineTo(w + 2, h);
        c.fillStyle = tint;
        c.fill();
      }
      const a = Math.max(w, h * 1.46),
        p = art.palms;
      for (let i = 0; i < 2; i++) {
        const dw = a * 0.16;
        c.drawImage(
          p,
          i * (p.width * 0.84),
          0,
          p.width * 0.16,
          p.height,
          i * (w - dw) + (i ? 1 : -1) * Math.max(0, (dw - w * 0.16) * 0.78),
          bank - a * 0.449,
          dw,
          a * 0.47,
        );
      }
      for (let i = 0; i < 120; i++)
        oval(
          w * random(),
          bank + 0.067 * h + (h - bank) * random(),
          unit * 0.009,
          unit * 0.005,
          i % 2 ? "#fffcde" : "#ecaa6a87",
        );
      for (const [x, y, r] of [
        [0.13, 0.09, 0.066],
        [0.84, 0.21, 0.089],
        [0.92, 0.036, 0.053],
      ]) {
        star(
          x * w,
          floor + y * unit,
          unit * r,
          "#ff9787",
          "#ce6e5d",
          0.008 * unit,
          x * 3,
        );
        star(
          x * w,
          floor + y * unit,
          unit * r * 0.63,
          "#ffbe99",
          null,
          0,
          x * 3,
        );
      }
    } else {
      full(art.island, 0, floor + 0.09 * h, 0.49);
      pill(
        0,
        0,
        w,
        floor,
        0,
        grad(0, floor, "#89c9ff26", "#def3ff11", "#fff0f999"),
      );
      for (let j = 0; j < 3; j++) {
        const y = floor + (0.22 * j - 0.11) * unit,
          r = unit * 0.34,
          clr = ["#f7fdff", "#d8e8ff", "#b9d4fa"][j];
        for (let x = 0; x <= w + r; x += 0.32 * unit)
          oval(x, y, r, r * (0.4 + random() * 0.46), clr);
        pill(0, y, w, h, 0, clr);
      }
    }
    if (dark) {
      pill(0, 0, w, h, 0, grad(0, h, "#171443cc", "#4435759e", "#211f53a8"));
      glow(w * 0.5, floor - 0.85 * unit, unit * 1.75, "#ffe3b947");
      for (let i = 0; i < 64; i++) {
        const x = random() * w,
          y = random() * floor * 0.77,
          r = (0.006 + 0.022 * random()) * unit;
        if (i % 4 === 0) {
          glow(x, y, r * 4, "#ffe3887b");
          star(x, y, r, "#fff4ae", null, 0, 0, 4);
        } else oval(x, y, r * 0.39, r * 0.39, "#fffae6bf");
      }
    }
  }
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.minFilter = LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}
