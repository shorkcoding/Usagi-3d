import { v3, shared } from "../scene/art.js";
import { createReactions } from "./reactions.js";
import { poses, poseIndex } from "../config/poses.js";
const sat = (x) => Math.max(0, Math.min(1, x)),
  smooth = (x) => sat(x) ** 2 * (3 - 2 * sat(x));
export function animateCharacter(rig) {
  const {
    turn,
    arms,
    feet,
    ears,
    eyes,
    closed,
    resting,
    setMouth,
    pom,
    extras,
  } = rig;
  const reactions = createReactions();
  const pulls = [shared.pullL.value, shared.pullR.value],
    targets = [v3(), v3()],
    vels = [v3(), v3()];
  const weights = poses.map((_, i) => (i === 0 ? 1 : 0)),
    tmp = v3();
  let pose = 0,
    dressed = false,
    started = -10,
    blinkAt = 3.1,
    elapsed = 0;
  function update(dt, time, reduce, jumpHeight, voice) {
    const { pet, lean, song, jaw } = reactions.update(dt, reduce, voice);
    const happy = pet > 0.2;
    const humming = song > 0.1;
    elapsed = time;
    const t = reduce ? 0 : time,
      age = time - started;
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
    shared.suit.value +=
      ((dressed ? 1 : 0) - shared.suit.value) *
      (reduce ? 1 : 1 - Math.exp(-dt * 17));
    const cloth = shared.suit.value;
    extras.visible = cloth > 0.025;
    extras.scale.x = extras.scale.y = Math.max(0.01, cloth);

    const wave = weights[poseIndex.wave],
      hop = weights[poseIndex.jump],
      flip = weights[poseIndex.flip],
      sleep = weights[poseIndex.sleep];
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
      flip * Math.PI -
      0.136 * wave -
      0.115 * rise +
      sleep * (0.22 + 0.026 * breath);
    const rhythm = reduce ? 0 : song * (1 - hop) * (1 - flip) * (1 - sleep);
    const beat = Math.sin(t * 8.7) * rhythm;
    const bounce = reduce ? 0 : Math.sin(age * 14) * Math.exp(-age * 6) * 0.07;
    const h =
      1 +
      0.009 * breath -
      0.115 * squash +
      0.022 * rise -
      0.074 * sleep -
      0.024 * pinch +
      bounce -
      0.046 * pet +
      0.023 * jaw;
    turn.scale.set(1 - (h - 1) * 0.63, h, 1 - (h - 1) * 0.32);
    turn.rotation.z = angle + lean + 0.103 * beat;
    turn.rotation.x = sleep * 0.205 + 0.071 * pet;
    turn.position.y =
      1.051 * (h - 1) +
      jumpHeight * rise +
      0.018 * wave +
      0.007 * sleep +
      0.064 * flip +
      0.11 * Math.sin(flip * Math.PI);
    turn.position.x = 0.018 * sway * wave - 0.093 * beat;
    if (t - blinkAt > 0.19) blinkAt = t + 3.26 + 0.92 * Math.sin(t * 0.68);
    const blink = reduce
      ? 0
      : Math.max(0, 1 - Math.abs(t - blinkAt - 0.093) * 10.75);
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1,
        wiggle = i ? Math.sin(t * 8) : 0;
      arms[i].rotation.z =
        s *
        ((i ? 1.34 + wiggle * 0.27 : 0.095) * wave +
          1.11 * hop +
          0.32 * flip -
          0.19 * sleep -
          0.23 * cloth +
          0.23 * pet -
          0.09 +
          0.54 * rhythm +
          0.57 * Math.max(0, -s * beat));
      arms[i].rotation.y =
        -s *
        (wave * (i ? 0.09 : 0.08) + hop * 0.29 + sleep * 0.75 + cloth * 0.22);
      arms[i].rotation.x = wave * i * 0.07 + hop * 0.32;
      arms[i].position.x =
        s * (0.458 + (i ? 0.015 : 0.01) * wave + 0.036 * hop + 0.013 * cloth);
      arms[i].position.z =
        0.018 +
        wave * (i ? 0.287 : 0.015) +
        hop * 0.107 +
        sleep * 0.179 +
        cloth * 0.064;
      arms[i].scale.setScalar(
        0.89 + cloth * 0.079 + 0.41 * wave * i + 0.21 * hop,
      );
      feet[i].rotation.z =
        s *
        (0.07 +
          0.21 * wave * i +
          0.55 * hop +
          0.14 * flip +
          0.41 * Math.max(0, s * beat));
      feet[i].rotation.x = -sleep * 0.42 - hop * (i ? 0.8 : -0.18);
      feet[i].position.y =
        -0.27 + rise * (i ? 0.045 : 0.015) + 0.048 * Math.max(0, s * beat);
      ears[i].rotation.z =
        -s *
          (0.024 +
            hop * 0.23 +
            wave * 0.065 +
            sleep * 0.19 +
            0.31 * pet +
            0.082 * jaw) +
        0.023 * breath +
        0.117 * beat +
        0.028 * wave * wiggle;
      ears[i].rotation.x = sleep * 0.55 + rise * 0.21 + 0.15 * pet;
      ears[i].scale.set(
        1 + cloth * 0.13,
        1 - 0.045 * flip - 0.06 * squash + 0.015 * cloth,
        1 + 0.13 * cloth,
      );
      const squish = sat(pulls[i].length() * 6.2);
      const close =
        happy || (!humming && sleep > 0.51) || hop > 0.63 || squish > 0.41;
      const asleep = !happy && !humming && sleep > 0.51 && pinch < 0.25;
      resting[i].visible = asleep;
      eyes[i].visible = !close;
      closed[i].visible = close && !asleep;
      eyes[i].scale.y = Math.max(0.035, 1 - blink * 0.98 - 0.43 * squish);
      eyes[i].scale.x = 1 + 0.08 * squish;
    }
    setMouth(
      dt,
      !humming && !happy && sleep > 0.51 && pinch < 0.25,
      voice.singing,
      jaw,
      reduce,
    );
    pom.update(dt, t, reduce, cloth, pet, song, rise, pinch);
    return rise;
  }
  return {
    targets,
    update,
    weights,
    reactions,
    pose(i) {
      pose = i;
      started = elapsed;
    },
    dress(on) {
      dressed = on;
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
