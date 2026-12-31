import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Scene, Vector3 } from "../vendor/three.js";
import { createUsagi } from "../src/character/model.js";
import { createDance, danceFrame, landings } from "../src/character/dance.js";
import { poseIndex } from "../src/config/poses.js";

test("Bước nhảy theo giờ phát, đảo chiều, mỗi lần chạm đất có độ cao bằng 0", () => {
  for (const [t, x] of landings) {
    const frame = danceFrame(t);
    assert(Math.abs(frame.side - x) < 0.001);
    assert.equal(frame.lift, 0);
    assert(Math.abs(danceFrame(2 * t, 5.54).side - x) < 0.001);
    assert(
      Math.abs(danceFrame(t + 0.0001).side - danceFrame(t - 0.0001).side) <
        0.002,
    );
  }
  const sample = createDance();
  const right = sample(
    { seconds: 0.59, duration: 2.77, singing: true },
    1,
    false,
    5,
    "jump",
  );
  const left = sample(
    { seconds: 1.1, duration: 2.77, singing: true },
    1,
    false,
    5,
    "jump",
  );
  assert(right.x > 0.5 && left.x < -0.5);
  assert(left.beat.tail > 0 && right.beat.tail < 0);
  const narrow = sample(
    { seconds: 1.1, singing: true },
    1,
    false,
    2.12,
    "jump",
  );
  assert(narrow.x < -0.2 && Math.abs(narrow.x) < 0.4);
  assert(sample({ seconds: 1.1, singing: true }, 1, true, 5, "jump").x === 0);
});

test("Cả hai tai và đuôi đổi hướng, các dáng trở lại sau bài hát", async () => {
  const data = readFileSync(
    new URL("../assets/models/usagi.glb", import.meta.url),
  );
  const scene = new Scene(),
    r = await createUsagi(scene, new Uint8Array(data).buffer);
  const tip = (ear) => {
    const g = ear.children[0].geometry;
    const p = g.attributes.position,
      base = g.attributes.earRest;
    let top = 0;
    for (let i = 1; i < p.count; i++)
      if (base.getY(i) > base.getY(top)) top = i;
    return p.getX(top) - base.getX(top);
  };
  const v = new Vector3();
  for (const suit of [false, true]) {
    const start = suit ? 6 : 0;
    r.dress(suit);
    r.pose(poseIndex.wave);
    for (let i = 0; i < 173; i++) {
      const seconds = i / 60,
        voice = { singing: true, duration: 2.77, seconds, level: 0.64 };
      r.update(1 / 60, start + seconds, false, 0.2, voice, 2.12, "jump");
      scene.updateMatrixWorld(true);
      if (i === 36 || i === 66) {
        const sign = i === 36 ? 1 : -1;
        assert(sign * r.travel.x > 0.21);
        assert(sign * r.tail.position.x < -0.4);
        for (const ear of r.ears) assert(sign * tip(ear) < -0.02);
      }
      for (const name of [
        "ArmL",
        "ArmR",
        "EarL",
        "EarR",
        "WhiteTail",
        "Body",
      ]) {
        const m = scene.getObjectByName(name),
          p = m.geometry.attributes.position;
        for (let j = 0; j < p.count; j += 5) {
          v.fromBufferAttribute(p, j).applyMatrix4(m.matrixWorld);
          assert(Math.abs(v.x) < 1.04, "Nằm trong màn hình dọc: " + name);
        }
      }
    }
    for (let i = 0; i < 60; i++)
      r.update(
        1 / 60,
        start + 3 + i / 60,
        false,
        0.2,
        { singing: false, level: 0 },
        2.12,
      );
    assert(Math.abs(r.spin.position.x) < 0.001);
    assert(r.weights[poseIndex.wave] > 0.999);
    assert(r.ears.every((ear) => tip(ear) === 0));
    r.update(0.05, start + 5, true, 0.2, {
      singing: true,
      level: 0.5,
      seconds: 1.1,
    });
    assert(r.spin.position.x === 0);
    assert(Math.abs(r.tail.position.x) < 0.001);
  }
});

test("Lắc lư là mặc định, nhấc từng chân và không thu nhỏ trên màn hình dọc", async () => {
  const data = readFileSync(
    new URL("../assets/models/usagi.glb", import.meta.url),
  );
  const scene = new Scene();
  const r = await createUsagi(scene, new Uint8Array(data).buffer);
  const left = scene.getObjectByName("LegL").parent;
  const right = scene.getObjectByName("LegR").parent;
  const sample = createDance();
  for (let i = 0; i < 4; i++) {
    const seconds = ((0.5 + i) * Math.PI) / 8.7;
    const sign = i % 2 === 0 ? -1 : 1;
    const voice = { singing: true, seconds, duration: 2.77, level: 0.42 };
    const step = sample(voice, 1, false, 2.12);
    assert.equal(step.size, 1);
    assert.equal(step.beat.lift, 0);
    assert.equal(step.beat.dash, 0);
    assert(Math.abs(step.x - 0.093 * sign) < 1e-8);
    r.update(0.05, seconds + 12, false, 0.2, voice, 2.12);
    assert(sign * r.turn.position.x > 0.04);
    assert(sign * (left.position.y - right.position.y) > 0.02);
    assert(sign * r.tail.position.x < -0.1);
    for (const ear of r.ears) assert(sign * ear.rotation.z < 0);
  }
  r.update(
    0.05,
    15,
    true,
    0.2,
    { singing: true, seconds: 1.16, level: 0.6 },
    2.12,
  );
  assert.equal(Math.abs(r.turn.position.x), 0);
  assert.equal(left.position.y, right.position.y);
  assert(Math.abs(r.tail.position.x) < 1e-5);
});
