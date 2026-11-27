# Home phương án B — prototype (Đã chốt)

27/10 — Huy yêu cầu refine UI app, bắt đầu từ màn home; xem 4 phương án (A hiện tại, B chơi tiếp một chạm, C ba thẻ chế độ, D luyện tập thành tab) rồi chọn thử B.

- Nền so sánh: `src/native/NativeHomeScreen.tsx` tại checkout `work/ios-local-device-20261027`, HEAD `d797257`.
- Prototype: [prototype.html](prototype.html) — HTML tương tác độc lập, số liệu ví dụ. **Chưa sửa code app**, chưa build/máy thật.
- Kiểm tra: browser pane, khung 390×844 và 375×667 (SE): nút chơi ở 320pt trên SE, thẻ luyện tập vẫn trong màn đầu; đổi chế độ, sheet hành trình/cài đặt/cách chơi chạy.

## Thay đổi so với A
- Câu đùa gộp với lời chào thành một dòng.
- Bỏ hàng tab chọn chế độ; thẻ chính = chế độ chơi gần nhất (`lastMode`), hai chế độ còn lại thành thẻ nhỏ có kỷ lục, chạm để đưa lên thẻ chính.
- Nút ghi rõ việc ("Chơi bậc 2"); giữ thẻ bậc, mốc, chuỗi 2/3, ghi chú chưa xác nhận, sheet hành trình.
- Luyện tập thành thẻ đậm có gợi ý; rỗng thì nói rõ, không tự chọn bài (theo quyết định home gợi ý 24/10).
- Bỏ dòng "Có bạn, vui hơn" (đã có tab Cùng bạn); âm thanh/bàn phím/góp ý gom vào chân trang.
- Máy thấp: ẩn chấm 3 lượt, lời mô tả, giảm padding như logic `compact` hiện tại.

## Đã chốt
- 27/10 — Huy chốt: thẻ chính theo chế độ chơi gần nhất (`lastMode`), như prototype.
- 27/10 — Huy chốt phương án B; [quyết định](../../docs/decisions/2026-10-27-app-home-option-b.md) ghi mặc định cho hai điểm còn mở.

## Mặc định đã ghi (Huy có thể đổi)
- Gợi ý luyện tập trên home dùng chung selector của Góc luyện tập.
- Ô Apple Pencil (iPad) giữ ngay dưới nút chơi.
