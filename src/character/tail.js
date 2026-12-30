import { group, oval, paint } from "../scene/art.js";

// Khối cầu trắng nằm trong GLB. Các nét nhấn là hình học nhỏ phía sau,
// nên tự khuất sau thân khi người chơi quay về chính diện.
export function attachTail(tail, body) {
  const rest = tail.position.clone();
  const ink = paint("#47261d", "#47261d");
  const marks = group(body);
  for (const sign of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      const a = i * 0.47;
      const line = oval(
        marks,
        ink,
        sign * 0.221 * Math.cos(a),
        0.216 * Math.sin(a),
        0,
        i === 0 ? 0.038 : 0.029,
        0.011,
        0.011,
      );
      line.rotation.z = a * sign;
    }
  }
  let age = 10;
  marks.name = "TailMarks";
  return {
    wag() {
      age = 0;
    },
    update(dt, t, reduced, suit, pet, song, rise, pinch) {
      age += dt;
      const kick = Math.max(0, 1 - age / 1.08);
      const tick = Math.max(0, Math.sin(2.4 * t - 0.7)) ** 8;
      const power = Math.max(
        kick,
        0.63 * pet,
        0.5 * song,
        0.46 * rise,
        0.44 * pinch,
        0.38 * tick,
      );
      const wave = reduced ? 0 : Math.sin(20 * t) * power;
      const bump = reduced ? 0 : Math.abs(Math.sin(15 * t)) * power;
      tail.position.set(
        rest.x + 0.067 * wave,
        rest.y + 0.053 * bump + 0.006 * Math.sin(2.8 * t),
        rest.z - 0.041 * suit - 0.024 * bump,
      );
      const puff = reduced ? 1 : 1 + 0.18 * kick + 0.048 * power;
      tail.scale.set(puff * (1 - 0.135 * wave), puff * (1 + 0.16 * wave), puff);
      marks.position.copy(tail.position);
      marks.position.z -= 0.064;
      marks.visible = reduced ? age < 0.55 : power > 0.255;
      marks.scale.setScalar(reduced ? 1 : 1 + 0.12 * wave + 0.14 * kick);
      marks.rotation.z = 0.22 * wave;
    },
  };
}
