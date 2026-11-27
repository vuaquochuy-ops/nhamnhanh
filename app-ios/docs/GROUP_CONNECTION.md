# Vào phòng và kết nối Đua nhóm · 24/10/2026

Nguồn: Huy yêu cầu sau audit ngày24/10: tự retry kết nối, cho bấm Vào phòng khi nhập đủ mã; kết nối xong tự vào, không bắt bấm lại. Bằng chứng audit và trạng thái triển khai được ghi ở hub, không suy deploy từ file này.

## Hành vi

- Có tên hợp lệ và mã6số thì Vào phòng dùng được cả khi đang kết nối hoặc lần kết nối trước thất bại. Không tự join chỉ vì gõ đủ số; người chơi bấm một lần.
- Lưu một yêu cầu gồm tên/mã tại thời điểm bấm. Hiện Đang vào phòng… và Hủy vào phòng; khóa sửa tên/mã và tạo phòng trong lúc chờ để không gửi nhầm đích hoặc gửi lặp.
- Chỉ gửi g_join sau khi server đã xác nhận g_identity. Xác nhận socket OPEN chưa đủ; vẫn giữ safety ticket và credential như trước.
- Link mời cũng dùng pending join; đích lời mời mới ưu tiên hơn resume phòng đã lưu. Nếu resume đã gửi, đợi phản hồi rồi mới gửi join; không hiện phòng cũ thay đích mới.
- Mỗi kết nối gửi join tối đa một lần. Mất phản hồi có thể nối lại rồi join cùng phòng; server g_join vào cùng phòng không tạo phòng hoặc cộng điểm. Không tự replay g_create.
- Lỗi transport lần đầu tự thử thêm tối đa3lần, đợi1/2/3giây. Socket/identity phải hoàn thành trong6giây; join ack có deadline6giây riêng. Hết giới hạn giữ yêu cầu và cho Thử vào phòng lại hoặc Hủy.
- Khi đã có phòng, giữ cửa sổ tự khôi phục15giây và g_resume hiện có. Không thay thời gian trận, roster, điểm hoặc grace phía server.
- Phòng đầy/hết hạn/quyền hạn/rules không tương thích là lỗi cụ thể, không tự retry như transport. Đóng mã4001 do tab khác không tự reconnect giành phòng.
- Clear lỗi kết nối khi bắt đầu thử lại và khi identity/room đã xác nhận. Lần đầu chưa vào phòng không nói tổng điểm buổi được giữ.
- Hủy/rời/unmount vô hiệu socket cũ, pending join và timer; phản hồi cũ không được tự kéo người chơi vào phòng. Hủy giữ tên/mã trên form.

## Kiểm thử

`cd server && npm run test:group-connection-client` chạy hook useGroup và GroupScreen thật với socket/storage/timer điều khiển. Bao gồm retry không có saved room, identity/ack treo, nhiều lần lỗi, duplicate click, hủy và late ack, đích mới khi resume, lỗi nghiệp vụ, offline submit, link mời và enabled/pending của component.

Chạy thêm TypeScript hai phía, hồi quy group-feedback-client/group-tracking-client, group/session/persistence/safety và kiểm tra web bundle. Test host không thay cho tương tác browser hoặc máy iOS thật.
