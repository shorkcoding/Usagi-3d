import { shared, group, paint, badge } from "../scene/art.js";
import { pulse } from "./meal-styles.js";
export function bathPose({ eyes, closed, arms, ears, body, line, turn }) {
  const squint = group(body),
    shine = group(body);
  squint.name = "ShowerEyes";
  shine.name = "FreshEyes";
  const light = paint("#fffada", "#ffdc61");
  for (const sign of [-1, 1]) {
    line(
      squint,
      [
        [0.267 * sign, 0.659],
        [0.158 * sign, 0.615],
        [0.267 * sign, 0.569],
      ],
      0.015,
    );
    for (let j = 0; j < 2; j++) {
      const x = sign * (0.292 + 0.038 * j);
      line(
        squint,
        [
          [x, 0.614],
          [x + sign * 0.014, 0.638],
        ],
        0.008,
      );
    }
    badge(shine, true, light, 0.212 * sign, 0.609, 0.697, 0.051, 0.09 * sign);
  }
  shine.visible = squint.visible = false;
  return function react(s, reduced) {
    shine.visible = squint.visible = false;
    if (!s) return -1;
    const t = s.time,
      age = t - s.finished,
      rinse = s.contact > 0 && s.tool === "shower" && !s.done,
      tickle = s.scrub > 0.17 && !s.done,
      joy = s.done ? pulse(0, 0.25, 1.34, 1.83, age) : 0,
      shake = s.done ? pulse(0, 0.085, 0.32, 0.58, age) : 0;
    squint.visible = (!s.done && s.face > 0 && rinse) || (s.done && age < 0.34);
    shine.visible = s.done && age > 0.84 && age < 1.81;
    const smile =
      (tickle && Math.sin(6 * t) > -0.52) || rinse || (s.done && age < 0.845);
    const shut = smile && !squint.visible;
    shared.cheek.value = Math.max(
      shared.cheek.value,
      0.28 + 0.64 * Math.max(s.scrub, rinse ? 1 : 0, joy),
    );
    const sway = s.scrub * (0.065 * Math.sin(10 * t) - 0.052 * s.direction);
    const hop = s.done ? pulse(0.38, 0.65, 0.69, 0.965, age) : 0;
    for (let i = 0; i < 2; i++) {
      const sign = i ? 1 : -1;
      if (shut || squint.visible || shine.visible) {
        closed[i].visible = shut;
        eyes[i].visible = shine.visible;
        if (shine.visible) eyes[i].scale.x = eyes[i].scale.y = 1.25;
      }
      if (!reduced) {
        arms[i].rotation.z +=
          sign *
          (0.14 +
            (rinse ? 0.52 : 0.33 * s.scrub) +
            joy * 0.91 +
            0.144 * Math.sin(14 * t + 2 * i) * (s.scrub + joy));
        ears[i].rotation.z +=
          -0.08 * sign +
          1.6 * sway +
          0.29 * shake * Math.sin(age * 34) -
          sign * (joy * 0.18 + (rinse ? 0.19 : 0));
        ears[i].rotation.x += rinse ? 0.165 : 0;
      }
    }
    if (!reduced) {
      turn.rotation.z +=
        sway +
        0.091 * shake * Math.sin(34 * age) +
        (rinse ? 0.035 * Math.sin(11 * t) : 0);
      turn.position.y +=
        hop * 0.101 - shake * 0.029 + 0.022 * Math.sin(14 * t) * s.scrub;
      turn.scale.y *= 1 - 0.02 * s.scrub - (rinse ? 0.019 : 0) - 0.034 * shake;
    }
    return squint.visible ? 5 : smile ? 4 : tickle || shine.visible ? 2 : 3;
  };
}
