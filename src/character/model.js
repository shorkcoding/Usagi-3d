import { GLTFLoader } from "../../vendor/three.js";
import { group, paint, outline } from "../scene/art.js";
import { assetBytes } from "../assets.js";
import { attachTail } from "./tail.js";
import { createFace } from "./face.js";
import { fitSuit, attachOutfit } from "./outfit.js";
import { animateCharacter } from "./motion.js";
export async function createUsagi(scene, data) {
  const gltf = await new GLTFLoader().parseAsync(
    data ?? (await assetBytes("models/usagi.glb")),
    "",
  );
  const pieces = gltf.scene;
  const spin = group(scene, 0, 0.566, 0),
    turn = group(spin),
    body = group(turn, 0, -0.566, 0);
  const butter = (type) => paint("#fff0c7", "#f9d899", "PLUSH " + type);
  const coat = butter("BODY SOFT"),
    fur = butter("ARM"),
    earM = butter("EAR"),
    foot = butter("FOOT");
  const take = (key, parent, material) => {
    let mesh = pieces.getObjectByName(key);
    mesh.material.dispose();
    mesh.material = material;
    parent.add(mesh);
    outline(mesh, key === "Body" ? 0.025 : key === "WhiteTail" ? 0.019 : 0.021);
    return mesh;
  };
  const base = take("Body", body, coat);
  fitSuit(base.geometry);
  base.updateWorldMatrix(true, false);
  base.layers.enable(1);
  const face = createFace(body, base);
  const crown = group(body, 0, 1.085, 0.29);
  const arms = [],
    ears = [],
    feet = [];
  const tail = take("WhiteTail", body, paint("#fffefb", "#e1daea", "TAIL"));
  tail.layers.enable(1);
  const pom = attachTail(tail, body);
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1,
      L = i ? "R" : "L";
    const arm = group(body, s * 0.458, 0.118, 0.018);
    take("Arm" + L, arm, fur)
      .position.copy(arm.position)
      .multiplyScalar(-1);
    const leg = group(body, s * 0.174, -0.27, 0.005);
    take("Leg" + L, leg, foot)
      .position.copy(leg.position)
      .multiplyScalar(-1);
    const ear = group(body, s * 0.102, 1.12, -0.04);
    take("Ear" + L, ear, earM)
      .position.copy(ear.position)
      .multiplyScalar(-1);
    arms.push(arm);
    ears.push(ear);
    feet.push(leg);
  }
  for (const limb of [...arms, ...feet, ...ears])
    limb.children[0].layers.enable(1);

  const props = attachOutfit(body, face.surface, arms, ears);
  const rig = { spin, turn, body, arms, ears, feet, pom, ...face, ...props };
  return {
    spin,
    turn,
    body,
    base,
    crown,
    tail,
    wag: pom.wag,
    ears,
    anchors: face.anchors,
    lip: face.lip,
    ...animateCharacter(rig),
  };
}
