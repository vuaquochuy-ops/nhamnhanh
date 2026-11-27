# Rà Review Notes với yêu cầu Apple — 30/10/2026

Trạng thái: **Draft cho Huy soát/tự dán**, không ghi App Store Connect. Bản text tại [review-notes-en.txt](review-notes-en.txt), không chứa email/password demo.

## Phạm vi và nguồn

- Đọc hướng dẫn Apple hiện hành: [Complete review](https://developer.apple.com/help/app-review/before-submitting-for-review/complete-review), [Guidelines](https://developer.apple.com/app-store/review/guidelines/) (Before You Submit, 2.1, 2.3.1, 1.2, 5.1.1(v)), [trường App Review information](https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information), [App Information/Vietnam](https://developer.apple.com/help/app-store-connect/reference/app-information/app-information).
- Đối chiếu source binary 21: checkout `work/app-practice-key-fix-20261029`, HEAD `ea49fae2344c761cd8f820980b1995fdd6b5cd32`; AccountScreen, LanguageSettings, NativeFriendsScreen, PlayerSafety, server/accounts và privacy.en.html; listing/readiness/release evidence hiện có. Không sửa code hoặc thay policy đã chốt.
- Đây là rà tài liệu/source, không phải một lần device acceptance mới. Không xác nhận backend hoạt động qua toàn bộ thời gian review hoặc mọi luồng máy thật.

## Nội dung cần có và xử lý

| Yêu cầu/thông tin Apple | Bản Notes mới |
| --- | --- |
| Khái niệm, đối tượng, mô hình kinh doanh | Game nhẩm miễn phí cho teens/adults, không ads/IAP/subscriptions; NQ là điểm game |
| Truy cập đầy đủ, demo hoạt động | Chơi khách; hướng dẫn đăng nhập bằng credential ở trường riêng; Huy xác nhận đã đăng nhập lại thành công |
| Tính năng cụ thể, không chỉ mô tả chung | Ba mode, 83 topic, ví dụ → guided → independent; multiplayer tạo/join mã 6 số với thiết bị/người thứ hai |
| Phần cứng/dịch vụ bên ngoài | Pencil tùy chọn, bàn phím thay thế, ML Kit on-device/model download/diagnostics, backend cho account/game/practice |
| Ngôn ngữ/vùng | Đường đổi VI/EN; không thấy country/storefront gate trong src/server hiện hành khi search tên cấu hình liên quan |
| Xóa tài khoản | Đường Account → Delete account → password/confirm, không yêu cầu liên hệ support để xóa |
| UGC | Biệt danh công khai; mô tả đúng bộ lọc racial slurs, report/block và operator review; không viết thành lọc mọi nội dung phản cảm |
| Máy/OS đã thử | **Còn cần Huy bổ sung tên model + phiên bản OS đã thật sự thử trên binary gửi. Không tự lấy simulator/stub làm máy thật hoặc tự suy QA.** |

Apple nêu Notes tối đa 4000 bytes và có thể viết bằng bất kỳ ngôn ngữ. Đo bytes bản text, để khoảng trống cho dòng thiết bị. Mật khẩu điền trực tiếp trường riêng bởi Huy; không chép vào tài liệu chung.

## Điểm riêng chưa thể giải quyết bằng Notes

1. Guideline 1.2 yêu cầu phương thức lọc nội dung phản cảm, report/timely response, block và contact. Bộ lọc code hiện chỉ nhắm rõ racial slurs theo quyết định Huy, cho phép slang/profanity. Có report/block/operator tooling không tự chứng nhận toàn bộ policy đã đạt 1.2. Không tự đổi policy trong lượt viết Notes.
2. Apple App Information nói game phân phối Việt Nam cần giấy phép theo yêu cầu cơ quan Việt Nam để tiếp tục khả dụng. Lần UI trước chưa có Vietnam Game License; Huy đã biết và muốn tiếp tục. Notes không thay giấy phép và không được khai có giấy phép khi chưa có.
3. Giá/vùng và auto-release vẫn phải Huy soát: trước đó 13 vùng, tự động sau duyệt, Apple silicon Mac/Vision Pro bật. Không dùng Notes để chứng nhận tương thích Mac/Vision chưa thử.
4. App Store preview video không tự thay video minh họa vận hành hardware nếu Apple yêu cầu theo trường hợp cụ thể. Pencil là tùy chọn trong app, không suy từ dòng hardware của Apple rằng phải đính kèm video pairing cho mọi app hỗ trợ Pencil.

Không bấm Save/Add for Review/Submit for Review; không gọi draft này là hồ sơ đã đủ điều kiện được Apple duyệt. Chỉ tạo hai file và cập nhật CURRENT; hub có thay đổi đồng thời được giữ nguyên.
