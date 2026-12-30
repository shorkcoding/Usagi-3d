// id cũng là tên sự kiện âm thanh. Dáng đầu tiên là dáng mặc định.
export const poses = [
  { id: "stand", label: "Đứng" },
  { id: "wave", label: "Vẫy tay" },
  { id: "jump", label: "Nhảy" },
  { id: "flip", label: "Lộn ngược" },
  { id: "sleep", label: "Ngủ" },
];
export const poseIndex = Object.fromEntries(poses.map(({ id }, i) => [id, i]));
