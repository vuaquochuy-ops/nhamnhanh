# iOS 1.0.1 (35) — sửa Pencil sau build34

**ĐÃ LÊN TESTFLIGHT NỘI BỘ: 1.0.1 (35), VALID/IN_BETA_TESTING**, xác nhận06/11/2026 02:43:13VN. Tạo06/11/2026 02:30:25VN.

Huy yêu cầu đưa source sửa8aeb330 lên TestFlight và đã xác nhận riêng gửi source8aeb330 tới EAS. Điều này thay phạm vi “chỉ commit, chưa build/upload” của lượt sửa trước cho riêng lần phát hành TestFlight này. Auto-review yêu cầu payload approval đã được giải quyết, không dùng đường vòng. [Ủy quyền](testflight/authorization.json).

- Source `8aeb3301de2ec3db293ae27e3b5b6e165954fa32`, nhánh `codex/ipad-ink-practice-en-20261106`, checkout `work/app-1.0.1-20261104`; tree app sạch trước build.
- EAS build `ba6e5ac9-c2fd-4d5d-b2a3-def5b9681ac6`, production/store, 1.0.1(35), remote autoIncrement34→35. Không sửa app.json/Android/tag app-v1.0.1.
- Dùng certificate/profile AppStore hiện có còn hạn16/10/2027 và --freeze-credentials; Free quota iOS trước build2/15, không nâng gói.
- Source archive1.022file đúng source, có native/helper/UI mới, không có credential/database/work/outputs. [Archive](testflight/archive-check.json).
- Reference production đã export đúng --dev false --minify false, để kiểm sourceHash Hermes và asset khi có IPA. [Reference](testflight/reference-check.json).
- Ổ local~3GiB dưới guard8GiB: không compile native local hoặc xoá cache/file của chat khác. Các tool riêng ở ignored work/ios-pencil-testflight-20261106.
- Kế thừa Swift host-view/10suite JS/TS app-server/parse/export tại đúng8aeb330. [QA và checklist](README.md). Chưa thử sửa trên PencilKit/iPad thật; không coi host tests là xác nhận hết nét đôi.

[Build EAS](https://expo.dev/accounts/huyinin219s-team/projects/nham-nhanh/builds/ba6e5ac9-c2fd-4d5d-b2a3-def5b9681ac6) · [Metadata](testflight/build-created.json) · [ASC trước build](testflight/asc-before.json).

Tiếp: cloud compile/signing → kiểm IPA version/signature/sourceHash/assets và không có harness test đóng gói → upload trực tiếp Apple, đợi validation/import và xác nhận VALID/IN_BETA_TESTING. Dùng ASC key hiện có với file key tạm0600 trong thư mục0700 ngoài repo, xoá sau lệnh. Không EASsubmit queue mới, không thêm tester/nhóm, không gửi Beta/AppReview, không merge/push/main/web/backend/Android.

## Build và IPA hoàn tất

EAS hoàn tất06/11/2026 02:36:15VN, đúng source8aeb330/1.0.1(35). IPA36.955.534byte, SHA256 `2d1bde14f63ee60f3bbf019a20c86951007e4a0855ce7e658cf3e05b33c574b6`. Full native compile/link/signing trên cloud đã qua, thay thế giới hạn chỉ parse/host-test ở lượt sửa.

Chữ ký Distribution đúng team, profile AppStore, get-task-allow=false, UniversalLink/iPhone+iPad/privacy manifest/production endpoints qua. Native Pencil/Feedback và hai selector tap có mặt; không đóng gói Swift test harness. Hermes sourceHash và27webassets khớp reference sau chuẩn hóa tên HTML Expo theo URI máy build. Không QA markers/credential. [Build hoàn tất](testflight/build-finished.json) · [Kiểm IPA](testflight/ipa-verification.json).

IPA local ignored: work/app-1.0.1-20261104/work/ios-pencil-testflight-20261106/nham-nhanh-1.0.1-35.ipa. Chưa thử rendering Apple Pencil thật trên bản35; cần Huy cập nhật và chạy checklist khi TestFlight sẵn sàng.

## Apple validate

Apple altool27.0.5 báo **VERIFY SUCCEEDED with no errors** lúc06/11 02:38:24VN. Exit0, key tạm đã xoá sau validate. Bắt đầu upload trực tiếp đúng IPA35, --wait để đợi import/processing. [Validate](testflight/apple-validate.log) · [Exit/cleanup](testflight/apple-validate-exit.json).

## Upload Apple đã nhận

Apple trả **UPLOAD SUCCEEDED with no errors** lúc06/11 02:40:11VN; deliveryUUID86d3af6e-bf91-4688-a754-46662f25d16c. Chuyển36.955.534byte trong9,197giây. Lệnh --wait đang đợi processing, chưa xác nhận TestFlight cài được. [Delivery](testflight/apple-delivery.json).

## Kết quả cuối — TestFlight sẵn sàng

Apple altool --wait hoàn tất02:42:55VN, exit0; build-status/import-status/processingState **VALID**, is-on-app-store-connect=true, đúng app6823474910/version1.0.1/build35. DeliveryUUID86d3af6e-bf91-4688-a754-46662f25d16c giữ nguyên. File key tạm và thư mục đã xoá sau upload. [Log upload + processing](testflight/apple-upload.log) · [Exit/cleanup](testflight/apple-upload-exit.json).

App Store Connect kiểm mới02:43:13VN trả **VALID, internalState=IN_BETA_TESTING, externalState=READY_FOR_BETA_SUBMISSION, expired=false**. Nhóm nội bộ Team(Expo) nhận mọi build: bản35 sẵn sàng cập nhật nội bộ. Không thêm tester/nhóm hoặc đưa build vào nhóm Bạn, không gửi Beta App Review/App Review; AppStorelive vẫn1.0/build21. [ASC cuối](testflight/asc-final.json) · [Nhóm](testflight/groups.json) · [App Store Connect/TestFlight](https://appstoreconnect.apple.com/apps/6823474910/testflight/ios).

Upload qua Apple trực tiếp, không có EASsubmission mới. Bằng chứng Apple/ASC xác nhận phân phối; EAS buildba6e5ac9 là nguồn IPA. Git cuối: HEAD8aeb330 trêncodex/ipad-ink-practice-en-20261106, tree app sạch; không sửa source/buildNumber local/Android, không push/merge/main/web/backend deploy. Tag app-v1.0.1 vẫn119cece, không dùng tag cũ để đại diện build35.

Huy mở TestFlight→Nhẩm Nhanh→Cập nhật1.0.1(35) và chạy [checklist máy thật](README.md): Write here đúng vùng viết; unreadable→viết lại ngay, lặp5lần trong cùng ván; double-tap khi idle/đang viết; nút tẩy; xoay ngang/dọc. Full native compile và upload đã qua; hết nuốt nét/nét đôi phải xác nhận bằng Apple Pencil/iPad thật. Không coi build35 VALID là đã nghiệm thu rendering.
