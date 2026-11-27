# Rà cuối điều kiện App Store — 30/10/2026

Kiểm tra khoảng **18:12–18:20 VN**. Kết luận: **chưa đủ bằng chứng để xác nhận đáp ứng đầy đủ và khuyến nghị gửi ngay**. Có thiếu sót hồ sơ xác minh trực tiếp, khoảng cách policy/source và điều kiện phát hành Việt Nam chưa đóng. Không dự đoán chắc chắn quyết định của Apple.

## Phạm vi và trạng thái nguồn

- App `6823474910`, bundle `com.nhamnhanh.app`, version public 1.0; Safari App Store Connect được đọc trực tiếp, trang version đã reload để kiểm tra dữ liệu lưu.
- Hub `main` HEAD `962ba19`, nhiều thay đổi/untracked có sẵn của các chat khác; giữ nguyên. Native checkout `work/app-practice-key-fix-20261029`, nhánh `codex/testflight-20261029`, HEAD `ea49fae2344c761cd8f820980b1995fdd6b5cd32`; chỉ có `.impeccable/` untracked khi kiểm tra.
- [Release build 21](../testflight-fixes-21-2026-10-29/README.md) xác nhận binary từ source này, Apple `VALID`, beta review `APPROVED`. Không truy vấn lại beta API trong lượt này; UI public xác minh build 21 được chọn. Beta approval không phải public App Review approval.
- Đọc CURRENT/README/sources/source map cùng các audit có liên quan; quyết định mới nhất và UI hiện hành ưu tiên hơn trạng thái cũ. CURRENT có cập nhật guide v2 từ chat khác lúc 18:14; không ghi đè.
- Không sửa policy, analytics, source, media hoặc dữ liệu người chơi; không Save/upload/Add for Review/Submit for Review/push/build/deploy. Không lưu credential/contact riêng tư vào báo cáo.

## Hồ sơ live đã xác minh

| Mục | Quan sát hiện tại |
| --- | --- |
| Public review | 1.0 `Prepare for Submission`, build 21 (binary 1.0.0) đã chọn |
| Content Rights | Đã khai: có quyền cần thiết đối với nội dung bên thứ ba; chỉ xác minh câu trả lời đã lưu, không chứng nhận quyền sở hữu thực tế |
| Ngôn ngữ/category | Primary Language Vietnamese, VI và en-US; Games → Trivia |
| Age rating | Vietnam/Korea 12+, 172 vùng 13+, global legacy 12+ |
| App Privacy | `Published 10 days ago by Huy Đặng`; 12 loại dữ liệu; VI policy URL có |
| VI media | iPhone medium kế thừa 1 preview + 6 ảnh VI; iPad 13 inch có 1 preview + 7 ảnh VI |
| en-US media | iPhone medium kế thừa 1 preview + 6 ảnh English; iPad 13 inch có 1 preview + 7 ảnh English |
| Review access | `Sign-in required` tắt, không có credential demo hiển thị; Notes còn hướng dẫn reviewer tự tạo tài khoản |
| Review attachment | Chưa có attachment hiển thị. Guide v2 đã dựng local là tài liệu hỗ trợ tùy chọn, không phải mục bắt buộc cho mọi app |
| Release | `Automatically release this version` đang chọn |
| Vùng | **23 Available**, 152 Not Available; thay cho số 13 ở audit 16:27 |
| Mac/Vision | Apple silicon Mac và Vision Pro đều bật; Mac chưa xác minh tương thích qua thử nghiệm |
| Vietnam Game License | Vẫn có nút Add, chưa thấy license đã cung cấp |

23 vùng: Australia, Brunei, Cambodia, Canada, Hong Kong, India, Indonesia, Japan, Kenya, Korea (Republic of), Laos, Malaysia, New Zealand, Nigeria, Philippines, Singapore, South Africa, Taiwan, Thailand, United Arab Emirates, United States, Venezuela, Vietnam. Không có EU trong danh sách này; không coi DSA trader là blocker EU khi không phân phối EU. Không tự thay vùng.

## Các điểm cần đóng trước khi gọi là sẵn sàng

### 1. Đường truy cập của reviewer chưa hoàn thiện — thiếu sót hồ sơ đã xác minh

Huy đã xác nhận tạo và đăng nhập lại tài khoản demo ở mốc 17:41. Nhưng version sau reload vẫn lưu Notes cũ: reviewer có thể tự tạo tài khoản để thử sync; checkbox Sign-in required đang tắt, không có credential demo. Cần đưa thông tin demo vào App Review Information và lưu Notes mới đúng hướng dẫn; việc chơi khách chỉ bao phủ tính năng khách, không thay tài khoản để thử toàn bộ tính năng account/sync/delete.

[Apple Complete review](https://developer.apple.com/help/app-review/before-submitting-for-review/complete-review/) yêu cầu credential cho tính năng dựa trên tài khoản, thông tin thiết bị/OS đã thử và dịch vụ ngoài. [Guideline 2.1](https://developer.apple.com/app-store/review/guidelines/#app-completeness) yêu cầu app hoàn thiện, thử trên thiết bị và backend hoạt động. Bản [Notes local](review-notes-en.txt) đã sẵn sàng; tên model/OS thật trên build gửi vẫn chưa có bằng chứng mới. Credential phải nhập trực tiếp trường Apple bởi Huy, không chép Git/hub. PDF hướng dẫn không thay credential.

### 2. Lọc nội dung biệt danh công khai còn hẹp — rủi ro 1.2

`src/engine/publicName.ts:1–25` chỉ chặn một danh sách racial slurs/cụm từ phân biệt chủng tộc; comment và policy cố ý cho phép các nội dung khác. `src/safety/PlayerSafety.tsx` và `server/safety.ts` có report/block, ngăn cùng phòng, inbox operator và hide/suspend; đây là phần đã implement.

[Guideline 1.2](https://developer.apple.com/app-store/review/guidelines/#user-generated-content) yêu cầu lọc nội dung phản cảm, report và phản hồi kịp thời, chặn người lạm dụng, thông tin liên hệ công khai. Racial-slurs-only không đủ cơ sở để chứng nhận toàn bộ yêu cầu filtering. Cần thống nhất và triển khai phạm vi lọc phù hợp cho tên công khai, đồng thời vận hành moderation. Không tự thay policy Huy đã chốt trong lượt review này; không suy rằng mọi tiếng lóng đều bắt buộc bị cấm.

### 3. Analytics chưa có bằng chứng consent/withdrawal — phát hiện mới trong lượt rà này

`App.tsx:218–229` gọi `initTracking` khi mount. `src/account/track.ts:293–296` phát visit và bật flush timer ngay; enqueue/visitorId giữ mã thiết bị và sự kiện, không thấy cổng consent hay opt-out. Tìm trong App/src account/native/screens chỉ thấy `feedbackConsent` cho liên hệ xin góp ý, không phải consent analytics. Privacy nêu analytics, play-as-guest/delete-account/support; chưa thấy lựa chọn rút đồng ý thu thập dữ liệu sử dụng cho người tiếp tục chơi.

[Guideline 5.1.1(ii)](https://developer.apple.com/app-store/review/guidelines/#data-collection-and-storage) yêu cầu consent cho dữ liệu người dùng/sử dụng kể cả được ẩn danh, cùng cách rút consent dễ hiểu; Apple cũng nêu ngoại lệ dựa trên legitimate interest theo GDPR hoặc luật tương tự khi đáp ứng đầy đủ điều kiện luật đó. Chưa có tài liệu chứng minh căn cứ ngoại lệ phù hợp cho thực hành hiện tại. Vì vậy ghi **khoảng chưa chứng minh đáp ứng**, không tuyên bố mọi analytics đều bắt buộc dùng ATT hay app chắc chắn bị từ chối. Cần xử lý consent/withdrawal cho analytics không thiết yếu hoặc chứng minh căn cứ hợp lệ; tách khỏi log bắt buộc để chấm/lưu/chống gian lận. Không đổi analytics, schema hay dữ liệu trong lượt này.

### 4. Việt Nam vẫn mở nhưng giấy phép chưa có trong hồ sơ

[Apple App Information — Availability in Vietnam](https://developer.apple.com/help/app-store-connect/reference/app-information/app-information/) nêu game phân phối Việt Nam cần được cấp phép để tiếp tục khả dụng. UI chưa thấy giấy phép; không có bằng chứng mới đã có license. Đây là điều kiện phải giải quyết cho phát hành Việt Nam, không khẳng định Apple luôn chặn ngay nút gửi hoặc chắc chắn từ chối toàn bộ 22 vùng khác. Review Notes, TestFlight approval và Content Rights không thay giấy phép. Huy cần hoàn tất căn cứ/giấy phép phù hợp hoặc quyết định phạm vi vùng; không tự bỏ Việt Nam hay tự khai có giấy phép.

## Rủi ro media và phạm vi thử nghiệm

- Xem overview VI/en-US từ gói đã chốt. VI iPhone #3 có “VÃI!”, #4 có “TRANG NGU HƠN MIN”; bản English dùng WOW/GOT SCHOOLED. [Guideline 2.3.8](https://developer.apple.com/app-store/review/guidelines/#accurate-metadata) yêu cầu metadata/ảnh/preview phù hợp mức 4+ dù app có rating cao hơn. Đây là rủi ro đánh giá nội dung, không khẳng định các từ này tự động gây rejection; nên cân nhắc bản marketing trung tính hơn. Không tự sửa creative đã duyệt hoặc luật/copy trong game.
- Cấu hình Mac/Vision bật nhưng chưa có bằng chứng nghiệm thu mới. TestFlight 21 có hai sửa signout/cue chưa có QA máy thật mới trong release log; Huy từng báo các luồng bản trước ổn. Không nâng số test/source hoặc video quay trước thành nghiệm thu toàn bộ build 21.
- App có chơi khách, xóa account trực tiếp bằng password/confirm (`AccountScreen.tsx`, `server/deleteAccount.ts`), privacy/support link trong Home/Account, ML Kit disclosure. Đây là bằng chứng implementation; chưa xóa tài khoản thật hoặc test mọi luồng live trong lượt review.
- Không có ads/IAP/subscription theo source/Notes; chưa thấy lý do bắt buộc thêm IAP hoặc social login. [4.8](https://developer.apple.com/app-store/review/guidelines/#login-services) có ngoại lệ cho hệ thống account tự xây. Không đề xuất bỏ backend/cloud, thêm dữ liệu giả hoặc giảm rating để né review.

## Kiểm tra mới và giới hạn

- 18:17 VN: GET công khai 4 URL support/privacy VI/en-US đều HTTP 200; Marketing URL nhamnhanh.com HTTP 200, chuyển tới web game. Đây là HTTP reachability, chưa thử submit form (form dựng bằng JS). Không gửi support request production.
- 18:18 VN: GET endpoint đúng `https://nham-nhanh-giai-doan-1-production.up.railway.app/health` HTTP 200, ok true, database ready/writable true. Probe thử `/api/health` trước đó trả 404 vì route không đúng; không coi đó là backend lỗi. Sandbox DNS ban đầu bị hạn chế; đã kiểm tra lại thành công với quyền network read-only.
- ffprobe cả 4 video local: 30fps, VI iPhone 29,45s; 3 video còn lại 29,60s; iPhone 886×1920, iPad 1200×1600. PNG header: mỗi locale 6 ảnh iPhone 1320×2868 +7 ảnh iPad 2064×2752. Không xem lại toàn bộ video từng frame hoặc chứng minh file remote byte-identical với local chỉ bằng tên asset.
- Đọc [yêu cầu upload hiện hành](https://developer.apple.com/news/upcoming-requirements/): Xcode26+/SDK26+, deployment target iOS13+; evidence Apple VALID của build21 là bằng chứng processing trước đây. IPA `/private/tmp/nham-nhanh-21.ipa` không còn, nên không kiểm lại plist/chữ ký/SDK/manifest của chính binary21 và không ghi PASS mới cho các mục đó. App source có privacy manifest config và exempt-encryption declaration; audit package khác/ngày trước không thay binary21.
- Không chạy lại full suite vì không sửa runtime; không thử thiết bị, login/delete/multiplayer/Pencil mới. Không bấm Add for Review nên không có validation mới sau khi Content Rights lưu. Kết luận “trước đây Apple chỉ báo thiếu Content Rights” không đủ để khẳng định đã đạt mọi guideline.

Điểm tiếp tục: hoàn thiện reviewer access/Notes → giải quyết policy lọc tên và analytics/căn cứ consent → giấy phép/phạm vi Việt Nam → soát creative4+ và phạm vi Mac/Vision → nghiệm thu đúng build21/ghi model+OS → Huy tự validation và gửi khi các điểm trên đã được xử lý. Việc review này không tự ủy quyền triển khai hoặc phát hành.
