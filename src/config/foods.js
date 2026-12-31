// Mỗi nhóm giữ đúng thứ tự trên khay. Mã cũng là khóa của hình trong food-art.js.
// texture quyết định nhịp nhai và âm thanh. mood quyết định biểu cảm.
export const menus = [
  {
    title: "Bữa chính",
    items: [
      ["rice", "Cơm nắm", "soft", "happy", "#ffefc4", "No căng!"],
      ["sushi", "Sushi", "soft", "star", "#ff875e", "Ngon quá!"],
      ["burger", "Burger", "crisp", "happy", "#ef9c4b", "Đã quá!"],
      ["pizza", "Pizza", "crisp", "star", "#ffb435", "Thích ghê!"],
      ["chicken", "Đùi gà", "crisp", "happy", "#de873a", "Giòn tan!"],
      ["shrimp", "Tôm chiên", "crisp", "star", "#ffa134", "Rộp rộp!"],
    ],
  },
  {
    title: "Trái cây",
    items: [
      ["berry", "Dâu tây", "juicy", "love", "#ff5768", "Mê quá!"],
      ["melon", "Dưa hấu", "juicy", "happy", "#ff5c6b", "Mát ghê!"],
      ["apple", "Táo", "crisp", "star", "#ff5945", "Giòn ghê!"],
      ["grapes", "Nho", "juicy", "love", "#ad71da", "Ngọt lịm!"],
      ["orange", "Cam", "juicy", "happy", "#ff9432", "Ngon quá!"],
      ["lemon", "Chanh", "juicy", "sour", "#ffdf44", "Chua quá!"],
    ],
  },
  {
    title: "Bánh ngọt",
    items: [
      ["cake", "Bánh kem", "soft", "love", "#ff97a6", "Mê quá!"],
      ["donut", "Donut", "soft", "star", "#ff95b2", "Thích ghê!"],
      ["ice", "Kem ốc quế", "soft", "cold", "#82decc", "Lạnh ghê!"],
      ["pudding", "Pudding", "soft", "happy", "#ffc04d", "Mềm tan!"],
      ["macaron", "Macaron", "crisp", "love", "#a28ae4", "Ngọt ngào!"],
      ["cookie", "Bánh quy", "crisp", "star", "#d58849", "Giòn tan!"],
    ],
  },
].map(({ title, items }) => ({
  title,
  items: items.map(([id, name, texture, mood, color, reply]) => ({
    id,
    name,
    texture,
    mood,
    color,
    reply,
  })),
}));
