# iOS 1.0.1 (33) — TestFlight, 06/11/2026

**ĐÃ LÊN TESTFLIGHT — VALID, IN_BETA_TESTING nội bộ**, xác nhận00:54VN. [App Store Connect/TestFlight](https://appstoreconnect.apple.com/apps/6823474910/testflight/ios).

Huy đã yêu cầu build và upload bản iOS mới lên TestFlight trong chat này. Source giữ nguyên `119cecef91ef71a9cb76e99cca348a29979f2bea`, nhánh `codex/app-1.0.1-20261104`, tag `app-v1.0.1`, checkout `work/app-1.0.1-20261104`; tree sạch trước build. Không sửa nút Gửi, tối ưu 8 PNG hoặc ghép web mới.

## Kiểm trước build

- EAS/App Store Connect mới nhất: 1.0.0 (21); App Store đang 1.0/build21. [ASC trước upload](qa/ios-testflight/asc-before.json).
- Remote iOS build number trước là21, local mới nhất32. Đặt remote baseline32; production autoIncrement tạo **33**. Không đổi app.json/số Android.
- Free quota iOS trước build0/15, không nâng gói. Distribution certificate và profile App Store hiện có còn hạn16/10/2027, profile active. Dùng credentials hiện có, `--freeze-credentials`, không tạo/thay khóa. [Inventory](qa/ios-testflight/inventory.json).
- Ổ local7,3GiB < guard8GiB: dùng cloud, không compile local hoặc dọn file khác.
- Kế thừa QA185/185 suite, TypeScript/export ba nền tảng và Swift tại đúng source; giới hạn máy thật/browser giữ trong [QA_REPORT](QA_REPORT.md). Lượt đóng gói không chạy lại toàn bộ suite.

## Build hoàn tất

EAS production/store **daee7066-2b0d-4f3c-9294-be84296df450**, tạo **06/11/2026 00:15:31 VN**, iOS **1.0.1 (33)**, source đúng119cece. [EAS build](https://expo.dev/accounts/huyinin219s-team/projects/nham-nhanh/builds/daee7066-2b0d-4f3c-9294-be84296df450) · [metadata](qa/ios-testflight/build-created.json).

Cloud hoàn tất **06/11/2026 00:20:59 VN**. IPA **36.949.881 byte**, SHA256 `53e1440a07b0436ef7dc17a8da8cec71c3144d9803556100fc816072b84e465c`, lưu trong `work/app-1.0.1-20261104/work/ios-testflight-20261106/` bị ignore. [Build hoàn tất](qa/ios-testflight/build-finished.json).

**Kiểm IPA ĐẠT:** chữ ký Distribution đúng team, profile App Store active, get-task-allow=false, version/bundleID, Universal Link, privacy manifest, iPhone+iPad, native Pencil/Feedback, production endpoints và không có QA markers/credential. Archive đủ1.019 file khớp commit; bundle native sourceHash khớp reference sau chuẩn hóa duy nhất tên HTML Expo theo URI máy build; 27 web assets khớp byte. Reference xuất lại cũng khớp sourceHash của local32 đã QA. [IPA verification](qa/ios-testflight/ipa-verification.json), [archive](qa/ios-testflight/archive-check.json), [reference32](qa/ios-testflight/reference-check.json).

Tool QA ban đầu dùng cú pháp entitlements cũ `:-` không đọc được DER và sandbox không xác minh trust; đã dùng `--xml` với trust service để kiểm thành công. Bộ kiểm cũng đã chọn đúng hashed HTML thay vì index.html và nhận đúng tên certificate iPhone Distribution hiện có; không thay IPA/source/signing.

Submission **db42fa05-8dc4-417b-9196-8f0d15e14a89**, tạo **06/11/2026 00:23:27 VN**, đúng buildID33/ASC6823474910. Dùng API key hiện có, `--no-auto-testflight-setup`; không tự tạo nhóm tester mới. Đang IN_QUEUE trên EAS, chưa phải Apple đã nhận. [Submission](qa/ios-testflight/submission-current.json). Tiếp theo xác nhận Apple processing/TestFlight và cập nhật kết quả. Không gửi App Review hoặc phát hành App Store.

## Chuyển sang upload trực tiếp Apple

EAS giữ submission IN_QUEUE từ00:23:27 tới00:48:04VN (~24phút37giây). Đã validate bằng Apple altool27.0.5: **VERIFY SUCCEEDED with no errors** lúc00:46:59VN. Sau đó xác nhận EAS vẫn IN_QUEUE và hủy đúng submission, đợi CANCELED rồi mới bắt đầu upload trực tiếp chính IPA33; không upload song song hoặc tạo binary mới. [Validate](qa/ios-testflight/apple-validate.log), [cancel](qa/ios-testflight/submission-canceled.json).

Dùng API key ASC hiện có từ EAS, không tạo/thay key. altool không đọc được key qua inherited pipe, nên dùng file tạm0600 trong thư mục0700 ngoài repo, tự xóa sau mỗi lệnh và ghi kiểm cleanup; không in/cất key trong báo cáo/Git. Cú pháp list-providers không hỗ trợ API key; validate đã dùng đúng cơ chế và thành công.

**Apple đã nhận upload thành công lúc06/11/2026 00:50:00VN, không lỗi**, delivery UUID `168fc423-79c4-4a90-8b1f-73d3fa8e89bc`; chuyển36.949.881byte trong10,965giây. `altool --upload-package --wait` hoàn tất **00:53:14VN**, exit0; Apple trả **build-status/import-status/processingState=VALID**, `is-on-app-store-connect=true`, đúngversion1.0.1/build33. Chưa gửi App Review hoặc thay nhóm tester. Nhóm nội bộ Team (Expo) hiện có `hasAccessToAllBuilds=true`; không thêm tester/gửi lời mời. [Nhóm đã đọc](qa/ios-testflight/groups.json).

## Kết quả Apple

Upload và xử lý đã hoàn tất, **1.0.1 (33) VALID**. Apple ghi uploaded-date06/11/2026 00:51:24VN; delivery UUID giữ như trên. [Apple upload và processing](qa/ios-testflight/apple-upload.log), [exit0/cleanup](qa/ios-testflight/apple-upload-exit.json). File key tạm và thư mục đã xóa sau validate/upload; không để credential trong repo/báo cáo.

Kiểm Git cuối: HEAD/tag vẫn119cece, branch app giữ nguyên, tree sạch. Không build lại, không push/main/web/Android hoặc sửa source; không gửi App Review/phát hành App Store. QA máy thật giữ giới hạn báo cáo nguồn, không coi upload thành công là đã nghiệm thu thao tác trên distribution bằng máy thật.

## Xác nhận TestFlight cuối — 00:54 VN

App Store Connect trả1.0.1/build33, processingState=VALID, internalState=IN_BETA_TESTING, externalState=READY_FOR_BETA_SUBMISSION, expired=false. Nhóm nội bộ Team (Expo) nhận mọi build. **Có thể cài qua TestFlight nội bộ; chưa phát hành cho nhóm external Bạn hoặc gửi Beta App Review.** App Store live vẫn1.0/build21 READY_FOR_DISTRIBUTION. [ASC cuối](qa/ios-testflight/asc-final.json).

EAS CLI ghép build33 vào submission cũ theo version/build khi hiển thị ASC inventory; điều này không thay bằng chứng EASsubmission thực tếCANCELED. Upload thành công qua Apple altool trực tiếp, có deliveryUUID/AppleVALID riêng như trên.
