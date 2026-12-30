import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Scene, OrthographicCamera } from "../vendor/three.js";
import { createUsagi } from "../src/character/model.js";
import { createHitTest } from "../src/input/hit-test.js";
import { createMouthTiming } from "../src/character/mouth.js";
import { poses } from "../src/config/poses.js";

test("Hát có ba hình, giữ nét qua nhiễu ngắn và dừng ở nụ cười", () => {
  const frame = createMouthTiming();
  assert.equal(frame(0.02, true, 0.01, false), 0);
  assert.equal(frame(0.02, true, 0.35, false), 1);
  assert.equal(frame(0.02, true, 0.99, false), 1);
  assert.equal(frame(0.09, true, 0.99, false), 2);
  assert.equal(frame(0.09, true, 0, false), 0);
  assert.equal(frame(0.09, true, 0.96, true), 1);
  assert.equal(frame(0.09, false, 0, false), 3);
});

test("Đuôi tròn ở lưng, vùng chạm đúng từ hai phía và nét ω còn khi hát", async () => {
  const scene = new Scene(),
    data = readFileSync(new URL("../assets/models/usagi.glb", import.meta.url));
  const r = await createUsagi(scene, new Uint8Array(data).buffer);
  const camera = new OrthographicCamera(-2, 2, 2, -2, 0.1, 15);
  camera.position.z = 6;
  camera.updateMatrixWorld(true);
  const frame = (level = null, reduced = false) => {
    r.update(0.05, 0.11, reduced, 0.2, {
      singing: level !== null,
      level: level ?? 0,
    });
    scene.updateMatrixWorld(true);
  };
  frame(null, true);
  const hit = createHitTest(r, camera, { width: 800, height: 800, unit: 200 });
  assert.equal(hit(400, 418), "belly");
  assert(r.tail.position.z < -0.4);
  r.tail.geometry.computeBoundingBox();
  const { min, max } = r.tail.geometry.boundingBox;
  assert(Math.abs(max.x - min.x - max.y + min.y) < 0.001);
  r.spin.rotation.y = Math.PI;
  frame(null, true);
  assert.equal(hit(400, 418), "tail");
  r.wag();
  frame();
  assert(r.tail.scale.x > 1);
  assert(scene.getObjectByName("TailMarks").visible);
  const smile = scene.getObjectByName("Smile");
  for (const level of [0, 0.35, 1, 0, null]) {
    for (let i = 0; i < 4; i++) frame(level);
    assert(smile.visible);
    assert(smile.children[0].visible);
    assert.equal(
      smile.children.filter((c) => c.isGroup && c.visible).length,
      1,
    );
  }
  for (const suit of [true, false]) {
    r.dress(suit);
    for (let i = 0; i < poses.length; i++) {
      r.pose(i);
      frame(null, true);
      assert.equal(hit(400, 418) === "tail" || i > 0, true);
      for (const name of ["ArmL", "ArmR"])
        assert.deepEqual(
          scene.getObjectByName(name).children.map((c) => c.name),
          [name + "Ink"],
        );
      assert(scene.getObjectByName("WhiteTailInk").visible);
    }
  }
});
