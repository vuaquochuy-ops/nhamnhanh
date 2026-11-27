# Kiểm thử chuẩn bị App Store · 28/10/2026

**119/119 bộ hồi quy PASS; chưa xác nhận thêm lỗi runtime trong phạm vi kiểm tra.** Đã thêm bộ kiểm tra phản hồi chậm/mất sau khi server lưu, chạy với cả handler native và source backend production. Không thay app đang cài trên điện thoại, không gọi API chơi/tạo tài khoản/phòng production, không upload TestFlight hoặc gửi App Review.

## Nguồn và kết quả

App source 091a4f3 (đủ 6 phần UI + 3 sửa audit), QA tại `work/app-release-qa-20261028`, nhánh `codex/app-release-qa-20261028`. Thay đổi chỉ thêm kiểm thử và tài liệu; không đổi runtime, rule, bank, Pencil/audio hoặc backend production. QA commit xem `source.json`.

- [Tổng hợp máy đọc](test-summary.json), [119 bộ kiểm thử](full-suite.log).
- [Kiểm tra native handler](chaos.log) và [đối chiếu production handler 0b9453c](production-backend-chaos.log): **mỗi lần 167 kịch bản, 83 mục, 3.052 câu, 814 lần mất phản hồi, 166 lần phục hồi sau khi hết 3 lượt tự thử lại**. Trả lời đúng/sai/chậm/hết giờ/gợi ý/tạm dừng; final grade khớp kỳ vọng và receipt; retry giữ nguyên payload, kết quả lưu đủ, không cấp Master sai/celebrate lặp, PREP được xác nhận rồi mới trở về, callback mục cũ không điều hướng. SQLite in-memory và clock/network có kiểm soát; không phải kiểm thử iOS hay HTTPS production thực.
- [Swift Pencil](pencil-native.log):24 ca chọn/chuẩn hóa/không hợp lệ +1.000 số; 13 ca timing 3/4 chữ số/mốc 1,5s. [Swift feedback](feedback-native.log):policy voice và 20.000 stress operations; typecheck AVFoundation bank. Không chứng nhận nhận dạng MLKit hay âm thanh trên thiết bị.
- [Gói Release hiện có](release-package.json): chữ ký qua, đúng iPhone+iPad/Vi+En, ATS, endpoint production, practice DOM; fixture Home/Result vắng. SHA 0ad297e…db5a06 khớp bản đã cài. Đây làDevelopment-signed local 19, không phải IPA phân phối mới;18 privacy manifests được kiểm kê, không tự xác nhận App Privacy form.
- [Link công khai](public-links.json),15:22 VN: 4 trang hỗ trợ/chính sách Việt–Anh đều200; AASA 200 có đúng appID; health 200/DB ready + writable. Chỉ GET công khai, không tạo dữ liệu chơi.
- [Apple audit](apple-audit.json),15:20 VN: latest 17 VALID; version 1.0 PREPARE_FOR_SUBMISSION; chưa chọn build, chỉ en-US/description trống/0 ảnh/review null/content-rights null. API chưa xác định giá/vùng bán; base territory USA không có nghĩa đã xác định giá. [EAS](eas-version.log) remote 18, khác local 19.

Lần chạy toàn-suite đầu trong sandbox không khởi động được server test; chạy lại có quyền localhost đã hoàn thành 119/119. Codesign trong sandbox báo trust store không tin cậy; chạy chỉ-đọc ngoài sandbox xác nhận PASS. Không coi hai giới hạn môi trường này là lỗi app.

## Khi Huy quay lại

[Phiên nghiệm thu máy thật, khoảng 30–45 phút](../../work/app-release-qa-20261028/docs/IOS_RELEASE_QA_2026_10_28.md): các tab/ngôn ngữ → chơi/kết quả/luyện/quay lại → lưu/resume → mất mạng/background → đổi tài khoản → Pencil iPad → 1v1/nhóm → audio/VoiceOver/reduced motion. Các ca còn Pending; lần cài trước thành công nhưng launch tự động bị máy khóa. Trong lượt này giữ nguyên điện thoại.

Sau khi thiết bị qua: chụp ảnh app thật, dùng listing Vi/En đã soạn, điền review/contact/content-rights và kiểm tra giá/vùng; tạo IPA phân phối từ đúng source đã nghiệm thu, kiểm tra lại số build rồi upload/chọn build/gửi duyệt theo quyền phát hành. **IPA 19 ngày 27 là UI cũ 64927eb, không dùng làm bản mới.**

## Chạy lại

Trong checkoutQA: `npm --prefix server run test:release-chaos`. Tùy chọn `NHAM_QA_BACKEND_ROOT` chỉ trỏ tới source server local; mọi dữ liệu ghi trong SQLite memory. Chạy `python3 scripts/test-all.py` cần quyền mở localhost; Swift dùng hai script `scripts/test-pencil-native.py` và `scripts/test-feedback-native.py`. `verify-package.py` chạy từ checkoutQA và cần trust store macOS.
