// id cũng là tên sự kiện âm thanh. Dáng đầu tiên là dáng mặc định.
export const poses = [
  { id: "stand", label: "Đứng" },
  { id: "wave", label: "Vẫy tay" },
  { id: "jump", label: "Nhảy" },
];
export const poseIndex = Object.fromEntries(poses.map(({ id }, i) => [id, i]));
