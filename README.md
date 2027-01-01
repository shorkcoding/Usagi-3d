# Usagi Studio v11

Usagi 3D có viền mực nâu, màu kem và bóng đổ theo mảng. Bé giữ nét miệng ω khi hát, có đuôi tròn trắng sau lưng và có thể thay mười bộ đồ. Giọng của bé lấy từ bốn bản MP3 trong thư mục `assets/audio/`. Mọi tài nguyên dùng lúc chơi đều đi kèm dự án.

## Mở và phát triển

- **Chơi ngay** bằng cách mở `dist/Usagi-Studio-v11.html` trong Chrome hoặc Edge có WebGL 2. Tệp này chứa toàn bộ mô hình, âm thanh, mã và phông chữ.
- **Sửa mã** bằng cách mở thư mục gốc trong VS Code. Chạy `npm run dev` với Node.js 20 trở lên, sau đó vào địa chỉ mà cửa sổ lệnh hiển thị. Mặc định là [localhost](http://127.0.0.1:5173/). Lưu thay đổi và tải lại trang. Máy chủ này dùng các tệp riêng trong `src/` và `assets/`.
- **Đóng gói lại** bằng các lệnh bên dưới trong thư mục chứa `package.json`. Lệnh đầu cần mạng để cài công cụ theo phiên bản đã khóa. Mỗi lần sửa sau đó chỉ cần kiểm tra rồi build lại. Khi cập nhật tệp HTML độc lập, hãy sửa mã nguồn trước vì bản trong `dist/` được ghi lại mỗi lần build.

```sh
npm ci
npm test
npm run build
```

## Đi ngủ

Mở **Đi ngủ** bằng nút trăng khuyết. Usagi tạm cất trang phục, thu đạo cụ, ngừng hát và nằm trên nệm. Ba dáng được phỏng theo video ngủ bạn gửi. Phần này nằm riêng ngoài Playground.

- **Đổi dáng** chuyển lần lượt giữa nằm nghiêng, nằm ngửa rồi ngủ đứng. Ở dáng nằm ngửa, gỡ chăn để thấy bàn chân và đuôi tròn.
- **Gỡ chăn** hoặc **Đắp chăn** thay đổi lớp chăn sao. **Bật đèn** và **Tắt đèn** đổi ánh sáng tại chỗ.
- Chạm bong bóng trên mũi để nghe tiếng bụp và xem sao bắn ra. Xoa đầu bé để bé cười trong lúc ngủ. Chạm máy ảnh để lưu ảnh gồm cả nền và chăn gối.
- **Dậy thôi** hoặc phím Esc gọi bé dậy, mặc lại đồ và về cảnh chơi. Phím Esc đóng hộp thoại trước khi đánh thức bé.
- Bật **Giảm chuyển động** trong phần trợ giúp để đổi dáng ngay, giữ yên tai, bong bóng và tắt hạt sáng.

### Điều chỉnh giấc ngủ

- [Nhịp thở và tư thế](src/character/sleep.js) quản lý nhịp phồng xẹp, chuyển góc nghiêng, thời gian vươn vai và giới hạn chiều rộng của nệm.
- [Mắt và chuyển động](src/character/sleep-pose.js) điều khiển mí mắt và khớp trên mô hình. [Chăn gối](src/scene/bedding.js) tạo hình khối theo hai hướng đắp. [Bong bóng](src/scene/dream.js) dùng điểm neo trên mặt sau mỗi lần đổi tư thế để tính vùng chạm.
- [Điều khiển](src/ui/bedtime.js) xử lý chạm, vuốt, Esc, bật đèn và chuyển dáng. [Thanh công cụ](styles/sleep.css) thích ứng theo chiều rộng và chiều cao màn hình.

## Đổi cảnh

Bấm nút ngọn núi cạnh nút âm lượng. Chọn ảnh để áp dụng ngay. Hai giá trị `scene` và `sleepScene` trong `usagi.settings.v2` được lưu riêng trên trình duyệt nếu trình duyệt cho phép. Lần đầu, cảnh chơi là Đồng hoa và nơi ngủ là Phòng trăng. Khi tắm, nền phòng tắm tự thay thế cảnh đang dùng. Mọi ảnh nền đều được nhúng vào HTML khi build.

| Cảnh | Cách dựng |
| --- | --- |
| Đồng hoa | Giữ đồng cỏ, sao và tim từ v10. |
| Bờ hồ | Ghép nền hồ cỏ và bầu trời của trang phim. |
| Vịnh biển | Ghép bờ vịnh và lá cọ với bãi cát, sóng, sao biển và ánh nước. |
| Đảo trên mây | Đặt lớp mây trước toàn cảnh hòn đảo. |
| Đồi anh đào | Vẽ thêm tán anh đào, cánh hoa rơi trên nền hồ. |
| Phòng trăng | Vẽ cửa sổ, đèn dây, tủ sách và thảm riêng cho Usagi Studio. |

Danh sách tên và tệp WebP nằm ở [cấu hình nền](src/config/scenery.js). [Bộ chọn](src/ui/scenery.js) dùng chung [hàm vẽ nền](src/scene/scenery.js) với bản xem trước. [Phòng trăng](src/scene/bedroom.js) có bảng màu sáng và tối. [Hạt sáng](src/scene/air.js) dùng một lưới chung cho cánh hoa, đom đóm và phản chiếu trên biển. Khi thêm nền mới, đặt tệp WebP trong `assets/scenery/`, cập nhật `pictures`, `scenes` và nhánh vẽ nền. Chạy `npm test` và `npm run build` lại.

## Playground

Thanh dưới có **Playground**, **Cho ăn**, **Tắm rửa** và **Tủ đồ**. Mở Playground để chọn **Đứng**, **Vẫy tay** hoặc **Nhảy**. Nút **Hát** bắt đầu một lượt hát và nhảy, rồi chuyển thành **Dừng**. Thu gọn bằng mũi tên trái hoặc Escape. Trang phục, góc nhìn và dáng đã chọn vẫn được giữ. Sau điệu nhảy, bé trở lại dáng đã chọn.

Điệu **Lắc lư** của v3 là mặc định. Bé nghiêng qua lại, nhấc từng chân và vẫy tay. Vào **? → Khi hát** để chọn **Bật nhảy** nếu thích các bước nhảy rộng của v4. Lựa chọn áp dụng khi chạm bụng, nhấn H, bấm Hát và khi bé tự hát. Trình duyệt lưu lựa chọn nếu cho phép dùng bộ nhớ cục bộ.

## Tắm rửa

1. Chọn **Tắm rửa**. Bé tự cất trang phục và đạo cụ rồi bước vào bồn.
2. Giữ và kéo **Xà phòng** qua bụng, đầu, tai và hai bên má. Di chuyển qua lại để tạo bọt. Bé nhắm mắt, cười và lắc tai khi thấy nhột.
3. Khi **Tạo bọt** đạt 100%, kéo **Vòi sen** qua các vùng còn bọt. Đầu tia nước hướng về ngón tay hoặc con trỏ chuột. Có thể nhấc tay rồi xả tiếp. Nếu xả hết trước khi đủ bọt, dùng xà phòng để bắt đầu lại.
4. Khi hết bọt, Usagi rũ nước, bật lên và đội khăn bông. Chọn xà phòng để tắm lại hoặc mũi tên để về sân chơi. Trang phục, đạo cụ và dáng cũ được khôi phục. Lượt tắm dở kết thúc khi bạn rời phòng.

Bạn cũng có thể chạm vào dụng cụ rồi vuốt trực tiếp trên người bé. Dùng bàn phím, nhấn Tab để chọn dụng cụ rồi Enter hoặc phím cách để bé tự chà hoặc xả một lượt. Escape dừng thao tác đang làm. Nhấn Escape khi đã buông dụng cụ để rời phòng tắm. Nút loa điều khiển cả tiếng chà, nước và giọng bé. **Giảm chuyển động** giữ biểu cảm, hạn chế rung và nước bắn.

### Chỉnh phòng tắm

| Thành phần | Nơi chỉnh |
| --- | --- |
| Vùng tạo bọt, độ rộng nét chà, ngưỡng đủ bọt và đường đi bằng phím | [bath.js](src/config/bath.js) |
| Tích bọt theo quãng đường chà, xả từng vùng và trạng thái hoàn tất | [bath.js](src/character/bath.js) |
| Nhắm mắt, nét mặt khi xả, nghiêng đầu, nhịp tai và động tác rũ nước | [bath-pose.js](src/character/bath-pose.js) |
| Chuột, cảm ứng, bàn phím và hủy kéo | [bathing.js](src/input/bathing.js) |
| Khay tắm, lời nhắc, mức bọt, biểu tượng và màu sắc | [bathing.js](src/ui/bathing.js), [bath-art.js](src/ui/bath-art.js), [bath.css](styles/bath.css) |
| Gạch, cửa sổ, kệ và khăn treo | [bathroom.js](src/scene/bathroom.js) |
| Bồn tắm và vịt cao su, bọt, giọt nước, khăn trên đầu | [bathtub.js](src/scene/bathtub.js), [foam.js](src/scene/foam.js), [bath-towel.js](src/scene/bath-towel.js) |
| Tiếng chà và tia nước tạo bằng Web Audio | [bath.js](src/audio/bath.js) |
| Kiểm tra chuyển động, thoát và tắm lại | [bath.test.mjs](tests/bath.test.mjs) |

Tọa độ vùng chà tính theo đơn vị của cảnh, gốc ở giữa hai chân. Khi thêm vùng mới vào `patches`, kiểm tra lại đường đi `pathForKeys` và số chỗ của hai nhóm `EDGE` và `FOAM`. Mỗi vùng cần bốn chỗ cho mỗi nhóm. Bọt trên tai lấy vị trí từ khớp tai trong từng khung hình. Lưới tay và hoạt động ăn vẫn do mô-đun cho ăn quản lý.

## Tủ đồ

Chọn **Tủ đồ** ở thanh dưới. Mở ngăn rồi bấm vào ảnh để mặc ngay. Kéo ngang trên nền để xem các góc, chạm hai lần vào nền để quay về chính diện. Bấm máy ảnh để chụp bé. Tên ảnh có mã bộ đồ. Bấm **Cởi đồ** để trở về Usagi ban đầu. Dùng mũi tên quay lại hoặc Escape để trở lại đúng thanh trước đó. Khi một ô trang phục có tiêu điểm, nhấn ← hoặc → để duyệt qua cả hai ngăn rồi Enter hoặc phím cách để mặc.

| Ngăn | Bộ có sẵn |
| --- | --- |
| Dạo chơi | Đầu bếp, Dã ngoại, Áo mưa, Dâu tây, Kẻ sọc |
| Hóa trang | Lễ hội, Thỏ trăng, Tôm chiên, Mực ống, Thỏ vàng |

Bộ **Áo mưa** có vành mũ xanh nhạt, tay áo viền xanh, nơ đỏ và hai túi. `findLook` nhận mã lưu cũ `duck` và trả về `raincoat`.

Bộ **Lễ hội** có gậy. Bộ **Thỏ trăng** có chày. Bấm nút ngay cạnh tên bộ để cất hoặc cầm lại. Bé tạm cất đạo cụ khi mở **Cho ăn**. Lúc khay đóng, lựa chọn của bạn được khôi phục. Muốn vẫy tay tự do khi đang cầm chày bằng cả hai tay, hãy chọn **Cất chày**. Trình duyệt ghi nhớ mã bộ đồ và trạng thái của từng đạo cụ khi cho phép lưu cục bộ. Các bộ được chọn nguyên bộ.

### Chỉnh trang phục

- [looks.js](src/config/looks.js) chứa tên, màu ô chọn, ngăn tủ và mã. Giữ nguyên `id` để trình duyệt đọc được lựa chọn đã lưu, và `code` để khớp với shader.
- [day.js](src/character/wardrobe/day.js) và [costumes.js](src/character/wardrobe/costumes.js) dựng trang phục từ các khối, đường ống, dây và nơ trong [tailoring.js](src/character/wardrobe/tailoring.js). Hàm dựng nhận nhóm trang phục, hàm tìm bề mặt và nhóm đạo cụ. Đặt các chi tiết cần ẩn khi ăn vào nhóm đạo cụ. Mã [collection.js](src/character/wardrobe/collection.js) dựng mỗi bộ một lần, quản lý mũ, tai và tư thế tay.
- Màu vải nằm trên lưới thân, tay và tai trong [fabric.js](src/character/wardrobe/fabric.js). Họa tiết ca rô và tạp dề dùng [ink.js](src/scene/ink.js). Tệp GLB tĩnh chỉ là dáng gốc. Trang phục được dựng trong ứng dụng Three.js.
- Sau khi sửa bộ đồ, mở trang phát triển, chạy lệnh bên dưới trong bảng điều khiển của trình duyệt để dựng lại ảnh thu nhỏ. Đặt tệp tải được tại [assets/images/looks.webp](assets/images/looks.webp) rồi chạy `npm run build`. Mã xuất ảnh ở [portraits.js](scripts/portraits.js). Nếu thêm số ô hoặc ngăn, nhớ cập nhật số cột và hàng trong mã xuất ảnh, giao diện, CSS và [kiểm thử](tests/wardrobe.test.mjs).

```js
await (await import('/scripts/portraits.js')).download()
```

## Cho ăn

1. Mở **Cho ăn**. Usagi tạm dừng hát, quay về phía bạn và giữ nguyên trang phục. Có 24 món chia đều cho bốn khay **Món tủ**, **Bữa chính**, **Trái cây** và **Bánh ngọt**.
2. Kéo một món tới miệng. Khi bé há miệng và hiện chữ **Thả ra nào!**, thả tay để bé đón lấy món ăn. Nếu thả hụt, bạn có thể thử lại ngay. Bạn cũng có thể bấm hoặc chạm một lần để tự đưa món tới miệng. Với bàn phím, dùng Tab để chọn món rồi nhấn Enter hoặc phím cách.
3. Bé ăn từ một đến ba miếng tùy món, phồng má theo nhịp nhai rồi nuốt. Đồ giòn, trái cây mọng nước và đồ mềm có nhịp và tiếng cắn riêng. Thử cho bé ăn bánh kem để thấy mắt tim, pizza để thấy mắt sao, chanh để thấy bé nhăn mặt hoặc kem ốc quế để thấy bé rùng mình. Khi lời nhắc kéo món hiện lại, bé đã sẵn sàng ăn tiếp.
4. Mũi tên trái đóng khay và đưa bé về dáng đã chọn trong Playground. Escape hủy lượt kéo đang diễn ra, hoặc đóng khay nếu không kéo. Lượt ăn chưa xong sẽ dừng khi đóng khay.

### Khay Món tủ

| Món | Động tác | Mã kiểu ăn |
| --- | --- | --- |
| Bánh mứt | Bé giữ bánh bằng hai tay, cắn ba lần, để lại một ít vụn bên miệng. | `toast` |
| Cà ri | Bé đặt một tay bên tô cà ri trên bàn, tay kia xúc hai thìa rồi thở phào. | `scoop` |
| Anh đào | Bé cầm mỗi tay một quả rồi ăn lần lượt từng bên. | `pair` |
| Mì nóng | Bé gắp mì từ tô trên bàn bằng đũa, chúm miệng hút từng sợi. | `slurp` |
| Pancake | Bé nhấc bánh khỏi đĩa, ngoạm miếng đầu, ngửa người đưa phần còn lại vào miệng. | `flip` |
| Bông cải | Bé dùng nĩa lấy lần lượt ba bông trên đĩa, nhai phồng má rồi thở phào. | `fork` |

Các động tác ăn dựa trên bốn clip mẫu. Bàn gỗ xuất hiện với mì nóng, cà ri, bông cải, pancake, sushi, bánh kem và pudding. Tô và đĩa ở nguyên trên bàn tới cuối bữa. 17 món còn lại dùng tay. HTML chạy ngoại tuyến và không cần tệp MP4. Nút loa điều khiển giọng Usagi cùng các tiếng cắn, chạm thìa hoặc nĩa, hút mì và nuốt. Tùy chọn **Giảm chuyển động** giữ các biểu cảm và bỏ hiệu ứng bật nhảy, rung người, vụn thức ăn khi nhai. Không cần kết nối mạng khi chơi bằng tệp HTML đóng gói.

### Đổi món và biểu cảm

Trong [foods.js](src/config/foods.js), mỗi món có mã duy nhất, tên, loại thức ăn, biểu cảm, màu vụn, lời thoại và kiểu ăn. Nếu bỏ trống kiểu ăn, bé sẽ dùng kiểu `hold` để cầm món bằng hai tay và cắn hai lần. Thêm hình SVG với cùng mã vào [food-art.js](src/ui/food-art.js) trong khung 76 × 76. Khay và món kéo dùng hình SVG. Anh đào, cà ri, mì nóng và bông cải có mô hình riêng trong bữa ăn. Dùng `soft`, `crisp` hoặc `juicy` cho nhịp ăn, dùng `happy`, `star`, `love`, `cold` hoặc `sour` cho biểu cảm. Bố cục hiện xếp sáu món trên một hàng. Khi đổi số lượng, cập nhật lưới trong [food.css](styles/food.css) và số món dự kiến trong [meal.test.mjs](tests/meal.test.mjs).

### Chỉnh nhịp ăn

[meal-styles.js](src/character/meal-styles.js) chứa các mốc cắn và nuốt tính bằng giây. Mã món được ưu tiên trước kiểu ăn chung nên bông cải có ba mốc riêng, còn các món dùng nĩa khác có một mốc. [meal.js](src/character/meal.js) điều khiển nhịp nhai, mắt và miệng. [nibble.js](src/character/nibble.js) cập nhật nét mặt và chuyển động thân. [feeding.js](src/ui/feeding.js) phát tiếng theo mốc của từng món.

### Chỉnh bàn ăn và tay

- [table.js](src/config/table.js) chứa kích thước đặt bàn, danh sách `servings`, tọa độ từng bông cải và khoảng thời gian `forkLead` từ lúc lấy thức ăn đến khi cắn. Khi thêm món dùng nĩa, thìa hoặc đũa, thêm cả mã món vào `servings` và chọn độ cao điểm lấy thức ăn. Khi đổi số bông, giữ số tọa độ trong `florets` bằng số mốc cắn trong `styles.broccoli.bites`.
- [dining-table.js](src/scene/dining-table.js) đặt bàn, khăn lót, đĩa, tô và bông cải trong hệ tọa độ của cảnh. [tableware.js](src/scene/tableware.js) dựng tô, dụng cụ, hơi nóng và sợi mì. [snack.js](src/scene/snack.js) điều phối hiển thị từng món.
- [pickup.js](src/character/pickup.js) đổi từ tọa độ bàn sang tọa độ thân sau khi Usagi cúi đầu. Đầu nĩa đi từ đúng vị trí từng bông đến miệng. [feeding-arms.js](src/character/feeding-arms.js) uốn lưới tay theo đường cong Bézier từ vai đến điểm cầm. Thuộc tính `alongArm` giữ đường viền tay áo trên cánh tay đang uốn. Khi kết thúc, bé dùng lại tay của mô hình gốc.

Để kiểm tra khi đổi mốc, chạy `npm test`. [serving.test.mjs](tests/serving.test.mjs) kiểm tra các mốc cắn, tốc độ khung hình thay đổi, điểm nối vai và điểm cầm trong từng bộ đồ, vị trí tô đĩa khi bé nhai, số bông cải còn lại và việc dọn bàn.

## Tương tác

| Thao tác | Phản ứng | Tệp tiếng |
| --- | --- | --- |
| Chạm hoặc vuốt trán, tai | Nhắm mắt, nghiêng theo tay, ửng má và thả tim | `bryy.mp3` |
| Kéo một hoặc hai má | Nheo mắt, má co giãn và bật lại | `chiikawa-usagi-huh.mp3` |
| Chạm bụng, nhấn H hoặc chọn Hát trong Playground | Lắc lư hoặc bật nhảy, uốn tai, vung đuôi và đổi nét miệng dưới chữ ω | `usagi-singing.mp3` |
| Vẫy tay, nhảy hoặc bật lại loa | Kêu “wula” | `wula.mp3` |
| Mặc đồ | Thay bộ đang chọn, giữ bài hát nếu đang phát | `bryy.mp3` |
| Xoay về sau rồi chạm đuôi | Đuôi nảy, lắc và có nét nhấn hai bên | `bryy.mp3` |
| Cởi đồ | Kêu “hả?” | `chiikawa-usagi-huh.mp3` |
| Chờ ở dáng Đứng | Hát và nhảy sau khoảng 20 giây yên lặng, các lượt sau cách nhau 55 giây | `usagi-singing.mp3` |

Vuốt ngang từ thân hoặc nền để xoay. Chạm hai lần vào nền để trở về chính diện. Khi vùng chơi có tiêu điểm, nhấn X để xoa đầu, H để hát, T để xoay ra sau và lắc đuôi, phím cách để véo má, ← hoặc → để xoay và Home để nhìn thẳng.

Nút loa bật hoặc tắt toàn bộ tiếng. Trong mục **?**, bạn có thể kéo âm lượng, tắt riêng **Hát và nhảy khi đứng chờ** và bật giảm chuyển động. Cài đặt được lưu trên trình duyệt nếu bộ nhớ cục bộ khả dụng.

Tiếng chỉ bắt đầu sau thao tác của người chơi. Lần đầu hãy chạm Usagi hoặc chọn một dáng. Hát khi chờ tạm ngưng lúc đang kéo, đang phát tiếng, khi mở hướng dẫn, ở tư thế khác, khi tắt loa hoặc chuyển sang tab khác. Nếu bạn chạm Usagi khi bé tự hát, đoạn hát sẽ dừng để nhường cho phản ứng mới.

## Mô hình và nét vẽ

- **Bản web** dùng [assets/models/usagi.glb](assets/models/usagi.glb) gồm thân, hai tai, hai tay, hai chân và đuôi. Mã Three.js tạo mắt, miệng, đường viền, màu má, quần áo và chuyển động khi tải trang. Nên giữ các tên lưới, tỉ lệ và hệ trục khi sửa. Mặt hướng về +Z, đuôi ở phía −Z.
- **Bản tĩnh** [dist/Usagi-Cartoon.glb](dist/Usagi-Cartoon.glb) có sẵn nét mặt và đuôi ở dáng đứng mặc định. Chạy `npm run model` để xuất lại sau khi sửa. Dùng trình xem hỗ trợ `KHR_materials_unlit` và loại bỏ mặt sau để thấy viền đúng. Nếu trình dựng hình hiện khối nâu đặc, hãy bật Backface Culling hoặc ẩn các lưới có đuôi tên `Ink`. Bản tĩnh không có xương hay clip hoạt hình.
- **Dựng lại hình khối** chỉ cần khi muốn chỉnh các đường cong bằng mã. [scripts/sculpt.py](scripts/sculpt.py) dùng Python và NumPy, đọc chi từ [scripts/base-v2.glb](scripts/base-v2.glb), rồi tạo lại thân và đuôi. Chạy `python scripts/sculpt.py` sẽ ghi đè lưới cơ sở trong `assets/models/`, nên giữ bản sao nếu đã sửa thủ công.
- **Miệng khi hát** có ba hình khép, hé, mở. Nét ω chung luôn hiện. Biên độ lấy trực tiếp từ tệp đang phát, làm mượt và giữ mỗi hình tối thiểu 80 ms. Khi bật giảm chuyển động, bé giữ một nụ cười cố định lúc hát. Video mẫu chỉ dùng để đối chiếu nét mặt và động tác, không được nhúng vào web.

## Chuyển động theo bài hát

Bốn tệp MP3 gốc được giữ nguyên. Điệu nhảy dùng đoạn hát dài 2,77 giây, tính từ mốc 0,23 giây của `usagi-singing.mp3`.

- **Lắc lư** dùng `swayFrame` trong [dance.js](src/character/dance.js) với tốc độ góc 8,7 rad/s và biên độ ngang 0,093 đơn vị của v3. Nhịp bắt đầu từ giữa khi bật bài. Tay và chân cử động luân phiên. Gốc tai đi theo đầu, ngọn tai và đuôi chuyển động trễ một chút.
- **Bật nhảy** dùng `danceFrame`. Mỗi cặp số trong `landings` là thời gian từ đầu đoạn phát và vị trí tiếp đất theo chiều ngang. Số âm là trái, số dương là phải, 0 là giữa. Nếu đổi độ dài đoạn phát, các bước được co giãn theo thời gian. Để khớp với một giọng mới, có thể chỉnh lại các mốc.

Ứng dụng đọc đồng hồ âm thanh mỗi khung hình để tính độ cao, hướng nghiêng, chân trụ, tay vươn, đà uốn tai và quỹ đạo đuôi. Mảng bóng di chuyển dưới chân. Trên màn hình dọc, hệ thống thu ngắn bước Bật nhảy và chừa khoảng trống cho gậy hoặc chày. Bật **Giảm chuyển động** để bỏ phần nhảy khi hát.

## Mở rộng hoạt động

[Playground](src/ui/playground.js) quản lý riêng các nút dáng và nút hát. Khi thêm trò chăm sóc, tạo mô-đun giao diện riêng trong `src/ui/`, khai báo nút và bảng của hoạt động trong `index.html`, rồi nối các thao tác qua `events` ở `src/main.js`. Đặt logic của hoạt động mới ở mô-đun riêng để có thể dùng lại nhân vật, giọng và hiệu ứng. Có thể dùng [Cho ăn](src/ui/feeding.js) làm mẫu khi thêm các hoạt động tắm, vệ sinh và đi ngủ.

## Chỉnh tính năng ở đâu

| Muốn thay đổi | Tệp nguồn |
| --- | --- |
| Tên tệp, sự kiện phát tiếng, gain, khoảng lặng, thời gian chờ | [src/config/voices.js](src/config/voices.js) |
| Khay, nút quay lại và thông báo ăn | [src/ui/feeding.js](src/ui/feeding.js), [styles/food.css](styles/food.css) |
| Thực đơn, lời thoại và hình món ăn | [src/config/foods.js](src/config/foods.js), [src/ui/food-art.js](src/ui/food-art.js) |
| Kéo thả, vùng miệng 3D và thao tác chạm | [src/input/feeding.js](src/input/feeding.js) |
| Nhịp cắn, nuốt và các mốc biểu cảm | [src/character/meal.js](src/character/meal.js) |
| Má phồng, mắt, miệng, tay ôm món ăn | [src/character/nibble.js](src/character/nibble.js), [src/scene/ink.js](src/scene/ink.js) |
| Vết cắn, vụn thức ăn và nét nhấn | [src/scene/snack.js](src/scene/snack.js) |
| Tiếng cắn, thìa, hút mì và nuốt bằng Web Audio | [src/audio/munch.js](src/audio/munch.js) |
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
| Tủ đồ, nút cất đạo cụ và ảnh thu nhỏ | [src/ui/closet.js](src/ui/closet.js), [styles/closet.css](styles/closet.css) |
| Mũ, trang phục và cúc | [src/character/outfit.js](src/character/outfit.js) |
| Nghiêng đầu, nhịp hát và độ mở miệng | [src/character/reactions.js](src/character/reactions.js) |
| Nhịp lắc lư, mốc đổi bên, độ cao, tầm nhảy | [src/character/dance.js](src/character/dance.js) |
| Biến dạng tai theo đà | [src/character/ears.js](src/character/ears.js) |
| Nét tốc độ và điểm tiếp đất | [src/scene/dance-marks.js](src/scene/dance-marks.js) |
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

Thử vào Đi ngủ khi bé đang mặc áo mưa, đổi ba dáng, chạm bong bóng, chụp ảnh và đánh thức bé. Kiểm tra bé mặc lại áo mưa. Đổi nền ở cả hai chế độ rồi tải lại trang và kiểm tra hai lựa chọn được giữ riêng.

Chạy `npm test` để kiểm tra nhịp thở, ba dáng ngủ, tệp nền, lưới, đuôi, miệng, các tệp tiếng, bộ đếm chờ, chuyển động phản ứng, cả hai ngăn tủ và các trạng thái của đạo cụ. Hãy thử cả bản phát triển lẫn HTML độc lập trên Chrome. Kiểm tra mở và gập Playground, vuốt trán, nhấn H khi nhìn từ sau, kéo má khi mặc đồ, chạm bụng rồi chuyển dáng, tắt loa giữa bài hát, ẩn tab và chụp PNG. Thử tắm bằng một ngón tay, xả ngắt quãng và đóng phòng khi đang tắm. Thử thả hụt, kéo trên điện thoại, chọn món bằng phím cách, đổi khay, đóng khi đang nhai và kiểm tra dáng cũ. Khi thử chế độ chờ, chọn Đứng và không chạm cho tới khi bé hát.

## Nguồn tài nguyên

Năm ảnh nền trong `assets/scenery/` lấy từ [trang phim Chiikawa của Toho](https://chiikawa.toho-movie.jp/). © ナガノ / 2026「映画ちいかわ」製作委員会. Các ảnh nền có nguồn riêng với mô hình. Đây là tài nguyên trên trang quảng bá phim. Các lớp tiền cảnh, hiệu ứng và bố cục trong trò chơi do Usagi Studio dựng thêm.

- [Cỏ và hồ](https://chiikawa.toho-movie.jp/himitsu/img/bg_grassland.webp) và [toàn cảnh đảo](https://chiikawa.toho-movie.jp/himitsu/img/bg_island.webp) trong [chuyên mục về phim](https://chiikawa.toho-movie.jp/himitsu/).
- [Bờ vịnh](https://chiikawa.toho-movie.jp/assets/img2/spitem/bg_pc.webp), [lá cọ](https://chiikawa.toho-movie.jp/atm/img/bg_palm.webp) và [bầu trời](https://chiikawa.toho-movie.jp/assets/img/bg_sky.webp).

Mô hình [Usagi của leehwaishing](https://sketchfab.com/3d-models/usagi-edeb7465e9894aa7b0d205216ffde45d) mang giấy phép [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Phiên bản này kế thừa và chỉnh tỉ lệ các chi, dựng lại thân, đuôi, khuôn mặt, trang phục, nét mực và chuyển động. Bốn MP3 do người dùng cung cấp. [Three.js](licenses/Three-License.txt) và [Nunito](licenses/Nunito-License.txt) có giấy phép riêng đi kèm. `vendor/three.js` là gói đã rút gọn của Three.js r184 và các tiện ích cần dùng.

