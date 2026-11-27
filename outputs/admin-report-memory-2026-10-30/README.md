# Sửa lỗi vượt bộ nhớ trang số liệu · 30/10/2026

## Source và phạm vi

Commit **c2e6ebf4273cfef3f49f4a42f46fa9f9abe37c9c**, nhánh `codex/admin-report-memory-20261030`, checkout `work/admin-report-memory-20261030`, trên main `b5a8ae5`. Checkout admin cũ ở77c7ed7 và các thay đổi native/chat khác giữ nguyên.

Huy yêu cầu giải quyết lỗi vượt bộ nhớ đang tái diễn. Railway xác nhận `research-cache` bị `memory`/SIGABRT với heap2048MiB sau74.311giây,22:15:49VN; production trước sửa vẫn77c7ed7/deployment9b7ea83b. Máy chủ8GB, sáu giờ trước kiểm tra peak6,6976GB; đây không phải bằng chứng container đã OOM.

Báo cáo giữ toàn bộ JSON đã giải mã trong RAM. Bản mới giữ metadata, đọc payload nguyên vẹn qua rowid trên cùng readtransaction; hai cache LRU có ngân sách ước lượng và giới hạn số entry. Intern nguồn/string có cap. Gom option engagement trong một lượt, survey chỉ đọc payload thuộc đúng ba loại event được đếm. Không cắt lịch sử, bỏ cột, sửa công thức, ingest, schema, DB, heap hay timeout. Chi tiết ở `docs/ADMIN_REPORT_MEMORY_2026_10_30.md` trong checkout.

## Bằng chứng

Snapshot mới **22:18:37.406 VN**, received cuối **22:18:27.661 VN**, analytics-v1/missing[]. **1.224.406 hàng sự kiện**,1.108.130.475byte dataJSON (~1,03GiB); không phải số người. Raw/ID/free text và credential chỉ trong private ignored.

- [47 tổ hợp parity](synthetic-parity.json): toàn JSON/byte/hash bằng nhau, DBhash giữ, noWrites; gồm mode/auth/app/browser/layout/source/audience/date/distribution và cờ test liên kết từ fixture.
- [Toàn JSON snapshot thật](real-parity.json):4.923.235byte, SHA256 `44a50306cc5b962a928311c873aec6f853249d66778cd7a016a8d014d18d32ab` khớp mọi section. Baseline cần heap4096MiB để lấy tham chiếu; candidate2048MiB. MaxRSS local2465→1791MiB (~27%). Đây là benchmark trung gian trước tối ưu survey cuối, có tải local đồng thời, không lấy làm latencyRailway.
- [Worker thật bản cuối](worker-parity.json):59.460ms bao gồm IPC/hash kiểm chứng sau, heap2048MiB, toàn JSON/hash bằng baseline; hash DB trước/sau giữ, không ghi. Chạy Node24.10 macOS; production chạy theo Docker Node22, xác minh live riêng.
- `test:report-events`:192MBpayload tổng hợp đọc đủ dưới heap128MiB; cap số entry/byte, quá cỡ, LRU touch/eviction, null/0/false/nestedUnicode, enumerable/spread parity, WAL cùng snapshot. Đã đăng ký vào runner.
- 231.000event/28.000ván giả dưới384MiB:report5.812s/activation7.707s, đúng số liệu. ServerTypeScript/diffcheck PASS.
- research/engagement/librarymeasure/towerreportv2/masterytracking/activation/return-survey/survey/feel/optimization/cache/cache-client PASS. Hardening backup/restore/idempotency/socket/shutdown và HTTP cache/auth/poll/invalidations PASS. HTTP đầu bị sandbox chặn listen, chạy lại quyềnlocalhost đã PASS.

Metadata và aggregate vẫn tăng theo lịch sử; coldjob vẫn có thể tính lâu. Đây chưa phải readmodel incremental. Fullhistory được giữ để không làm sai cohort/retention.

## Phát hành

Đã push main fast-forward b5a8ae5→**c2e6ebf**. Railway **529f5f11-a892-4610-afc8-ade2f639e335** SUCCESS **22:32:27 VN** ([bằng chứng](production-evidence.json)). Container backup trước khi nhận API; có502 trong lúc khởi động, sau đó health200/DBready+writable/errornull.

**Báo cáo production đã tạo thành công**, hoàn tất **2026-10-30T22:35:58.054000+07:00**, mất **125,167ms**, cachedSnapshots1/activefalse/lastFailureAtnull. [Health sau khởi động](health-after.json), [kết quả cuối](health-final.json). Không lấy latencyMac làm latencyRailway; đây là coldcompute125,167giây thực tế trên server, dưới deadline180giây hiện có. Các lần mở cùng scope lấy cache; bộ lọc mới vẫn có thể cần tính riêng.

Startupbackup `nham-backup-20261030T153224182Z.sqlite.gz` **422.273.886byte**, hoàn tất22:33:46.606VN; sourceworker quickcheck/FK rồi mới publishstatus. Chưa tải/restore-check bản mới bên ngoài volume. Health cuối còn~774MB; không nâng gói hoặc đổi volume.

Safari đã xác nhận lỗi bộ nhớ cũ trước sửa; sau deploy đã tải lại đúng tab `/admin`. **Reload làm trống ô khóa quản trị; chưa xác minh lượt render báo cáo cóauth trên UI mới.** Không trích xuất hoặc xin khóa admin, không tạo kết nối mới. Huy nhập lại khóa trực tiếp trên trang rồi Xem; backend cache đã sẵn sàng. Đây là giới hạn UI được ghi rõ, không gọi UIauthPASS.

Rollback code giữ DB mới nhất; không restore snapshot/backup cũ đè tiến trình người chơi. Không TestFlight/AppStore/native/staging.
