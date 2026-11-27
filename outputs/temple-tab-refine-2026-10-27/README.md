# Refine UI tab Ngôi đền — đề xuất (Draft)

27/10 — Phần 4 của đợt refine UI app (home B, luyện tập P1, Cùng bạn B đã chốt). Chưa sửa code, chưa prototype.

Nền: `src/native/NativeTempleScreen.tsx` + `NativeTempleStage.tsx` ở checkout `work/ios-local-device-20261027` (HEAD `d797257`). Giữ đền đêm xanh theo quyết định 19/10 ("Đền giữ đêm xanh"), nên đây là ngoại lệ nền tối của quy tắc chung.

## Điểm chưa ổn
- Thứ tự tab Cháy Não / Nước Rút / Leo Tháp / NQ khác home; tab chữ 11pt, không có màu chế độ.
- Thẻ "bạn" nằm giữa bục và danh sách: cuộn xuống xem hạng 4+ là mất thẻ và nút chơi.
- Khoảng cách tới người kế trên chỉ là một dòng chữ nhỏ.
- Nhiều dòng chú thích (phiên bản luật, luật cũ, NQ không phải IQ, đồng bộ) xếp liền dưới đáy.

## Phương án
- A hiện tại.
- B giữ đền, ghim "bạn" ở đáy (đề xuất): tab theo thứ tự home có màu chế độ; bục to hơn có tên + thành tích; danh sách 4+; thẻ bạn ghim đáy với hạng, thành tích, thanh tiến tới người kế trên và nút chơi đúng chế độ; chú thích/phiên bản gom vào nút ⓘ.
- C đưa "bạn" lên đầu: hạng + khoảng cách lớn ngay dưới tab, bục và danh sách nhỏ lại bên dưới. Động lực cá nhân rõ hơn nhưng đền mất vai trò chính.
- Hành trình 5 bậc Nước Rút giữ ở tab con như hiện tại cho cả B và C.

## Quyết định hướng và prototype (28/10)
Huy: "để giữ nguyên theo hiện tại và xử lí" bốn điểm chưa ổn — không đổi bố cục (không theo B/C). [prototype.html](prototype.html), chưa sửa code app.
1. Tab: Nước Rút, Cháy Não, Leo Tháp, NQ (thứ tự home); chữ 14pt; vạch màu chế độ, tab đang chọn đổ màu chế độ (NQ màu vàng đền).
2. Thẻ của bạn giữ vị trí cũ; khi nút trong thẻ cuộn khỏi màn, thanh ghim đáy (trên tab bar) hiện hạng, thành tích, khoảng cách và nút chơi đúng chế độ; cuộn lên thì ẩn.
3. Khoảng cách tới người kế trên: khối riêng trong thẻ của bạn (số lớn + đường đua bạn → người đó); dòng người kế trên trong danh sách được đánh dấu "kế trên bạn".
4. Chú thích gom vào nút ⓘ (sheet "Về bảng …"): cách xếp, ván chờ đồng bộ, NQ không phải IQ, kỷ lục luật cũ, đang xem luật cũ/gộp luật, và chọn phiên bản luật; nút ⓘ có chấm đỏ khi có ván chờ hoặc đang xem luật cũ.
- Giữ: đền đêm, tiêu đề serif, bục 3 người, tab con Hành trình của tôi, câu chữ hiện tại, danh sách top 50.
- Kiểm tra browser pane: thanh ghim hiện/ẩn theo cuộn; ⓘ đúng nội dung theo chế độ; khách/chưa có thành tích đúng câu cũ; không tràn ngang ở 852pt/667pt. Tên/số/hạng là ví dụ; đền vẽ lại gần đúng từ NativeTempleStage.
