# Bản cài native quan sát từ server — 15/11/2026

Huy làm rõ cần dữ liệu server, không dùng App Store làm câu trả lời. Kết quả đọc trực tiếp database Railway **production** qua Console phiên đăng nhập sẵn, trong một transaction SQLite read-only (`DatabaseSync(...,{readOnly:true})`, `PRAGMA query_only=ON;BEGIN`). Chỉ in số tổng hợp; không ghi/sửa dữ liệu nguồn, không deploy hoặc restart.

Mốc transaction: **15/11/2026 01:27:56.671 VN**. Bản ghi nhận cuối: **01:27:56.492 VN**. Đây là snapshot transaction phục vụ truy vấn tổng hợp, không phải lần tải toàn bộ SQLite thành công.

- **1.976 visitor native** từng gửi ít nhất một sự kiện `research_events.data.browser=native`.
- **1.922 visitor native** từng có `first_input`; **418 account ID** xuất hiện trong các sự kiện native.
- Bản cài mới quan sát theo ngày VN: **14/11: 1.501**, **15/11 đến cutoff: 93**. Cộng tất cả ngày ở aggregate.json = 1.976, khớp tổng UI.
- Đơn vị là visitor/bản cài quan sát, không phải người duy nhất hay sự kiện tải package. Có thể tính lại sau đổi/reset ID; không quan sát bản cài chưa gửi telemetry. Không có dữ liệu chứng minh phân phối public/TestFlight cho từng visitor.

## Phương pháp và giới hạn lọc

Đọc schema trực tiếp `sqlite_master` trước query; production không có analytics_manifest (manifest chỉ tạo khi export). `research_events` gồm visitor,user_id,type,occurred,received,data; `research_flags` gồm identity,is_test. Trong transaction lấy MAX(received) toàn bảng, giữ received/occurred <= Date.now() làm cutoff; duyệt data LIKE '%"browser":"native"%' rồi kiểm JSON browser đúng native. Gom visitor duy nhất, first=min(occurred), first_input và account ID; gom ngày VN theo first. Giữ toàn lịch sử trước ngày báo cáo khi xác định mới.

Áp **3 identity có research_flags.is_test=1**, loại visitor hoặc tài khoản khớp và lan theo toàn bộ lịch sử user_id của mỗi native visitor. **0 native visitor** khớp. **Chưa áp danh sách QA private local (186 ID hiện có)**; vẫn có thể lẫn nội bộ/TestFlight chưa gắn cờ. Không gọi số này là số người thật đã xác minh.

Lệnh skill `sh .agents/skills/nham-nhanh-data/pull.sh` dừng trước download do diskFreeGB=11 < minFreeGB=12. Không xóa file; latest.sqlite cũ giữ nguyên và không được dùng tính các số trên. Vì chỉ cần tổng bản cài, lấy aggregate trực tiếp server tránh tải raw DB nhiều GB.

Nguồn runtime: Railway production project 5421b64d-f4b2-4d31-b03a-1f8ddf87ea05, service 8ed91cc7-20d5-47a5-9285-aea52533b4b6, Console Connected instance ff742092. Lần thử schema đầu dùng nhầm package better-sqlite3 không có; sửa sang node:sqlite tích hợp, lần schema và aggregate sau thành công. Hub main 962ba19; giữ thay đổi sẵn có của các luồng khác.
