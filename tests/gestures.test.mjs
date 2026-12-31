import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Group,
  Mesh,
  OrthographicCamera,
  SphereGeometry,
} from "../vendor/three.js";
import { createHitTest } from "../src/input/hit-test.js";
import { poses, poseIndex } from "../src/config/poses.js";

test("Mỗi dáng có mã riêng và nút Đứng ở vị trí đầu", () => {
  assert.equal(poseIndex.stand, 0);
  assert.deepEqual(
    poses.map((p) => p.id),
    ["stand", "wave", "jump"],
  );
  assert.equal(poses.length, Object.keys(poseIndex).length);
  for (const id of ["jump", "wave"]) assert(Number.isInteger(poseIndex[id]));
});
test("Vùng trán, má và bụng xoay cùng nhân vật", () => {
  const camera = new OrthographicCamera(-2, 2, 2, -2, 0.1, 10);
  camera.position.z = 5;
  camera.updateMatrixWorld();
  const body = new Group(),
    base = new Mesh(new SphereGeometry(0.8, 32, 18));
  base.position.y = 0.5;
  body.add(base);
  const anchors = [-1, 1].map((side) => {
    const anchor = new Group();
    anchor.position.set(side * 0.41, 0.47, 0.5);
    body.add(anchor);
    return anchor;
  });
  const hit = createHitTest({ body, base, anchors, ears: [] }, camera, {
    width: 800,
    height: 800,
    unit: 200,
  });
  body.updateMatrixWorld(true);
  assert.equal(hit(400, 208), "pet");
  assert.equal(hit(482, 306), "right");
  assert.equal(hit(400, 399), "belly");
  assert.equal(hit(50, 50), "background");
  body.rotation.z = Math.PI;
  body.updateMatrixWorld(true);
  assert.equal(hit(400, 592), "pet");
  assert.equal(hit(318, 494), "right");
  assert.equal(hit(400, 401), "belly");
});
