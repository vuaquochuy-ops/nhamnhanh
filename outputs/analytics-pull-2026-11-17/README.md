# Bước 1 · kéo dữ liệu đáng tin cậy

Đã phát hành phần server lên production theo Huy yêu cầu “Triển khai đi”, kèm bản sao lưu 12 giờ theo xác nhận “Ghép vào lượt này”. Đã tải snapshot production thật và kiểm chứng SQLite trên máy thành công. Đây là bước sửa đường xuất/tải dữ liệu; kho phân tích riêng, telemetry đầy đủ và dashboard vẫn là phần tiếp theo.

## Code và phát hành

- Server: main fast-forward `24983c1 → d8b4e78`; Railway `f62df6e5-30aa-4b6f-b0de-5e993edcc696` SUCCESS, Vercel `4xdGT3hhbnf55ZZ6sTznVXFAMTwE` success. Sau đó chat khác phát hành `57cddf6` trên `d8b4e78` cho tính năng vào game nhanh hơn, giữ phần xuất dữ liệu.
- Checkout nguồn dùng lại `work/versus-production-20261114`, nhánh `codex/analytics-jobs-production-20261117`, HEAD `373989a`, sạch lúc nghiệm thu. Server `d8b4e78`; commit con `373989a` chỉ sửa client Python chịu lỗi gateway tạm thời, đã cài vào hai helper project, chưa đẩy main để tránh khởi động lại server giữa lượt xuất.
- Staging: bản đầu `10db5cf` thử trên descendant `c44cb9fa`; bản tích hợp điều phối `ab22305` trên guard `f8e13c7`, Railway `89effe29-6d4f-42fc-9cc0-b4350463844b` SUCCESS. DB staging riêng.
- Không đổi kết nối chỉ đọc, không dùng ADMIN_TOKEN production, không thêm dịch vụ hoặc chi phí; giữ allowlist cũ. Không lấy bản vá admin `4389ed1`, không merge toàn staging/native vào main.

## Hành vi đã triển khai

- Yêu cầu xuất nhận mã lượt ngay, hỏi tiến độ mỗi 10 giây; worker nền 256 MiB, xuất tối đa 30 phút, gzip level 1. Cùng kết nối nhận lại lượt đang chạy, một lượt xuất cùng lúc.
- Backup, report và export dùng chung hàng đợi theo database: một tiến trình nặng chạy mỗi lúc, nhả lượt sau khi child đã đóng. `/health` công bố loại việc đang chạy và số việc đợi. Thời gian đợi tối đa 30 phút, tối đa 8 việc đợi.
- Guard startup: có bản sao lưu thành công trong 12 giờ thì bỏ qua; chưa có thì vẫn sao lưu nền tối đa 60 phút. Lịch và timeout sao lưu hằng ngày không đổi trong đợt này.
- Tải tiếp bằng Range + If-Range/ETag, kiểm SHA-256/gzip CRC/SQLite quick_check/manifest và số dòng từng bảng trước khi thay SQLite local. Có khóa local, quyền file private, bản cũ giữ nguyên khi lỗi.
- Client tự thử lại có giới hạn khi đọc trạng thái lượt đã có gặp 502/503/504 hoặc lỗi mạng; không tạo thêm lượt xuất trong retry. Lỗi quyền, hết hạn, không tìm thấy và giới hạn tần suất không bị thử lại vô hạn.
- `--download-only` giữ gzip đã kiểm SHA-256 và toàn bộ gzip/CRC, chưa thay SQLite. `--materialize-local` mở gzip, kiểm SQLite/counts hoàn toàn offline rồi mới thay `latest.sqlite`.
- Ready/failed TTL 30 phút, tối đa 2 artifact. Stream giữ file đến khi đóng. Restart cùng filesystem khôi phục metadata/đánh dấu lượt bị gián đoạn; container thay mới làm mất `/tmp` thì phải xuất lại. Không cam kết tải tiếp qua mất container.
- Client giới hạn 8 GiB nén/24 GiB giải nén, dự phòng 128 MiB. Không tự xóa dữ liệu của người dùng để lấy chỗ trống.

## Cách dùng

Từ thư mục hub:

```sh
sh .agents/skills/nham-nhanh-data/pull.sh
# Nếu đủ chỗ tải nhưng thiếu chỗ giải nén:
sh .agents/skills/nham-nhanh-data/pull.sh --download-only
# Sau khi có đủ chỗ, không cần gọi production lại:
sh .agents/skills/nham-nhanh-data/pull.sh --materialize-local
```

Hai helper `.agents/skills/nham-nhanh-data` và `.claude/skills/nham-nhanh-data` có Python giống source `373989a`. Raw gzip/SQLite/metadata chỉ ở `work/analytics/`, không đưa vào Git hoặc tài liệu chung.

## Kiểm chứng

- Full suite **184/184 PASS**, exit 0, trên `52258a3` (xuất nền + gzip/offline + điều phối I/O) nền main `24983c1`. Sau ghép guard thành `d8b4e78`: TypeScript app/server, boot-backup, queue, analytics/jobs/lifecycle/HTTP PASS. Client gateway/resume: **14/14 PASS** trên `373989a`.
- Staging live ban đầu: xuất 1.685 ms, gzip 2.293.925 byte, SQLite 19.996.672 byte, 36 bảng/missing rỗng. Ngắt/tải tiếp, SHA, quick_check/counts, recovery và game selftest PASS; 10 mẫu health tối đa 29 ms.
- Staging live tích hợp: backup thật → report thật → export thật qua cùng queue, kiểm trạng thái đợi và lease; ngắt tải rồi resume/If-Range/SHA/gzip/SQLite/36 counts/recovery/game PASS. Xuất 3.348 ms, gzip 2.331.284 byte, SQLite 20.328.448 byte; 18 mẫu health tối đa 20 ms. Kiểm queue diễn ra trong operator process riêng trên nguồn staging thật; production xác nhận queue qua `/health` lúc xuất thật.
- Full suite local dùng Node 24/macOS. Chưa chạy riêng Docker Node 22; staging/production đã build và khởi động bản phát hành. Runner dùng cổng tự cấp và đợi chính child bind để tránh nhận nhầm server của chat khác.
- Log, deployment IDs và aggregate QA trong [qa/](qa/); không chứa raw player records hoặc credential. Lượt đầu local nối nhầm cổng được giữ riêng và không dùng kết luận hồi quy.

## Production thật

Lượt kéo ban đầu gặp HTTP 502 khi đợi report; bản cũ giữ nguyên. Client đã bổ sung retry trạng thái cùng job và tải tiếp. Sau một đợt deploy frontend của chat khác, container thay mới làm mất lượt tạm; lượt hiện tại bắt đầu xuất lúc **17/11/2026 07:07:10.883 VN**, sau report, không chồng với backup. Đã tải và mở bản production thành công: **snapshot 17/11/2026 07:07:25.509 VN**, **sự kiện nhận cuối 07:07:07.425 VN**. Gzip 1.661.309.268 byte; SQLite 11.433.553.920 byte; **36 bảng / 13.103.132 dòng**, missing rỗng. SHA-256, gzip CRC, SQLite quick_check và số dòng 36 bảng đều PASS; `work/analytics/latest.sqlite` đã được thay atomically và sẵn dùng phân tích, quyền 0600. Đơn vị là dòng theo từng bảng, không phải số người chơi. Bản gzip và metadata private được giữ local.

[Bằng chứng production](qa/production-verification.json). SHA-256 gzip: `c3a65d907e2477760a77fd6e91223359a2843f93f68b7d2950e8075a721c9e8f`.

Trong cửa sổ export 07:07:13–07:15:04 VN, 134 mẫu `/health`: 130 HTTP 200, **4 mẫu lỗi/timeout**; p95 mẫu thành công 625 ms, tối đa 6.884 ms, mẫu thành công đều ready/writable. Theo dõi tiếp tới 08:04:56: tổng 992 mẫu từ lúc export, 33 mẫu lỗi, có cả thời kỳ report chạy riêng. Đây là quan sát từ máy vận hành, không phải đo độ trễ gameplay hay SLO. [Tổng hợp](qa/production-health-summary.json). Bộ theo dõi đã dừng; không để job kiểm tra nền vô hạn.

## Giới hạn và bước tiếp

Điều phối tránh backup/report/export chạy chồng nhau; chưa tách I/O khỏi database game. Report chạy một mình vẫn từng gây phản hồi chậm/timeout trong cửa sổ theo dõi. Không kết luận game luôn khỏe hoặc việc xuất không ảnh hưởng người chơi chỉ từ `/health`. Cần kho phân tích/read model và đồng bộ phần mới để dashboard không liên tục quét toàn lịch sử trên DB game.

Hàng đợi nằm trong một tiến trình game và artifact ở filesystem tạm, chưa phải dịch vụ bền độc lập hoặc nhiều replica. Sao lưu hằng ngày còn timeout 10 phút đã được chat backup xác định là thiếu với DB hiện tại; Huy chưa duyệt sửa lịch/timeout nên không gộp. Không cam kết SLO, dashboard hoặc telemetry đã hoàn chỉnh trong bước này.

Rollback bằng revert code phát hành; không restore database. Client cũ vẫn dùng endpoint snapshot cũ (còn cutoff 120 giây); dùng helper project mới cho đường jobs.
