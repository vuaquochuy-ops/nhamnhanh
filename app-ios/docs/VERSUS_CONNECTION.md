# Kết nối và phòng chờ 1v1 ·24/10/2026

Huy duyệt triển khai sau audit feedback không vào được. Phạm vi: vào/phục hồi phòng chờ; luật disconnect/forfeit từ countdown và giữa trận giữ nguyên. Trạng thái commit/deploy cụ thể ở CURRENT.md hub và evidence release, không suy từ tài liệu này.

## Client

- Form luôn hiện lúc kết nối đầu. Đủ tên/mã 6 số cho bấm ngay; không tự join chỉ vì gõ đủ mã. Giữ intent, tên và mã qua lỗi transport, gửi sau hello_ack. Đang chờ khóa sửa/nhấn lặp, có Hủy. Hết budget giữ intent để Thử lại kết nối tiếp tục, không bắt bấm Vào phòng lần nữa.
- Socket mở song song với lấy visitor/credential. Visitor tối đa1s, API identity tối đa2s; deadline toàn connection6s bao gồm hello_ack. Guest fallback cũ giữ, không cấp quyền bằng cache. Tự thử thêm4lần, backoff1,2/2,4/3,6/4,8s. Lỗi tên/phòng server là lỗi nghiệp vụ hiển thị, không tự lặp như mất mạng.
- Deadline trả lời create/join6s: reconnect bằng capability trước. Create có requestId ổn định, server trả cùng phòng khi nhận lại cùng yêu cầu; snapshot resume xác nhận create bị mất ack. Nếu xác thực phiên cũ bị từ chối trong lúc create chưa rõ kết quả thì dừng và báo, không tự tạo phòng thứ hai.
- Lưu capability+code trong sessionStorage riêng từng tab, try/catch đồng bộ để storage không chặn. Chỉ server xác nhận membership; token bí mật256bit không vào URL/tracking/log. Tải lại web có thể hồi phục phòng chờ trong grace; native chỉ hồi phục trong hook đang sống, không có binary mới.
- Hủy/rời clear intent, capability, timers và invalidate transport cũ. Unmount chỉ đóng socket để reload có grace. Mã form ở VersusFlow giữ qua reconnect/unmount LobbyView. Error server hiển thị cả trong RoomView.

## Server

Client opt-in `entryVersion:1` nhận `hello_ack` với ID/capability, trạng thái resume và code nếu đang giữ phòng. Legacy client không opt-in giữ hành vi cũ.

- Mất kết nối ngoài trận giữ session/chỗ60s, ready của cả phòng về false. Người khác vẫn vào được mã còn chỗ; chỗ offline không bị chiếm, RoomView hiển thị đang kết nối lại. Hai người online và cùng ready mới bắt đầu.
- Capability phải khớp session và **cùng owner đã được xác minh** (phiên vào lần đầu còn anonymous/owner=null được gắn owner xác minh lần đầu bằng capability; không cho đổi từ owner đã xác minh sang người khác), không theo tên/mã phòng, không dùng capability để đổi sang tài khoản khác. Khi nhận socket thay thế, close/pong/message cũ không được gỡ socket mới. Giữ safety subject cũ khi resume, không bỏ lựa chọn chặn/hạn chế.
- Rời chủ động gỡ chỗ ngay; hết grace gỡ chỗ, phòng trống bị xóa. Map/capability chỉ RAM trên một replica; deploy/restart không giữ phòng chờ. Shutdown vẫn báo hủy, không tạo chiến thắng giả.
- Trong countdown/playing không cho resume, disconnect vẫn chấm/hủy theo rule trước đây. Không đổi đề, đồng hồ, điểm, lịch sử, gán A/B, account API hoặc schema DB.

## Kiểm thử

`test:versus-entry-client`: hook thật với timer/socket/HTTP/storage điều khiển; pending trước connect, retry hữu hạn, visitor/API treo, ack mất, idempotency, stale frame, Hủy, hết hạn/reload, giữ intent khi offline.

`test:versus-entry-net`: server/DB/cổng tạm, rút grace700ms **chỉ NODE_ENV=test** để thử expiry; host drop/join/restore, owner sai dù có token, chỗ giữ/ready, takeover/socket cũ, create lặp, leave, resume trước create, disconnect giữa trận. Production hard-code60s.

Chạy toàn bộ scripts/test-all.py, TypeScript hai phía, copy/i18n và export web. Browser local fault injection riêng, không stress/bot trận trên production. Xem báo cáo evidence ở outputs/versus-entry-fix-2026-10-24 của hub.

Bổ sung sau QAproduction: khi đang phục hồi mà HTTP identity thất bại, retry connection, không gửi hello không credential khiến owner bị hạ xuống anonymous. Phiên tạo từ fallback anonymous có capability hợp lệ được nâng lên identity xác minh lần đầu, giữ ID/phòng/safety subject; owner đã xác minh vẫn phải khớp. Regression thêm19th hook journey và real socket anonymous→verified.

## iOS integration · 27/10/2026

The app now opts into entryVersion1 while preserving native build17's vs7 capability advertisement (the server still assigns legacy/control/combat/preview). Native uses a bounded AsyncStorage restore, a process cache and serialized writes; late disk reads cannot replace a newer session or cancellation. Web retains tab-scoped sessionStorage. Capability/code never enter tracking, logs or share URLs; the server checks actual owner/expiry.

After an actual background→active transition, native reconnects only when outside a countdown/live match. It reuses the waiting-room capability and ignores stale transport replies. Explicit login to another owner, logout, session expiry and account deletion invalidate local persistence and tell a mounted hook to leave. An initial account restore does not clear a legitimately saved room. A started match keeps existing disconnect/forfeit behavior.

Local app server source includes the already-shipped web entry protocol solely for reproducible tests; production is not redeployed. The test runner binds loopback via NHAM_TEST_LOOPBACK outside production; NODE_ENV=test always binds127.0.0.1. Real device suspension/cookie behavior remains hardware acceptance work.


---

## Web production history merged 04/11/2026

# Kết nối và phòng chờ 1v1 ·24/10/2026

Huy duyệt triển khai sau audit feedback không vào được. Phạm vi: vào/phục hồi phòng chờ; luật disconnect/forfeit từ countdown và giữa trận giữ nguyên. Trạng thái commit/deploy cụ thể ở CURRENT.md hub và evidence release, không suy từ tài liệu này.

## Client

- Form luôn hiện lúc kết nối đầu. Đủ tên/mã 6 số cho bấm ngay; không tự join chỉ vì gõ đủ mã. Giữ intent, tên và mã qua lỗi transport, gửi sau hello_ack. Đang chờ khóa sửa/nhấn lặp, có Hủy. Hết budget giữ intent để Thử lại kết nối tiếp tục, không bắt bấm Vào phòng lần nữa.
- Socket mở song song với lấy visitor/credential. Visitor tối đa1s, API identity tối đa2s; deadline toàn connection6s bao gồm hello_ack. Guest fallback cũ giữ, không cấp quyền bằng cache. Tự thử thêm4lần, backoff1,2/2,4/3,6/4,8s. Lỗi tên/phòng server là lỗi nghiệp vụ hiển thị, không tự lặp như mất mạng.
- Deadline trả lời create/join6s: reconnect bằng capability trước. Create có requestId ổn định, server trả cùng phòng khi nhận lại cùng yêu cầu; snapshot resume xác nhận create bị mất ack. Nếu xác thực phiên cũ bị từ chối trong lúc create chưa rõ kết quả thì dừng và báo, không tự tạo phòng thứ hai.
- Lưu capability+code trong sessionStorage riêng từng tab, try/catch đồng bộ để storage không chặn. Chỉ server xác nhận membership; token bí mật256bit không vào URL/tracking/log. Tải lại web có thể hồi phục phòng chờ trong grace; native chỉ hồi phục trong hook đang sống, không có binary mới.
- Hủy/rời clear intent, capability, timers và invalidate transport cũ. Unmount chỉ đóng socket để reload có grace. Mã form ở VersusFlow giữ qua reconnect/unmount LobbyView. Error server hiển thị cả trong RoomView.

## Server

Client opt-in `entryVersion:1` nhận `hello_ack` với ID/capability, trạng thái resume và code nếu đang giữ phòng. Legacy client không opt-in giữ hành vi cũ.

- Mất kết nối ngoài trận giữ session/chỗ60s, ready của cả phòng về false. Người khác vẫn vào được mã còn chỗ; chỗ offline không bị chiếm, RoomView hiển thị đang kết nối lại. Hai người online và cùng ready mới bắt đầu.
- Capability phải khớp session và **cùng owner đã được xác minh** (phiên vào lần đầu còn anonymous/owner=null được gắn owner xác minh lần đầu bằng capability; không cho đổi từ owner đã xác minh sang người khác), không theo tên/mã phòng, không dùng capability để đổi sang tài khoản khác. Khi nhận socket thay thế, close/pong/message cũ không được gỡ socket mới. Giữ safety subject cũ khi resume, không bỏ lựa chọn chặn/hạn chế.
- Rời chủ động gỡ chỗ ngay; hết grace gỡ chỗ, phòng trống bị xóa. Map/capability chỉ RAM trên một replica; deploy/restart không giữ phòng chờ. Shutdown vẫn báo hủy, không tạo chiến thắng giả.
- Trong countdown/playing không cho resume, disconnect vẫn chấm/hủy theo rule trước đây. Không đổi đề, đồng hồ, điểm, lịch sử, gán A/B, account API hoặc schema DB.

## Kiểm thử

`test:versus-entry-client`: hook thật với timer/socket/HTTP/storage điều khiển; pending trước connect, retry hữu hạn, visitor/API treo, ack mất, idempotency, stale frame, Hủy, hết hạn/reload, giữ intent khi offline.

`test:versus-entry-net`: server/DB/cổng tạm, rút grace700ms **chỉ NODE_ENV=test** để thử expiry; host drop/join/restore, owner sai dù có token, chỗ giữ/ready, takeover/socket cũ, create lặp, leave, resume trước create, disconnect giữa trận. Production hard-code60s.

Chạy toàn bộ scripts/test-all.py, TypeScript hai phía, copy/i18n và export web. Browser local fault injection riêng, không stress/bot trận trên production. Xem báo cáo evidence ở outputs/versus-entry-fix-2026-10-24 của hub.

Bổ sung sau QAproduction: khi đang phục hồi mà HTTP identity thất bại, retry connection, không gửi hello không credential khiến owner bị hạ xuống anonymous. Phiên tạo từ fallback anonymous có capability hợp lệ được nâng lên identity xác minh lần đầu, giữ ID/phòng/safety subject; owner đã xác minh vẫn phải khớp. Regression thêm19th hook journey và real socket anonymous→verified.
