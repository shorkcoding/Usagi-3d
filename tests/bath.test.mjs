import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Scene } from "../vendor/three.js";
import { createBath } from "../src/character/bath.js";
import { createUsagi } from "../src/character/model.js";
import { createFoam } from "../src/scene/foam.js";
import { pathForKeys } from "../src/config/bath.js";
function swipe(bath, tool, points = pathForKeys) {
  bath.begin(tool, ...points[0]);
  for (let i = 1; i < points.length; i++) {
    bath.move(...points[i]);
    bath.update(0.032, false);
  }
  bath.end();
}
test("Bọt ở đúng nơi chà, không sinh ra ngoài thân hoặc tăng khi giữ yên", () => {
  const b = createBath(),
    s = b.state;
  swipe(b, "soap", [
    [1.24, 0.1],
    [1.72, 1.98],
  ]);
  assert.equal(s.total, 0);
  b.begin("soap", -0.46, 0.417);
  const load = s.total;
  assert(load > 0);
  b.update(1, false);
  assert.equal(s.total, load);
  assert(
    s.cells.filter((c) => c.x > 0.05 || c.y > 1.35).every((c) => !c.amount),
  );
  b.move(0.34, 0.5);
  assert(s.total > load);
  assert(s.soap > 0 && s.soap < 1);
  b.end();
  assert(!s.holding);
});
test("Xả trước khi tạo bọt hoặc chỉ chạm nhẹ không nhận thưởng", () => {
  const b = createBath(),
    s = b.state;
  swipe(b, "shower");
  assert(!s.done);
  assert(!s.rinsed);
  b.begin("soap", 0, 0.54);
  b.end();
  assert(s.total > 0 && !s.ready);
  swipe(b, "shower");
  assert(!s.done);
  assert.equal(s.total, 0);
});
test("Xả cục bộ, nhấc vòi sen rồi tiếp tục mà không đặt lại phần đã xả", () => {
  const b = createBath(),
    s = b.state;
  swipe(b, "soap");
  assert(s.ready);
  const amount = s.total;
  b.begin("shower", 0.44, 0.56);
  b.update(0.4, false);
  b.end();
  assert(s.total < amount && s.total > 0);
  assert(s.cells.filter((c) => c.y > 1.7).some((c) => c.amount > 0.1));
  const partial = s.rinsed;
  assert(partial > 0 && partial < 1);
  b.begin("shower", 1.5, 1.1);
  b.update(0.2, false);
  assert.equal(s.rinsed, partial);
  b.end();
  swipe(b, "shower");
  assert(s.done);
  assert.equal(s.total, 0);
  assert.equal(s.rinsed, 1);
  b.update(1.2, false);
  assert(s.cells.every((c) => c.size < 0.001));
  b.begin("soap", -0.42, 0.53);
  assert(!s.done);
  assert(!s.ready);
  assert(!s.rinsed);
});
test("Kéo nhanh, xả nhiều lần, giảm chuyển động và bắt đầu lại", () => {
  const b = createBath(),
    s = b.state;
  for (const dt of [0.012, 0.058])
    for (const slow of [true, false]) {
      for (const tool of ["soap", "shower"]) {
        b.begin(tool, ...pathForKeys[0]);
        for (let time = 0; time < (pathForKeys.length - 1) / 5.6; time += dt) {
          const f = time * 5.6,
            i = Math.floor(f),
            a = pathForKeys[i],
            c = pathForKeys[i + 1];
          b.move(
            a[0] + (c[0] - a[0]) * (f - i),
            a[1] + (c[1] - a[1]) * (f - i),
          );
          b.update(dt, slow);
          assert(
            s.cells.every(
              (c) =>
                c.size >= 0 && c.size <= 1 && c.amount >= 0 && c.amount <= 1,
            ),
          );
        }
        b.end();
        assert(s.ready);
      }
      assert(s.done);
      b.reset();
      assert.equal(s.total, 0);
      assert(!s.holding && !s.done && !s.ready);
      assert.equal(s.tool, "soap");
    }
});
test("Biểu cảm khi xả, khăn khi xong, không để lại vật dụng khi trở về", async () => {
  const scene = new Scene(),
    data = readFileSync(new URL("../assets/models/usagi.glb", import.meta.url));
  const rig = await createUsagi(scene, new Uint8Array(data).buffer);
  const foam = createFoam(scene, rig.body, rig.ears),
    b = createBath(),
    s = b.state;
  const find = (name) => scene.getObjectByName(name);
  function frame(dt = 0.016) {
    b.update(dt, false);
    rig.update(0.016, s.time, false, 0.2, { singing: false, level: 0 }, 3);
    foam.draw(s, false);
    scene.updateMatrixWorld(true);
    scene.traverseVisible((o) =>
      assert(o.matrixWorld.elements.every(Number.isFinite)),
    );
  }
  rig.bathe(s);
  foam.show(true);
  swipe(b, "soap");
  frame();
  assert(find("FOAM").count > 0);
  b.begin("shower", 0.38, 1.15);
  frame();
  assert(find("ShowerEyes").visible);
  b.end();
  swipe(b, "shower");
  assert(s.done);
  frame(1.29);
  assert(find("BathTowel").visible && find("FreshEyes").visible);
  assert(!find("ShowerEyes").visible);
  assert(!find("FOAM").visible);
  rig.bathe(null);
  foam.show(false);
  rig.dress("raincoat", true);
  rig.update(0.016, 5, false, 0.2, { singing: false, level: 0 }, 3);
  assert.equal(rig.wardrobe.id, "raincoat");
  assert(
    !find("Lather").visible &&
      !find("Bath").visible &&
      !find("FreshEyes").visible,
  );
  foam.dispose();
});
