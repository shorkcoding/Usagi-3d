import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Scene } from "../vendor/three.js";
import { looks, findLook, closets } from "../src/config/looks.js";
import { createUsagi } from "../src/character/model.js";
import { shared } from "../src/scene/art.js";
import { menus } from "../src/config/foods.js";
const build = async () => {
  const scene = new Scene();
  const data = readFileSync(
    new URL("../assets/models/usagi.glb", import.meta.url),
  );
  const rig = await createUsagi(scene, new Uint8Array(data).buffer);
  return { scene, rig };
};
test("Ngăn tủ, ảnh xem trước và mã trang phục khớp nhau", () => {
  assert.equal(looks[0].id, "plain");
  assert.equal(findLook("unknown").id, "plain");
  for (const key of ["code", "name", "id"])
    assert.equal(new Set(looks.map((v) => v[key])).size, 11);
  assert.deepEqual(
    closets.map((_, j) => looks.filter((v) => v.page === j).length),
    [5, 5],
  );
  const webp = readFileSync(
    new URL("../assets/images/looks.webp", import.meta.url),
  );
  assert.equal(webp.subarray(8, 12).toString(), "WEBP");
});
test("Đổi cả mười bộ, xoay, nhảy, ăn và cởi đồ không để sót phụ kiện", async () => {
  const { scene, rig } = await build();
  let time = 0;
  const frame = (voice = { singing: false, level: 0 }, style = "sway") => {
    time += 0.042;
    rig.meal.update(0.042, false);
    rig.update(0.042, time, false, 0.17, voice, 2.12, style);
    scene.updateMatrixWorld(true);
  };
  for (const item of looks.slice(1)) {
    rig.dress(item.id, true);
    assert.equal(rig.wardrobe.id, item.id);
    assert.equal(shared.look.value, item.code);
    assert.equal(shared.suit.value, item.hood ? 1 : 0);
    assert(rig.ears.every((ear) => ear.visible === (item.ears !== false)));
    const active = scene.getObjectByName("Look-" + item.id);
    assert(active?.visible, item.id);
    for (const style of ["sway", "jump"]) {
      for (let i = 0; i < 33; i++) {
        rig.spin.rotation.y = (i * Math.PI) / 16;
        frame(
          { singing: true, level: 0.67, seconds: i * 0.083, duration: 2.77 },
          style,
        );
        assert(rig.turn.matrixWorld.elements.every(Number.isFinite));
        assert(rig.tail.visible);
      }
    }
    rig.wardrobe.dining(true);
    const hands = scene.getObjectByName("Accessory-" + item.id);
    rig.meal.start(menus[0].items[2]);
    for (let i = 0; i < 27; i++) frame();
    assert(!hands?.visible);
    assert(scene.getObjectByName("ArmL").parent.visible);
    assert(scene.getObjectByName("ArmR").parent.visible);
    assert(shared.puff.value.x > 0);
    rig.meal.reset();
    rig.wardrobe.dining(false);
    frame();
    assert.equal(!!hands?.visible, !!item.prop);
    rig.dress(item.id, false);
    frame();
    assert.equal(active, scene.getObjectByName("Look-" + item.id));
    assert(!hands?.visible);
    rig.dress("plain");
    frame();
    assert(!active.visible);
    assert.equal(shared.suit.value, 0);
    assert(rig.ears.every((e) => e.visible));
  }
});
test("Cất đạo cụ riêng từng bộ, không thay đổi lựa chọn khi dùng khay món", async () => {
  const { rig } = await build();
  for (const id of ["moon", "matsuri"]) {
    rig.dress(id, true);
    assert(rig.wardrobe.carrying);
    rig.wardrobe.dining(true);
    assert(!rig.wardrobe.carrying);
    rig.wardrobe.dining(false);
    assert(rig.wardrobe.carrying);
    rig.dress(id, false);
    rig.wardrobe.dining(true);
    rig.wardrobe.dining(false);
    assert(!rig.wardrobe.carrying);
  }
});
