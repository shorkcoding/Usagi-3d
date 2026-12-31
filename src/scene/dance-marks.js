import { group, oval, paint } from "./art.js";

// Nét tốc độ phía sau lưng và ba nét nhỏ ngay chỗ chân chạm cỏ.
// Các nét được tạo một lần, không sinh mesh mới trong vòng lặp vẽ.
export function createDanceMarks(scene) {
  const lines = group(scene);
  const pop = group(scene);
  const brown = paint("#754431", "#754431");
  const cream = paint("#fffdf0", "#fffdf0");
  for (const [x, y, r] of [
    [0.09, 0.2, 0.095],
    [0.17, 0.04, 0.18],
    [0.065, -0.09, 0.098],
    [0.12, -0.23, 0.142],
  ]) {
    oval(lines, brown, x, y, 0, r, 0.009, 0.008).rotation.z = 0.035;
    oval(lines, cream, x, y - 0.01, -0.01, r + 0.006, 0.012, 0.008).rotation.z =
      0.035;
  }
  for (let i = 0; i < 3; i++) {
    const a = 0.18 + i * 0.48;
    oval(
      pop,
      cream,
      0.15 * Math.cos(a),
      0.15 * Math.sin(a),
      0,
      0.055,
      0.016,
      0.012,
    ).rotation.z = a;
  }
  return (travel, lift) => {
    const { x, size, dash, land, side } = travel;
    const strength = Math.abs(dash);
    lines.visible = strength > 0.19;
    if (lines.visible) {
      const dir = Math.sign(dash);
      lines.position.set(x - dir * size * 0.66, 0.49 + 0.15 * lift, -0.88);
      lines.scale.set(
        -dir * size * strength,
        size * (0.72 + 0.28 * strength),
        1,
      );
    }
    pop.visible = land > 0.04;
    if (pop.visible) {
      const dir = side >= 0 ? 1 : -1;
      pop.position.set(x + dir * 0.245 * size, -0.47, -0.42);
      const burst = (0.16 + 0.84 * land) * size;
      pop.scale.set(dir * burst, burst, burst);
    }
  };
}
