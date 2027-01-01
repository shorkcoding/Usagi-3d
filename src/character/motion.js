import { sleepPose } from "./sleep-pose.js";
import { bathPose } from "./bath-pose.js";
import { v3, shared } from "../scene/art.js";
import { createReactions } from "./reactions.js";
import { createMeal } from "./meal.js";
import { createFeedingArms } from "./feeding-arms.js";
import { createNibble } from "./nibble.js";
import { createDance } from "./dance.js";
import { createEarBend } from "./ears.js";
import { poses, poseIndex } from "../config/poses.js";
const sat = (x) => Math.max(0, Math.min(1, x)),
  smooth = (x) => sat(x) ** 2 * (3 - 2 * sat(x));
export function animateCharacter(rig) {
  const {
    spin,
    turn,
    arms,
    feet,
    ears,
    eyes,
    closed,
    setMouth,
    pom,
    wardrobe,
  } = rig;
  const reactions = createReactions();
  const meal = createMeal();
  const nibble = createNibble(rig);
  const feedArms = createFeedingArms(rig);
  let washing = null,
    sleep = null;
  const doze = sleepPose(rig);
  const splash = bathPose(rig);
  const dance = createDance();
  const bend = ears.map(createEarBend);
  const travel = { x: 0, dash: 0, amount: 0, size: 1, land: 0, side: 0 };
  const pulls = [shared.pullL.value, shared.pullR.value],
    targets = [v3(), v3()],
    vels = [v3(), v3()];
  const weights = poses.map((_, i) => (i === 0 ? 1 : 0)),
    tmp = v3();
  let pose = 0,
    started = -10,
    blinkAt = 3.1,
    elapsed = 0;
  function update(dt, time, reduce, jumpHeight, voice, ratio, style = "sway") {
    const { pet, lean, song, jaw } = reactions.update(dt, reduce, voice, style);
    const happy = pet > 0.2;

    elapsed = time;
    const t = reduce ? 0 : time,
      age = Math.max(0, time - started);
    const speed = reduce ? 1 : 1 - Math.exp(-dt * 10);
    for (let i = 0; i < weights.length; i++)
      weights[i] += ((i === pose ? 1 : 0) - weights[i]) * speed;
    let pinch = 0;
    for (let i = 0; i < 2; i++) {
      const p = pulls[i],
        u = targets[i],
        v = vels[i];
      if (reduce) {
        p.copy(u);
        v.setScalar(0);
      } else {
        const steps = Math.ceil(dt * 120);
        for (let j = 0; j < steps; j++) {
          const h = dt / steps,
            k = u.lengthSq() ? 40 : 22;
          v.addScaledVector(tmp.subVectors(u, p), h * k * k).multiplyScalar(
            Math.exp(-h * (k === 40 ? 52 : 17)),
          );
          p.addScaledVector(v, h);
        }
      }
      pinch = Math.max(pinch, sat(p.length() * 6));
    }
    shared.cheek.value = Math.max(pinch, pet * 0.85, song * 0.28);

    const cloth = shared.suit.value;

    const {
      beat,
      amount,
      size: danceSize,
      wide,
      x: stepX,
    } = dance(voice, song, reduce, ratio, style);
    // Chừa khoảng trống để tua gậy và đầu chày vẫn nằm trong khung dọc.
    // Giữ bàn chân trên mặt đất và tâm xoay ở giữa thân.
    const span = ratio ?? 6;
    const room = wardrobe.carrying
      ? Math.min(1, span / (2.46 + 0.25 * amount))
      : 1;
    const size = danceSize * room;
    const limit = Math.max(0.1, span * 0.5 - 1.32 * size);
    const x =
      wide && wardrobe.carrying
        ? Math.max(-limit, Math.min(limit, stepX))
        : stepX;
    const side = beat.side * amount,
      flight = beat.lift * amount,
      dash = beat.dash * amount;
    Object.assign(travel, {
      x: wide ? x : x * Math.cos(spin.rotation.y),
      dash,
      amount,
      size,
      side,
      land: amount * beat.land,
    });
    // Lắc lư theo trục thân như v3. Khi bật nhảy, di chuyển cả nhân vật
    // theo chiều ngang màn hình. Hết bài, khôi phục dáng đã chọn.
    spin.position.x = wide ? x : 0;
    const wave = weights[poseIndex.wave] * (1 - amount);
    const hop = weights[poseIndex.jump] * (1 - amount);
    const breath = Math.sin(t * 2.61),
      sway = Math.sin(t * 2);
    const cycle = reduce ? 0.48 : ((age + 0.02) % 1.36) / 1.36;
    const leap = sat((cycle - 0.135) / 0.649);
    const rise = hop * 4 * leap * (1 - leap),
      squash =
        hop *
        (1 -
          smooth(Math.abs(cycle - 0.105) * 10) +
          0.72 * (1 - smooth(Math.abs(cycle - 0.823) * 10)));
    const angle =
      -0.136 * wave -
      0.115 * rise -
      (wide ? 0.175 : 0.103) * side -
      0.078 * dash;
    const bounce = reduce ? 0 : Math.sin(age * 14) * Math.exp(-age * 6) * 0.07;
    const h =
      1 +
      0.009 * breath -
      0.115 * squash +
      0.022 * rise -
      0.073 * amount * beat.accent +
      0.024 * flight -
      0.024 * pinch +
      bounce -
      0.046 * pet +
      0.023 * jaw;
    turn.scale.set(
      size * (1 - (h - 1) * 0.63 + 0.035 * Math.abs(dash)),
      size * h,
      size * (1 - (h - 1) * 0.32),
    );
    turn.rotation.z = angle + lean;
    turn.rotation.x = 0.071 * pet - 0.047 * flight;
    turn.rotation.y = wide ? 0.17 * side + 0.083 * dash : 0;
    turn.position.y =
      1.051 * (size * h - 1) +
      jumpHeight * (rise + flight * 0.98) +
      0.018 * wave +
      (wide ? 0.015 * Math.abs(side) : 0);
    turn.position.x = 0.018 * sway * wave + (wide ? 0 : x);
    if (t - blinkAt > 0.19) blinkAt = t + 3.26 + 0.92 * Math.sin(t * 0.68);
    const blink = reduce
      ? 0
      : Math.max(0, 1 - Math.abs(t - blinkAt - 0.093) * 10.75);
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1,
        wiggle = i ? Math.sin(t * 8) : 0;
      const lead = Math.max(0, s * side);
      const trail = Math.max(0, -s * side);
      // Lắc lư chỉ nhấc bàn chân và vẫy tay. Bật nhảy mới duỗi chi.
      const reach = wide ? lead : 0,
        kick = wide ? trail : 0;
      arms[i].rotation.z =
        s *
        ((i ? 1.34 + wiggle * 0.27 : 0.095) * wave +
          1.11 * hop -
          0.23 * cloth +
          0.23 * pet -
          0.09 +
          0.54 * amount +
          (wide ? 0.63 : 0.57) * lead +
          0.37 * flight);
      arms[i].rotation.y =
        -s *
        (wave * (i ? 0.09 : 0.08) + hop * 0.29 + cloth * 0.22 + 0.32 * kick);
      arms[i].rotation.x = wave * i * 0.07 + hop * 0.32 + 0.22 * flight;
      arms[i].position.x =
        s *
        (0.458 +
          (i ? 0.015 : 0.01) * wave +
          0.036 * hop +
          0.013 * cloth +
          0.03 * reach);
      arms[i].position.z =
        0.018 +
        wave * (i ? 0.287 : 0.015) +
        hop * 0.107 +
        cloth * 0.064 +
        0.14 * reach +
        (wide ? 0.112 * amount : 0);
      arms[i].scale.setScalar(
        0.89 +
          cloth * 0.079 +
          0.41 * wave * i +
          0.21 * hop +
          (wide ? 0.13 * amount : 0) +
          0.28 * reach,
      );
      feet[i].rotation.z =
        s *
        (0.07 +
          0.21 * wave * i +
          0.55 * hop +
          (wide ? 0.73 : 0.41) * trail +
          0.28 * flight -
          0.16 * reach);
      feet[i].rotation.x =
        -hop * (i ? 0.8 : -0.18) - 0.54 * kick + 0.32 * reach;
      feet[i].position.y =
        -0.27 +
        rise * (i ? 0.045 : 0.015) +
        0.023 * flight +
        (wide ? -0.044 : 0.048) * trail;
      feet[i].position.x = s * (0.174 + 0.136 * kick + 0.035 * flight);
      feet[i].scale.y = 1 + 0.2 * kick;
      // Gốc tai đổ theo đầu, ngọn tai trễ một chút rồi bật lại.
      const swing = amount * beat.ears;
      bend[i](swing * (i ? 0.91 : 0.84));
      ears[i].rotation.z =
        -s *
          (0.024 +
            hop * 0.23 +
            wave * 0.065 +
            0.31 * pet +
            (wide ? 0.05 : 0.082) * jaw +
            0.028 * flight) +
        0.023 * breath +
        0.028 * wave * wiggle -
        (wide ? 0.16 * swing : 0.117 * side);
      ears[i].rotation.x =
        rise * 0.21 + 0.15 * pet + flight * (i ? 0.26 : 0.19);
      ears[i].scale.set(
        1 + cloth * 0.13,
        1 - 0.06 * squash + 0.015 * cloth - 0.056 * amount * beat.accent,
        1 + 0.13 * cloth,
      );
      const squish = sat(pulls[i].length() * 6.2);
      const close = happy || hop > 0.63 || squish > 0.41;
      eyes[i].visible = !close;
      closed[i].visible = close;
      eyes[i].scale.y = Math.max(0.035, 1 - blink * 0.98 - 0.43 * squish);
      eyes[i].scale.x = 1 + 0.08 * squish;
    }
    nibble(meal.state, reduce);
    wardrobe.update(t, meal.state, side, wave, hop, reduce);
    feedArms(meal.state, reduce);
    const bathMouth = splash(washing, reduce);
    const nightMouth = doze(sleep, reduce);
    setMouth(
      dt,
      voice.singing,
      jaw,
      reduce,
      sleep ? nightMouth : washing ? bathMouth : meal.state.mouth,
    );
    pom.update(dt, t, reduce, cloth, pet, rise, pinch, beat, amount);
    return rise + flight + meal.state.jump * 0.46;
  }
  return {
    targets,
    travel,
    meal,
    update,
    weights,
    reactions,
    pose(i) {
      pose = i;
      started = elapsed;
    },
    wardrobe,
    sleeping(state) {
      sleep = state;
    },
    bathe(state) {
      washing = state;
    },
    dress(id, withProp) {
      wardrobe.wear(id, withProp);
    },
    reset() {
      weights.fill(0);
      weights[pose] = 1;
      started = 0;
      blinkAt = 3.1;
      for (const p of [...targets, ...pulls, ...vels]) p.setScalar(0);
    },
  };
}
