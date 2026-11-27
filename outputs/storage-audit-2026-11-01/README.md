# Kiểm kê volume production — 01/11/2026

Kiểm tra khoảng 15:15–15:18 VN theo yêu cầu Huy: thứ gì chiếm dung lượng, có thể dọn gì không mất dữ liệu người chơi, do nhiều người truy cập hay do lưu tích lũy. **Chỉ đọc production; chưa xóa, VACUUM, checkpoint, đổi retention/cấu hình hoặc deploy.**

## Kết luận

Dung lượng chủ yếu là dữ liệu tích lũy: log hành vi/câu hỏi và phản hồi luyện tập được lưu để chống xử lý lại thao tác. Không thấy file rác lớn để xóa ngay. Đây là vấn đề dung lượng lưu trữ, chưa có bằng chứng quá tải truy cập đồng thời gây sự cố vừa rồi. Lần 502 trước trùng startup container đã được ghi riêng ở [chẩn đoán](../server-startup-diagnosis-2026-11-01/README.md).

`df -B1 /data` trên container hiện hành: filesystem **4.685.873.152 byte**, đã dùng **4.220.383.232 byte**, còn dùng được **448.712.704 byte**, Use% **90%**. Dùng số trực tiếp filesystem cho kiểm kê này; không đồng nhất với DISK_USAGE_GB tổng hợp đã đọc ở lượt trước hoặc sizeMB cấu hình. GB/MB bên dưới là thập phân; `du -ak` trả KiB.

| File/nhóm | Dung lượng quan sát | Vai trò |
| --- | ---: | --- |
| `/data/nham-nhanh.sqlite` | 3.289.530.368 byte (~3,29 GB) | Database chính |
| Hai backup gzip | 923.139.900 byte (~923 MB) | Hai điểm phục hồi database |
| SQLite WAL | 7.328 KiB (~7,50 MB) | Nhật ký giao dịch đang hoạt động, không phải log rác |
| SQLite SHM | 32 KiB | Phối hợp truy cập WAL |
| Khác | Rất nhỏ | lost+found, status và metadata filesystem |

Backup hiện có:

- `nham-backup-20261031T174013815Z.sqlite.gz`: **457.363.045 byte**, ngày 01/11 00:40:13 VN theo tên file.
- `nham-backup-20261101T081119363Z.sqlite.gz`: **465.776.855 byte**, ngày 01/11 15:11:19 VN theo tên file; health xác nhận hoàn tất 15:12:49 VN.
- `status.json`: 100 byte. Không thấy partial/snapshot bỏ quên lớn trong `/data`.

## Bên trong database

Đo qua `node:sqlite`, mở `{readOnly:true}`, `PRAGMA query_only=ON`, cache giới hạn 4 MiB, busy_timeout 1,5 s, đọc `dbstat` và metadata. Nhóm theo `sqlite_schema.tbl_name` để cộng cả index vào đúng bảng, tránh đếm index hai lần. Lượt quét dbstat ~8.665 ms trong tiến trình riêng, không chạy query duyệt bảng trên event loop của game. Kích thước thay đổi nhẹ giữa các phép đo khi người chơi vẫn gửi dữ liệu.

| Bảng, đã gồm index | MB | Index nằm trong tổng MB | Vai trò |
| --- | ---: | ---: | --- |
| research_events | **2.209,07** | 357,33 | Log hành vi và chi tiết câu hỏi |
| training_requests | **476,67** | 4,86 | Yêu cầu + phản hồi cho retry/idempotency luyện tập |
| versus_study_event_owners | 166,51 | 91,04 | Nối event với owner, cũng được logic lịch sử sử dụng |
| guest_tickets | 115,91 | 13,81 | Vé và kết quả khách, gồm dữ liệu cần claim/lịch sử |
| training_game_evidence | 103,43 | 2,94 | Bằng chứng ván chơi phục vụ luyện tập |
| skill_stats | 68,05 | 24,97 | Thống kê kỹ năng |
| tower_chunks | 36,82 | 0,12 | Log phân đoạn Leo Tháp |
| events | 30,85 | 17,15 | Tracking tương thích cũ |
| training_library_events | 27,74 | 6,80 | Đo luồng thư viện luyện |
| sprint_mastery_attempts | 18,15 | 8,15 | Lịch sử xét bậc Nước Rút |
| training_owners | 6,86 | 0,02 | Trạng thái luyện tập |
| runs | 5,67 | 4,22 | Kết quả tài khoản |

Riêng `training_requests`: **47.912 dòng**, body **19.572.777 byte**, response **414.233.355 byte**. Code `server/training.ts` đọc phản hồi cũ theo `(owner, requestId)` để replay yêu cầu trùng và từ chối tái dùng requestId cho body khác. Không có thời hạn xóa chung được xác nhận cho các dòng này; không coi chúng là cache có thể xóa tùy ý.

SQLite page_size 4.096, freelist_count **0**, journal_mode WAL. Không có trang đã giải phóng để thu hồi ngay. `dbstat.unused` có khoảng trống bên trong các trang đang dùng (riêng research_events ~332,1 MB); đó không phải file rác hay phần chắc chắn có thể hoàn trả hết. Chưa thử viết lại/nén/VACUUM; ổ còn ~449 MB không đủ cho cách viết lại toàn database cần nhiều dung lượng tạm. Không tự drop index: các index phục vụ truy vấn/hành vi hiện hành.

## Lượng dữ liệu tích lũy

Áp dụng skill nham-nhanh-data, kéo **snapshot mới** bằng kết nối analytics chỉ đọc đã có, lưu trong private tmp ngoài Git. Snapshot **15:15:40 VN 01/11**, event server nhận cuối **15:15:36 VN**. Manifest/schema/quick_check/counts đã kiểm tra bằng pull script; snapshot phân tích không dùng làm backup phục hồi.

- `research_events`: **1.338.015 bản ghi**, lịch sử nhận từ 03/10 đến mốc snapshot; **10.350 visitor ID** xuất hiện, không đồng nghĩa 10.350 người.
- JSON cột data tổng **1.229.055.695 byte**, source **73.227.485 byte**, chưa gồm cột khác, index và cấu trúc trang.
- research_flags hiện **0 dòng**; kiểm kê lưu trữ đếm cả dữ liệu test/QA vì chúng cũng chiếm đĩa, không gọi đây là số người chơi thật đã lọc.

| Ngày VN theo received | Event | Visitor ID trong ngày | MB JSON data, chưa gồm index/cột khác |
| --- | ---: | ---: | ---: |
| 28/10 | 278.007 | 2.654 | 278,01 |
| 29/10 | 146.080 | 1.078 | 153,66 |
| 30/10 | 98.493 | 660 | 101,61 |
| 31/10 | 76.892 | 414 | 79,06 |
| 01/11 đến snapshot | 27.443 | 161 | 27,34 |

Đây là lượng dữ liệu ghi tích lũy theo ngày, **không phải số truy cập đồng thời**, không dùng trực tiếp để dự báo ngày đầy volume. Người chơi/thao tác nhiều hơn sẽ làm log và backup lớn hơn; các record cũ vẫn còn sau khi người chơi rời game.

**Không xóa toàn bộ heartbeat/combo_reach để dọn log:** snapshot có 101.302 heartbeat chứa mảng questions với 489.322 phần tử; 108.901 combo_reach chứa 459.088 phần tử. Đây là số phần tử ghi nhận, không khẳng định câu hỏi duy nhất. Source `src/engine/engagement.ts` lấy các câu đang chờ bằng `pending.splice(0,40)` khi tạo telemetry; các dòng này có thể mang chi tiết đúng/sai cần cho phân tích và lịch sử luyện tập.

## Có thể dọn gì an toàn

1. **Ứng viên rõ nhất: chuyển backup cũ ra ngoài volume.** File cũ ~457 MB chỉ nên xóa tại server sau khi tải ra nơi riêng, kiểm SHA-256, gzip integrity và khả năng mở/khôi phục SQLite của bản sao, đồng thời xác nhận vẫn giữ điểm phục hồi phù hợp. Việc này không xóa record ở database hiện hành nhưng thay đổi phạm vi bảo vệ backup. Chưa thực hiện tải/xóa/kiểm restore trong audit này. Hiện chỉ có hai bản; không gọi chúng là backup thừa.
2. **Không có file rác lớn để dọn ngay.** WAL chỉ ~7,5 MB, không giải quyết dung lượng và không được xóa thủ công; tránh xóa `.sqlite`, `-wal`, `-shm`, training evidence, owner mapping hoặc tracking cũ theo cảm tính.
3. **Giải pháp lâu dài, chưa triển khai:** tách nơi lưu backup khỏi volume database; tối ưu cách lưu JSON/response không mất nội dung; thiết kế thời hạn replay của training_requests trước khi cho phép dọn; nếu lưu trữ analytics lịch sử ở nơi khác thì phải giữ khả năng truy vấn và các phụ thuộc luyện tập. Xóa dữ liệu cũ không có bản lưu đầy đủ sẽ mất lịch sử và nằm ngoài mục tiêu Huy.
4. Tăng dung lượng là phương án giữ toàn bộ dữ liệu hiện có để có khoảng trống vận hành trước khi tối ưu. Chưa đổi gói hoặc resize; dashboard đang hiển thị Hobby có tối đa 5 GB storage. Không đưa ra giá/ủy quyền mua gói trong audit.

Source backupWorker hiện giữ tối đa ba gzip tự tạo và có nhánh bỏ bản cũ để đủ chỗ trước khi chép backup mới, cố giữ ít nhất một bản cũ. Hiện quan sát hai bản; chưa có log chứng minh chính xác bản nào từng bị nhánh này dọn. Không tự sửa chính sách backup/migration.

## Xác minh và điểm tiếp tục

Health sau audit khoảng **15:18 VN**: `ok:true`, storageReady, DB ready+writable, freeBytes **448.712.704**, error null, backup mới vẫn được xác nhận. Không reset dữ liệu, restart/deploy, sửa checkout runtime hoặc đổi cấu hình. Source đã kiểm tra: `work/sprint-result-20261031`, branch `codex/blitz-tower-results-20261101`, HEAD **8647a26**, working tree sạch. Hub có thay đổi của nhiều chat; chỉ thêm báo cáo này và ghi mốc CURRENT.

Nguồn: Railway Console đã đăng nhập, `df`, `du`, metadata file, SQLite dbstat/PRAGMA/aggregate; snapshot allowlist mới và source đúng commit. Railway connector không cung cấp shell/file inventory nên dùng Console UI để chạy các lệnh chỉ đọc. Raw snapshot vẫn private; tài liệu chỉ giữ số tổng hợp. Sau phân tích đã nén riêng snapshot tạm do chat này tạo (2.301.186.048 → 332.884.148 byte), kiểm SHA-256 dữ liệu giải nén trùng trước bỏ bản local chưa nén; không dọn backup hoặc dữ liệu trên server.
