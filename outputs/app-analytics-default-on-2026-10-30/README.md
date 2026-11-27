# Analytics mặc định bật, bỏ câu hỏi — local 30/10/2026

Hoàn tất kiểm tra khoảng19:28VN theo yêu cầu mới nhất của Huy: thêm legitimate interests vào policy và bỏ phần hỏi tracking. **Đã implement local; chưa push/deploy/build IPA/TestFlight/Apple.**

## Xem

- [Home local đã bỏ thẻ](http://127.0.0.1:65518/?v=default-on).
- [Policy Việt local](http://127.0.0.1:65518/privacy.html) / [English](http://127.0.0.1:65518/privacy.en.html).
- Bánh răng → Quyền riêng tư: công tắc Phân tích dữ liệu sử dụng, không có flow Cho phép/Không cảm ơn. Nếu profile preview đã từ chối, lựa chọn đó vẫn giữ; nút Xóa lựa chọn local chỉ là công cụ fixture để thử cài mới.

Preview dùng Home/settings từ source thật, store local thật; mock network/account/records/Pencil/audio, không có gameplay đầy đủ, không gửi event analytics hoặc sử dụng dữ liệu người chơi production. Server localhost65518 giữ chạy ở thư mục preview của vòng inline trước; bundle và bản policy đã được cập nhật từ source candidate. Policy link trong fixture đi vào candidate local, không mở nhầm bản public chưa thay đổi.

## Source và thay đổi

Checkout `work/app-practice-key-fix-20261029`, nhánh `codex/app-store-consent-20261030`, nền `dc1fa438811fa8b9617079c7095e1867a2f86681`; **9filetrackedpending, chưa commit**. Giữ `.impeccable/` của chat khác. Backend checkout release `work/web-login-feedback-20261029` ở `b5a8ae5` giữ sạch, không port/deploy backend native lịch sử lênmain.

- Bỏ hoàn toàn component thẻ/Modal hỏi consent khỏi Home/App, không còn hai nút xin phép. NativeHome/MenuScreen về layout trước khi thêm thẻ. Account giữ privacy section với switch, giữ kiểu giấy/mực hiện hành.
- `src/account/analyticsConsent.ts` giữ storage key tương thích. Sau khi đọc preference, trạng thái chưa từng chọn (`unknown`) mặc định bật; **không đổi nó thành allowed hoặc lưu consent giả**. Saved denied luôn thắng default và không bị thay bởi login/logout. Đọc storage lỗi: tắt, hiện lỗi và cho thử bật lại; không bỏ qua một opt-out chưa đọc được.
- Tắt vẫn dừng event/skills/optional telemetry, bỏ queue/identity/checkpoints analytics local, hủy request tự động đang chờ. Bật lại không hồi sinh callback từ play đã tắt. Không đổi luồng chấm/lưu/sync/account hay filter tên hẹp đã có.
- `src/engine/engagement.ts`: APP_VERSION mới `2026-10-30-internal-analytics-v1`, để phân biệt với source trước. Đây không phải bằng chứng từng record có consent.
- PolicyVI/EN local: mục Usage analytics and legitimate interests mô tả default, purpose/types/account linking, phạm vi căn cứ **where applicable law permits**, opt-out, giữ lựa chọn cũ, không tự xóa lịch sử và phạm vi MLKit riêng. Không khẳng định mọi nơi đều miễn consent. Hai bản public production chưa thay đổi.
- Module/helper vẫn giữ tên `analyticsConsent` để tương thích source; từ vòng này chúng thực thi preference/gate, **không còn là bằng chứng affirmative consent**.

## QA

10suite trong phạm vi PASS: analyticsconsenttest, localizationcopytest(1433keys/0thiếu), localizationuitest(216hostrenders), activationclienttest, masterytrackingclienttest, grouptrackingclienttest, surveyclienttest, nativeclienttest, accountsessionclienttest, versusclienttest. Analytics suite bổ sung default-on mà không fabricate consent, giữ visitor cũ, không gửi trước khi đọc preference, saved-denied, read failure/recovery và các ca off/abort/queue/writefailure cũ.

AppTypeScript `tsc --noEmit`, `git diff --check` và Impeccable detector changedUI `[]`: PASS. Không chạy lại toàn bộ server/regression/archive vì không thay server/runtime native bridge.

[Browser checks](browser-checks.json): VI390×844/EN320×568/EN820×1180, không card/permission buttons, defaultunknownon, khôngoverflow, switch/tắt→reload vẫn tắt/bật lại, link policycandidateVI/EN và qualified legal text, không JSexception. Đã xem ảnh HomeVI và settingVI sau render. [Home](home-vi-390.png), [settings bật](privacy-on-vi-390.png), [settings tắt](privacy-off-vi-390.png), [policy](policy-vi-390.png). Native Switch trên browser có appearance của RNWeb; chưa QA switch/VoiceOver thật trên iPhone/iPad.

## Giới hạn chưa đóng

Yêu cầu Huy là quyết định sản phẩm/implementation local, **không biến legitimate interests thành căn cứ pháp lý đã được xác nhận cho VN**. [Phân tích19:18](../app-data-consent-audit-2026-10-30/default-on-assessment.md) vẫn giữ nguyên kết luận về khoảng trống căn cứ. Code hiện không tự phát hiện thị trường hoặc tạo một consent flow theo khu vực; không coi câu điều kiện trong policy là cơ chế enforcement pháp luật.

Không triển khai lớp aggregate tối giản đề xuất trong phân tích trước; client trở lại default-on cho luồng analytics đã instrument. Không sửa retentionTTL, dữ liệu lịch sử, server library/study/arrival flows, MLKit metrics hoặc khai báo AppPrivacy. Nút tắt hiện gate luồng analytics riêng từ client; không chứng nhận đã tắt mọi record/processing server/SDK. Cần xử lý phạm vi đó và port policy vào release source phù hợp trước khi gọi là ready; không deploy backend fixture của native.

TestFlight21 vẫn source `ea49fae`, chưa có thay đổi của vòng này. Không đọc credential/SQLite/playerrecords, không thao tác Apple, không build/upload/publish.
