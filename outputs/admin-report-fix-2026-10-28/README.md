# Bản sửa báo cáo admin — đã hoàn tất local, chưa deploy

## Kết quả

Commit **`d36f57b6311328baa19863a85183b489f56ca99d`**, nhánh `codex/admin-report-performance-20261028`, checkout `work/admin-report-performance-20261028`, working tree sạch. Nền main `89cd7a4` đã fetch trước sửa. Checkout cũ giữ nguyên.

Chỉ đổi bốn module đọc báo cáo: lọc test từ flags trước, nạp guest event ownership theo lô thay lookup mỗi event, gộp các field engagement non-null trực tiếp theo đúng thứ tự cũ. Map owner chỉ tồn tại trong một lần gọi; account/alias resolution giữ nguyên, event ngoài mép phải study vẫn không được tính. Giữ Object.assign semantics cho historical payload có key `__proto__`.

Không đổi schema/migration, luồng ingest/ghi game, dữ liệu lịch sử, mẫu số, bộ lọc, heap/timeout hay concurrency worker. **Không push/deploy/restart, không sửa biến Railway, không upload dữ liệu hoặc binary. Trang production chưa được xác nhận khôi phục.**

## Bằng chứng không ghi đổi và không lệch output

Snapshot analytics mới **12:13:12.598 VN, 28/10/2026**; server nhận event cuối **12:13:12.190 VN**. Manifest analytics-v1, không thiếu bảng allowlist, 844.595 hàng research_events. Đơn vị là hàng sự kiện, không phải người. Snapshot gốc và bản private phục vụ đo đều ngoài Git; credential không được copy/in ra. Bản analytics không phải backup đầy đủ để restore production.

| Đối chiếu | Kết quả |
| --- | --- |
| Dữ liệu giả, 8 DB: none/visitor/account/mixed flags × active/stopped study | **376/376** toàn JSON khớp byte length + SHA256 |
| Snapshot thật mới: 17 phạm vi/bộ lọc | **17/17** toàn JSON khớp byte length + SHA256 |
| Cả 9 DB dùng đối chiếu | File hash trước–sau giữ nguyên; total_changes không tăng |
| Báo cáo đầy đủ trên snapshot thật | 4.062.072 bytes, giống bản cũ |

Các ca gồm toàn lịch sử, ngày VN mới nhất, lịch sử đóng trước 27/10, distribute cutoff, cả năm mode, guest/account, native, layout, source, audience, nhiều bộ lọc kết hợp và cửa sổ rỗng. Corpus giả kiểm tra cả giá trị filter không tồn tại, mốc ngày chính xác, D1/D7 chưa đủ, cờ tắt, test account nối nhiều thiết bị, claim/alias và authoritative library receipts.

Regression mới mở DB query-only, kiểm tra fingerprint raw events, số lần bulk scan/không lookup owner mỗi event, zero/null/undefined merge, lịch sử trước cửa sổ và account-only path. Test WAL hai kết nối xác nhận: đọc đang chạy giữ snapshot cũ nhất quán khi kết nối khác thêm event gửi trễ, đổi flags và alias; lần đọc kế tiếp phải thấy các thay đổi. Đã chạy bản cuối trên Node22 và Node24.

[Đối chiếu snapshot thật](parity-real.json), [tổng hợp corpus giả](synthetic-summary.json), [regression mới](reportoptimizationtest-node22-final.log). Hash equality chứng minh giữ nguyên cách tính hiện hành trong các ca này; không tự chứng minh mọi công thức lịch sử vốn đã đúng nghiệp vụ hoặc mọi dữ liệu tương lai đã được kiểm thử.

## Hồi quy và giới hạn

- 12 suite báo cáo trực tiếp qua trên Node22: research, engagement, feel, survey, return-survey, mastery tracking, Tower v2/performance, versus pairs, practice tracking, library measure và report performance. Regression mới cũng qua.
- Full runner mặc định: **94/122 PASS**, 28 FAIL. 22 ca do runner bỏ `--import tsx` đã chạy lại đúng lệnh package và **22/22 PASS**. Tính theo suite sau khi dùng đúng lệnh: **116/122 PASS**.
- Sáu lỗi còn lại cũng tái hiện ở baseline: năm fixture client cũ (`sprint-entry-client`, `tower-client`, `tower-screen-qa`, `copy`, `practice-client`) và `versus-entry-net` chờ startup 3 giây. Fixture socket riêng giữ các assertion chức năng, cho startup 10 giây: **PASS**; source test gốc không bị đổi để gọi là đã qua.
- TypeScript server **PASS**. TypeScript toàn project có **15 lỗi trùng baseline**, log sau chuẩn hóa đường dẫn giống nhau; không gọi toàn project xanh. Không sửa lỗi client/i18n/types ngoài phạm vi.
- HTTP/auth/analytics export/backup–restore/owner isolation trong các suite DB và server tạm đã qua. Không thử backup/restore lên DB thật. Training-net dùng dist baseline hiện có; không build hoặc visual-QA web/native mới vì UI không đổi.

[Tổng hợp kiểm thử](validation-summary.json), [full runner](full-runner.log), [chạy lại đúng loader](correct-invocation-tests.json), [đối chiếu lỗi client baseline](baseline-client-failures.json).

## Hiệu năng: chưa đủ để cam kết latency production

Đã đo 5 cặp worker độc lập trên Node22, cùng snapshot và cùng heap 2.048 MiB, đảo thứ tự cũ–mới. Các output đều khớp. Median tuyệt đối: cũ **30.616 ms**, mới **30.216 ms** (~1,3%); một cặp cuối **29.499 → 18.948 ms** nhưng không lấy riêng cặp tốt để kết luận.

Có một outlier bản mới **893.156 ms** chưa xác định nguyên nhân gián đoạn local; không âm thầm bỏ mẫu, không coi đây là thời gian CPU hoặc số đo Railway. Dải thời gian dao động mạnh, nên **chưa có bằng chứng latency production ổn định dưới 45 giây**. Việc giảm N+1 SQL và giữ output đã được kiểm chứng; mức cải thiện tổng latency còn cần đo đúng container khi được phép. Toàn bộ lịch sử vẫn được giải mã, và map ownership vẫn tăng theo dữ liệu; bản sửa trước mắt không thay kiến trúc tính lại full history.

[Toàn bộ 5 cặp đo](benchmark-five-rounds.json). Không thay timeout/heap để che việc này.

## Cách cập nhật số liệu tiếp theo — Draft

Khuyến nghị cache kết quả báo cáo theo snapshot và bộ lọc, làm mới khi đang xem với nhịp đề xuất **3–5 phút**, dedupe một job và publish kết quả hoàn chỉnh atomically. Hiện rõ dữ liệu đến lúc nào và event server nhận cuối; giữ bản trước khi refresh lỗi thông thường. Flags/alias/xóa dữ liệu phải invalidation và chống job cũ publish trở lại, không chỉ chờ TTL. Các phần báo cáo phải cùng snapshot và giữ lịch sử cần cho cohort/retention.

Ngay lúc này đường analytics chỉ đọc đã có vẫn lấy được snapshot mới theo yêu cầu, độc lập trang admin. Không đề xuất tải lại toàn bộ ~1,4 GB mỗi vài phút để làm dashboard. Khi quy mô tăng tiếp cần read model/tổng hợp có thể rebuild, xử lý sự kiện trễ, cập nhật và xóa; raw history vẫn là nguồn chuẩn.

Chưa tạo dashboard, cache, automation hay một cam kết số liệu realtime. Events chưa gửi đến server chưa thể xuất hiện trong snapshot. Chi tiết trong [tài liệu source](../../work/admin-report-performance-20261028/docs/ADMIN_REPORT_PERFORMANCE_2026_10_28.md).

## Trước phát hành khi được phép riêng

Backup SQLite đầy đủ qua cơ chế nhất quán hiện có, giữ bản bảo mật ngoài volume và thử restore riêng. Kiểm tra dung lượng, profile runtime và đo report/game health trước–sau. Rollback code giữ DB hiện tại; không restore backup cũ như cách rollback thông thường vì làm mất các ghi mới. Không suy 393 ca parity thành bảo đảm không thể xảy ra mất dữ liệu trong mọi tình huống hạ tầng.
