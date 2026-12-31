// id dùng để lưu vào máy, số hiệu dùng trong shader. Không đổi số khi sắp xếp lại tủ.
export const closets = ["Dạo chơi", "Hóa trang"];
export const looks = [
  { id: "plain", name: "Usagi", code: 0 },
  {
    id: "chef",
    name: "Đầu bếp",
    code: 2,
    page: 0,
    tint: "#fff1ce",
    ears: false,
  },
  { id: "picnic", name: "Dã ngoại", code: 3, page: 0, tint: "#e3f3d5" },
  {
    id: "raincoat",
    name: "Áo mưa",
    code: 4,
    page: 0,
    hood: true,
    tint: "#dff5ff",
  },
  { id: "berry", name: "Dâu tây", code: 5, page: 0, tint: "#ffe4e8" },
  { id: "stripe", name: "Kẻ sọc", code: 6, page: 0, tint: "#e7e7fa" },
  {
    id: "matsuri",
    name: "Lễ hội",
    code: 7,
    page: 1,
    prop: "Gậy",
    tint: "#e5f2d8",
  },
  {
    id: "moon",
    name: "Thỏ trăng",
    code: 8,
    page: 1,
    hood: true,
    prop: "Chày",
    tint: "#e4e9ff",
  },
  {
    id: "tempura",
    name: "Tôm chiên",
    code: 9,
    page: 1,
    hood: true,
    tint: "#ffebcd",
  },
  {
    id: "squid",
    name: "Mực ống",
    code: 10,
    page: 1,
    hood: true,
    ears: false,
    tint: "#f6e4f3",
  },
  {
    id: "gold",
    name: "Thỏ vàng",
    code: 1,
    page: 1,
    hood: true,
    tint: "#fff1b8",
  },
];
export function findLook(id) {
  if (id === "duck") id = "raincoat"; // Giữ bộ đã mặc trong bản cũ.
  return looks.find((item) => item.id === id) || looks[0];
}
