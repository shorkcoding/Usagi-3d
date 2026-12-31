import {
  group,
  puff,
  rings,
  patch,
  tab,
  seam,
  bow,
  stripe,
  markRabbit,
  ink,
  milk,
  butter,
  red,
  gold,
  leaf,
  navy,
  black,
} from "./tailoring.js";
const tan = "#ecc789",
  cream = "#fff4ee",
  blue = "#5479bf";
function matsuri(g, surface, hands) {
  // Dây quấn đầu, từng đốt bện vòng sát theo mái đầu.
  const coil = group(g, 0, 1.09, 0);
  for (let j = 0; j < 17; j++) {
    const a = (j * 2 * Math.PI) / 17;
    const knot = group(
      coil,
      0.352 * Math.sin(a),
      0.052 * Math.cos(a),
      0.293 * Math.cos(a),
    );
    knot.rotation.y = a;
    puff(knot, milk, 0, 0, 0, 0.093, 0.05, 0.064, 0.013, 0.48);
  }
  const end = group(g, 0.352, 1.113, 0.116);
  puff(end, milk, 0.035, 0.053, 0, 0.043, 0.099, 0.032, 0.014, -0.26);
  puff(end, milk, 0.111, -0.002, -0.02, 0.037, 0.085, 0.026, 0.014, -1.12);
  puff(end, milk, 0, 0, 0, 0.054, 0.051, 0.035, 0.012);
  // Vải xếp nếp và thắt lưng vuông.
  rings(
    g,
    tan,
    [
      [-0.33, 0.392, 0.199],
      [-0.305, 0.48, 0.292],
      [-0.245, 0.53, 0.371],
      [-0.17, 0.536, 0.415],
      [-0.06, 0.512, 0.462],
    ],
    0.015,
    (v, a, i) => {
      if (i < 3) v[1] -= 0.054 * Math.sin(a) ** 2;
    },
  );
  for (const s of [-1, 1]) {
    seam(
      g,
      [
        [s * 0.069, -0.113, 0.449],
        [s * 0.178, -0.175, 0.403],
        [s * 0.309, -0.188, 0.332],
        [s * 0.435, -0.17, 0.248],
      ],
      0.009,
    );
    seam(
      g,
      [
        [s * 0.121, -0.192, 0.398],
        [s * 0.238, -0.254, 0.32],
        [s * 0.369, -0.274, 0.22],
      ],
      0.008,
    );
  }
  stripe(g, -0.016, 0.526, 0.472, 0.079, black, 0.01);
  tab(g, tan, 0, -0.002, 0.49, 0.069, 0.069, 0.036, 0.014);
  const sash = [
    [-0.505, 0.157],
    [-0.286, 0.122],
    [0, 0.096],
    [0.254, 0.127],
    [0.498, 0.157],
  ];
  seam(
    g,
    sash.map(([x, y]) => [x, y, surface(x, y) + 0.03]),
    0.013,
    milk,
    0.008,
  );
  // Gậy lễ hội và bàn tay nắm gậy cùng quay quanh cổ tay trái.
  const staff = group(hands, -0.735, 0.097, 0.184);
  const pole = group(staff);
  pole.rotation.z = 0.074;
  stripe(pole, 0.35, 0.038, 0.038, 1.36, tan, 0.013);
  for (const s of [-1, 1])
    seam(
      pole,
      [
        [s * 0.038, -0.3, 0.006],
        [s * 0.038, 0.4, 0.006],
        [s * 0.038, 0.894, 0.006],
      ],
      0.009,
    );
  stripe(pole, -0.286, 0.041, 0.041, 0.105, black, 0.011);
  puff(pole, milk, 0, 1.157, 0, 0.152, 0.152, 0.131, 0.017);
  markRabbit(pole, 0, 1.134, 0.127, 1.28, black);
  puff(pole, gold, 0, 1.353, 0, 0.062, 0.062, 0.057, 0.013);
  for (let j = -2; j <= 2; j++) {
    const x = j * 0.087;
    seam(
      pole,
      [
        [0.022 * j, 1.026, 0.003],
        [x * 0.48, 0.911, 0],
        [x, 0.763, 0.007],
        [x * 1.19 - 0.038, 0.676, 0.021],
      ],
      0.032,
      milk,
      0.012,
    );
  }
  stripe(pole, 1.012, 0.092, 0.091, 0.052, milk, 0.014);
  puff(staff, butter, 0.015, 0, 0.047, 0.069, 0.068, 0.056, 0.014);
  return staff;
}
function moon(g, surface, hands) {
  for (const s of [-1, 1]) {
    const lapel = group(g, s * 0.352, -0.07, 0.363);
    lapel.rotation.y = s * 0.69;
    tab(lapel, gold, 0, 0, 0, 0.133, 0.201, 0.085, 0.014).rotation.z =
      0.084 * s;
    tab(
      lapel,
      navy,
      0.008 * s,
      0.013,
      0.047,
      0.102,
      0.167,
      0.034,
      0.01,
    ).rotation.z = 0.084 * s;
    puff(lapel, "#ffda81", s * 0.002, 0.048, 0.081, 0.053, 0.053, 0.008, 0);
  }
  bow(g, 0, -0.05, 0.51, red, 0.84);
  const handle = group(hands, 0, 0.095, 0.603);
  const wood = group(handle);
  wood.rotation.z = -0.08;
  tab(wood, "#f4cf94", -0.106, 0, 0, 0.843, 0.041, 0.07, 0.014);
  for (let s of [-1, 1]) {
    puff(wood, milk, s * 0.379, 0, 0.053, 0.079, 0.075, 0.07, 0.016);
  }
  // Từng tay áo nối với cán chày qua vai, không vẽ chồng lên mặt.
  for (let s of [-1, 1]) {
    seam(
      hands,
      [
        [s * 0.478, 0.083, 0.152],
        [s * 0.51, 0.082, 0.284],
        [s * 0.453, 0.081, 0.473],
        [s * 0.376, 0.098 - s * 0.03, 0.603],
      ],
      0.071,
      navy,
      0.015,
    );
    puff(hands, gold, s * 0.445, 0.08, 0.483, 0.079, 0.082, 0.07, 0.012);
  }
  const mallet = group(wood, -0.779, 0, 0);
  mallet.rotation.z = -0.04;
  rings(
    mallet,
    "#f7ce8b",
    [
      [-0.342, 0.114, 0.129],
      [-0.332, 0.145, 0.157],
      [-0.313, 0.154, 0.164],
      [0.314, 0.154, 0.164],
      [0.337, 0.149, 0.16],
      [0.344, 0.116, 0.131],
    ],
    0.018,
  );
  for (let i of [-1, 1])
    seam(
      mallet,
      [
        [0.047 * i, 0.329 * i, 0.156],
        [0.036 * i, 0.266 * i, 0.159],
        [0.046 * i, 0.216 * i, 0.157],
      ],
      0.006,
      "#995e35",
    );
  stripe(mallet, 0, 0.164, 0.175, 0.071, navy, 0.009);
  const rosette = group(mallet, 0.108, 0, 0.167);
  for (const s of [-1, 1]) {
    puff(
      rosette,
      blue,
      0.031,
      0.099 * s,
      0,
      0.059,
      0.119,
      0.034,
      0.012,
      -s * 0.36,
    );
    puff(rosette, "#fcd088", 0.026, s * 0.115, 0.033, 0.023, 0.033, 0.006, 0);
  }
  puff(rosette, milk, 0, 0, 0.025, 0.088, 0.085, 0.048, 0.013);
  return handle;
}
function tempura(g) {
  const bloom = group(g, -0.414, 1.225, 0.237);
  bloom.rotation.z = 0.348;
  seam(
    bloom,
    [
      [0.002, -0.18, 0],
      [0, -0.097, 0],
      [0.006, 0, 0.012],
    ],
    0.014,
    gold,
    0.008,
  );
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3;
    puff(
      bloom,
      "#ffeb74",
      0.086 * Math.cos(a),
      0.086 * Math.sin(a),
      0,
      0.065,
      0.061,
      0.046,
      0.012,
    );
  }
  puff(bloom, "#ffb646", 0, 0, 0.048, 0.059, 0.057, 0.032, 0.008);
  puff(bloom, milk, -0.013, 0.024, 0.08, 0.016, 0.011, 0.006, 0);
  // Vài hạt bột vàng trên lớp vỏ giòn.
  for (let s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const a = s * (0.268 + i * 0.064);
      const y = -0.17 + i * 0.065;
      puff(
        g,
        "#ed9f42",
        a,
        y,
        0.388 - 0.015 * i,
        0.017,
        0.012,
        0.008,
        0,
        0.58 * s,
      );
    }
}
function squid(g) {
  // Vây mực và thân chuông có gấu áo rộng ngay trên chân.
  rings(
    g,
    cream,
    [
      [0.737, 0.571, 0.159],
      [0.835, 0.724, 0.169],
      [0.901, 0.739, 0.181],
      [0.976, 0.718, 0.186],
      [1.12, 0.587, 0.19],
      [1.397, 0.32, 0.166],
      [1.487, 0.201, 0.179],
      [1.536, 0.095, 0.104],
      [1.542, 0.021, 0.031],
    ],
    0.021,
  );
  rings(
    g,
    cream,
    [
      [-0.374, 0.501, 0.329],
      [-0.364, 0.62, 0.404],
      [-0.33, 0.694, 0.446],
      [-0.262, 0.737, 0.474],
      [-0.104, 0.765, 0.49],
      [0.112, 0.753, 0.52],
      [0.297, 0.745, 0.52],
      [0.485, 0.68, 0.476],
    ],
    0.019,
  );
}
export const costumes = { matsuri, moon, tempura, squid };
