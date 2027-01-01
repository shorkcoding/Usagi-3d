import { group, patch, puff, seam } from "../character/wardrobe/tailoring.js";
import { step } from "../character/meal-styles.js";
// Khăn bông gấp trên đầu khi bé vừa rũ nước xong.
export function foldedTowel(parent) {
  const g = group(parent, 0, 1.105, 0.606);
  g.name = "BathTowel";
  g.rotation.z = -0.074;
  const fold = [
    [-0.216, -0.032],
    [-0.21, 0.012],
    [-0.12, 0.043],
    [0.074, 0.052],
    [0.18, 0.031],
    [0.21, 0],
    [0.225, -0.046],
    [0.028, -0.023],
    [-0.07, -0.027],
  ];
  patch(g, "#e4f9ff", fold, 0, -0.012, 0, 0.12, 0.014, 0.014);
  patch(g, "#fffefa", fold, -0.005, 0.034, 0.011, 0.088, 0.011, 0.011).scale.x =
    0.91;
  seam(
    g,
    [
      [-0.16, 0.006, 0.08],
      [-0.105, 0.013, 0.081],
      [0.006, 0.021, 0.081],
      [0.13, 0.014, 0.081],
      [0.188, 0.003, 0.081],
    ],
    0.007,
    "#85cfe4",
  );
  for (let i = 0; i < 5; i++)
    puff(
      g,
      "#ff8e9e",
      0.106 + 0.029 * Math.sin(1.257 * i),
      0.013 + 0.029 * Math.cos(1.257 * i),
      0.086,
      0.02,
      0.02,
      0.013,
      0,
    );
  puff(g, "#ffdb69", 0.106, 0.013, 0.1, 0.017, 0.017, 0.012, 0);
  return (s, reduced) => {
    const age = s.time - s.finished;
    g.visible = s.done && (reduced || age > 0.884);
    if (!g.visible) return;
    const t = reduced ? 1 : step(0.884, 1.22, age);
    g.position.y = 1.121 + 0.178 * (1 - t);
    g.scale.setScalar(Math.max(0.001, t + 0.204 * Math.sin(t * Math.PI)));
  };
}
