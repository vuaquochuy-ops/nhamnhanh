# Consent dạng thẻ Home — local 30/10/2026

> Bản thẻ này đã được Huy thay thế19:28VN: [default-on, bỏ câu hỏi](../app-analytics-default-on-2026-10-30/README.md). Server65518 hiện phục vụ bản mới, không còn card; ảnh/QA ở trang này giữ làm lịch sử.

**Cập nhật 19:07 VN — Huy giữ option hiện tại, thu nhỏ và bỏ chữ thừa.** Mặt thẻ chỉ còn câu hỏi “Cho phép ghi nhận thao tác và thời gian chơi để cải thiện game?”, link Chi tiết và hai lựa chọn. Bỏ tiêu đề/lời nhắc lặp; cách đổi lựa chọn và thông tin dài vẫn ở Chi tiết. Cao VI390:291→122px; EN320:310→141px; EN820:270→122px. Chữ14px/nút44px, không giảm cỡ chữ để ép gọn. Ảnh và browser-checks hiện là bản compact; số trước lưu `browser-checks-before-compact.json`. TS/consent suite/copy1444keys/detector/diffcheck và browser interaction ở3cỡ PASS. QA216hostrenders bên dưới là lượt19:03, không gọi là chạy lại sau thu gọn. Chưa thay runtime server/SDK hay phát hành.

Hoàn tất 19:03 VN theo yêu cầu Huy: triển khai phương án thẻ không chặn chơi, dùng skill [impeccable](/Users/danghuy/.codex/skills/impeccable/SKILL.md), local để xem trước. **Chưa phát hành, chưa cài máy thật.**

## Xem và thử

- [Bản xem local](http://127.0.0.1:65518/), đã mở Safari. Cuộn xuống dưới Góc luyện tập.
- Thanh ngoài app có VI/EN/iPad và Xem lại lần đầu. Đây là tiện ích của fixture, không thêm vào sản phẩm.
- Thử mở chi tiết → Cho phép hoặc Không, cảm ơn → reload. Thẻ biến mất sau khi lưu lựa chọn.
- Bánh răng → Quyền riêng tư → đổi lựa chọn. Có thể điều hướng chơi trước khi chọn.
- Fixture dùng **Home, NativeChrome và AnalyticsPrivacy từ source thật**, mock account/network/records/Pencil/audio/feedback; dữ liệu minh họa, không có gameplay hay backend production. Quyền riêng tư dùng store thật trên origin localhost; không thay lựa chọn của app/website production. Không gửi analytics thật khi dùng fixture.

Server chỉ bind127.0.0.1:65518, thư mục `preview/`; giữ chạy để Huy xem. Chạy lại từ hub nếu cần: `python3 -m http.server 65518 --bind 127.0.0.1 --directory outputs/app-consent-inline-2026-10-30/preview`. `preview/build.cjs` bundle lại từ source native; Chrome QA dùng profile tạm riêng, không lấy lịch sử/profile Safari.

## Source và hành vi

Checkout `work/app-practice-key-fix-20261029`, branch `codex/app-store-consent-20261030`, nền HEAD `dc1fa438811fa8b9617079c7095e1867a2f86681`. **Năm file thay đổi chưa commit**: App.tsx; src/components/AnalyticsPrivacy.tsx; src/native/NativeHomeScreen.tsx; src/screens/MenuScreen.tsx; src/i18n/en.json. Giữ `.impeccable/` untracked của chat khác.

- Gỡ consent Modal khỏi root App; thẻ ở nội dung cuộn Home sau practice, trước feedback. Menu web cùng source cũng có thẻ trong nội dung của nó.
- Dùng giấy/mực và tỷ lệ hiện hành, không thay phần chơi. Hai nút trắng viền mực cùng độ nổi, không chọn sẵn, min48px; chi tiết min44px.
- Chưa chọn/từ chối không đồng ý analytics; bấm chơi/đọc chi tiết không thay consent. Chỉ lưu qua hai nút. Khi đã lưu thì thẻ biến mất, không hỏi lại; có thể đổi trong Account → Privacy. Khi storage lỗi, thẻ giữ error/retry; không coi là đã đồng ý thành công.
- Chi tiết inline giải thích loại dữ liệu, liên kết account, mục đích, phạm vi công tắc và giới hạn MLKit. Bản dịch VI/EN đầy đủ. Không thêm log đo lượt nhìn/thao tác trên thẻ consent.
- Giữ engine/store và gate client từ dc1fa43; lựa chọn theo thiết bị, không theo từng lần login.

## Kiểm tra

- `server/analyticsconsenttest.cjs`: PASS default/upgrade/hydration; opt-in/action/skills gates; withdrawal/abort/queues; no replay; storage failure.
- `server/localizationcopytest.cjs`: PASS,1443keys/0thiếu. `server/localizationuitest.cjs`: PASS216hostrenders/2ngônngữ/4cỡ.
- App TypeScript `tsc --noEmit`: PASS. `git diff --check`: PASS.
- Impeccable detector changedUI: `[]`.
- Chrome headless real RN Web fixture: [kết quả](browser-checks.json); VI390×844/EN320×568/EN820×1180, không modal/tràn ngang; nút>=44px; details; decline persistence; allow và withdrawal ở settings; điều hướng chơi chưa consent; allow hides card. Không JS exception. Không suy browser thành QA iOS máy thật.
- Đã xem ảnh render [VI390](home-vi-390.png), [EN320](home-en-320.png), [iPad EN820](home-en-820.png); [settings VI390](privacy-settings-vi-390.png). iPad fixture nới khung app thực820px, không chỉ ảnh điện thoại giữa canvas lớn.

## Giới hạn phát hành

Đây là triển khai UI local theo yêu cầu Huy, **không phải hoàn tất end-to-end privacy**. Server production có log riêng và MLKit chưa nằm trong gate, như [audit](../app-data-consent-audit-2026-10-30/README.md). Chưa sửa backend/public policy/Apple, chưa chạy Expo archive/build IPA, chưa push/deploy/upload TestFlight. Cần tiếp tục backend/SDK/disclosure và QA native trước phát hành; không deploy backend lịch sử của checkout native đè main hiện hành.
