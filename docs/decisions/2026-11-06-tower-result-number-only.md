# Kết quả Leo Tháp chỉ hiện số tầng trên app

Huy phản hồi ảnh IMG_4692.PNG từ bản local 36 ngày 06/11/2026. Nhãn “Thư viện” khiến màn kết quả có thêm thông tin rời rạc, trong khi cơ chế tiến độ đã dùng số tầng. Theo phản hồi này, bỏ tên tầng phụ ở kết quả app và giữ “Leo tới · Tầng N”. Phạm vi sửa là iOS/Android native. Các tên tầng trong engine và màn khác giữ theo phạm vi hiện tại.

Đã commit `e242378` trên nhánh `codex/app-font-fit-20261106`, nền `8337140`. Suite `solo-result-client` qua. Sửa này có trong binary App Store1.0.1(36), gửi duyệt 06/11 15:14 VN, trạng thái WAITING_FOR_REVIEW; chưa Apple duyệt. iPhone local36/source8337140 vẫn có nhãn cũ; chưa cài binary App Store36 lên máy hoặc phát OTA production. [Release evidence](../../outputs/font-size-probe-2026-11-06/app-review/README.md).
