// Tiếng cắn và nuốt ngắn bằng nhiễu lọc và xung trượt tần số.
// Nối chung vào nút âm lượng của giọng, không tạo AudioContext riêng.
export function createMunch(ctx, master) {
  const noise = ctx.createBuffer(
    1,
    Math.floor(ctx.sampleRate * 0.18),
    ctx.sampleRate,
  );
  const samples = noise.getChannelData(0);
  let seed = 582;
  for (let i = 0; i < samples.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    samples[i] = seed / 2147483648 - 1;
  }
  const live = new Set();
  function note(node, channel, t, duration, peak) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(peak, t + 0.007);
    gain.gain.exponentialRampToValueAtTime(0.0002, t + duration);
    channel.connect(gain);
    gain.connect(master);
    node.onended = () => {
      live.delete(node);
      node.disconnect();
      channel.disconnect();
      gain.disconnect();
    };
    live.add(node);
    node.start(t);
    node.stop(t + duration + 0.004);
  }
  return {
    play(kind, texture) {
      const gulp = kind === "gulp",
        crunchy = texture === "crisp",
        juicy = texture === "juicy";
      const time = ctx.currentTime + 0.003;
      if (kind === "clink") {
        const tap = ctx.createOscillator();
        tap.frequency.setValueAtTime(1621, time);
        tap.frequency.exponentialRampToValueAtTime(1490, time + 0.03);
        note(tap, tap, time, 0.081, 0.036);
        return;
      }
      if (kind === "slurp") {
        // Luồng hơi ngắt thành từng nhịp ngắn theo sợi mì.
        for (let j = 0; j < 9; j++) {
          const at = time + j * 0.112;
          const src = ctx.createBufferSource(),
            filter = ctx.createBiquadFilter();
          src.buffer = noise;
          filter.type = "bandpass";
          filter.frequency.setValueAtTime(790 + j * 84, at);
          filter.frequency.exponentialRampToValueAtTime(
            2010 + j * 81,
            at + 0.103,
          );
          filter.Q.value = 3.45;
          src.connect(filter);
          note(src, filter, at, 0.166, j % 3 === 0 ? 0.16 : 0.115);
        }
        return;
      }
      if (!gulp) {
        for (let i = 0; i < (crunchy ? 3 : 1); i++) {
          const src = ctx.createBufferSource();
          src.buffer = noise;
          const filter = ctx.createBiquadFilter();
          filter.type = "bandpass";
          filter.frequency.value = crunchy
            ? 1850 + 500 * i
            : juicy
              ? 1400
              : 810;
          filter.Q.value = 0.8;
          src.connect(filter);
          note(src, filter, time + i * 0.034, 0.075, crunchy ? 0.21 : 0.13);
        }
      }
      const pop = ctx.createOscillator();
      pop.frequency.setValueAtTime(gulp ? 240 : juicy ? 690 : 465, time);
      pop.frequency.exponentialRampToValueAtTime(
        gulp ? 89 : 185,
        time + (gulp ? 0.145 : 0.072),
      );
      note(pop, pop, time, gulp ? 0.185 : 0.11, gulp ? 0.105 : 0.086);
    },
    stop() {
      for (const n of live) n.stop();
      live.clear();
    },
  };
}
