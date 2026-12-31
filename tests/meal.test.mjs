import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Scene, OrthographicCamera } from "../vendor/three.js";
import { createUsagi } from "../src/character/model.js";
import { shared } from "../src/scene/art.js";
import { createMeal, mealDuration } from "../src/character/meal.js";
import { menus } from "../src/config/foods.js";
import { foodSVG } from "../src/ui/food-art.js";
import { acceptsFood, mouthTarget } from "../src/input/feeding.js";

const foods = menus.flatMap((menu) => menu.items);

test("Bốn khay có đủ hình, tên riêng và tín hiệu biểu cảm", () => {
  assert.deepEqual(
    menus.map((menu) => menu.items.length),
    [6, 6, 6, 6],
  );
  assert.equal(new Set(foods.map((food) => food.id)).size, foods.length);
  const icons = new Set();
  for (const { id, name, reply, color, mood, texture } of foods) {
    assert(name && reply);
    assert.match(color, /^#[0-9a-f]{6}$/i);
    assert(["soft", "juicy", "crisp"].includes(texture));
    assert(["happy", "love", "star", "sour", "cold"].includes(mood));
    const svg = foodSVG(id);
    assert.match(svg, /^<svg .*<\/svg>$/s);
    icons.add(svg);
  }
  assert.equal(icons.size, foods.length);
});

test("Mỗi món được cắn đúng số lần, nhai hai bên, nuốt và trở về bình thường", () => {
  const meal = createMeal();
  for (const food of foods) {
    meal.aim(true, -0.5);
    assert.equal(meal.state.mouth, 4);
    assert(meal.start(food));
    assert.equal(meal.start(foods[1]), false);
    assert.equal(meal.state.food, food);
    const total = meal.state.plan.bites.length;
    const bites = new Set(),
      sides = new Set();
    let gulp = false,
      squint = false,
      sparkle = false;
    for (let i = 0; i < mealDuration * 60; i++) {
      meal.update(1 / 60, false);
      const m = meal.state;
      if (!m.food) break;
      bites.add(m.bite);
      if (m.puff > 0.55 && Math.abs(m.side) > 0.45)
        sides.add(Math.sign(m.side));
      assert(m.puff >= 0 && m.puff <= 1);
      assert(!(m.close && m.squint));
      if (m.gulp > 0.9) {
        assert.equal(m.bite, total);
        gulp = true;
      }
      if (m.squint) squint = true;
      if (m.sparkle) sparkle = true;
    }
    assert.deepEqual(
      [...bites],
      Array.from({ length: total + 1 }, (_, i) => i),
    );
    assert.equal(sides.size, 2);
    assert(gulp);
    assert.equal(squint, ["sour", "cold"].includes(food.mood));
    assert.equal(sparkle, ["star", "love"].includes(food.mood));
    meal.update(0.05, false);
    assert.deepEqual(meal.state, createMeal().state);
  }
});

test("Giảm chuyển động giữ nét mặt, tắt rung, hủy giữa chừng được", () => {
  const meal = createMeal();
  meal.start(foods.find((f) => f.id === "lemon"));
  meal.update(0.97, true);
  assert(meal.state.squint);
  assert(meal.state.puff > 0);
  for (const name of ["lean", "jump", "chew", "shiver", "side"])
    assert.equal(meal.state[name], 0);
  meal.reset();
  assert.deepEqual(meal.state, createMeal().state);
  assert(meal.start(foods[0]));
});

test("Vùng thả theo môi 3D và má hết phồng khi dừng ăn, cả khi mặc đồ", async () => {
  const scene = new Scene();
  const data = readFileSync(
    new URL("../assets/models/usagi.glb", import.meta.url),
  );
  const r = await createUsagi(scene, new Uint8Array(data).buffer);
  const camera = new OrthographicCamera(-2, 2, 2, -2, 0.1, 15);
  camera.position.z = 6;
  camera.updateMatrixWorld(true);
  const view = { width: 800, height: 800, unit: 200 };
  const project = mouthTarget(r.lip, camera, view);
  const frame = (t) => {
    r.meal.update(0.02, false);
    r.update(0.02, t, false, 0.2, { singing: false, level: 0 });
    scene.updateMatrixWorld(true);
  };
  for (const suit of [false, true]) {
    r.dress(suit);
    frame(0);
    const point = { ...project() };
    assert(Math.abs(point.x - 400) < 4);
    assert(acceptsFood(point, point.x, point.y));
    assert(
      !acceptsFood(point, point.x + point.rx * 0.8, point.y + 0.8 * point.ry),
    );
    assert(!acceptsFood(point, point.x, point.y + point.ry + 2));
    r.spin.position.x = 0.5;
    assert(Math.abs(project().x - point.x - 100) < 0.01);
    r.spin.position.x = 0;
    assert(r.meal.start(foods[0]));
    for (let step = 0; step < 23; step++) frame(0.02 * step);
    assert(shared.puff.value.x > 0.2 && shared.puff.value.y > 0.2);
    assert(scene.getObjectByName("Smile").children[0].visible);
    r.meal.reset();
    frame(0.5);
    assert.equal(shared.puff.value.length(), 0);
  }
});
