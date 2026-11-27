# Screen Time v6 — ghép icon thật từ ảnh App Store

17/11/2026. Huy gửi IMG_4968.jpg (sudoku.com) và IMG_4969.jpg (Nhẩm Nhanh), xác nhận hai icon ởv5 vẫn sai. Lượt này cắt và thu nhỏ trực tiếp icon từ ảnh Huy gửi, rồi ghép lên ảnh v5 bằng Core Graphics. Không gọi image_gen hoặc tái tạo hình icon ởv6.

Nguồn:
- /Users/danghuy/Downloads/IMG_4968.jpg: crop x60,y193,w354,h354.
- /Users/danghuy/Downloads/IMG_4969.jpg: crop x60,y102,w354,h353.
- Bỏ nền đen nối biên ngoài góc bo; giữ chi tiết icon, thu nhỏ63×63px, ghép vào hai vùng icon cũ mỗi ảnh.

Đã xem ảnh cắt, chi tiết icon ở kích thước hiển thị và cả hai ảnh hoàn chỉnh. Kiểm tra pixel sau khi ghi PNG: tổng quan7906pixel thay đổi trong vùng icon, danh sách8094pixel; **0pixel thay đổi bên ngoài hai vùng icon mỗi ảnh**. Kích thước853×1844 giữ nguyên, toàn bộ chữ/số liệu/bố cục/đồ thị củav5 giữ nguyên.

## Bộ hiện hành

- [Tuần trước — tổng quan](01-last-week-overview-v3.png)
- [Tuần trước — app](02-last-week-apps-v3.png)
- [Tuần này — tổng quan](03-this-week-overview-v6.png)
- [Tuần này — app](04-this-week-apps-v6.png)

[Chi tiết icon đã ghép](04-this-week-apps-v6-icon-detail.png) · [Crop icon Nhẩm Nhanh từ ảnh gửi](nham-nhanh-app-store-source.png) · [Crop sudoku.com](sudoku-com-app-store-source.png) · [Mã ghép và kiểm tra pixel](repair-icons.swift).

Số liệu Screen Time vẫn là bản dựng theo kịch bản, không phải log thực. Chỉ sửa icon hai ảnh tuần này; không sửa code game,commit,push,deploy hoặc đăng bài. V5 giữ để truy vết.

