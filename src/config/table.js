// Cùng một hệ trục cố định trong cảnh cho bàn, bát đĩa và điểm lấy thức ăn.
export const dining = { height: -0.164, depth: 0.91, tilt: 0.345 };
export const servings = {
  curry: { dish: "curry", base: 0.102, level: 0.055 },
  ramen: { dish: "ramen", base: 0.155, level: 0.075 },
  broccoli: { dish: "plate", base: 0.064, level: 0.095 },
  sushi: { dish: "plate", base: 0.064, level: 0.101 },
  cake: { dish: "plate", base: 0.064, level: 0.127 },
  pudding: { dish: "plate", base: 0.064, level: 0.118 },
  pancake: { dish: "plate", base: 0.064, level: 0.133 },
};
export const forkLead = 0.43;
export const florets = [
  [-0.178, -0.024, 0.27],
  [0.166, -0.032, -0.3],
  [0, 0.063, -0.07],
];
export function onTable(out, x, y, z) {
  const a = dining.tilt,
    cs = Math.cos(a),
    sn = Math.sin(a);
  return out.set(
    x,
    dining.height + y * cs - z * sn,
    dining.depth + z * cs + y * sn,
  );
}
