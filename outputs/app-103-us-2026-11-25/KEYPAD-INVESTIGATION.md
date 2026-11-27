# Bàn phím số trên app: bấm nhanh "12" mất số 2 (điều tra, Draft 26/11/2026)

Huy báo 26/11: trên app iOS, gõ nhanh (ví dụ "12") thì số thứ hai không được nhận ổn định, rất khó chịu.

Nguồn đọc: code `claude/app-1.0.2-20261116` @`d322d2a` (bản trên Store): `src/components/NumPad.tsx`, `src/engine/inputGuard.ts`, `src/engine/useGame.ts`, React Native Fabric `RCTSurfaceTouchHandler.mm`. Số liệu: snapshot có sẵn **12:04:23 VN 26/11** (nhận cuối 11:59:09 VN), không kéo mới. Chưa thử trên máy thật.

## 1. Đã loại trừ (có bằng chứng)

| Giả thuyết | Kết quả |
|---|---|
| Bộ lọc "một ngón chỉ nhập một lần" của app chặn nhầm | **Không.** App đếm số lần chặn này (`duplicatePointers`) trong mỗi ván: **0 lần** trên 25.807 ván app (bản 1.0.1 + 1.0.2, từ 17/11). |
| Bộ lọc "chạm thuộc câu cũ" chặn nhầm | **Gần như không.** `staleInputs` = 85 lần trên 1.468.566 lần bấm được nhận (0,006%). |
| Ghép số sai do đọc trạng thái cũ (bấm 2 phím trong cùng một khung hình) | **Không.** `useGame.press` cộng số vào biến ref (`input.current`), không dùng state cũ. |
| App để iOS bỏ ngón thứ hai khi ngón đầu chưa nhấc | **Không.** Fabric bật `multipleTouchEnabled` cho mọi view. |

Nghĩa là: **khi chạm tới được code của app thì không mất**. Số bị mất ở chỗ app không thấy và không đếm được.

## 2. Nghi vấn còn lại (theo khả năng, chưa thử máy thật)

1. **Chạm rơi vào khe giữa các phím.** Phím cách nhau 8 pt (ngang và dọc); chạm vào khe không thuộc phím nào nên bị bỏ, không có tiếng, không đếm. Gõ nhanh bằng ngón cái thì điểm chạm lệch nhiều hơn. Ước tính trên iPhone 402 pt: phím ~120×64 pt, khe chiếm ~**12% diện tích bàn phím**. Khớp với "không ổn định" (lúc được lúc không).
2. **iOS hoãn chạm gần mép dưới màn hình** (vùng vuốt về Home). Hàng phím cuối gần thanh Home có thể bị iOS giữ lại hoặc hủy chạm khi gõ nhanh. App chưa báo iOS "ưu tiên chạm của app ở mép dưới". Ảnh hưởng hàng dưới cùng nhiều nhất.
3. **Luồng JS bận làm phím phản hồi trễ.** Mỗi lần bấm, app gọi rung + tiếng + vẽ lại ô đáp án trên cùng luồng JS. Nếu luồng bận (đồng hồ, hiệu ứng combo, gửi số liệu), số vẫn được nhận nhưng hiện chậm; người chơi tưởng mất và bấm lại → sai. Không làm mất số nhưng làm "không mượt".
4. **Chạm bị hủy (touchCancel) khi ngón trượt nhẹ lúc gõ nhanh** trên Fabric: hiện app nhận số ngay lúc chạm xuống nên ít khả năng, nhưng cần xác nhận bằng log.

## 2b. Web vs app (Huy 26/11: chơi web thấy ổn)

Cùng một file `src/components/NumPad.tsx`, cùng bố cục, cùng khe 8 pt. Khác ở 3 chỗ:

| | Web | App iOS |
|---|---|---|
| Nhận chạm | `onPointerDown` do trình duyệt gọi thẳng | `onTouchStart` đi qua bộ xử lý chạm của React Native (Fabric) rồi mới tới JS |
| Mã ngón tay | Mỗi lần chạm một mã mới | iOS dùng lại mã nhỏ (0, 1, 2…), app phải tự nhớ ngón nào đã nhấc |
| Phản hồi mỗi lần bấm | Tiếng qua Web Audio, rung web | Tiếng qua trình phát âm thanh native (đọc trạng thái, tua về đầu rồi phát) + rung native, gọi ngay sau khi nhận số |

**Hệ quả:** nếu Huy chơi web **trên cùng iPhone đó** mà ổn, thì nghi vấn "khe phím" (mục 2.1) yếu đi, vì web cũng có khe y hệt. Khi đó nghi nhiều nhất là phần **chỉ app mới có**: đường chạm của React Native và việc phát tiếng/rung native mỗi lần bấm (mục 2.3), cộng mép dưới (mục 2.2, web Safari có thanh địa chỉ đẩy bàn phím lên cao hơn mép). Nếu Huy chơi web trên máy tính bằng bàn phím thật thì không so được.

Bước đo ở mục 3 thêm một phép thử nhanh: **tắt âm thanh và rung** trong Cài đặt rồi gõ lại "12". Nếu hết mất số thì nguyên nhân nằm ở phần phát tiếng/rung native.

## 2c. Cập nhật 26/11: web trên cùng iPhone thấy tốt hơn app (Huy và một người bạn)

Vậy khe phím không phải nguyên nhân chính (web có khe y hệt). Nghi nhiều nhất là các phần **chỉ app có**:

1. **Phím không "lún" khi ngón trước chưa nhấc.** Trên app, hình phím lún xuống lấy từ cơ chế "ai đang giữ nút" của React Native (`Pressable` → `pressed`). Mỗi lúc chỉ một nút được giữ: gõ nhanh hai ngón, ngón 2 chạm khi ngón 1 chưa nhấc thì phím 2 **không lún** dù số vẫn được nhận. Mắt thấy phím không phản ứng → cảm giác "không nhận". Ngoài ra React Native giữ trạng thái lún tối thiểu **130 ms** (`DEFAULT_MIN_PRESS_DURATION`), gõ nhanh thì phím 1 còn đang lún khi đã bấm phím 2.
2. **Mỗi bước đi qua JS rồi mới vẽ:** chạm → gửi sang JS → JS đổi trạng thái → vẽ lại phím và ô đáp án ở khung hình sau. Mỗi chặng có thể thêm 1 khung hình (~16 ms); nếu JS đang bận (đồng hồ, hiệu ứng combo) thì trễ hơn. Web vẽ trong cùng một luồng nên ngắn hơn.
3. Mép dưới màn hình (mục 2.2) và câu nhảy ngay khi đủ số (đúng "12" là sang câu mới, người chơi không kịp thấy "12" trong ô) làm cảm giác càng khó nói.

## 3. Đề xuất (chờ Huy duyệt; đưa vào 1.0.3 nếu Huy đồng ý)

**Bước 0 – Huy tự đo trong 5 phút (không cần code):** dùng một máy khác quay **slow-mo 240 fps** màn hình iPhone khi gõ "12" nhanh, một lần trên app, một lần trên web Safari. Đếm số khung hình từ lúc ngón chạm đến lúc phím lún / số hiện. Mỗi khung = ~4 ms. Gửi Claude 2 video là đủ so.

**Bước 1 – đo trên máy thật trước khi sửa (Codex, bản dev trên iPhone của Huy):**
- Bật chế độ ghi tạm (chỉ bản dev): ghi mọi chạm thô ở cấp toàn bàn phím (tọa độ, giờ, có trúng phím nào không), số lần JS nhận, độ trễ chạm → hiện số.
- Huy gõ nhanh 30 lần "12", "48", "70" bằng một ngón và hai ngón; ghi lại lần mất rơi vào nguyên nhân nào ở mục 2.

**Bước 2 – sửa theo kết quả, gợi ý sẵn:**
- **Phím lún theo chạm, không theo "ai đang giữ nút":** đặt trạng thái lún ngay trong `onTouchStart` của từng phím (nhiều phím lún cùng lúc được), bỏ mức giữ tối thiểu 130 ms; thời gian lún ngắn như web.
- **Bớt chặng qua JS:** cân nhắc cho phím lún chạy trên luồng giao diện (Reanimated đã có trong app) để không chờ JS.
- **Khe phím:** một vùng chạm phủ cả bàn phím, chia theo tọa độ cho phím gần nhất (khe giữa hai phím thuộc về phím gần hơn). Giao diện không đổi (vẫn khe 8 pt), chỉ đổi vùng nhận chạm.
- **Mép dưới:** báo iOS ưu tiên chạm của app ở mép dưới khi đang trong ván (cần một dòng native, ví dụ `preferredScreenEdgesDeferringSystemGestures`), hoặc nâng bàn phím thêm vài pt.
- **Phản hồi trễ:** vẽ phím nhấn và số lên ô đáp án trước, rung/tiếng sau; đo thời gian từ chạm đến lúc số hiện, mục tiêu < 50 ms.
- Thêm đếm `missedTaps` (chạm trong vùng bàn phím mà không ra số) vào sự kiện ván, để theo dõi sau khi sửa.

**Phạm vi:** chỉ bàn phím số trong ván (Nước Rút, Cháy Não, Leo Tháp, Đấu hạng, 1v1, Nhóm, Học Hành dùng chung `NumPad`). Không đổi bố cục, màu, cỡ phím đã duyệt.

## 4. Huy giúp xác nhận (để thử đúng)
- Chơi web thấy ổn là trên **cùng iPhone (Safari)** hay trên máy tính?
- Thử **tắt âm thanh + rung** trong Cài đặt app rồi gõ nhanh: còn mất số không?
- Gõ bằng **một ngón hay hai ngón cái**?
- Bàn phím kiểu **máy tính (7-8-9 trên)** hay **điện thoại (1-2-3 trên)**?
- Máy iPhone nào, chế độ nào hay bị nhất?
