# Kéo dữ liệu · triển khai bước 1

Ngày 17/11/2026. Huy yêu cầu “Bắt đầu triển khai bước đầu đi” sau kế hoạch sửa đường kéo, rồi tự động chuẩn bị dữ liệu, chuẩn hóa telemetry và dashboard. Phạm vi được giao hiện tại là bước 1. Không coi đây là duyệt chi phí mới, phát hành production hoặc triển khai toàn bộ các bước sau.

Triển khai local cơ chế xuất nền → hỏi trạng thái → tải tiếp cùng artifact, kiểm chứng trước thay bản local. Dùng lại hạ tầng và kết nối analytics chỉ đọc hiện có; giữ allowlist và export full để phản ánh cập nhật/xóa. Client cũ tương thích. Không đổi game rules, tracking hay công thức báo cáo.

Thông số và hành vi kỹ thuật nằm ở `docs/ANALYTICS_ACCESS.md` trong nhánh `codex/analytics-jobs-20261117`, không phải policy sản phẩm. Hướng dữ liệu dài hạn/chi phí vẫn phân biệt đề xuất với quyết định theo [bản 15/11](2026-11-15-analytics-dashboard-direction.md).

Nguồn code, kiểm thử, giới hạn và tiếp tục: [bàn giao bước 1](../../outputs/analytics-pull-2026-11-17/README.md). Production vẫn cần phát hành sau thử staging và Huy duyệt theo [quyết định gom release](2026-11-09-production-once-a-day.md).

## Huy cho triển khai

Lượt tiếp theo Huy yêu cầu “Triển khai đi” sau phần còn lại: thử staging rồi đưa bản sửa lên game thật. Tiến hành staging → kiểm chứng → production riêng phần kéo dữ liệu; không tự gộp các thay đổi tracking/entry của chat khác. Giữ thay đổi boot backup nền `d17d860`. Bổ sung client tải gzip riêng/materialize offline để xử lý dung lượng local thực tế, không thay allowlist hay cấp quyền mới.

Huy xác nhận thêm **“Ghép vào lượt này”** khi hỏi về bản sao lưu 12 giờ đang chờ giờ phát hành. Gom riêng guard đã duyệt (`4aca6d7`) với phần kéo dữ liệu và điều phối I/O, không thay lịch sao lưu hằng ngày.

## Kết quả phát hành và nghiệm thu

Server `d8b4e78` đã phát hành, main descendant `57cddf6` giữ phần này. Client `373989a` chỉ cài helper local, chưa đẩy main để tránh restart giữa lượt xuất. Snapshot production 17/11 07:07:25.509 VN, nhận cuối 07:07:07.425 VN; SHA/gzip/SQLite/36 counts PASS, SQLite local đã cập nhật. Điều phối I/O được thêm để tránh backup/report/export chồng nhau; không coi đây là thay thế kho phân tích riêng. Health vẫn có timeout, telemetry/dashboard và sửa backup hằng ngày chưa thuộc đợt đã hoàn tất này. [Nghiệm thu](../../outputs/analytics-pull-2026-11-17/README.md).
