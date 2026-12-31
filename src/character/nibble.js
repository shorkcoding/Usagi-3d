// Phủ biểu cảm ăn lên tư thế cơ sở, chỉ khi bé nhìn hoặc nhai món ăn.
import { paint, badge, group, shared } from "../scene/art.js";
export function createNibble(rig) {
  const { body, eyes, closed, arms, ears, turn, line, mouth } = rig;
  const glint = paint("#fff5ae", "#fff9e0"),
    dark = paint("#3d2119", "#311a18", "SOFT");
  const rose = paint("#ff9aa9", "#ff9aa9");
  const glints = eyes.map((eye, i) => {
    const light = badge(
      eye,
      true,
      glint,
      0.007,
      0.003,
      0.039,
      0.055,
      i ? -0.15 : 0.2,
    );
    light.visible = false;
    const heart = badge(eye, false, rose, 0.001, 0.001, 0.042, 0.054, 0.1);
    heart.visible = false;
    return { light, heart };
  });
  const sour = [-1, 1].map((sign) => {
    const eye = group(body);
    line(
      eye,
      [
        [sign * 0.266, 0.669],
        [sign * 0.151, 0.608],
        [sign * 0.263, 0.558],
      ],
      0.015,
      dark,
      0.012,
    );
    eye.visible = false;
    return eye;
  });
  const rest = eyes.map((e) => e.position.clone());
  let reset = true;
  return function react(m, reduce) {
    if (!m.food && !m.ready && !m.look && m.reach < 0.001) {
      if (!reset) {
        mouth.position.set(0, 0, 0);
        mouth.scale.setScalar(1);
        shared.puff.value.setScalar(0);
        for (let i = 0; i < 2; i++) {
          glints[i].heart.visible =
            glints[i].light.visible =
            sour[i].visible =
              false;
          eyes[i].children[1].visible = eyes[i].children[2].visible = true;
          eyes[i].position.copy(rest[i]);
          arms[i].position.y = 0.118;
        }
        reset = true;
      }
      return;
    }
    reset = false;
    const chew = m.chew,
      joy = m.happy,
      hands = m.reach,
      wiggle = m.side;
    const x = reduce ? 0 : m.look;
    shared.puff.value.set(
      m.puff * (1 - 0.28 * wiggle),
      m.puff * (1 + 0.28 * wiggle),
      0,
    );
    shared.cheek.value = Math.max(
      shared.cheek.value,
      0.29 * hands,
      0.98 * m.puff,
      joy * 0.95,
    );
    // Mím nhẹ miệng chữ ω giữa hai lần cắn.
    const width = 1 - 0.19 * chew + 0.18 * m.ready;
    const height = 1 - 0.11 * chew;
    mouth.scale.set(width, height, 1);
    mouth.position.set(
      0.022 * wiggle,
      0.46 * (1 - height) - 0.014 * chew,
      0.004 * hands,
    );
    if (!reduce) {
      const h = 0.024 * hands - 0.048 * chew - 0.074 * m.gulp + 0.029 * m.jump;
      turn.scale.y += h;
      turn.scale.x -= h * 0.62;
      turn.position.y += 1.051 * h + 0.092 * m.jump;
      turn.rotation.z += m.lean - 0.047 * x;
      turn.rotation.x += 0.08 * m.gulp - 0.035 * chew;
    }
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1;
      const eye = eyes[i];
      eye.position.copy(rest[i]);
      eye.position.x += x * 0.019;
      eye.position.z += 0.007 * (Math.abs(x) + hands);
      if (m.food || m.ready) {
        eye.visible = !m.squint && !m.close;
        closed[i].visible = m.close;
        if (eye.visible) {
          eye.scale.x = eye.scale.y =
            1 + 0.18 * m.ready + (m.sparkle ? 0.34 : 0);
        }
      }
      glints[i].light.visible = m.sparkle && m.food.mood === "star";
      glints[i].heart.visible = m.sparkle && m.food.mood === "love";
      eye.children[1].visible = eye.children[2].visible = !m.sparkle;
      sour[i].visible = m.squint;
      if (reduce) {
        arms[i].position.y = 0.118;
        continue;
      }
      ears[i].rotation.z +=
        -s * (0.115 * hands + 0.085 * chew + 0.185 * m.jump) +
        0.12 * wiggle +
        0.08 * m.shiver;
      ears[i].rotation.x += 0.28 * m.gulp + 0.085 * chew;
      const a = arms[i];
      a.rotation.z += (s * (2.74 + 0.045 * chew) - a.rotation.z) * hands;
      a.rotation.z += s * joy * (1.05 + 0.064 * m.jump);
      a.rotation.x += 0.74 * hands;
      a.rotation.y += (s * 0.74 - a.rotation.y) * hands;
      a.position.z += (0.603 + 0.02 * chew - a.position.z) * hands + 0.22 * joy;
      a.position.x += (s * 0.327 - a.position.x) * hands + s * 0.077 * joy;
      a.position.y = 0.118 + 0.009 * hands + 0.026 * chew;
      a.scale.multiplyScalar(1 + 0.42 * hands + 0.255 * joy);
    }
  };
}
