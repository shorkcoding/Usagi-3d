// Mọi mốc thời gian đều tính bằng giây. Chỉ bỏ khoảng lặng khi phát.
// Giữ nguyên file gốc trong assets/audio. gain là hệ số trước âm lượng chung.
export const clips = {
  huh: { file: "chiikawa-usagi-huh.mp3", start: 0.065, end: 0.76, gain: 1.12 },
  chirp: { file: "bryy.mp3", start: 0.254, end: 0.65, gain: 0.72 },
  wula: { file: "wula.mp3", start: 0.153, end: 0.68, gain: 0.34 },
  song: {
    file: "usagi-singing.mp3",
    start: 0.23,
    end: 3,
    gain: 0.81,
    singing: true,
  },
};

// Khóa bên trái là tên sự kiện, bên phải là mã giọng trong clips.
export const voiceMap = {
  cheek: "huh",
  pet: "chirp",
  tail: "chirp",
  belly: "song",
  idle: "song",
  wave: "wula",
  jump: "wula",
  dress: "chirp",
  undress: "huh",
  unmute: "wula",
  yummy: "chirp",
  sour: "huh",
  joy: "wula",
};
export const timing = {
  idleFirst: 20,
  idleRepeat: 55,
  petRepeat: 1.75,
  repeatGuard: 0.52,
  voiceGap: 0.18,
  defaultVolume: 0.7,
};
