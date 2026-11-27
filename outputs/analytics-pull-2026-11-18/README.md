# Kéo dữ liệu và dọn snapshot cũ — 18/11/2026

Theo yêu cầu Huy: kéo dữ liệu mới nhất, thành công rồi xoá snapshot cũ.

- Snapshot: **18/11/2026 15:52:19.473 VN**; dữ liệu nhận cuối: **15:48:20.643 VN**.
- Đã cập nhật `work/analytics/latest.sqlite`, 12.814.057.472 byte; **36 bảng / 14.598.996 dòng**, không thiếu bảng. Dòng dữ liệu không phải số người chơi.
- Lệnh: `sh .agents/skills/nham-nhanh-data/pull.sh`, kết nối Railway chỉ đọc. Lần chạy sandbox không kết nối được; lần chạy có quyền mạng thành công. Cùng lượt xuất tự thử lại trạng thái khi gặp lỗi mạng tạm thời.
- SHA-256 bản tải, gzip/CRC, SQLite `quick_check` và số dòng từng bảng theo manifest đều đạt; helper trả `ok: true`, `localSQLiteUpdated: true`.
- Bản SQLite cũ 18/11 03:39 được thay bằng bản mới sau kiểm tra. Đã xoá `work/analytics/before-ranked-20261116.sqlite.gz`, `latest.sqlite.gz` (snapshot 17/11 07:07) và `latest.sqlite.gz.json`: tổng **2.533.915.121 byte (~2,53 GB)**. Thư mục tải tạm đã được helper dọn; chỉ còn snapshot mới trong `work/analytics`.
- Dung lượng trống sau dọn: khoảng **22,13 GiB**. Các báo cáo/mã phân tích và bằng chứng chuyên đề giữ nguyên.
- Hub `main` tại `6e4ff540`, có thay đổi của các chat khác được giữ nguyên; không sửa code game, commit, push hoặc deploy. Chỉ tải và xác nhận dữ liệu, chưa phân tích người chơi.

[Kết quả tổng hợp và danh sách file đã xoá](result.json). Raw SQLite giữ private ở `work/`, không đưa vào Git hoặc upload.
