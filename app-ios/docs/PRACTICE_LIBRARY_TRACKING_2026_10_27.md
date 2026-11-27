# Tracking thư viện luyện mới · phase 1

Ngày 27/10/2026. Nền `0d22fd9`, nhánh `codex/practice-library-tracking-20261027`.
Huy yêu cầu triển khai đề xuất tracking toàn phần luyện, bổ sung thời gian và engagement; đây là instrumentation và báo cáo, không thay rule học/chấm/chọn hướng.

## Phạm vi

- Web: thấy lối vào menu/kết quả → mở luyện → thấy thẻ → chọn bài → học/tập/tự làm → nhập được nhận → kết quả → rời/tiếp tục. Có tìm/lọc, trợ giúp, tải/lưu/lỗi/retry.
- Thấy thẻ = ít nhất 50% thẻ trong vùng nhìn liên tục 1 giây, một lần mỗi dạng/nguồn/lượt vào. Thiếu IntersectionObserver thì không giả impression. Chọn nhanh trước 1 giây vẫn được đếm chọn, không gán đã thấy đủ điều kiện.
- Server: mỗi START có attempt riêng. Kết quả hiện hành, Master mới, kết thúc sớm, resume, câu sai/chậm/trợ giúp/gián đoạn/hết giờ theo đúng nội dung/policy. Không lấy thành tích Master cũ làm kết quả lượt thi mới.
- Báo cáo hiện có `/admin` → Engagement: mục **Thư viện luyện mới · thời gian và engagement**. API `/api/admin/research` trả `engagement.library`. Bảng tổng và theo dạng/phần/nguồn/phiên bản, thẻ thấy→chọn, bước hay sai, nguồn vào, điểm rời, lỗi, ngày thực hành, độ sâu và D1/D7.

## Đơn vị và thời gian

Thiết bị/browser khác tài khoản và khác người. Visit là một lần mount thư viện, không phải toàn phiên web; có thể làm nhiều attempt. Guest giữ owner ban đầu khi sự kiện còn xếp hàng, không hồi tố thành account lúc đăng nhập. Kết quả server thiếu liên kết client được công bố riêng; không điền timing bằng 0 cho bản client cũ.

Clock dùng monotonic time, ghi tổng tích lũy mỗi 15 giây và tại ranh giới/lifecycle. Report lấy delta theo seq và high-water, không cộng tất cả heartbeat. elapsed là toàn thời gian; visible là foreground; active là foreground trong 60 giây sau thao tác thật, loại chờ chặn/tạm dừng. active chia thành học/tập/tự làm/xem-chọn/trợ giúp. Chờ và pause riêng. Thời gian đọc im lâu vẫn có visible, không được gọi active là đo chú ý.

Khi khoảng báo cáo cắt giữa hai checkpoint, delta được phân bổ theo tỷ lệ thời gian giữa hai mốc, là ước lượng. Đóng tab đột ngột có thể thiếu đoạn cuối; tab đồng thời có thể chồng thời gian. Checkpoint giới hạn 6 giờ/lượt. Bảng độ dài dùng median/P75 theo lượt có dữ liệu trong kỳ. Bộ lọc mode: kết quả server theo đúng goal; hành vi/timing chọn toàn visit có hướng luyện mode đó, có thể gồm hoạt động khác trong visit, không phải thời gian thuần một mode.

Ngày thực hành có input được UI nhận hoặc thao tác trả lời server, không chỉ mở trang. D1/D7 theo ngày Việt Nam, neo ngày đầu lịch sử đã đo, đợi hết ngày đích mới vào mẫu số. Đổi bộ lọc không biến ngày quay lại thành ngày đầu; trong bộ lọc, cả ngày đầu và ngày quay lại phải có thực hành phù hợp. Thiếu lịch sử trước schema không backfill. Kết quả hoàn thành trong kỳ có thể bắt đầu trước kỳ, không chia trực tiếp cho số START trong kỳ. Chưa kết quả không tự suy bỏ cuộc.

## Dữ liệu và độ tin cậy

Schema client `practice-library-measure-v1`, sự kiện `library_flow`, APP_VERSION `2026-10-27-library-measure-v1`. Dùng queue research bền vững hiện hành, ưu tiên bỏ checkpoint/impression khi quá giới hạn thay cho kết quả. Không có HTTP/storage trên từng phím.

Bảng mới `training_library_events` additive: id, owner, visitor, visit, attempt, created, JSON allowlisted. Server ghi cùng transaction lệnh luyện; replay request trả trước khi ghi, BATCH rollback cũng rollback tracking. Chỉ ghi ranh giới, trả lời, trợ giúp/pause; không log mọi BEGIN/NEXT. Run đang dở trước schema được cấp attempt khi quan sát tiếp, không bịa START trong quá khứ.

Không ghi đáp án, biểu thức, chữ tìm kiếm, email hay token vào trường đo mới. questionKey là hash factKey; ID bước phục vụ tổng hợp lỗi. Analytics export chỉ thêm bảng allowlisted, không xuất training_owners/training_requests. Xóa account xóa cả dữ liệu luyện của alias guest đã claim. research_flags loại nguồn test; server không có hành vi link hợp lệ bị loại khi lọc theo thông tin client. Giữ riêng luyện cũ và ranked/NQ/activation game.

## Kiểm thử và giới hạn

- 9 nhóm unit/integration: clock, visit/attempt, sanitizer, ingestion, report/filter/retention, replay/rollback, test flags/export/admin và toàn bộ 83 dạng qua handler thật: 83 learn + 83 assessment hoàn thành.
- Client chạy hook/queue thật trong fixture DOM: impression 50%/1s, lặp callback, hidden/foreground, bfcache, input được nhận, owner/unmount/offline/retry.
- HTTP thật với DB tạm: 23 request tracking, training replay, admin report, allowlisted export, guest/account và xóa dữ liệu. Hồi quy HTTP staging/root/assets chạy từ dist đã export.
- TypeScript app/server và web export production. Bộ chạy toàn repo: 91/119 qua, 28 fail trùng đúng tập lỗi baseline `0d22fd9`; chủ yếu runner làm mất `--import tsx` và 5 mock UI cũ. Chạy trực tiếp đúng lệnh cho 23 suite training: đều qua sau khi có dist (hai ca static 503/noindex trước build đã được chạy lại qua).
- Safari local dùng backend và bundle chỉ trỏ localhost, đi thật menu→catalog→C1→học→hoàn thành; server ghi một kết quả, clock lên report, thẻ chỉ đếm sau khi thực sự cuộn vào vùng nhìn. Report renderer thật đã xem bằng dữ liệu QA tổng hợp. Ảnh/báo cáo tại hub `outputs/practice-library-tracking-2026-10-27/`.
- Chưa kiểm thử iPhone/máy thật hoặc binary native. Thay đổi client chỉ cho web luyện mới; không ghép vào các checkout app khác. Chưa đo tỷ lệ ảnh hưởng thực tế, chưa kéo dữ liệu người chơi mới.
- Đo hiệu quả luyện→cải thiện game, so cohort/A-B và kết luận nhân quả thuộc phase sau; schema này bắt đầu thu nguồn vào và sourcePlay để hỗ trợ, không tự tuyên bố hiệu quả học.

Trạng thái phát hành được ghi riêng trong hub CURRENT.md và báo cáo bàn giao; source/kiểm thử không tự chứng minh đã deploy.
