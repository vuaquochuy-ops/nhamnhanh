# Admin report nền — 28/10/2026

## Trạng thái trước phát hành

Huy báo lại bấm Xem lỗi/chờ lâu sau release bố cục76e20d7. Checkout `work/admin-report-performance-20261028`, branch `codex/admin-report-background-20261028`, nền main76e20d7 fetch kiểm tra. Bản mới đã implement/test local; trạng thái push/deploy ghi ở phần release bên dưới khi có bằng chứng.

## Nguyên nhân và cách sửa

Release trước vẫn tính fullhistory sát hạn worker45s (live trước44,451s). Nút Xem có cả legacy `f.onsubmit` gọi stats và listener gọi research, hai việc dùng chung ReportProcess tuần tự. Renderer tạo toàn bộ hàng dài cùng lúc. Không đọc được thông báo cụ thể đang hiện của Huy do SafariAX liên tục timeout/chuyển cửa sổ; đây là đường lỗi/chờ xác nhận từ code và bằng chứng runtime của release trước, không gọi là trace HTTP lỗi mới.

Bản sửa dùng HTTP async trạng thái+poll5s, một job nền cho cùng scope và không xếp nhiều cache job song song. Cache tối đa6scope,TTL3phút; warm default một lần sau startup. UI tự kiểm tra3phút khi đang mở/visible, có Cập nhật ngay và ghi mốc giờVN. Các phần cùng một readtransaction/snapshot; result publish atomically; không thay hàm researchReport/công thức/cột/dữ liệu. Job nền có hạn180s, API đồng bộ cũ vẫn45s, heap/concurrency như trước. CacheRAM/mất khi restart. Không phải realtime/readmodel incremental; cold compute có thể còn lâu nhưng không bị HTTP45s giết. Poll known snapshot trả metadata, không lặp reportMB.

Revision flags/alias/account IDs/links/study meta invalidates results; xóa account cũng invalidate trực tiếp. Job cũ không publish sau đổi revision/generation. Refresh lỗi thường giữ bản cũ có nhãn rõ; dữ liệu bị invalidation không trả stale. Không schema/migration/ingest/historywrite/restoreprod.

Stats cũ chỉ tải khi chủ động mở phần cũ. Bảng150dòng/trang, mọi dòng còn truy cập được và giữ đúng callbacks xem thiết bị/chỉnh link ở mọi trang. Giữ thứ tự phễu/nguồn bài/khảo sát đã yêu cầu.

## Kiểm thử

- Server TypeScript và diffcheck PASS.
- Cache unit/race + HTTP localhost + client VM PASS: dedupe/live/fresh/stale/refresh failure, filter isolation, control invalidation trong khi tính, ngăn job cũ publish, clear dữ liệu invalid, đóngserver, auth404/no-store, pending/health phản hồi ngay, cachedhit, poll metadata, pagination không mất rows/index, bỏ autoload stats.
- research/engagement/survey/return-survey/report-optimization PASS; hardening PASS gồm socket/storage retry/idempotency, backup download/restore riêng và shutdown phòng không ghi thắng giả.
- Backup đầy đủ13:44:29.240VN (private1,838GB) đối chiếu toàn JSON **4.184.818 bytes khớp** giữa direct và cachedworker; DBhash trước/sau giữ, total_changes0. Cold joblocal20.572ms/cachehit1,567ms/initialpoll0,784ms/worker1. [Bằng chứng](real-cache-parity.json). Không gọi snapshot này là dữ liệu live14h hoặc cachehitlocal là latencyRailway.
- Lần harness đầu so filters{} với HTTPcanonical8emptyfields nên JSON khác; đã sửa harness dùng đúng input HTTP và toàn JSON khớp. Không sửa công thức để làm parity qua.

## Release — đã live

Huy xác nhận “Cho phép push và deploy hotfix”. Push fast-forward main76e20d7→**0b9453c8547f251dc1e727ec73b8601ab8ff5676** thành công; working tree sạch. Railway **4477cdcd-d2ba-4a0e-b226-d01ec4324b29** SUCCESS**14:36:46VN**, VercelEL172jzLEKdQcjNZBCbQpdXTJvczSUCCESS14:36:41VN. [Deployment evidence](deployment-status.json).

14:39:09VN `/admin`200, HTML khớp từng byte source0b9453c:SHA256 `68e9d24d58108cd398c31fa48874a8f5b483e685265460ac8b6990b3709602c7`. [Đối chiếu](html-verification.json).

Health200,DBready+writable/errornull, còn~1,98GB. Startup backup **nham-backup-20261028T073643913Z.sqlite.gz**,276136229bytes, tạo14:36:43.913VN/hoàn tất14:37:34.647VN; chạy trước import server/nhậntraffic. Backup worker quickcheck+FK thành công mới publishstatus. Bản mới này chưa download/restore-check ngoài volume; bản fullbackup trước đã download/restore riêng trong release hiệu năng. Không restore production.

**Job warm báo cáo thật production hoàn tất14:38:26.877VN,46.111ms**,cachedSnapshots1/activefalse/lastFailureAtnull. Thời gian thực đã vượt hạn45s cũ nhưng chạy thành công trong luồng nền180s. [Health](health-live.json), [kiểm tra cuối](health-final.json). Chưa đo cache-hitHTTP cóadmin auth; không dùng số1,6mslocal thành sốRailway. Cache có thể invalidate và dựng lại khi dữ liệu điều khiển thay đổi; coldcompute còn lâu, không hứa instantmọibộlọc.

Safari native đã đọc đúng tab cũ production: thông báo “Báo cáo tính quá lâu”,giữ13:49:17,đúngcodeoldtrướcdeploy; không coi là lỗihotfix. Sau đó nhiều lầnAX/controltimeout20–60s/kernelreset khi tab/window thay đổi. **Chưa xác minh lượt tải UI cóauth trên bản mới**; không báo UIlivePASS. Huy cần⌘⇧R/tảilại trang hoàn toàn rồiXem. Mã cũ trong tab không tự đổi khi deploy.

Rollback code giữ DB hiện tại, không restore backup cũ lên production. Không sửa gameplay/staging/native/heap/ingest/schema/formula; log/evidence này không rawplayerrecords/credential.
