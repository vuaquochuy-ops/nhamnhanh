# Phục hồi vào phòng chờ 1v1

Ngày24/10/2026. Huy duyệt “Ok triển khai đi” sau bảng tác động người dùng/cách sửa/pros-cons của audit không vào được. Phạm vi đã chốt: tự retry, nhận/giữ yêu cầu vào phòng trước khi kết nối, giữ phòng chờ60s và khôi phục đúng người. Không đổi luật bỏ cuộc/countdown/giữa trận.

Giải pháp: deadline toàn connection+ack6s, thêm4retry có backoff/hủy/lỗi cụ thể; socket song song identity, visitor có giới hạn; pending intent không bị mất khi rớt mạng. Create có khóa idempotency, resume bằng capability bí mật riêng tab+cùng owner; chưa xác nhận phiên cũ thì không tạo thêm phòng khi create chưa rõ kết quả. Server giữ chỗ offline60s, reset ready và đợi cả2online; rời chủ động gỡ ngay, hết grace xóa phòng trống. Mọi lần khôi phục vẫn áp safety subject cũ. Error trong room phải hiện.

Lý do: audit tái hiện host rớt mạng làm mã cũ mất; hook timeout tự cắt retry và không replay intent. Chấp nhận giữ slot tối đa60s khi người đã rời thật và thêm trạng thái client/server để không bắt người chơi nhập/bấm lại. Room/capability chỉ RAM một replica, không khôi phục qua server restart; web sessionStorage chỉ xác định phiên gợi ý, server xác nhận danh tính/quyền. Binary native chưa thay.

Source chi tiết: [VERSUS_CONNECTION](../../game/docs/VERSUS_CONNECTION.md). Kiểm thử và mốc commit/deploy: [báo cáo](../../outputs/versus-entry-fix-2026-10-24/README.md). Không coi tài liệu này là bằng chứng đã deploy.

Bổ sung sau QA: không hạ owner của phiên đã lưu khi HTTP identity tạm lỗi; retry để xác minh lại. Capability của phòng chờ còn anonymous/owner=null được nâng lên owner xác minh lần đầu, vì chưa có quyền/account cũ để mạo nhận. Owner đã xác minh khác vẫn bị từ chối. Giữ safety subject cũ, không chuyển lựa chọn chặn theo cookie mới.
