# Refine UI màn Tài khoản — đề xuất (Draft)

28/10 — Phần 6 của đợt refine UI app (home B, luyện tập P1, Cùng bạn B, Ngôi đền 4 sửa, kết quả B đã chốt). Chưa sửa code, chưa prototype.

Nền: `src/screens/AccountScreen.tsx` ở checkout `work/ios-local-device-20261027` (HEAD `d797257`).

## Điểm chưa ổn
- Ba khối cài đặt (bàn phím, ngôn ngữ, an toàn) nằm trên cả lời chào; âm thanh/nhạc lại ở sheet chân trang home → cài đặt bị chia hai nơi.
- Kỷ lục theo thứ tự Leo Tháp / Cháy Não / Nước Rút, mỗi chế độ một thẻ chữ, không có màu chế độ.
- Nút đậm "Đồng bộ" nổi bật dù thành tích tự lưu; Đăng xuất và Xóa tài khoản đặt sát.
- Đường quay lại là chữ "← Chơi game", khác thanh trên các màn khác.

## Phương án
- A hiện tại.
- B gom nhóm (đề xuất): thanh trên chuẩn; thẻ hồ sơ (avatar, tên, @username, NQ); nhóm Thành tích (3 chế độ theo thứ tự home có màu, một dòng trạng thái đồng bộ, link Ngôi đền; hồ sơ riêng/phiên bản cũ gập); nhóm Cài đặt dạng dòng mở sheet (Âm thanh & nhạc, Bàn phím số, Apple Pencil trên iPad, Ngôn ngữ, An toàn & chặn); nhóm Khôi phục (email, liên hệ góp ý); cuối trang Đăng xuất · Xóa tài khoản chữ nhỏ. Khách: thẻ "Bạn đang chơi khách" với Tạo tài khoản (vàng) / Đăng nhập, form mở ở bước sau; thành tích trên máy; cài đặt như trên.
- C tách Cài đặt thành màn riêng (biểu tượng bánh răng ở home), Tài khoản chỉ còn hồ sơ và thành tích: đổi điều hướng, home B vừa chốt phải thêm lối vào.

## Prototype B (28/10)
Huy chọn B. [prototype.html](prototype.html) — HTML tương tác độc lập, chưa sửa code app.
- Thanh trên "← Chơi" / "Tài khoản"; thẻ hồ sơ (avatar, tên, @username, NQ mở sheet có Top %, hạng, thay đổi tuần, "Không phải IQ").
- Thành tích: Nước Rút, Cháy Não, Leo Tháp có chấm màu + số lượt; một dòng trạng thái thay nút Đồng bộ ("Thành tích được tự động lưu sau mỗi ván." + Ngôi đền / "2 ván đang chờ đồng bộ" + Thử lại / ván bị từ chối + Xem); hồ sơ riêng & phiên bản cũ gập.
- Cài đặt dạng dòng mở sheet: Âm thanh & nhạc (2 công tắc), Bàn phím số (789/123), Apple Pencil (chỉ iPad), Ngôn ngữ (Tiếng Việt/English), Người chơi đã chặn (bỏ chặn).
- Khôi phục: Email khôi phục, Liên hệ xin feedback. Cuối trang Đăng xuất · Xóa tài khoản; xóa giữ nguyên chữ cảnh báo, mật khẩu ≥8 ký tự + ô xác nhận mới bật nút.
- Khách: thẻ "Bạn đang chơi khách" + Tạo tài khoản (tên, email bắt buộc, mật khẩu, SĐT tùy chọn) / Đăng nhập (email hoặc tên đăng nhập, mật khẩu, Quên mật khẩu?) mở trong sheet.
- Khi triển khai: âm thanh & nhạc và Apple Pencil hiện nằm ở sheet chân trang home; nếu chuyển vào Tài khoản cần quyết home B giữ hay bỏ dòng "⌨ Bàn phím · ♪ Âm thanh".
- Kiểm tra browser pane (1000×920): đăng nhập/khách ở 852pt và 667pt không tràn ngang, mục Cài đặt bắt đầu trong màn đầu; sheet bàn phím, xóa tài khoản (khóa nút đúng điều kiện), trạng thái đồng bộ đúng.

- 28/10 sửa theo Huy ("Chỗ liên hệ xin feedback nó phải là feedback, góp ý thôi"): bỏ dòng Liên hệ xin feedback ở nhóm Khôi phục; thêm nhóm Góp ý "Cho tôi sin góp ý!" (cả khách và đã đăng nhập) mở form lời nhắn dùng câu chữ form góp ý hiện có. Khi triển khai nối vào luồng góp ý chủ động hiện có; số liên hệ đã lưu (feedback_contacts) không còn hiện trên màn này.
