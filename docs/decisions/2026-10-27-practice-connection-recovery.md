# Phục hồi kết nối luyện tập — 27/10/2026

Trạng thái: Huy duyệt triển khai bằng “ok triển khai sửa đi”, sau khi xác nhận hai luồng Home→luyện tập và mở/bắt đầu bài chưa tự retry lỗi kết nối, tải lại cùng revision có thể giữ queue bị khóa. Code đã commit/push main `925bc22`, Vercel/Railway production SUCCESS00:59:06/00:59:16VN ngày27/10 và livebundle/APIqua01:00; bằngchứng/QA xem [release](../../outputs/practice-connection-fix-2026-10-27/RELEASE.md).

Cho phép tự retry có giới hạn khi lỗi mạng/server tạm thời, giữ requestId/payload của thao tác chưa chắc đã ghi để không ghi/đạt hai lần. Manual retry và tải lại authoritative phải khôi phục player kể cả revision/epoch không đổi. Hủy attempt/lệnh của owner hoặc course đã rời; phản hồi cũ không được áp sang người/bài mới. Giữ validator/revision/cutoff/assessment và server authority, không tự cấp Master offline.

Hub mới dùng phản hồi gọn riêng; contract legacy/fixture giữ. Thêm đo training request theo correlation/phase để phân biệt lỗi lần sau; không coi đã xác minh nguyên nhân upstream của ảnh00:28–00:29. Không đổi hosting/domain/credentials, scoring, nội dung83course, nativebinary hoặc stagingref. Không đưa thêm bước xác nhận vào UX đã chốt.

Cách triển khai: tối đa3attempt, deadline8s/attempt, backoff400/1200ms cho transport/timeout/response-invalid và500/502/503/504; không retry auth/validation/rate-limit/409 trong loop này. Wakeonline/visible có cooldown5s và dedupe; TIMEOUT409 giữ loop cănclock riêng. Đây là lựa chọn kỹ thuật phục hồi trong phạm vi đã duyệt, không là thay đổi rule toán.

[Điều tra và tái hiện trước sửa](../../outputs/practice-connection-investigation-2026-10-27/REVIEW.md), [contract runtime](../../work/practice-production-20261026/docs/PRACTICE_CONNECTIONS.md).
