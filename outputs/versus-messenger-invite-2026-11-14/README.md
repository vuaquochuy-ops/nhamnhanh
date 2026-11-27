# Link mời 1v1 mở Home khi gửi qua Messenger

**Cập nhật 14/11 02:04 VN:** phần sửa này đã có trên production `80ff731`; [commit map, QA live và rollback](../versus-production-2026-11-14/README.md). Các mốc staging/local dưới đây là bằng chứng lịch sử.

Huy báo thiết bị nhận bấm link Messenger rồi thấy Home. Trước sửa, link web gửi mã phòng trong `?vs=`, còn `og:url` trong HTML luôn là `https://nhamnhanh.com/`. Hộp chia sẻ web cũng gửi cả lời mời dưới dạng text. Chưa có URL thực tế Messenger mở trên máy của Huy để xác định bước nào đã làm mất mã.

Web staging nay gửi URL riêng `/vs/123456` qua trường URL của hộp chia sẻ. HTML xem trước của link mới và link `?vs=` cũ đều trỏ về đường dẫn của phòng, trên đúng host staging. Web vẫn vào được phòng khi mất toàn bộ query. Đường dẫn mới mở web, còn link từ app native giữ định dạng cũ. Luồng tạo vé đổi trình duyệt chỉ chạy sau khi kết nối 1v1 đã cấp cookie khách để tránh ghi đè danh tính khi hai yêu cầu đến cùng lúc.

- Nhánh riêng `codex/versus-messenger-invite-20261114`, commit `db280aa`, nền staging `99310da`. Đã push fast-forward lên `codex/practice-staging-20261022`. Production và app native ngoài phạm vi bản sửa này.
- TypeScript app/server, Expo web export, test preview staging, đọc link cũ/mới, chuyển domain, vé mở ngoài, chuyển ghế và WebSocket qua. [QA Chrome cục bộ](local-qa.json)
- QA trình duyệt dùng UA Messenger iOS và UA của trình xem trước Meta, với khách thử riêng. Không kiểm được thẻ xem trước đã lưu trong tin nhắn cũ hay cú bấm trong app Messenger thật. Cần gửi **link mới từ một phòng staging mới**, sau đó bấm vào thẻ xem trước trên máy nhận. Tên đã lưu thì vào thẳng phòng, khách mới thấy màn nhập tên trước.
- Rollback staging bằng revert `db280aa` trên đầu nhánh staging rồi xác nhận lại bundle.

Railway deployment `6b968ed6` SUCCESS. HTTPS staging dùng bundle `index-287ed642a75de20d6f3f841a0ddf9b01.js`, đúng môi trường và DB sẵn sàng ghi. Cả năm ca qua trên staging. [Kết quả](staging-qa.json) · [Ảnh vào phòng](staging-joined.png) · [Ảnh phòng đóng](staging-closed.png).
