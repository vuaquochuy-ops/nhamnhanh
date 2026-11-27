# TestFlight 1.0.0 (21) · external READY

## Nguồn

- Checkout `work/app-practice-key-fix-20261029`, nhánh `codex/testflight-20261029`, source commit `ea49fae2344c761cd8f820980b1995fdd6b5cd32`.
- So với build 20 `1ac2527`, thêm sửa tách tiến trình khách khi đăng xuất (`90e4c0f`) và cue tiếng “VÃI!” ở màn kết quả solo (`ea49fae`). Không deploy web/backend hoặc gửi App Store public review.
- `.impeccable/` là untracked của chat khác, đã xác nhận không nằm trong EAS archive. Archive khớp các file `ResultScreen.tsx`, `AccountProvider.tsx`, `bufferedFeedback.ios.ts` ở commit nguồn.

## Kiểm thử và binary

- AccountProvider fixture, buffered feedback, native visual effect 16 case, TypeScript qua. `queuetest.ts` không chạy lại ở lượt build vì Node trực tiếp không resolve import TS thiếu phần mở rộng; đã qua ở lượt sửa account trước. Những test này không thay thế QA iPhone thật.
- EAS build `7ea49d0c-4479-46b6-91d7-30a1898e4583` trên team `huyinin219s-team`: FINISHED lúc 17:15 VN, số 1.0.0 (21), source đúng `ea49fae`.
- IPA tải về `/private/tmp/nham-nhanh-21.ipa`, SHA-256 `3166b75a8cb31611af3700887834f24270fefaff0f4bed92371adc4a2c7782e7`; bundle `com.nhamnhanh.app`, version `1.0.0`, build `21`, team signing `FARB3T6LA6`, entitlements App Store/TestFlight. `codesign --verify` trên máy trả `CSSMERR_TP_NOT_TRUSTED` vì máy không xác thực được chuỗi tin cậy; Apple processing sau đó xác nhận `VALID`.
- EAS submission `21b4c658-e5ee-4deb-9399-3c0477de9084` FINISHED lúc 17:16:47 VN. Apple chưa liệt kê build 21 lúc 17:19 VN; build 20 vẫn external `IN_BETA_TESTING`.
- Apple build `56c3f079-79d1-4ea5-a48b-984c34154b3c` trả `VALID`, internal `IN_BETA_TESTING`; sau khi gán nhóm, external `IN_BETA_TESTING`, beta review `APPROVED`. Build 20 vẫn tồn tại external.

## External testing

- Xác minh đúng build 21 và app `6823474910`, cập nhật What to Test cho locale en-US bằng nội dung song ngữ về hai lỗi, gán build 21 vào nhóm external “Bạn” (`d6fe775c-93f4-47df-81a6-4c516f812a4f`) có public link bật. API trả HTTP 200/204 và submission beta review HTTP 201; truy vấn lại cho thấy nhóm chứa build 21, review `APPROVED`.
- Kiểm tra độc lập qua EAS/App Store Connect: build 21 `VALID`, internal/external `IN_BETA_TESTING`, expired=false; bản 20 cũng còn external. Public link nhóm “Bạn”: https://testflight.apple.com/join/wSQ95nAs.
- Auto-review ban đầu chặn mở credential manager vì nguy cơ lộ/thay đổi chứng chỉ. Huy đã ủy quyền cụ thể việc dùng/tải tạm khóa. Thực tế mã chỉ đọc khóa ASC trong bộ nhớ để ký JWT 10 phút; không tạo file `.p8`, không thay credential, không in khóa. Script tạm đã xóa.

## Cần QA máy thật

Cập nhật TestFlight lên 1.0.0 (21), phá kỷ lục solo để nghe “VÃI!” khi tiếng phím vẫn bật; đăng xuất để kiểm tra lịch sử không lẫn tài khoản, rồi đăng nhập lại kiểm tra tiến trình tài khoản còn nguyên. Chưa thử hai luồng này trên iPhone/iPad thật sau build 21. Phân phối TestFlight không phải App Store public release.
