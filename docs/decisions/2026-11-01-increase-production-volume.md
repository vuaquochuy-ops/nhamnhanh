# Tăng volume production lên 10 GB

Trạng thái: **Huy đã duyệt và đã áp dụng, 01/11/2026 khoảng 16:40 VN.**

Nguồn: chat Railway/storage; sau khi Huy báo đã nâng Pro và trợ lý đề xuất tăng volume hiện có từ 5 GB lên 10 GB, Huy yêu cầu “Tăng lên đi”, sau đó “tiếp tục”.

Lựa chọn: tăng chính volume `/data` của production lên **10 GB** bằng Railway Live Resize để có khoảng trống và giữ nguyên cách truy cập kết quả/tiến độ người chơi. Không triển khai nén log, không chuyển/xóa backup. Đây là cập nhật hạ tầng, không phải phát hành code.

[Bằng chứng và giới hạn](../../outputs/volume-resize-2026-11-01/README.md): dashboard `10.00 GB`, service Online; health16:40:10VN DB ready+writable/error null, còn khoảng5,15GB khả dụng. Tăng dung lượng không khắc phục riêng thời gian startup tạo backup.
