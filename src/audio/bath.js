// Tiếng nước qua màng lọc và bong bóng nhỏ, dùng âm lượng chung với giọng bé.
export function bathAudio(ctx, master) {
  const noise = ctx.createBuffer(
    1,
    Math.round(ctx.sampleRate * 0.86),
    ctx.sampleRate,
  );
  const samples = noise.getChannelData(0);
  let seed = 527;
  for (let i = 0; i < samples.length; i++) {
    seed = (seed * 16807) % 2147483647;
    samples[i] = seed / 1073741824 - 1;
  }
  let current = null,
    nextPop = 0;
  function close() {
    if (!current) return;
    const { gain, src } = current,
      t = ctx.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setTargetAtTime(0, t, 0.032);
    src.stop(t + 0.166);
    current = null;
  }
  function wash(mode) {
    if (!mode) {
      close();
      return;
    }
    const t = ctx.currentTime;
    if (mode !== current?.mode) {
      close();
      const src = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter(),
        gain = ctx.createGain();
      src.buffer = noise;
      src.loop = true;
      filter.type = "bandpass";
      filter.frequency.value = mode === "shower" ? 3270 : 1020;
      filter.Q.value = 0.71;
      gain.gain.value = 0;
      gain.gain.setTargetAtTime(mode === "shower" ? 0.179 : 0.072, t, 0.036);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      src.onended = () => {
        src.disconnect();
        filter.disconnect();
        gain.disconnect();
      };
      src.start(t);
      current = { mode, src, gain };
    }
    if (mode === "soap" && t >= nextPop) {
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      const base = 415 + 153 * Math.sin(27 * t);
      o.frequency.setValueAtTime(base, t);
      o.frequency.exponentialRampToValueAtTime(base * 2.1, t + 0.066);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.056, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.099);
      o.connect(g);
      g.connect(master);
      o.onended = () => {
        o.disconnect();
        g.disconnect();
      };
      o.start(t);
      o.stop(t + 0.105);
      nextPop = t + 0.143 + 0.071 * Math.sin(17 * t);
    }
  }
  return { wash, close };
}
