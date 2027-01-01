import { air } from "./air.js";
import { bathroom } from "./bathroom.js";
import {
  WebGLRenderer,
  Scene,
  OrthographicCamera,
} from "../../vendor/three.js";
import { scenery } from "./scenery.js";
import { environment } from "./environment.js";
import { effects } from "./effects.js";
export function createStage(canvas, dock) {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.info.autoReset = false;
  const scene = new Scene(),
    camera = new OrthographicCamera(-2, 2, 2, -2, 0.1, 24);
  camera.position.z = 6;
  camera.updateMatrixWorld(true);
  const motes = air(scene);
  const room = environment(scene),
    fx = effects(renderer, scene, camera);
  const view = {
    angle: 0,
    goal: 0,
    width: 1,
    height: 1,
    unit: 1,
    floor: 0,
    jumpHeight: 0,
  };
  let bathing = false,
    key = "meadow",
    dark = false,
    sleeping = false;
  function size() {
    const W = canvas.clientWidth,
      H = canvas.clientHeight;
    if (!W || !H) return;
    const dpr = Math.min(
      window.devicePixelRatio,
      2,
      Math.sqrt(3300000 / (W * H)),
    );
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    const dockY = dock.getBoundingClientRect().top;
    const small = H <= 560 && W > H,
      portrait = W / H < 0.76;
    const headroom = small
      ? H * 0.116
      : portrait
        ? Math.max(98, H * 0.147)
        : H * 0.103;
    const space = sleeping
      ? small
        ? 43
        : Math.max(68, H * 0.105)
      : bathing
        ? small
          ? 44
          : Math.max(66, H * 0.102)
        : small
          ? H * 0.05
          : Math.max(55, H * 0.089);
    const room = dockY - space - headroom;
    const U = Math.max(1, Math.min(room / 2.192, W / (portrait ? 2.12 : 2.75)));
    const F = Math.min(
      dockY - space,
      headroom + U * 2.192 + (room - 2.192 * U) * 0.59,
    );
    Object.assign(view, {
      width: W,
      height: H,
      unit: U,
      floor: F,
      jumpHeight: Math.max(0.085, Math.min(0.207, F / U - 2.345)),
    });
    camera.top = F / U - 0.485;
    camera.bottom = camera.top - H / U;
    camera.right = (W / U) * 0.5;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    document.body.style.setProperty("--floor", F + "px");
    document.body.style.setProperty("--dock-top", dockY + "px");
    document.body.style.setProperty("--u", U + "px");
    scene.background?.dispose();
    scene.background = bathing
      ? bathroom(W, H, F, U, dpr)
      : scenery(key, dark, W, H, F, U, dpr);
    fx.resize();
  }
  let resizeTimer;
  const resize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(size, 72);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(dock);
  observer.observe(canvas);
  canvas.addEventListener("webglcontextrestored", size);
  size();
  return {
    scene,
    camera,
    view,
    fx,
    location(name, dim, sleep) {
      key = name;
      dark = dim;
      sleeping = sleep;
      size();
    },
    bath(on) {
      bathing = on;
      size();
    },
    draw(dt, time, lift, reduced, travel) {
      room(
        time,
        lift,
        view.width / view.unit,
        reduced,
        travel,
        bathing || sleeping,
        key === "meadow",
      );
      motes(
        key,
        dark,
        !bathing && !reduced,
        view,

        time,
      );
      fx.update(dt);
      fx.draw();
    },
    dispose() {
      observer.disconnect();
      clearTimeout(resizeTimer);
      canvas.removeEventListener("webglcontextrestored", size);
      scene.background?.dispose();
      fx.dispose();
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
      });
      renderer.dispose();
    },
  };
}
