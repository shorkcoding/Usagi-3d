import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { clips, voiceMap } from "../src/config/voices.js";
import { createIdleTimer } from "../src/audio/idle.js";
import { createReactions } from "../src/character/reactions.js";

test("Mỗi sự kiện có tệp MP3 và khoảng phát hợp lệ", () => {
  for (const name of Object.values(voiceMap)) {
    const clip = clips[name];
    assert(
      clip &&
        (clip.start ?? 0) >= 0 &&
        (clip.end ?? Infinity) > (clip.start ?? 0) &&
        clip.gain > 0,
    );
    assert(
      readFileSync(new URL("../assets/audio/" + clip.file, import.meta.url))
        .length > 0,
    );
  }
});
test("Đợi tương tác, đặt lại bộ đếm khi chạm, chặn khi bận", () => {
  const calls = [];
  const clock = createIdleTimer((id) => calls.push(id), {
    idleFirst: 20,
    idleRepeat: 55,
  });
  clock.tick(100, false);
  assert.equal(calls.length, 0);
  clock.activity(101);
  clock.activity(119);
  clock.tick(122, false);
  assert.equal(calls.length, 0);
  clock.tick(139, false);
  clock.tick(161, false);
  assert.deepEqual(calls, ["idle"]);
  clock.tick(194, true);
  clock.tick(195, false);
  assert.equal(calls.length, 1);
  clock.tick(214, false);
  assert.deepEqual(calls, ["idle", "idle"]);
});
test("Xoa đầu, nhả tay, giảm chuyển động và hát theo biên độ", () => {
  const r = createReactions(),
    sound = { singing: false, level: 0 };
  const frame = () => r.update(1 / 60, false, sound);
  r.touch();
  r.stroke(0.7);
  for (let i = 0; i < 25; i++) frame();
  assert(frame().pet > 0.9);
  assert(frame().lean < -0.06);
  r.release();
  for (let i = 0; i < 70; i++) frame();
  assert(frame().pet < 0.001);
  sound.singing = true;
  sound.level = 0.94;
  for (let i = 0; i < 15; i++) frame();
  assert(frame().jaw > 0.8);
  r.touch();
  assert.equal(r.update(0.1, true, sound).lean, 0);
});
