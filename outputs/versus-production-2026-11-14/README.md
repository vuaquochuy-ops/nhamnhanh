# Production 1v1 · 14/11/2026

**ĐÃ PRODUCTION `80ff731`**, backend ready/writable từ 01:58:29 VN; QA live hoàn tất 02:04:29 VN, 16/16 mẫu health sau khởi động bình thường. Huy yêu cầu triển khai production, gồm commit `db280aa`, sau khi xác nhận logic trên staging.

## Source và phạm vi

Checkout `work/versus-production-20261114`, nhánh `codex/versus-production-20261114`, HEAD `80ff7317c4cbe60f95e86ab7384f25f7d404159e`, nền main `e708d44`. Push main fast-forward lúc 01:52:01 VN ngày 14/11. Không merge toàn bộ staging; cấu hình production và catalog Việt/Anh hiện hành được giữ đúng nhánh.

| Nguồn | Commit production | Nội dung |
| --- | --- | --- |
| `df7f3d3` / staging `d25b23b` | `0f6659c` | Giữ phòng chờ 10 phút, nhận lại chỗ, tab mới nhận ghế, màn vắng/đóng/đầy, Nước Rút khi chờ, tracking |
| `582cfc8` / staging `70e507e` | `2e48002` | Hồi quy chuyển ghế cùng trình duyệt |
| `db280aa` | `f8e433c` | Link `/vs/<mã>`, share URL riêng, preview về phòng, đọc link query cũ, đợi identify trước chuẩn bị browser handoff |
| `d352d6f` | `4f3cd32` | Mất mạng có tag/lý do, không cộng tỷ số đối đầu, câu trận trước theo Huy; highlight tiêu đề, tablet và khoảng cách nút |
| Bổ sung cho hosting production | `80ff731` | Vercel function phục vụ `/vs/<mã>` từ bundle hiện tại và redirect bot Meta của link query cũ tới trang phòng |

Production dùng Vercel static web, khác staging được phục vụ bởi Railway. Nếu chỉ cherry-pick `db280aa`, đường dẫn mới trên production sẽ 404. Vì vậy bổ sung function và rewrite là phần cần thiết của bản phát hành. Function chỉ nhận mã 6 số, GET/HEAD; metadata giữ domain công khai và mã phòng, trả no-store/noindex.

## Kiểm trước phát hành

- TypeScript app/server PASS.
- Full suite production branch: **171/171 PASS** bằng server/DB tạm; [log](full-suite.log). Không chạy trên DB người chơi.
- Expo web export PASS với cờ training và backend production; [log](export-production-env.log).
- Function local: GET/HEAD, hai domain, host fallback, mã sai/array và POST qua.
- Vercel preview build SUCCESS; kiểm runtime preview bị giới hạn bởi lớp đăng nhập Vercel. HTTP runtime được kiểm trên hai domain công khai sau khi push.

## Bằng chứng sau phát hành

- [Deployment Vercel/Railway](deployments.json): GitHub deployment status SUCCESS cho đúng SHA.
- [Theo dõi rollout](rollout-samples.json): web mới có từ 01:52:33; backend timeout/502 từ 01:52:33 đến mẫu cuối 01:58:13, sẵn sàng lúc 01:58:29 VN. Backup khởi động mới 1.573.112.393 byte. Sau mẫu ready đầu có request health timeout 12 giây; API/health trả nhanh lại lúc 01:59, đang dựng cache báo cáo nền.
- [Theo dõi ổn định sau khởi động](health-stability.json), [health mới](health-after-release.json).
- [10 trường hợp HTTP](http-qa.json): link path mới, bỏ query, preview Meta, redirect link query cũ, Home trên cả hai domain.
- [Đối chiếu bundle](bundle-verification.json): `index-34020a85c2fc82531f8d5bc9ef17d8d0.js`, 5.413.372 byte, SHA-256 `2a63866acce214ed66760dcd164deb4003a477680943e23b7247aab8b47b67a9`, khớp từng byte với export production.
- [Tổng hợp browser](browser-summary.json), log và ảnh cùng thư mục: Messenger **5/5**, mất mạng/UI **4/4**, recovery **9/9** (8 luồng + telemetry phát từ browser), trận thường/nhóm **4/4**.
- [Messenger](messenger-qa.log): share URL, preview Meta, bỏ query, link cũ chuyển ghế, link phòng đóng có fbclid.
- [Mất mạng/UI](refinements-qa.log): highlight full/away, iPad cột giữa và khoảng cách nút, lý do thắng do mất mạng, lịch sử/tỷ số 0–0 và copy hai phía. Đã xem ảnh production của màn away iPad và kết quả mất mạng.
- [Recovery](recovery-qa.log): giữ phòng 10 phút, link vẫn vào sau chủ vắng hơn 2 phút, chủ quay lại, tab mới nhận ghế, phòng đóng→thách lại, full→Đua nhóm, Nước Rút giữ ghế→trở về đấu, tạo phòng mới lúc vắng; đủ 7 loại sự kiện được gửi từ browser. Không đọc lại DB production.
- [Trận thường và Đua nhóm](rooms-live.log): link domain cũ sang domain mới, hai browser nhập đáp án, 1v1 hoàn thành đủ câu/cause finish/cộng đúng 1 trận thắng, nhóm đủ 30 câu/kết quả và điểm buổi ghi một lần. Lượt đầu script QA cố bấm thêm sau đáp án cuối vì end gửi bất đồng bộ, nên timeout trên màn kết quả; đã giới hạn theo start.target và chạy lại PASS. [Log lần đầu](rooms-live-first-attempt.log) được giữ để truy vết. Không cần sửa source ứng dụng cho việc này.
- [Theo dõi health](health-stability.json): **16/16 bình thường**, 02:00:15–02:04:03 VN, độ trễ mỗi mẫu dưới 0,3 giây. Cache báo cáo đã dựng xong trong cửa sổ theo dõi.
- Source checkout sạch và `HEAD = origin/main = 80ff731` ở cuối lượt kiểm.

Danh tính QA production được ghi trước khi truy cập trong `work/analytics/qa-test-identities.txt` (private/ignored); loại khỏi phân tích người chơi. Không dùng tài khoản người chơi thật.

## Giới hạn và rollback

Chrome headless mô phỏng iPhone/iPad không thay thế thử Messenger/Safari trên thiết bị thật. Huy đã xác nhận logic ở staging; bản production cần mở lại link Messenger thật để nghiệm thu thiết bị. Các kiểm tra browser/HTTP không xác nhận log đã lưu trong DB; log staging được đối chiếu riêng trong báo cáo gốc. Không phát hành native/TestFlight trong đợt này.

Phòng vẫn ở RAM, khởi động server làm mất phòng đang tồn tại. Gián đoạn startup/backup được ghi trong rollout, không gọi zero-downtime.

Rollback toàn bộ đợt này: tạo revert theo thứ tự `80ff731`, `4f3cd32`, `f8e433c`, `2e48002`, `0f6659c` trên main hiện hành, kiểm rồi push. Không force-push hay reset main. Baseline trước phát hành là `e708d44`.
