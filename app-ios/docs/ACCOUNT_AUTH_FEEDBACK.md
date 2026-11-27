# Phản hồi đăng nhập / đăng ký web · 29/10/2026

Huy báo người chơi nhập sai tài khoản không thấy lỗi ở cuối trang; khi đăng nhập thành công cũng không có xác nhận rõ. Phản hồi mới nhất29/10: lỗi chỉ cần chuyển một dòng chữ lên ô đăng nhập; thành công chỉ cần thông báo, không thêm popup/bước bấm vì tăng friction.

- Thất bại: một dòng chữ đỏ ngay trên trường đầu tiên của form (email/tên đăng nhập, hoặc tên hiển thị khi đăng ký). Giữ nguyên lỗi từ API và các trường đã nhập; tự cuộn tới lỗi khi dòng xuất hiện. Không popup/nút đóng. Lỗi được xóa khi gửi lại hoặc đổi form; lỗi mạng không đổi thành lỗi mật khẩu.
- Thành công: thông báo nhỏ “Đăng nhập thành công” (hoặc tạo tài khoản) ở đầu viewport, tự ẩn sau4giây. Không Modal, nút xác nhận hay điều hướng mới; `pointerEvents="none"` để không chặn thao tác. Hiện ngay khi AccountProvider xác nhận `user`, không chờ đồng bộ ván khách. Xóa mật khẩu khỏi state; dọn timer khi thông báo đổi/unmount.
- Không hiện xác nhận mới chỉ vì khôi phục phiên/cache. Bấm Enter và nút đăng nhập dùng chung handler; có chặn submit trùng. Đóng bàn phím trước khi hiện thông báo.
- Lỗi có alert và live region polite; thành công có live region polite. Copy qua i18n.

Chỉ thay client; API/cookie/session/provider và cách đồng bộ giữ nguyên. Mã dùng component chung nhưng lượt này chỉ export/QA web, chưa phát hành binary native.

Kiểm tra: `node server/authfeedbackclienttest.cjs`, `node server/accountsessionclienttest.cjs`, `node server/localizationuitest.cjs`, `node server/i18ntest.cjs`, TypeScript app/server và Expo web export. Test copy toàn repo có 442 khóa thiếu từ baseline `77c7ed7`; không tăng số thiếu. QA browser dùng localhost và SQLite tạm, tài khoản giả, desktop 1280×720 và mobile 390×844/320×568; không chứng nhận điện thoại/bàn phím thật hay VoiceOver.

Commit/nhánh, ảnh và trạng thái phát hành được ghi ở hub `outputs/web-login-feedback-2026-10-29/README.md` và `CURRENT.md`. Không coi hoàn tất local là đã deploy.
