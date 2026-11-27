# Bộ gửi reviewer - iOS 1.0.1 (33), 06/11/2026

Đã chuẩn bị theo yêu cầu Huy: chỉ soạn Notes tiếng Anh và PDF hướng dẫn trực quan; giữ source, App Privacy và bộ ảnh App Store. Chưa dán/lưu/upload bộ này lên App Store Connect, chưa gửi App Review.

## File dùng

- [Review Notes tiếng Anh](Review-Notes-1.0.1-33.txt): 3.383 ký tự, để copy vào App Review Information > Notes.
- [PDF đính kèm](../../../output/pdf/Nham-Nhanh-1.0.1-33-App-Review-Guide.pdf): 9 trang, 2.560.722 byte, 9 bookmarks và 20 liên kết. Dùng trường Attachment của App Review Information.
- Điền/kiểm lại tài khoản demo đang dùng tại Sign-In Information của Apple. Không đặt username/password trong PDF hoặc file Notes chung.

PDF có bản đồ vào app/đổi ngôn ngữ, ba chế độ chơi đơn, kết quả/Ngôi đền, luyện tập và xoay iPad, sơ đồ 1v1 hai máy, phòng Đua nhóm, tài khoản/khôi phục/analytics, xóa tài khoản/report/block/support và Pencil/âm tùy chọn. Mỗi đường có thao tác và kết quả cần thấy.

## Nguồn, QA và giới hạn

- App build33/source119cecef91ef71a9cb76e99cca348a29979f2bea. Checkout vẫn codex/app-1.0.1-20261104/tree sạch; không sửa hoặc build lại.
- Dùng ảnh đã có: QA source119cece cho kết quả, phòng nhóm, tài khoản và iPad; ảnh Home/chơi đơn/phone practice/Pencil từ bộ trước cho các màn/thao tác giữ nguyên. Ghi rõ ảnh minh họa và tiến trình/mã phòng ví dụ; không giả là capture TestFlight33 hoặc dữ liệu đã nạp cho demo.
- Không tạo ảnh app giả, không phát sinh ván/tài khoản production, không đưa credential/danh bạ/raw player records vào tài liệu. Trang 1v1 là sơ đồ thao tác, không giả screenshot phòng.
- Render đủ9trang và kiểm trực quan. Sau sửa caption/cover, render lại; trang1/3 đã xem lại, 7trang còn lại trùng pixel với bản đã kiểm. Không thấy cắt/tràn/chồng chữ/glyph lỗi. Text extraction/bookmarks/links và độ dài Notes qua kiểm tra.
- [QA/hash](guide-qa.json), [nguồn từng ảnh và crop](guide-provenance.json), [script tạo PDF](build-guide.py).
- Chỉ là hướng dẫn review, không thay nghiệm thu máy thật của distribution33 hoặc bảo đảm Apple duyệt. Tài khoản demo cần hoạt động tại thời điểm Huy gửi.

Nguồn quy trình Apple đã đọc: [Provide information for a complete review](https://developer.apple.com/help/app-review/before-submitting-for-review/complete-review/). Ưu tiên thông tin bản cập nhật, đường thử tính năng và demo access; không diễn giải thành lệnh sửa source/khai báo hoặc tự gửi duyệt.
