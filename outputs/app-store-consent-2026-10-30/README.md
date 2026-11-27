# Analytics tự chọn + bộ lọc tên hẹp — local 30/10/2026

Hoàn tất kiểm tra khoảng **18:38 VN**. Source commit **`dc1fa438811fa8b9617079c7095e1867a2f86681`**, nhánh **`codex/app-store-consent-20261030`**, checkout `work/app-practice-key-fix-20261029`; nền TestFlight21 `ea49fae`. Tracked tree sạch; `.impeccable/` của chat khác giữ nguyên. Không push, deploy, signed build/TestFlight upload, sửa Apple hoặc gửi review.

[Quyết định và giới hạn](../../docs/decisions/2026-10-30-app-analytics-consent-minimum-safety.md).

## Hành vi đã implement

1. Hỏi chia sẻ dữ liệu sử dụng khi Home đầu tiên đã hydrate lựa chọn local. Hai nút cùng kích thước/độ nổi bật. Mặc định chưa có consent là không analytics. Cài đặt trong Account → Privacy hoạt động cả với khách; lựa chọn theo thiết bị, không bị đổi bởi đăng nhập/đăng xuất.
2. Gate action/screen/play/heartbeat/skills, optional visitor cho 1v1 và telemetry cho forgot-password. Automatic survey eligibility/seen/return-survey chỉ hoạt động khi được phép; request đang chờ bị abort khi rút consent. Manual feedback tiếp tục vì là hành động chủ động, dùng ID RAM khi off.
3. Rút consent: xóa queue/visitor/activation/checkpoint analytics đang biết; ngừng callback của ván thuộc consent cũ, không khôi phục khi bật lại. Không gửi bù thao tác pre-consent. Không xóa database lịch sử hay thay contracts chấm/lưu/xác minh/sync. Lỗi storage giữ analytics off và hiển thị retry.
4. Filter vẫn cho qua tên bình thường, tiếng lóng, profanity/body words thông thường và các trường hợp dễ chặn nhầm. Chỉ thêm một tập nhỏ mẫu thù ghét/sexual abuse/direct threats rõ. Error/report label bao quát “Tên không phù hợp”; giữ block/report/operator tooling hiện có. Đây là bounded filter, không phải semantic guarantee hoặc Apple-approved minimum.
5. Copy Việt/Anh và privacy HTML local cập nhật. Thêm 7 chuỗi English còn thiếu từ các sửa build20/21 đã có để copy check của candidate qua; không thay flow của các sửa đó.

## Validation thực tế

| Kiểm tra | Kết quả |
| --- | --- |
| `node analyticsconsenttest.cjs` | PASS: unknown/default/upgrade queue, delayed hydration, action coverage sau opt-in, skills/telemetry off, withdrawal queues, in-flight events/survey abort, re-opt-in isolation, storage failure |
| activation/mastery/group/native tracking client suites | 4 PASS; fixture cũ nay ghi rõ user opted-in, real consent logic được kiểm tra riêng |
| survey client | PASS cả declined analytics không có passive research requests, manual feedback vẫn mở; retry/draft/StrictMode/owner isolation |
| versus client + entry | 2 PASS, gồm 26 entry/recovery journeys |
| safety client + SQLite safety + localhost HTTP/WS safety | 3 PASS; tên tự do/false positives/nhóm mẫu mới, symmetric blocks, support/report/moderation |
| account session + account API + native practice flow | 3 PASS |
| localization copy + UI host render | 2 PASS; 1.437 copy keys/0 thiếu; 216 renders host ở bốn cỡ và hai ngôn ngữ |
| TypeScript app + server | PASS |
| Expo iOS Hermes + DOM export | PASS, `/private/tmp/nham-consent-ios-export-20261030-final`; không phải archive/IPA ký |
| Impeccable detector, changed UI | `[]` |
| Browser preview real privacy components | VI390, EN320/820; hai nút 49px cao ở EN320, không tràn; đổi Allow/Don't allow, reload persistence, settings không mở lại prompt; không có console error trong lượt check cuối |

Tổng 16 script suite trong phạm vi + TypeScript/export. Native-client test host ban đầu thiếu mock cho mastery reload của source build21; bổ sung mock dữ liệu (vẫn không cung cấp DOM/window event APIs) rồi native guard/tracking suite PASS. `tsx` CLI bị chặn IPC trong sandbox; SQLite test chạy bằng `node --import tsx`, HTTP/WS test dùng quyền localhost với database tạm. Không có production test data.

Ảnh: [Việt390](privacy-vi-390.jpg), [Anh320](privacy-en-320.jpg), [Anh820](privacy-en-820.jpg). `preview/` là fixture trình bày từ component thật với React Native Web, không chứa gameplay/backend hoặc production credential. Server preview và tab tạm đã dừng/đóng. Không suy browser host thành QA iPhone/iPad/MLKit thật.

## Giới hạn và tiếp tục

- TestFlight21/public vẫn dùng code cũ; chưa thay app trên thiết bị. Tiếp tục native từ commit này hoặc descendant, không từ checkout TestFlight21 cũ mà bỏ mất consent.
- Backend/public-name validator và privacy pages cần port delta lên **main/release hiện hành** rồi kiểm tra/phát hành theo ủy quyền riêng. Native checkout có backend lịch sử; không deploy toàn bộ backend của nó. Chưa cập nhật App Review Notes để tránh mô tả chức năng chưa có trong binary gửi.
- First-party switch **không tắt/chứng nhận tắt Google ML Kit diagnostics**. Đã đọc tài liệu Google; chưa xác lập supported opt-out. Pencil model, input và audio giữ nguyên. Privacy HTML ghi rõ phạm vi, không tuyên bố privacy compliance toàn bộ app đã xong.
- Bộ lọc nhỏ + report/block cần vận hành moderation; không có chứng nhận Apple về minimum. Các mục demo/Notes/giấy phép Việt Nam/creative4+/Mac-Vision và QA đúng binary vẫn theo audit trước.
- Đo action từ nhóm đồng ý vẫn đầy đủ trong phạm vi event schema đang có; không coi mọi lần bấm bất kỳ đều đã instrument. Analytics cohort có selection bias; không lấy missing event làm 0 hoặc dùng mẫu số toàn bộ tài khoản/ván server cho funnel opt-in.
- Trong giai đoạn rollout, web và binary cũ còn có thể gửi theo policy trước. Không tự coi mọi sự kiện sau ngày phát hành là consented; phải xác định phạm vi client/nguồn và cửa sổ rollout khi đọc báo cáo.

Điểm tiếp tục: nghiệm thu candidate đúng build mới trên iPhone/iPad, giải quyết riêng SDK diagnostics/phạm vi privacy; port shared backend delta theo release source, cập nhật disclosures/Notes theo hành vi thật rồi mới upload/chọn binary khi Huy ủy quyền phát hành.
