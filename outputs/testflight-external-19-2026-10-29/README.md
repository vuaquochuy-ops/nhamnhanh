# TestFlight 1.0.0 (19): external testing

## Kết quả

- Kiểm tra lại 29/10/2026 03:46 VN qua App Store Connect API: Apple build `1e72c374-fa63-4c4c-adde-e099b2963a89` (số 19) `VALID`, chưa hết hạn, trạng thái external `BETA_APPROVED`; beta review `APPROVED`.
- Nhóm external “Bạn” (`d6fe775c-93f4-47df-81a6-4c516f812a4f`) đã chứa đúng build 19. Link mời công khai đã bật: https://testflight.apple.com/join/wSQ95nAs . Tự động thông báo cho người thử được bật.
- Đã cập nhật “What to Test”, mô tả beta và hướng dẫn cho Apple; thông tin liên hệ và tài khoản demo bắt buộc đã có. Đã gửi beta review, Apple phê duyệt. Không gửi App Store public review.
- Binary vẫn là 1.0.0 (19) tạo từ source `ec40b74db29da084d7c3e42deb12671b050bac88`, nhánh `codex/testflight-20261029`; không tạo binary hoặc deploy web/backend mới.

## Bằng chứng

- [Trạng thái trước](before-status.json): external `READY_FOR_BETA_SUBMISSION`, nhóm chưa có build 19, chưa có review submission.
- [Các thay đổi App Store Connect](mutations.json): cập nhật metadata, thêm build vào nhóm, gửi beta review.
- [Kết quả thao tác](submission-result.json): review `APPROVED` và group chứa build 19.
- [Kiểm tra lại độc lập](verified-status.json): `BETA_APPROVED`/`APPROVED`, build 19 trong nhóm external, không có lỗi API.

## Phạm vi còn lại

Người thử có thể mở link trên iPhone/iPad có TestFlight để cài bản 19. Cần tiếp tục QA trên thiết bị thật, nhất là luồng luyện tập, nhập đáp án, màn kết quả 1v1/nhóm và bố cục iPad; thu thập lỗi rồi quyết định bản sửa kế tiếp. App Store public release chưa được gửi duyệt.
