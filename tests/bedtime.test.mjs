import test from "node:test";
import assert from "node:assert/strict";
import { nap, breathe } from "../src/character/sleep.js";
import { scenes, sceneKey, pictures } from "../src/config/scenery.js";
import { readFileSync } from "node:fs";
function frame(pose, width = 2.12, reduce = false) {
  const s = nap();
  s.pose = pose;
  for (let i = 0; i < 140; i++) breathe(s, 1 / 60, reduce, width);
  return s;
}
test("Ba dáng riêng biệt, mặt ngửa lên cao và nệm vừa màn hình dọc", () => {
  for (const w of [2.12, 2.75, 4.7, 7.8]) {
    const side = frame(0, w).frame,
      back = frame(1, w).frame,
      upright = frame(2, w).frame;
    assert.ok(side.roll > 1.3);
    assert.ok(back.tilt < -1);
    assert.ok(Math.abs(upright.roll) < 0.03);
    assert.ok(2 * (1.4 * side.k + Math.abs(side.x)) < w);
  }
});
test("Thở đều, xoa bé, gỡ chăn và vươn vai khi thức", () => {
  const s = frame(0);
  const old = s.frame.snore;
  s.pet = s.time;
  s.quilt = false;
  breathe(s, 0.05, false, 3);
  assert(s.frame.stroke > 0.9);
  for (let i = 0; i < 20; i++) breathe(s, 0.05, false, 3);
  assert.notEqual(old, s.frame.snore);
  assert.ok(s.tuck < 0.01);
  s.waking = true;
  for (let i = 0; i < 8; i++) breathe(s, 0.05, false, 3);
  assert.ok(s.frame.stretch > 0.95);
  for (let i = 0; i < 12; i++) breathe(s, 0.05, false, 3);
  assert.equal(s.awake, 1);
  assert(s.upright > 0.99);
  assert.equal(s.frame.stroke, 0);
});
test("Giảm chuyển động giữ dáng ổn định và thức ngay", () => {
  const s = frame(1, 3, true),
    a = { ...s.frame };
  breathe(s, 0.05, true, 3);
  assert.deepEqual(s.frame, a);
  s.waking = true;
  breathe(s, 0, true, 3);
  assert.equal(s.awake, 1);
  assert.equal(s.tuck, 0);
});
test("Nền ban ngày và chỗ ngủ có giá trị mặc định riêng, không nhận đường dẫn tùy ý", () => {
  assert.equal(sceneKey("bad"), "meadow");
  assert.equal(sceneKey("../../test", true), "room");
  for (const [id] of scenes) assert.equal(sceneKey(id), id);
  for (const path of pictures) {
    const data = readFileSync(new URL("../assets/" + path, import.meta.url));
    assert.equal(data.toString("ascii", 8, 12), "WEBP");
  }
});
