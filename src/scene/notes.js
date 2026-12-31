import { CatmullRomCurve3, TubeGeometry } from "../../vendor/three.js";
import { group, add, oval, paint, v3, outline } from "./art.js";

// Nốt nhạc bay hai bên mặt, nhịp lớn nhỏ lấy từ chính biên độ của clip.
export function createNotes(scene) {
  const pink = paint("#ffb3bd", "#e65177", "CANDY");
  const mint = paint("#7de3c8", "#259e97", "CANDY");
  const lilac = paint("#b6b3ff", "#7874cd", "CANDY");
  const notes = [pink, mint, lilac].map((m, i) => {
    const node = group(scene);
    const path = new CatmullRomCurve3([
      v3(0, -0.033, 0),
      v3(0, 0.078, 0),
      v3(0.008, 0.085, 0),
      v3(0.057, 0.068, 0),
      v3(0.074, 0.04, 0),
    ]);
    add(node, new TubeGeometry(path, 22, 0.014, 10, false), m);
    oval(node, m, -0.03, -0.053, 0, 0.047, 0.035, 0.028).rotation.z = 0.35;
    oval(node, m, 0.074, 0.04, 0, 0.014, 0.014, 0.014);
    for (const mesh of node.children) outline(mesh, 0.007, "#fffdf8");
    node.visible = false;
    return node;
  });
  return (song, ratio, reduced, travel) => {
    const age = song.seconds;
    for (let i = 0; i < notes.length; i++) {
      const n = notes[i],
        side = i % 2 ? -1 : 1;
      n.visible = song.singing && (!reduced || i < 2);
      if (!n.visible) continue;
      const u = reduced ? 0.52 : (age * 0.72 + i * 0.335) % 1;
      const reach = Math.min(
        ratio * 0.418,
        1.23 + 0.084 * Math.sin(Math.PI * u),
      );
      n.position.set(
        side * reach + 0.13 * travel.x,
        (ratio < 3.3 ? 1.08 : 0.695) +
          (ratio < 3.3 ? 0.46 : 0.84) * u +
          0.063 * Math.abs(travel.dash),
        0.09,
      );
      n.rotation.z = side * (-0.28 + 0.24 * u);
      n.scale.setScalar(
        1.18 *
          (reduced ? 0.95 : (1 + 0.21 * song.level) * Math.sin(u * Math.PI)) *
          Math.min(1, ratio / 2.58),
      );
    }
  };
}
