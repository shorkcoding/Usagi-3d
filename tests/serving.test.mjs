import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Scene, Vector3, Group } from "../vendor/three.js";
import { menus } from "../src/config/foods.js";
import { createPickup } from "../src/character/pickup.js";
import { servings, forkLead } from "../src/config/table.js";
import { looks, findLook } from "../src/config/looks.js";
import { createMeal } from "../src/character/meal.js";
import { createUsagi } from "../src/character/model.js";
import { styles } from "../src/character/meal-styles.js";
import { createTableware } from "../src/scene/tableware.js";

const foods = menus.flatMap((m) => m.items);
function at(id, t, reduced = false) {
  const meal = createMeal();
  meal.start(foods.find((f) => f.id === id));
  meal.update(t, reduced);
  createPickup(new Group())(meal.state, new Vector3(0, 0.44, 0.626), reduced);
  return meal.state;
}
test("Sáu món tủ có động tác và mốc tiếp xúc riêng", () => {
  const times = {
    jam: 3,
    curry: 2,
    cherry: 2,
    ramen: 1,
    pancake: 2,
    broccoli: 3,
  };
  const special = menus.find((m) => m.title === "Món tủ").items;
  assert.equal(new Set(special.map((s) => s.style)).size, 6);
  for (const { style, id } of special) {
    const { bites, gulp, cheer, end } = styles[id] ?? styles[style];
    assert.equal(bites.length, times[id]);
    assert(bites.at(-1) < gulp && gulp < cheer && cheer < end);
    for (const [i, t] of bites.entries()) {
      const before = at(id, t - 0.045),
        after = at(id, t + 0.04);
      assert.equal(before.bite, i);
      assert.equal(after.bite, i + 1);
      assert.equal(before.mouth, id === "ramen" ? 5 : 4);
      assert.equal(after.close, true);
      if (style === "fork" || style === "scoop") {
        assert(Math.hypot(before.pieces[0].x, before.pieces[0].y) < 0.045);
        assert(before.hands[0].x < before.pieces[0].x - 0.08);
      }
    }
  }
  assert(at("cherry", 0.41).hands[0].y > at("cherry", 0.41).hands[1].y + 0.16);
  assert(at("cherry", 1.21).hands[1].y > at("cherry", 1.21).hands[0].y + 0.16);
  assert.equal(at("cherry", 0.62).pieces[0].size, 0);
  assert(at("cherry", 0.62).pieces[1].size > 0);
  assert(at("pancake", 1.15).pitch < -0.22);
  assert(at("curry", 0.23).pieces[0].y < -0.22);
  assert(at("ramen", 0.89).sip > 0.99);
  assert(at("broccoli", 4.03).sigh > 0.97);
  assert(at("jam", 0.68).pieces[0].size > at("jam", 1.42).pieces[0].size);
  assert.equal(at("jam", 1.99).pieces[0].size, 0);
});
test("Cả 24 món vẫn hoàn tất khi tốc độ khung hình thay đổi", () => {
  const meal = createMeal();
  for (const food of foods) {
    const plan = styles[food.id] ?? styles[food.style];
    assert(plan);
    for (const reduced of [false, true]) {
      meal.start(food);
      let count = 0;
      for (let i = 0; i < 220 && meal.state.food; i++) {
        meal.update([1 / 24, 1 / 60, 0.058][i % 3], reduced);
        const m = meal.state;
        if (!m.food) break;
        if (m.bite > count) {
          assert.equal(m.bite, count + 1);
          count = m.bite;
        }
        assert(m.mouth >= 0 && m.mouth <= 6);
        for (const o of [m, ...m.hands, ...m.pieces, m.dish]) {
          for (const val of Object.values(o))
            if (typeof val === "number") assert(Number.isFinite(val));
        }
        if (reduced)
          for (const key of [
            "sigh",
            "toss",
            "side",
            "yaw",
            "pitch",
            "shiver",
            "chew",
            "jump",
            "lean",
            "focus",
          ])
            assert.equal(Math.abs(m[key]), 0);
      }
      assert.equal(count, plan.bites.length);
      assert.equal(meal.state.food, null);
    }
  }
});
test("Đổi món không giữ lại bát, dụng cụ hoặc trái cây của lượt trước", () => {
  const scene = new Scene(),
    world = new Scene(),
    tableware = createTableware(scene, world);
  for (const item of [...foods, ...menus[0].items]) {
    tableware.select(item);
    for (const time of [0.15, 0.38, 0.85, 1.14, 1.4, 1.66, 2.135]) {
      tableware.draw(at(item.id, time), false);
      world.updateMatrixWorld(true);
      assert.equal(
        world.getObjectByName("DiningTable")?.visible ?? false,
        !!servings[item.id],
      );
      world.traverseVisible((o) =>
        assert(o.matrixWorld.elements.every(Number.isFinite)),
      );
      scene.updateMatrixWorld(true);
      scene.traverseVisible((o) =>
        assert(o.matrixWorld.elements.every(Number.isFinite)),
      );
    }
    const key = item.id === "cherry" ? "cherry" : item.style;
    const active = ["cherry", "slurp", "scoop", "fork"].includes(key);
    assert.deepEqual(
      scene.children
        .filter((c) => c.visible && c.name !== "Forkful")
        .map((c) => c.name),
      active ? ["Serving-" + key] : [],
    );
  }
  assert.equal(scene.children.length, 5);
});
function buildRig(scene) {
  const data = readFileSync(
    new URL("../assets/models/usagi.glb", import.meta.url),
  );
  return createUsagi(scene, new Uint8Array(data).buffer);
}
function frame(rig, dt, t, reduced = false) {
  rig.meal.update(dt, reduced);
  rig.update(
    Math.min(dt, 0.032),
    t,
    reduced,
    0.18,
    { singing: false, level: 0 },
    2.12,
  );
}
function ring(mesh, row) {
  const positions = mesh.geometry.getAttribute("position"),
    v = new Vector3(),
    tmp = new Vector3();
  for (let i = 0; i < 20; i++)
    v.add(tmp.fromBufferAttribute(positions, row * 20 + i));
  return v.multiplyScalar(1 / 20);
}
test("Gốc tay nằm trong thân và bàn tay bám đúng điểm cầm, kể cả khi mặc đồ", async () => {
  const scene = new Scene(),
    rig = await buildRig(scene);
  const arms = ["L", "R"].map((s) => scene.getObjectByName("FeedingArm" + s));
  rig.wardrobe.dining(true);
  for (const look of looks) {
    rig.dress(look.id, true);
    for (const food of menus[0].items) {
      rig.meal.start(food);
      let t = 0;
      for (const at of [
        0.15,
        ...rig.meal.state.plan.bites.flatMap((b) => [b - 0.045, b + 0.225]),
      ]) {
        frame(rig, at - t, at);
        t = at;
        scene.updateMatrixWorld(true);
        const origin = rig.body.worldToLocal(
          rig.lip.getWorldPosition(new Vector3()),
        );
        for (const [i, arm] of arms.entries()) {
          assert(arm.visible);
          const start = ring(arm, 0);
          assert(
            start.distanceTo(new Vector3(i ? 0.435 : -0.435, 0.118, 0.095)) <
              1e-5,
          );
          const { x, y, z } = rig.meal.state.hands[i];
          assert(
            ring(arm, 26)
              .sub(origin)
              .distanceTo(new Vector3(x, y, z)) < 1e-5,
          );
        }
      }
      rig.meal.reset();
      frame(rig, 0.02, t + 0.02);
      assert(arms.every((a) => !a.visible));
      assert(["L", "R"].every((s) => scene.getObjectByName("Arm" + s).visible));
    }
  }
});
test("Tô đĩa đứng yên cả khi cúi, nhai và nuốt, rời bữa dọn sạch bàn", async () => {
  const scene = new Scene(),
    rig = await buildRig(scene);
  const root = new Group();
  rig.body.add(root);
  const ware = createTableware(root, scene);
  rig.wardrobe.dining(true);
  assert.equal(Object.keys(servings).length, 7);
  for (const [id, spec] of Object.entries(servings)) {
    const item = foods.find((f) => f.id === id);
    assert(item);
    for (const reduced of [false, true]) {
      ware.select(item);
      rig.meal.start(item);
      const m = rig.meal.state;
      let prev = 0,
        saved;
      for (const t of [
        0.18,
        0.41,
        0.62,
        0.79,
        1.07,
        1.44,
        m.plan.gulp + 0.08,
      ]) {
        frame(rig, t - prev, t, reduced);
        prev = t;
        ware.draw(m, reduced);
        scene.updateMatrixWorld(true);
        const name = spec.dish === "plate" ? "Porcelain" : "Bowl-" + spec.dish;
        const dish = scene.getObjectByName(name);
        assert(dish.visible);
        saved ??= dish.matrixWorld.clone();
        assert(dish.matrixWorld.equals(saved), id);
      }
      rig.meal.reset();
      ware.draw(m, reduced);
      assert(!scene.getObjectByName("DiningTable").visible);
    }
  }
});
test("Bông cải chuyển từ đĩa sang nĩa đúng chỗ rồi vơi từng bông", async () => {
  const scene = new Scene(),
    rig = await buildRig(scene),
    root = new Group();
  rig.body.add(root);
  const ware = createTableware(root, scene);
  const item = foods.find((f) => f.id === "broccoli");
  rig.wardrobe.dining(true);
  rig.dress("raincoat", true);
  ware.select(item);
  rig.meal.start(item);
  const m = rig.meal.state;
  const greens = [0, 1, 2].map((i) => scene.getObjectByName("Broccoli" + i));
  const loaded = scene.getObjectByName("Forkful");
  let prev = 0;
  function sample(time) {
    frame(rig, time - prev, time);
    prev = time;
    root.position.copy(rig.lip.position).applyMatrix4(rig.lip.parent.matrix);
    ware.draw(m, false);
    scene.updateMatrixWorld(true);
    return greens.filter((f) => f.visible).length;
  }
  for (const [i, b] of m.plan.bites.entries()) {
    assert.equal(sample(b - forkLead - 0.001), 3 - i);
    assert(!loaded.visible);
    const target = greens[i].getWorldPosition(new Vector3());
    assert.equal(sample(b - forkLead + 0.001), 2 - i);
    assert(loaded.visible);
    assert(loaded.getWorldPosition(new Vector3()).distanceTo(target) < 0.001);
    assert.equal(sample(b + 0.06), 2 - i);
    assert(!loaded.visible);
  }
});
test("Tủ đồ nhận lại mã cũ và hiển thị Áo mưa", () => {
  assert.equal(findLook("duck").id, "raincoat");
  assert.equal(findLook("raincoat").name, "Áo mưa");
});
