# Usagi Studio v3

Usagi 3D có viền mực nâu, màu kem và bóng đổ theo mảng. Bé giữ nét miệng ω khi hát, có đuôi tròn trắng sau lưng và để tay trống trong cả hai chế độ trang phục. Âm thanh lấy từ bốn bản MP3 trong thư mục `assets/audio/`. Mọi tài nguyên dùng lúc chơi đều đi kèm dự án.

## Mở và phát triển

- **Chơi ngay** bằng cách mở `dist/Usagi-Studio-v3.html` trong Chrome hoặc Edge có WebGL 2. Tệp này chứa toàn bộ mô hình, âm thanh, mã và phông chữ.
- **Sửa mã** bằng cách mở thư mục gốc trong VS Code. Chạy `npm run dev` với Node.js 20 trở lên, sau đó vào địa chỉ mà cửa sổ lệnh hiển thị. Mặc định là [localhost](http://127.0.0.1:5173/). Lưu thay đổi và tải lại trang. Máy chủ này dùng các tệp riêng trong `src/` và `assets/`.
- **Đóng gói lại** bằng các lệnh bên dưới trong thư mục chứa `package.json`. Lệnh đầu cần mạng để cài công cụ theo phiên bản đã khóa. Mỗi lần sửa sau đó chỉ cần kiểm tra rồi build lại. Khi cập nhật tệp HTML độc lập, hãy sửa mã nguồn trước vì bản trong `dist/` được ghi lại mỗi lần build.

```sh
npm ci
npm test
npm run build
```

## Tương tác

| Thao tác | Phản ứng | Tệp tiếng |
| --- | --- | --- |
| Chạm hoặc vuốt trán, tai | Nhắm mắt, nghiêng theo tay, ửng má và thả tim | `bryy.mp3` |
| Kéo một hoặc hai má | Nheo mắt, má co giãn và bật lại | `chiikawa-usagi-huh.mp3` |
| Chạm bụng | Hát, đổi nét miệng dưới chữ ω, nhún chân và nghiêng tai | `usagi-singing.mp3` |
| Vẫy tay, nhảy hoặc bật lại loa | Kêu “wula” | `wula.mp3` |
| Mặc đồ | Đội mũ thỏ vàng, áo hai cúc, hai tay để trống | `bryy.mp3` |
| Xoay về sau rồi chạm đuôi | Đuôi nảy, lắc và có nét nhấn hai bên | `bryy.mp3` |
| Lộn ngược hoặc cởi đồ | Kêu “hả?” | `chiikawa-usagi-huh.mp3` |
| Chờ ở dáng Đứng | Hát sau khoảng 20 giây yên lặng, các lượt sau cách nhau 55 giây | `usagi-singing.mp3` |

Vuốt ngang từ thân hoặc nền để xoay. Chạm hai lần vào nền để trở về chính diện. Khi vùng chơi có tiêu điểm, nhấn X để xoa đầu, H để hát, T để xoay ra sau và lắc đuôi, phím cách để véo má, ← hoặc → để xoay và Home để nhìn thẳng.

Nút loa bật hoặc tắt toàn bộ tiếng. Trong mục **?**, bạn có thể kéo âm lượng, tắt riêng **Hát khi đứng chờ** và bật giảm chuyển động. Cài đặt được lưu trên trình duyệt nếu bộ nhớ cục bộ khả dụng.

Tiếng chỉ bắt đầu sau thao tác của người chơi. Lần đầu hãy chạm Usagi hoặc chọn một dáng. Hát khi chờ tạm ngưng lúc đang kéo, đang phát tiếng, khi mở hướng dẫn, ở tư thế khác, khi tắt loa hoặc chuyển sang tab khác. Nếu bạn chạm Usagi khi bé tự hát, đoạn hát sẽ dừng để nhường cho phản ứng mới.

## Mô hình và nét vẽ

- **Bản web** dùng [assets/models/usagi.glb](assets/models/usagi.glb) gồm thân, hai tai, hai tay, hai chân và đuôi. Mã Three.js tạo mắt, miệng, đường viền, màu má, quần áo và chuyển động khi tải trang. Nên giữ các tên lưới, tỉ lệ và hệ trục khi sửa. Mặt hướng về +Z, đuôi ở phía −Z.
- **Bản tĩnh** [dist/Usagi-Cartoon.glb](dist/Usagi-Cartoon.glb) có sẵn nét mặt và đuôi ở dáng đứng mặc định. Chạy `npm run model` để xuất lại sau khi sửa. Dùng trình xem hỗ trợ `KHR_materials_unlit` và loại bỏ mặt sau để thấy viền đúng. Nếu trình dựng hình hiện khối nâu đặc, hãy bật Backface Culling hoặc ẩn các lưới có đuôi tên `Ink`. Bản tĩnh không có xương hay clip hoạt hình.
- **Dựng lại hình khối** chỉ cần khi muốn chỉnh các đường cong bằng mã. [scripts/sculpt.py](scripts/sculpt.py) dùng Python và NumPy, đọc chi từ [scripts/base-v2.glb](scripts/base-v2.glb), rồi tạo lại thân và đuôi. Chạy `python scripts/sculpt.py` sẽ ghi đè lưới cơ sở trong `assets/models/`, nên giữ bản sao nếu đã sửa thủ công.
- **Miệng khi hát** có ba hình khép, hé, mở. Nét ω chung luôn hiện. Biên độ lấy trực tiếp từ tệp đang phát, làm mượt và giữ mỗi hình tối thiểu 80 ms. Khi bật giảm chuyển động, bé giữ một nụ cười cố định lúc hát. Video mẫu chỉ dùng để đối chiếu nét mặt và động tác, không được nhúng vào web.

## Chỉnh tính năng ở đâu

| Muốn thay đổi | Tệp nguồn |
| --- | --- |
| Tên tệp, sự kiện phát tiếng, gain, khoảng lặng, thời gian chờ | [src/config/voices.js](src/config/voices.js) |
| Danh sách và nhãn dáng | [src/config/poses.js](src/config/poses.js) |
| Giải mã, lưu đệm, chuyển giọng, chống phát trùng, đo biên độ | [src/audio/player.js](src/audio/player.js) |
| Bộ đếm chờ | [src/audio/idle.js](src/audio/idle.js) |
| Vùng chạm trán, má, bụng và đuôi | [src/input/hit-test.js](src/input/hit-test.js) |
| Chuột, cảm ứng, bàn phím, phân biệt chạm và vuốt | [src/input/gestures.js](src/input/gestures.js) |
| Tải model, khớp tay chân, tai | [src/character/model.js](src/character/model.js) |
| Mắt, lông mày và các vạch má | [src/character/face.js](src/character/face.js) |
| Nét ω, hình lưỡi và ngưỡng chuyển hình khi hát | [src/character/mouth.js](src/character/mouth.js) |
| Độ nảy và nét nhấn ở đuôi | [src/character/tail.js](src/character/tail.js) |
| Viền mực, bóng đổ, má hồng và màu áo | [src/scene/ink.js](src/scene/ink.js), [src/scene/art.js](src/scene/art.js) |
| Mũ, trang phục và cúc | [src/character/outfit.js](src/character/outfit.js) |
| Nghiêng đầu, nhịp hát và độ mở miệng | [src/character/reactions.js](src/character/reactions.js) |
| Chuyển dáng, lò xo má, tư thế tay chân | [src/character/motion.js](src/character/motion.js) |
| Camera, kích thước khung hình, ánh sáng, đồng cỏ | [src/scene/](src/scene/) |
| Tim và sao khi tương tác, nốt nhạc lúc hát | [effects.js](src/scene/effects.js), [notes.js](src/scene/notes.js) |
| Các nút, minh họa dáng và lưu tùy chọn | [src/ui/](src/ui/) |
| Kiểu chữ, thanh công cụ, hộp hướng dẫn, bố cục di động | [styles/](styles/) |
| Điều phối sự kiện và vòng lặp vẽ | [src/main.js](src/main.js) |
| Đọc tài nguyên và đóng gói HTML | [src/assets.js](src/assets.js), [scripts/build.mjs](scripts/build.mjs) |

## Ví dụ thay tiếng xoa đầu

1. Đặt một MP3 mới vào `assets/audio/`. Ví dụ tên tệp là `vui.mp3`.
2. Thêm dòng sau trong đối tượng `clips` ở [voices.js](src/config/voices.js).

```js
vui: { file: "vui.mp3", start: 0, gain: 0.7 },
```

3. Trong `voiceMap`, đổi giá trị của khóa `pet` thành `"vui"`. Các thao tác khác vẫn dùng tiếng cũ. Nếu muốn giữ đoạn ngắn, thêm `end` tính bằng giây từ đầu tệp. Đặt `singing: true` cho đoạn cần nhép miệng.
4. Bật trang phát triển, xoa trán thử rồi chạy `npm run build`. Bộ đóng gói tự lấy các tệp được khai báo trong `clips`.

Đổi `timing.idleFirst` để chỉnh thời gian chờ đầu tiên và `timing.idleRepeat` để chỉnh khoảng giữa hai lượt tự hát. Đổi `timing.petRepeat` để chỉnh thời gian tối thiểu giữa hai tiếng khi xoa liên tục. Các giá trị này dùng giây. Âm lượng mặc định là 70%. Bản gốc của bốn MP3 không bị cắt hay ghi đè.

## Kiểm tra sau khi sửa

Chạy `npm test` để kiểm tra lưới, đuôi, miệng, các tệp tiếng, bộ đếm chờ và chuyển động phản ứng. Hãy thử cả bản phát triển lẫn HTML độc lập trên Chrome. Kiểm tra vuốt trán khi lộn ngược, kéo má khi mặc đồ, chạm bụng rồi chuyển dáng, tắt loa giữa bài hát, ẩn tab và chụp PNG. Khi thử chế độ chờ, chọn Đứng và không chạm cho tới khi bé hát.

## Nguồn tài nguyên

Mô hình [Usagi của leehwaishing](https://sketchfab.com/3d-models/usagi-edeb7465e9894aa7b0d205216ffde45d) mang giấy phép [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Phiên bản này kế thừa và chỉnh tỉ lệ các chi, dựng lại thân, đuôi, khuôn mặt, trang phục, nét mực và chuyển động. Bốn MP3 do người dùng cung cấp. [Three.js](licenses/Three-License.txt) và [Nunito](licenses/Nunito-License.txt) có giấy phép riêng đi kèm. `vendor/three.js` là gói đã rút gọn của Three.js r184 và các tiện ích cần dùng.

