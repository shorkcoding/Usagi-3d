import { day } from "./day.js";
import { costumes } from "./costumes.js";
import { group } from "./tailoring.js";
import { shared } from "../../scene/art.js";
import { findLook } from "../../config/looks.js";

// Tạo từng bộ khi mặc lần đầu. Dùng lại các lưới khi người chơi đổi bộ liên tục.
export function collection(body, skin, arms, ears, buttons) {
  const builders = { ...day, ...costumes };
  const saved = new Map();
  let current = findLook("plain"),
    active,
    props = true,
    dining = false;
  function wear(id, withProp = true) {
    const next = findLook(id === true ? "gold" : id);
    if (active) active.root.visible = false;
    active = undefined;
    props = withProp;
    current = next;
    if (builders[next.id]) {
      if (!saved.has(next.id)) {
        const root = group(body),
          hands = group(root);
        root.name = "Look-" + next.id;
        hands.name = "Accessory-" + next.id;
        const pivot = builders[next.id](root, skin, hands);
        saved.set(next.id, { root, hands, pivot });
      }
      active = saved.get(next.id);
      active.root.visible = true;
    }
    shared.look.value = current.code;
    shared.suit.value = current.hood ? 1 : 0;
    buttons.visible = current.id === "gold";
    for (const ear of ears) ear.visible = current.ears !== false;
  }
  wear("plain");
  return {
    wear,
    get id() {
      return current.id;
    },
    get carrying() {
      return !dining && props && !!current.prop;
    },
    dining(value) {
      dining = value;
    },
    update(time, meal, side, wave, hop, reduced) {
      const holding = this.carrying && !meal.food && meal.reach < 0.001;
      if (active) active.hands.visible = holding;
      for (let i = 0; i < 2; i++) {
        const s = i ? 1 : -1;
        const arm = arms[i],
          ear = ears[i];
        if (current.id === "raincoat" && meal.reach < 0.001)
          arm.position.x += s * 0.032;
        if (
          current.id === "squid" &&
          ((i && wave > 0.26) || hop > 0.25) &&
          meal.reach < 0.001
        )
          arm.position.x += s * 0.14;
        arm.visible =
          !(holding && current.id === "moon") &&
          (current.id !== "squid" ||
            meal.reach > 0.15 ||
            hop > 0.25 ||
            wave > 0.26 ||
            Math.abs(side) > 0.3 ||
            meal.happy > 0.2);
        if (current.id === "moon") {
          ear.rotation.z -= s * 0.295;
          ear.scale.x *= 1.25;
          ear.scale.y *= 0.85;
        }
        if (current.id === "tempura") {
          ear.scale.y *= 0.79;
          ear.rotation.z += s * 0.039;
        }
        if (current.id === "raincoat") ear.scale.y *= 0.82;
        if (current.id === "picnic" || current.id === "stripe")
          ear.scale.y *= 1.044;
        if (holding && current.id === "matsuri" && !i) {
          arm.position.set(-0.47, 0.118, 0.135);
          arm.rotation.set(0, 0.14, -0.49);
          arm.scale.setScalar(1.27);
        }
      }
      if (holding && active?.pivot) {
        active.pivot.rotation.z = reduced
          ? 0
          : Math.sin(time * 2.7) * 0.019 + side * 0.038;
      }
    },
  };
}
