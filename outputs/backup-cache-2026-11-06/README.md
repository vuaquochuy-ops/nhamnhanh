# Cache backup và vòng đời worker · 06/11/2026

**Đã production9fc984b, xác minh22:40:53 VN; warm report hoàn tất trước mẫu22:45:02.** Railway67eec0c7-8a4e-45a4-83cc-e02b955e338e; staging843b0d1/07b0834b SUCCESS. Giữ bản handoff6876e0b của chat khác. Checkout `work/report-cost-20261106`; nhánh hiện còn bản tối ưu analytics tiếp theo, không dùng tên nhánh để suy source đã deploy.

## Kết quả thực tế

- Production: ba backup còn nguyên, tổng3.737.306.607byte. Cache resident **1.261.531.136byte → 0**, failures0, helper2.900ms. Backup mới1.261.529.278byte; DB ready/writable/error=null. [Counters](qa/production-verified.json).
- Sau warm: report79.986ms (79,986giây), cached1/failure=null; source RSS189MB, container7,405GB/file7,149GB lúc22:45. Không quy toàn bộ giảm RAM sau restart cho code. [Health sau report](qa/production-after-report.json).
- Staging: cache20.066.304byte → 0,271ms; backup/integrity và DB khỏe22:33:29. [Staging](qa/staging-verified.json).
- Native Linux/Node22: 35.659.776byte cache→0, byte hashes/restore/source immutability qua; [CI](https://github.com/vuaquochuy-ops/nham-nhanh-giai-doan-1/actions/runs/42243011779) SUCCESS.
- **158/158 suite**, app/server TypeScript và export web qua, không timeout/failure. [Checks](qa/checks.json).
- Staging phase1 thực sự SLEEPING; GET đầu đánh thức mất9,03s và DB khỏe, backup mới. Không gọi9s là latency production. [Wake baseline](qa/staging-wake-before.json).

## Bằng chứng và triển khai

Log Railway06/11 **12:33:17 VN** ghi “Sao lưu tự động chưa hoàn tất”. Default createBackup cũ120s, trong khi startup backups thực tế hơn3phút và dùng explicit600s. Đây là bằng chứng mismatch deadline; chưa forensic thư mục container cũ để khẳng định đã giữ lại bao nhiêuGB.

Parent mới sở hữu scratch và dọn sau worker close trên success/failure/timeout, kể cả spawn thất bại. Default600s thống nhất startup; giữ single-flight, snapshot nhất quán, integrity/FK check, gziplevel1, lịch daily và retention3.

Helper tĩnh compile trong builder Linux dùng **fsync → POSIX_FADV_DONTNEED**. Chỉ regular completed gzip backup có đúng tên, nlink1; tối đa3file. Loại symlink/hardlink/partial/status/liveDB/WAL. Không xóa/nén lại/đổi nội dung backup hoặc dùng global drop-caches. Hint10s/best effort; không có/helper lỗi vẫn giữ backup đã kiểm chứng và thông báo qua counter. [Linux manual](https://www.man7.org/linux/man-pages/man2/posix_fadvise.2.html), [rule chi tiết trong source](../../work/report-cost-20261106/docs/HOSTING_MEMORY.md).

Trade-off: đọc lại backup từ disk thay vì RAM; thêm fsync/hint I/O cuối backup. Startup vẫn có502 khoảng22:36–22:40. Chưa quan sát chu kỳ daily24h kế tiếp; không gọi startup verification là chứng minh daily đã chạy.

Không đổi live DB/schema/gameplay/heap/hard memory limit/plan/retention. Không tải raw backup về để test; dùng fixture và hash/restore cả Mac lẫn Linux. Không đưa credential/raw records vào artifact. Các counters là aggregate.

## Giới hạn cost và tiếp tục

1,26GB là số cache đã nhả ở một lần production. Không mặc định nó tương đương1,26GB RAM trung bình cả tháng hoặc mức giảm invoice. Theo dõi usage24–48h, tách report/export/backup và nền file cache. Không hứa bill về$20–25.

Revert code9fc984b qua release nếu cần, giữ DB/backup hiện có; cache hint là advisory, file đã nhả sẽ đọc lại từ disk. Không restore DB để rollback tối ưu bộ nhớ. Đợt tiếp theo dọn plain analytics temp sớm được theo dõi riêng ở [export-temp](../export-temp-2026-11-06/README.md).
