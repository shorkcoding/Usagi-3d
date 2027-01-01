import { group, paint, badge } from "./art.js";
import { rings, puff, patch, seam } from "../character/wardrobe/tailoring.js";
export function bedding(scene) {
  const root = group(scene),
    bed = group(root),
    covers = group(root),
    gold = paint("#ffe18d", "#ffaf75"),
    cream = paint("#fff7e6", "#ffe9ba");
  root.visible = false;
  puff(bed, "#806281", 0, -0.87, -1.37, 1.345, 0.159, 0.13, 0);
  const mattress = [
    [-1.28, -0.88],
    [-1.33, -0.774],
    [-1.225, -0.614],
    [-0.81, -0.55],
    [0.88, -0.57],
    [1.23, -0.63],
    [1.32, -0.79],
    [1.28, -0.91],
    [0.68, -0.97],
    [-0.8, -0.961],
  ];
  patch(bed, "#ce96af", mattress, 0, 0, -1.24, 0.41, 0.021, 0.046);
  patch(
    bed,
    "#ffe3df",
    mattress.map(([x, y]) => [x, y * 0.62 - 0.191]),
    0,
    0,
    -0.89,
    0.16,
    0.018,
    0.044,
  );
  // Gối phồng dưới đầu.
  const pillow = group(bed, -0.65, -0.49, -0.36);
  pillow.rotation.z = -0.13;
  patch(
    pillow,
    "#fffcf7",
    [
      [-0.64, 0.21],
      [-0.35, 0.178],
      [-0.13, 0.235],
      [0.41, 0.174],
      [0.62, 0.195],
      [0.566, -0.035],
      [0.638, -0.217],
      [0.304, -0.207],
      [0.06, -0.255],
      [-0.33, -0.204],
      [-0.62, -0.226],
      [-0.568, -0.01],
    ],
    0,
    0,
    -0.19,
    0.28,
    0.018,
    0.058,
  );
  seam(
    pillow,
    [
      [-0.66, -0.057, 0.165],
      [-0.39, -0.113, 0.165],
      [0.13, -0.149, 0.165],
      [0.653, -0.086, 0.165],
    ],
    0.013,
    "#efb5bd",
  );
  badge(pillow, true, gold, -0.51, 0.066, 0.172, 0.061, 0.17);
  const snuggle = group(covers);
  rings(
    snuggle,
    "#9294e7",
    [
      [-1.086, 0.35, 0.18],
      [-1.059, 0.58, 0.41],
      [-0.986, 0.646, 0.478],
      [-0.55, 0.61, 0.606],
      [-0.29, 0.658, 0.683],
      [-0.245, 0.621, 0.626],
    ],
    0.02,
  );
  rings(
    snuggle,
    "#e2d8ff",
    [
      [-0.48, 0.632, 0.657],
      [-0.456, 0.69, 0.7],
      [-0.33, 0.724, 0.735],
      [-0.29, 0.7, 0.728],
      [-0.265, 0.63, 0.69],
    ],
    0.019,
  );
  for (const [x, y, z, r] of [
    [0, -0.69, 0.634, 0.118],
    [0.338, -0.858, 0.482, 0.06],
    [-0.362, -0.603, 0.537, 0.069],
    [-0.17, -0.924, 0.535, 0.056],
    [0.46, -0.574, 0.452, 0.04],
  ]) {
    const mark = badge(snuggle, true, x ? cream : gold, x, y, z, r, 0.22 + x);
    mark.rotation.y = x * 1.1;
  }
  const wrap = group(covers);
  wrap.rotation.z = -Math.PI / 2;
  // Vành chăn ôm phần dưới, nhô theo nhịp thở.
  rings(
    wrap,
    "#9294e7",
    [
      [0.295, 0.558, 0.515, 0.046],
      [0.36, 0.68, 0.672, 0.046],
      [0.5, 0.713, 0.72, 0.055],
      [0.74, 0.686, 0.686, 0.079],
      [1, 0.61, 0.606, 0.15],
      [1.147, 0.503, 0.49, 0.242],
      [1.222, 0.33, 0.306, 0.409],
      [1.231, 0.235, 0.169, 0.504],
    ],
    0.019,
  );
  rings(
    wrap,
    "#e2d8ff",
    [
      [0.227, 0.603, 0.582, 0.04],
      [0.247, 0.69, 0.675, 0.046],
      [0.302, 0.734, 0.748, 0.046],
      [0.394, 0.74, 0.75, 0.048],
      [0.429, 0.707, 0.738, 0.056],
    ],
    0.017,
  );
  const stitch = [
    [0.551, -0.525, 0.251],
    [0.551, -0.323, 0.57],
    [0.551, -0.042, 0.727],
    [0.551, 0.245, 0.703],
    [0.551, 0.546, 0.522],
    [0.551, 0.717, 0.282],
  ];
  seam(
    wrap,
    stitch.map(([y, x, z]) => [x, y - 0.081, z]),
    0.009,
    "#d4cafa",
  );
  for (const [x, y, z, r, t] of [
    [-0.27, 0.67, 0.66, 0.091, 0.11],
    [0.111, 0.87, 0.695, 0.105, 0.5],
    [0.458, 0.607, 0.625, 0.072, -0.11],
    [0.497, 1.056, 0.52, 0.077, 0.5],
    [-0.119, 1.045, 0.579, 0.051, 0.55],
    [0.076, 0.572, 0.739, 0.041, -0.15],
  ]) {
    const mark = badge(wrap, true, t > 0.4 ? gold : cream, x, y, z, r, t);
    mark.rotation.y = 0.91 * x;
    mark.rotation.x = -0.4 * (y - 0.58);
  }
  // Đường viền chạy dọc nếp gập trước bụng, tách hai lớp vải khi nhìn chính diện.
  for (const [mesh, points] of [
    [
      wrap,
      [
        [-0.61, 0.239, 0.31],
        [-0.47, 0.225, 0.54],
        [-0.1, 0.222, 0.69],
        [0.31, 0.223, 0.65],
        [0.54, 0.228, 0.48],
        [0.68, 0.25, 0.3],
      ],
    ],
    [
      snuggle,
      [
        [-0.67, -0.277, 0.31],
        [-0.51, -0.269, 0.52],
        [0, -0.262, 0.711],
        [0.51, -0.269, 0.52],
        [0.67, -0.277, 0.31],
      ],
    ],
  ])
    seam(mesh, points, 0.012, "#52364a");
  return (s) => {
    root.visible = !!s;
    if (!s) return;
    const { x, y, k, lie, snore } = s.frame;
    root.position.set(x, y, 0);
    root.scale.setScalar(k);
    bed.scale.set(0.62 + 0.38 * lie, 0.83 + 0.17 * lie, 1);
    bed.position.y = -0.34 * (1 - lie);
    pillow.scale.set(lie + 0.001, 1.26 * lie + 0.001, 1);
    pillow.position.y = -0.435;

    const lying = lie > 0.5;
    wrap.visible = lying;
    snuggle.visible = !lying;
    const amount = s.tuck * Math.pow(Math.abs(2 * lie - 1), 0.61);
    covers.visible = amount > 0.115;
    covers.rotation.z = lying ? (lie - 1) * Math.PI * 0.42 : lie * 0.65;
    covers.position.set(
      (0.023 + 1.17 * (1 - amount)) * lie,
      -1.03 * (1 - amount) * (1 - lie),
      0.32,
    );
    covers.scale.set(
      Math.max(0.001, amount * (1 - 0.042 * lie)),
      Math.max(0.001, Math.sqrt(amount) * (0.998 + 0.018 * snore)),
      Math.max(0.04, amount),
    );
  };
}
