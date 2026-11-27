# Sửa ba lỗi UI và dọn Release — 28/10/2026

**Cập nhật cài máy thật:** Huy yêu cầu cài để thử; XcodeRelease từ091a4f3 đãbuild vàcàiSUCCESS lêniPhone13ProMax. TựmởbịLocked, Huy cầnmởkhóa/chạmapp; chưaQAthiếtbị. [Bàn giao/cài](../ios-device-update-2026-10-28/README.md). Các trạng thái “chưa cài” dưới đây thuộc thời điểm chốt source trước lượt cài.

Đã hoàn thành theo yêu cầu Huy. Source **091a4f317e30bdd714062da5fada659e22945c46**, nhánh `codex/app-ui-audit-fixes-20261028`, checkout `work/app-ui-audit-fixes-20261028`, sạch; nền UI `af17577`. Checkout Claude `work/app-home-b-20261028` và app đang cài trên máy giữ nguyên.

## Đã sửa

1. **Gợi ý Home theo đúng phiên/người dùng:** state gắn generation gồm owner/readiness/enabled. Ẩn ngay ở render khi identity không khớp, không chờ effect. Response cũ không ghi state hoặc cache sau đổi owner/phiên.
2. **Tên bài trong gợi ý English:** dùng catalog luyện có sẵn, Home đăng ký thay đổi ngôn ngữ; Vi→En→Vi cập nhật đúng và không gọi lại API. Tên người dùng, ID, giá trị và contract không bị dịch.
3. **Tiếp tục bài dở:** radio/highlight và CTA cùng chọn phase của phiên đang dở. Chọn phase khác vẫn START đúng phase, không đổi reducer, chấm điểm, mốc thời gian hoặc quyền nhận Master.
4. **Code thử nghiệm khỏi Release:** require hai fixture nằm trực tiếp trong nhánh compile-time `__DEV__`. Preview development vẫn dùng được, export production không nhúng các module đó.

## Kiểm thử mới

- **118/118 suite PASS**, gồm `test:hardening` (từng fail startup trên bản nền trong lượt audit), native, tài khoản, network/room, localization, policy/history và journal. [Tóm tắt](test-summary.json), [toàn log](full-suite.log).
- TypeScript app/server PASS và diff check PASS. Không sửa hoặc nới assertion bảo vệ để đạt kết quả này.
- Suite mới `test:native-ui-audit-fixes`: actual Home với hooks/host adapter, A/B/A, unavailable, response muộn, Vi/En/Vi/tên người; actual CoursePlayer với phiên learn/practice/exam và thao tác radio/CTA; compile entry development/release. [Kết quả](new-regressions.log).
- Khôi phục riêng từng hành vi cũ tạm thời trong checkout sở hữu: test bắt lỗi cả4trường hợp; đã phục hồi source đúng và chạy lại PASS. [Mutation checks](mutation-checks.json).
- **Expo production iOS export PASS** với cache Metro được xóa, Hermes **3.134.680bytes**, SHA256`73b562bfb13134e650453e0a93701229036e846e05a65a683f5d32e79264ab33`. Không có HomeFixtures/ResultFixtures trong binary; vẫn có production endpoints và practice DOM. [Xác minh](release-bundle-verification.json), [log export](ios-export.log).

Test chỉ dùng localhost/SQLite và dữ liệu giả; không tạo ván/account/phòng production hoặc đọc raw player records. Test adapter/export không thay visual/máy thật/Pencil/audio/VoiceOver.

## Trạng thái phát hành và tiếp tục

**Đã commit local, chưa push; chưa tạo archive/IPA mới, cài lên thiết bị, upload TestFlight hoặc gửi App Review.** Native server trong checkout vẫn fixture, không dùng deploy production.

Nguồn để tiếp tục là `091a4f3` hoặc descendant, giữ nguyên sáu phần UI. Bản UI19/af17577 đang cài và IPA19/64927eb cũ chưa nhận bản sửa này tự động. Khi kết thúc vòng thử hiện tại, build/cài lại từ checkout mới để retest ba ca trên iPhone/iPad; kiểm tra số build Apple/EAS trước khi đóng gói phát hành. Không ghi đè archive19 đã có.

[Bàn giao trong source](../../work/app-ui-audit-fixes-20261028/docs/IOS_UI_AUDIT_FIXES_2026_10_28.md), [audit gốc](../app-code-audit-2026-10-28/REVIEW.md).
