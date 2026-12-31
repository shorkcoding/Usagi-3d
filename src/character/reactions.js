// Xoa đầu có quán tính riêng, không sửa thời gian của dáng đang chọn.
export function createReactions() {
  let hold = false,
    linger = 0,
    direction = 0;
  const out = { pet: 0, lean: 0, song: 0, jaw: 0 };
  return {
    touch() {
      hold = true;
      linger = 0.45;
      direction = 0;
    },
    stroke(x) {
      direction = Math.min(1, Math.max(-1, x));
      linger = 0.44;
    },
    release() {
      hold = false;
    },
    cancel() {
      hold = false;
      linger = 0;
      direction = 0;
    },
    update(dt, reduced, voice, style = "sway") {
      if (!hold) linger = Math.max(0, linger - dt);
      const easing = reduced ? 1 : 1 - Math.exp(-dt * 13);
      const pet = hold ? 1 : Math.min(1, linger * 4.5);
      out.pet += (pet - out.pet) * easing;
      out.song += ((voice.singing ? 1 : 0) - out.song) * easing;
      out.jaw +=
        ((voice.singing ? (reduced ? 0.38 : voice.level) : 0) - out.jaw) *
        (reduced ? 1 : 1 - Math.exp(-dt * 20));
      const target = reduced
        ? 0
        : out.pet * (-0.043 - 0.124 * direction) +
          out.song *
            (style === "jump"
              ? 0.013 - 0.03 * out.jaw
              : 0.045 - 0.12 * out.jaw);
      out.lean += (target - out.lean) * easing;
      return out;
    },
  };
}
