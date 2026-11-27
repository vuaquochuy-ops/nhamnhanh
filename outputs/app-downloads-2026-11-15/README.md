# Lượt tải app — xác minh 15/11/2026

Đọc trực tiếp App Store Connect bằng Safari lúc 01:24:07 15/11/2026 VN, phiên đã đăng nhập. [Nguồn Apple](https://appstoreconnect.apple.com/apps/6823474910/analytics/metrics?chartType=singleaxis&dateSpec=ltd&frequency=day&measureKey=totalDownloads).

- Metrics → Downloads: Total Downloads → Lifetime (`dateSpec=ltd`), không có bộ lọc bổ sung. Apple hiển thị **339 lượt tải**, khoảng 03–12/11/2026 UTC. Dữ liệu mới nhất trên giao diện là ngày 12/11, chưa phải tổng đến thời điểm quan sát.
- Bảng ngày UTC: 04/11: 2; 05/11: 2; 06/11: 6; 07/11: 193; 08/11: 37; 09/11: 29; 10/11: 31; 11/11: 18; 12/11: 21. 03/11 dấu gạch. Cộng các ngày có số = 339, khớp tổng UI.
- Tăng 39 lượt so với 300 đã xác minh đến 10/11. Chỉ số là lượt tải tổng, có tải lại; không gọi là người duy nhất hoặc thiết bị đã mở app. Chưa đọc First-Time Downloads/Redownloads riêng trong lần này.
- Lệnh skill `sh .agents/skills/nham-nhanh-data/pull.sh` đã thử một lần, diskFreeGB=12/minFreeGB=12, trả lỗi kết nối chung và previousSnapshotUnchanged=true. Không dùng SQLite để suy số tải; không có snapshotAt/lastReceivedAt mới. Bản SQLite cũ giữ nguyên.
- Chỉ đọc Apple, không thay quyền, không sửa ứng dụng, không deploy. Hub main `962ba19`, working tree đã có nhiều thay đổi từ các công việc khác và được giữ nguyên. Dữ liệu tổng hợp ở aggregate.json, không chứa bản ghi người chơi.
