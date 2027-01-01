export const pictures = ["grassland", "island", "bay", "palms", "sky"].map(
  (name) => "scenery/" + name + ".webp",
);
export const scenes = [
  ["meadow", "Đồng hoa"],
  ["pond", "Bờ hồ"],
  ["beach", "Vịnh biển"],
  ["island", "Đảo trên mây"],
  ["sakura", "Đồi anh đào"],
  ["room", "Phòng trăng"],
];
export function sceneKey(value, night = false) {
  return scenes.some(([key]) => key === value)
    ? value
    : night
      ? "room"
      : "meadow";
}
