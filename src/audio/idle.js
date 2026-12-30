import { timing } from "../config/voices.js";

// Dùng đồng hồ thực thay vì đếm khung hình. Đổi tab không làm tích lũy lượt hát.
export function createIdleTimer(play, config = timing) {
  let next = Infinity,
    armed = false;
  return {
    activity(now) {
      armed = true;
      next = now + config.idleFirst;
    },
    tick(now, blocked) {
      if (!armed) return;
      if (blocked) {
        next = Math.max(next, now + config.idleFirst);
        return;
      }
      if (now < next) return;
      next = now + config.idleRepeat;
      play("idle");
    },
  };
}
