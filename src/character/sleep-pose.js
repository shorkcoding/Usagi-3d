import { group, oval, paint, shared } from "../scene/art.js";
// Khi ngủ đứng, bé để lộ hai vòng tròn trắng nhỏ như trong clip.
export function sleepPose({
  body,
  eyes,
  closed,
  arms,
  feet,
  ears,
  line,
  surface,
  turn,
}) {
  const shut = group(body),
    hollow = group(body);
  const brown = paint("#442925", "#362022"),
    ice = paint("#fffdfa", "#f9eddb");
  for (const sign of [-1, 1]) {
    const x = sign * 0.208;
    const spot = group(hollow, x, 0.612, surface(x, 0.612) + 0.006);
    spot.rotation.y = 0.24 * sign;
    oval(spot, brown, 0, 0, 0, 0.039, 0.043, 0.014);
    oval(spot, ice, 0, 0.001, 0.009, 0.027, 0.03, 0.011);
    line(
      shut,
      [
        [x - 0.056, 0.628],
        [x - 0.029, 0.597],
        [x, 0.59],
        [x + 0.029, 0.597],
        [x + 0.056, 0.628],
      ],
      0.0126,
    );
  }
  shut.visible = hollow.visible = false;
  return (s, reduced) => {
    shut.visible = hollow.visible = false;
    if (!s) return -1;
    const { k, lie, x, y, roll, tilt, wiggle, snore, stroke, stretch } =
      s.frame;
    const cuddle = stroke > 0 || s.awake > 0.12;
    const peek =
      !reduced && s.pose === 0 && s.time % 11 > 7.6 && s.time % 11 < 9.8;
    shut.visible = !peek && !cuddle && lie > 0.42;
    hollow.visible = !cuddle && !shut.visible;
    shared.cheek.value = 0.39 + 0.19 * snore + 0.36 * stroke;
    turn.position.set(x, y - 0.566 + (reduced ? 0 : 0.043 * stretch), 0);
    turn.rotation.set(tilt, 0, roll);
    turn.scale.set(
      k * (1 + 0.021 * snore),
      k * (0.988 + 0.015 * snore + 0.036 * stretch),
      k,
    );
    for (let i = 0; i < 2; i++) {
      const sign = i ? 1 : -1;
      eyes[i].visible = false;
      closed[i].visible = cuddle;
      ears[i].rotation.z =
        -sign * (0.06 + 0.036 * snore + 0.11 * stretch) +
        0.098 * lie +
        0.11 * stroke * wiggle +
        0.019 * wiggle;
      ears[i].rotation.x = -0.16 * lie - 0.09 * s.back + 0.05 * wiggle;
      arms[i].rotation.set(
        0.06 * lie,
        -sign * (0.27 + 0.46 * lie),
        sign * (-0.31 + 0.08 * snore + 1.68 * stretch),
      );
      arms[i].position.z = 0.1 + 0.119 * lie;
      arms[i].scale.setScalar(0.84 + 0.24 * stretch);
      feet[i].rotation.z = sign * (0.096 + 0.098 * lie) + 0.06 * wiggle;
      feet[i].position.x = sign * (0.169 - 0.061 * lie);
      feet[i].rotation.x = -0.12 * lie;
    }
    return stretch > 0.47 ? 4 : cuddle ? 1 : 0;
  };
}
