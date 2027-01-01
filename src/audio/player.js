import { bathAudio } from "./bath.js";
import { assetBytes } from "../assets.js";
import { clips, timing, voiceMap } from "../config/voices.js";
import { createMunch } from "./munch.js";

// Một kênh thoại duy nhất. Mỗi lệnh mới hủy yêu cầu giải mã chưa hoàn tất trước đó.
export function createPlayer(prefs, notify) {
  const cache = new Map();
  const meter = new Float32Array(512);
  const state = {
    name: null,
    action: null,
    singing: false,
    level: 0,
    seconds: 0,
    duration: 0,
  };
  let ctx,
    master,
    mixer,
    munch,
    analyser,
    current,
    unlocked = false,
    serial = 0,
    lastAt = -Infinity,
    lastName;
  let failed = false;
  function fail(err) {
    console.warn("Usagi audio", err);
    if (!failed) notify("Chưa phát được tiếng. Hãy thử bật lại loa.");
    failed = true;
  }
  function load(name) {
    if (!cache.has(name)) {
      const task = assetBytes("audio/" + clips[name].file)
        .then((b) => ctx.decodeAudioData(b))
        .catch((err) => {
          cache.delete(name);
          throw err;
        });
      cache.set(name, task);
    }
    return cache.get(name);
  }
  function unlock() {
    if (prefs.muted || !prefs.volume) return;
    try {
      if (!ctx) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        ctx = new Audio();
        master = ctx.createGain();
        master.gain.value = prefs.volume;
        analyser = ctx.createAnalyser();
        analyser.fftSize = meter.length;
        analyser.connect(master);
        master.connect(ctx.destination);
        munch = createMunch(ctx, master);
      }
      if (ctx.state !== "running") ctx.resume().catch(fail);
      if (!unlocked) {
        unlocked = true;
        for (const id of Object.keys(clips)) load(id).catch(() => {});
      }
    } catch (e) {
      fail(e);
    }
  }
  function resetState() {
    state.name = state.action = null;
    state.singing = false;
    state.level = state.seconds = state.duration = 0;
  }
  function stop() {
    mixer?.close();
    munch?.stop();
    serial++;
    if (current) {
      const { source, gain } = current;
      const at = ctx.currentTime;
      gain.gain.cancelScheduledValues(at);
      gain.gain.setTargetAtTime(0, at, 0.004);
      source.stop(at + 0.023);
      current = null;
    }
    resetState();
  }
  async function play(action) {
    const name = voiceMap[action];
    if (!name || !ctx || prefs.muted || !prefs.volume || document.hidden)
      return;
    const now = ctx.currentTime;
    if (action === "idle" && (current || !prefs.idle)) return;
    if (
      lastName === name &&
      (now - lastAt < timing.repeatGuard || state.singing)
    )
      return;
    if (
      current &&
      !state.singing &&
      !clips[name].singing &&
      now - lastAt < timing.voiceGap
    )
      return;
    let ticket = ++serial;
    try {
      const audio = await load(name);
      if (
        ticket !== serial ||
        ctx.state === "closed" ||
        document.hidden ||
        prefs.muted ||
        !prefs.volume
      )
        return;
      const clip = clips[name];
      const offset = clip.start ?? 0;
      const duration =
        Math.min(audio.duration, clip.end ?? audio.duration) - offset;
      if (duration <= 0.03)
        throw new Error("Mốc âm thanh không hợp lệ " + name);
      const replacing = Boolean(current);
      stop();
      ticket = serial;
      const t = ctx.currentTime + (replacing ? 0.026 : 0.002);
      const source = ctx.createBufferSource(),
        gain = ctx.createGain();
      source.buffer = audio;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(clip.gain, t + 0.006);
      gain.gain.setValueAtTime(clip.gain, t + duration - 0.021);
      gain.gain.linearRampToValueAtTime(0, t + duration);
      source.connect(gain);
      gain.connect(analyser);
      current = { source, gain, startAt: t };
      state.duration = duration;
      state.name = lastName = name;
      state.action = action;
      state.singing = Boolean(clip.singing);
      lastAt = t;
      failed = false;
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
        if (current?.source === source) {
          current = null;
          resetState();
        }
      };
      source.start(t, offset, duration);
    } catch (e) {
      if (ticket === serial) {
        stop();
        fail(e);
      }
    }
  }
  function sample() {
    if (current && state.singing) {
      state.seconds = Math.min(
        state.duration,
        Math.max(0, ctx.currentTime - current.startAt),
      );
      analyser.getFloatTimeDomainData(meter);
      let sum = 0;
      for (const v of meter) sum += v * v;
      state.level = Math.min(1, Math.sqrt(sum / meter.length) * 5.2);
    }
    return state;
  }
  function sync() {
    if (prefs.muted || !prefs.volume) stop();
    if (!prefs.idle && state.action === "idle") stop();
    if (master)
      master.gain.setTargetAtTime(
        prefs.muted ? 0 : prefs.volume,
        ctx.currentTime,
        0.012,
      );
  }
  // Tiếng bấm máy ảnh cũ chỉ phát khi Usagi đang im lặng.
  function shutter() {
    if (!ctx || current || prefs.muted || !prefs.volume) return;
    const t = ctx.currentTime;
    const click = ctx.createOscillator();
    const gain = ctx.createGain();
    click.frequency.setValueAtTime(395, t);
    click.frequency.exponentialRampToValueAtTime(850, t + 0.048);
    click.frequency.exponentialRampToValueAtTime(681, t + 0.112);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.105, t + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.185);
    click.connect(gain);
    gain.connect(master);
    click.onended = () => {
      click.disconnect();
      gain.disconnect();
    };
    click.start(t);
    click.stop(t + 0.19);
  }
  return {
    wash(mode) {
      if (!mode || !ctx || prefs.muted || !prefs.volume || document.hidden) {
        mixer?.close();
        return;
      }
      mixer ??= bathAudio(ctx, master);
      mixer.wash(mode);
    },
    pop() {
      if (!ctx || prefs.muted || !prefs.volume) return;
      const t = ctx.currentTime,
        pip = ctx.createOscillator(),
        vol = ctx.createGain();
      pip.frequency.setValueAtTime(378, t);
      pip.frequency.exponentialRampToValueAtTime(1080, t + 0.055);
      pip.frequency.exponentialRampToValueAtTime(780, t + 0.089);
      vol.gain.setValueAtTime(0.001, t);
      vol.gain.linearRampToValueAtTime(0.16, t + 0.009);
      vol.gain.exponentialRampToValueAtTime(0.0001, t + 0.121);
      pip.connect(vol);
      vol.connect(master);
      pip.onended = () => {
        pip.disconnect();
        vol.disconnect();
      };
      pip.start(t);
      pip.stop(t + 0.13);
    },
    shutter,
    chew(kind, texture) {
      if (!prefs.muted && prefs.volume && !document.hidden)
        munch?.play(kind, texture);
    },
    unlock,
    play,
    sample,
    stop,
    sync,
    get busy() {
      return !!current;
    },
    get ready() {
      return unlocked && ctx.state === "running";
    },
    get singing() {
      return state.singing;
    },
    get action() {
      return state.action;
    },
    dispose() {
      stop();
      cache.clear();
      ctx?.close();
    },
  };
}
