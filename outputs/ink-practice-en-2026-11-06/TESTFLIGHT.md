# iOS 1.0.1 (34) — TestFlight

06/11 02:00:40 VN — **ĐÃ LÊN TESTFLIGHT NỘI BỘ: 1.0.1 (34), VALID, IN_BETA_TESTING.**

Huy yêu cầu đưa bản sửa mới lên TestFlight và đã xác nhận rõ cho phép gửi source đến EAS Build/Expo. Không còn dùng giới hạn “chỉ code, không upload” của lượt sửa trước để chặn yêu cầu này.

- Source `510c40ae3e753aba357ebfccdc672c7d910cdbd3`, nhánh `codex/ipad-ink-practice-en-20261106`, checkout `work/app-1.0.1-20261104`; tree app sạch trước build.
- Nền `119cece`/TestFlight33; bản mới gồm nút tẩy dưới dấu bằng, retry unreadable trên nền sạch, hỗ trợ double-tap Pencil và hai CTA luyện tập EN.
- Apple/EAS kiểm mới nhất đều là33; remote autoIncrement33→34, version1.0.1. Không sửa app.json hoặc Android.
- Build ID `3599cd71-9abc-41d8-b995-ba8a20e1b2c6`, profile production/store, dùng Distribution certificate/profile hiện có (`--freeze-credentials`). Free quota iOS trước build1/15, không nâng gói.
- Gói archive1.021file đã đối chiếu các file hiện diện với tracked source, có hai file mới và không có secret/database/work/output. [Archive](testflight/archive-check.json).
- Ổ local ~5GiB dưới guard8GiB nên không compile native local. Chọn cloud theo ủy quyền EAS, không xoá cache/file của chat khác.
- Kế thừa test/TS/export đã qua ở [báo cáo sửa](README.md). Bundle reference production source510c40a đã export để đối chiếu IPA; không gọi đó là QA máy thật.

[Build EAS](https://expo.dev/accounts/huyinin219s-team/projects/nham-nhanh/builds/3599cd71-9abc-41d8-b995-ba8a20e1b2c6) · [Metadata tạo build](testflight/build-created.json) · [ASC trước build](testflight/asc-fresh-before.json).

Tiếp: đợi cloud compile/signing → kiểm IPA/version/signature/sourceHash/assets → validate/upload Apple → đợi processing và xác nhận internal TestFlight. Chưa gửi App Review, chưa thêm tester hoặc nhóm external; không push/merge/web/backend deploy. QA trực quan iPad browser/Pencil thật còn pending như báo cáo nguồn.

## Native build và IPA đã đạt

Cloud hoàn tất01:50:49VN. IPA36.953.386byte, SHA256 `3565be083285b642e6003ae5fb4f214c51b6350bd96a4f5039dde6792c30bf38`; bản local ở `work/app-1.0.1-20261104/work/ios-ink-testflight-20261106/nham-nhanh-1.0.1-34.ipa` (ignored).

Chữ ký Distribution đúng team/bundleID, profile AppStore còn hạn, get-task-allow=false, UniversalLink, iPhone+iPad, privacy manifest, production endpoints, native Pencil/Feedback và cả hai selector double-tap đều qua. Hermes sourceHash và toàn bộ27webassets khớp source510c40a sau chuẩn hóa duy nhất tên HTML Expo phụ thuộc đường dẫn máy build. Không có QA markers hoặc credential đóng gói. [Metadata build hoàn tất](testflight/build-finished.json) · [IPA kiểm cuối](testflight/ipa-verification.json).

Lần đối chiếu đầu không khớp do bản reference local dùng mặc định minify=true, trong khi script Xcode/Expo dùng --dev false --minify false cho Hermes. Đã xuất lại đúng cờ native, giữ nguyên IPA và source; đối chiếu qua. [Reference đúng cấu hình](testflight/reference-native-check.json). Full compile/link/signing native đã qua trên cloud, thay thế giới hạn chỉ parse/typecheck ở lượt sửa; chưa thay thế QA thao tác máy thật.

Upload chọn Apple altool trực tiếp với ASC API key hiện có, tránh hàng đợi EASsubmit từng bị treo ở bản33. File key tạm0700/0600 ngoài repository sẽ được xoá sau mỗi lệnh; không tạo hoặc đổi key/certificate. Nhóm nội bộ Team(Expo) vẫn hasAccessToAllBuilds=true; không sửa nhóm Bạn/testers.

## Apple validation

Apple altool27.0.5 báo **VERIFY SUCCEEDED with no errors** lúc01:54:39VN, exit0. File key tạm và thư mục đã xoá sau validate. [Log](testflight/apple-validate.log) · [Cleanup/exit](testflight/apple-validate-exit.json). Bắt đầu upload trực tiếp đúng IPA34 sau khi validate qua, có --wait để xác nhận processing.

## Apple đã nhận upload

Apple báo **UPLOAD SUCCEEDED with no errors** lúc01:56:34VN. DeliveryUUID `fdb126e2-2ba0-46c1-af25-f653731830cd`, chuyển36.953.386byte trong16,252giây. Lệnh --wait còn chạy để chờ processing; chưa gọi đây là TestFlight sẵn sàng. [Delivery](testflight/apple-delivery.json).

## Kết quả cuối — 02:00 VN

Apple altool --wait kết thúc exit0 lúc02:00:21VN; build-status/import-status/processingState đều **VALID**, is-on-app-store-connect=true, đúng app6823474910/version1.0.1/build34. File key tạm và thư mục đã xoá sau upload. [Log upload + processing](testflight/apple-upload.log) · [Exit/cleanup](testflight/apple-upload-exit.json).

App Store Connect kiểm mới lúc02:00:40VN trả **1.0.1 (34): VALID, internalState=IN_BETA_TESTING, externalState=READY_FOR_BETA_SUBMISSION, expired=false**. Nhóm nội bộ Team(Expo) nhận mọi build nên bản34 sẵn sàng cài nội bộ. Không thêm tester, không sửa nhóm Bạn, chưa gửi Beta App Review hoặc App Review công khai. App Store live vẫn1.0/build21 READY_FOR_DISTRIBUTION. [ASC cuối](testflight/asc-final.json) · [Nhóm](testflight/groups.json) · [App Store Connect/TestFlight](https://appstoreconnect.apple.com/apps/6823474910/testflight/ios).

Đây là upload trực tiếp Apple, không tạo EASsubmission mới; API ASC là bằng chứng trạng thái phát hành. EAS build3599cd71 là nguồn IPA, không cần EASsubmit để bản34 hiện trong TestFlight.

Kiểm Git cuối: source510c40a/nhánh codex/ipad-ink-practice-en-20261106, working tree app sạch, không sửa source/Android/main, không push/merge/deploy web/backend. Tag app-v1.0.1 vẫn119cece; bản34 dùng commit510c40a, không dùng tag cũ làm nguồn build tiếp. Tài liệu hub cập nhật riêng, giữ các sửa/untracked của chat khác.

Điểm tiếp tục: Huy cập nhật Nhẩm Nhanh trong TestFlight lên1.0.1(34), thử nút tẩy dưới dấu bằng, lỗi đọc→nét đầu mới sạch, xoay iPad và hai nút Continue trong Get ready. Double-tap cần Pencil có phần cứng hỗ trợ. Upload/native compile thành công chưa thay thế QA browser/iPad/Pencil thật còn pending trong báo cáo source.
