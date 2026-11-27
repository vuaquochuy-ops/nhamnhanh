# App: cỡ chữ cố định, phép tính không bị cắt, luật trong "Xem cách chơi"

Trạng thái: **Huy đã chốt 06/11/2026. Đã triển khai local tại `8337140` cho app 1.0.1 (36).** OTA preview đã publish và quay về bundle nhúng cho cả hai nền tảng. Huy đã nghiệm thu local36/source8337140 trên iPhone; source mới nhất e242378 đã build/upload và gửi App Review36 (WAITING_FOR_REVIEW), chưa Apple duyệt. [Báo cáo](../../outputs/font-size-probe-2026-11-06/STATUS.md).

## Vì sao
- iPhone XS Max của bạn Huy mất chữ số cuối của phép tính ("50% của 460" → "50% của 46"). Nguyên nhân: máy bật Cỡ chữ hệ thống lớn hơn một nấc, app không chặn phóng chữ, và công thức cỡ phép tính đoán thiếu độ rộng thật khoảng 4% nên không còn khoảng an toàn. Huy tái hiện được trên 13 Pro Max khi tăng cỡ chữ.
- Rà 76.713 câu trên 11 cỡ màn: ở cỡ chữ mặc định chưa có câu nào bị cắt, nhưng 15% số câu sát mép và cỡ phép tính nhảy 36–72pt.

## Đã chốt
1. Toàn app dùng cỡ chữ cố định, không theo cài đặt hệ thống, có test rào chắn. Lý do: giống cách các game làm; bố cục vùng chơi tính chính xác theo màn hình; Huy chọn thay vì phóng chữ có giới hạn cho các màn đọc.
2. Phép tính đo bằng bảng độ rộng ký tự thật, được rộng tới lề 24pt, có lưới tự thu nhỏ.
3. Cỡ phép tính theo 6 bậc (72·64·57·51·45·40 trên iPhone thường), giảm cảm giác "cỡ không chuẩn".
4. Chỉ tăng 2 chỗ chữ nhỏ: tem BÉT VÁN 12pt; ngai vàng compact 10pt, bỏ "#hạng" ở người quỳ, "BẠN ĐÓ!" lên trên bảng tên. Các chữ nhỏ khác giữ nguyên để không phá bố cục đang chạy tốt.
5. "Xem cách chơi" ở Home hiện luật, dùng chung nguồn với thẻ luật; Nước Rút có nút này; luật Leo Tháp viết lại theo t4.
6. Ghi fontScale vào tracking để biết tỷ lệ người bật chữ to.
7. Bật cập nhật OTA (Expo Update) từ bản 36. Bản 35 không có OTA. Bắt đầu bằng gói miễn phí (1.000 người nhận/tháng, 100 GiB). Mỗi lần đẩy OTA production cần lệnh riêng của Huy, đẩy từng phần (10% → 100%) và có cách quay lại bản trước. Sửa chạm native vẫn phải build mới.

Web không đổi hành vi.

Spec, số liệu, ảnh duyệt và prompt: [PLAN](../../outputs/font-size-probe-2026-11-06/PLAN.md).
