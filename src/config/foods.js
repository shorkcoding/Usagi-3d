// Mỗi nhóm giữ đúng thứ tự trên khay. Mã cũng là khóa của hình trong food-art.js.
// texture quyết định nhịp nhai và âm thanh. mood quyết định biểu cảm.
export const menus = [
  {
    title: "Món tủ",
    items: [
      ["jam", "Bánh mứt", "crisp", "love", "#e76889", "Măm măm!", "toast"],
      ["curry", "Cà ri", "soft", "happy", "#cf631f", "Ấm bụng!", "scoop"],
      ["cherry", "Anh đào", "juicy", "love", "#f04e57", "Ngọt ghê!", "pair"],
      ["ramen", "Mì nóng", "soft", "happy", "#ffbd54", "Xì xụp!", "slurp"],
      ["pancake", "Pancake", "soft", "star", "#eca452", "No căng!", "flip"],
      [
        "broccoli",
        "Bông cải",
        "crisp",
        "star",
        "#74b956",
        "Giòn ngon!",
        "fork",
      ],
    ],
  },
  {
    title: "Bữa chính",
    items: [
      ["rice", "Cơm nắm", "soft", "happy", "#ffefc4", "No căng!", "flip"],
      ["sushi", "Sushi", "soft", "star", "#ff875e", "Ngon quá!", "fork"],
      ["burger", "Burger", "crisp", "happy", "#ef9c4b", "Đã quá!", "toast"],
      ["pizza", "Pizza", "crisp", "star", "#ffb435", "Thích ghê!", "toast"],
      ["chicken", "Đùi gà", "crisp", "happy", "#de873a", "Giòn tan!", "flip"],
      ["shrimp", "Tôm chiên", "crisp", "star", "#ffa134", "Rộp rộp!", "flip"],
    ],
  },
  {
    title: "Trái cây",
    items: [
      ["berry", "Dâu tây", "juicy", "love", "#ff5768", "Mê quá!", "pair"],
      ["melon", "Dưa hấu", "juicy", "happy", "#ff5c6b", "Mát ghê!", "toast"],
      ["apple", "Táo", "crisp", "star", "#ff5945", "Giòn ghê!"],
      ["grapes", "Nho", "juicy", "love", "#ad71da", "Ngọt lịm!", "pair"],
      ["orange", "Cam", "juicy", "happy", "#ff9432", "Ngon quá!"],
      ["lemon", "Chanh", "juicy", "sour", "#ffdf44", "Chua quá!"],
    ],
  },
  {
    title: "Bánh ngọt",
    items: [
      ["cake", "Bánh kem", "soft", "love", "#ff97a6", "Mê quá!", "fork"],
      ["donut", "Donut", "soft", "star", "#ff95b2", "Thích ghê!"],
      ["ice", "Kem ốc quế", "soft", "cold", "#82decc", "Lạnh ghê!"],
      ["pudding", "Pudding", "soft", "happy", "#ffc04d", "Mềm tan!", "fork"],
      ["macaron", "Macaron", "crisp", "love", "#a28ae4", "Ngọt ngào!", "pair"],
      ["cookie", "Bánh quy", "crisp", "star", "#d58849", "Giòn tan!"],
    ],
  },
].map(({ title, items }) => ({
  title,
  items: items.map(
    ([id, name, texture, mood, color, reply, style = "hold"]) => ({
      id,
      name,
      texture,
      mood,
      color,
      reply,
      style,
    }),
  ),
}));
