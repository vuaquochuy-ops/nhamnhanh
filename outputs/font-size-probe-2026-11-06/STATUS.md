# Bản sửa cỡ chữ và Expo Update cho app 1.0.1 (36)

06/11 15:14 VN — **iOS 1.0.1 (36) đã gửi App Review, WAITING_FOR_REVIEW**, source `e242378`, nhánh `codex/app-font-fit-20261106`, checkout `work/app-1.0.1-20261104` sạch. EAS `ec566ae3` FINISHED; IPA/signing/runtime/source/assets/Apple validate và upload VALID qua. Notes3.566 ký tự + PDF5trang mô tả toàn bộ thay đổi so bản đang phân phối **1.0 (21)**, không kể thay build35. Đã đọc lại đúng build36/attachment checksum/Notes, giữ ảnh/description/Promotional Text/demo và AFTER_APPROVAL (tự phát hành sau duyệt). Chưa Apple duyệt. [Bằng chứng](app-review/README.md).

**14:02 VN — Đã build/cài/mở local 1.0.1 (36) trên iPhone 13 Pro Max từ `8337140`.** Đọc lại đúng 36, PID10849 chạy, ký và runtime preview qua. [Chi tiết](local-iphone36/README.md). Huy đã test và báo QA qua trước khi yêu cầu gửi Apple.

06/11/2026, giờ Việt Nam. Source local `83371402f78c7cf39ee2fd04976591519eaac7bd` trên `codex/app-font-fit-20261106`, từ `8aeb330` của bản 35. Checkout `work/app-1.0.1-20261104`, working tree sạch. `4e32a36` chứa sáu mục giao diện và fontScale, `8337140` bổ sung OTA. Đây là mốc source trước sửa tên tầng e242378; đã có local36 và binary App Store36 theo cập nhật ở đầu báo cáo.

- App cố định cỡ chữ, gồm Text, TextInput, AnimatedText và phần luyện tập. Rào chắn phát hiện import trực tiếp hoặc bật lại scaling. Alert, bàn phím và share sheet do hệ điều hành quản lý.
- QuestionBoard, Pencil và luyện tập iPad dùng cùng bảng SF/Roboto. Chọn bậc lớn nhất vừa khung, giữ lề 24pt và chừa 2pt. Native có lưới thu nhỏ một dòng. Ô đáp án và dấu bằng giữ cách bố trí cũ.
- Tem BÉT VÁN tăng 12pt. Bảng tên compact ở ngai vàng tăng chữ, bỏ hạng của người quỳ và đưa BẠN ĐÓ! lên trên. Home và thẻ trước ván dùng chung nguồn luật VI/EN. Nước Rút hiện mốc bậc và Leo Tháp dùng nội dung t4.
- Visit native đi qua consent hiện có và gửi `fontScale` làm tròn hai chữ số, cùng metadata OTA nếu SDK đang bật. Bộ lọc server chỉ giữ các giá trị hợp lệ và giữ whitelist nhãn app cũ. Thu thập trên hệ thống live cần phát hành riêng phần ingest tương ứng.

## Kiểm thử

| Kiểm | Kết quả |
| --- | --- |
| Sinh câu VI/EN | 298.645 câu gốc, 65 skill × 4.096 seed và 24 seed tháp qua tầng 150, 56 profile tháp, 504 ca rộng nhất gồm fixture. 24.192 kiểm tra hình học ở các bề rộng 320–1024pt, gồm Pencil và luyện iPad. 192 trường hợp chơi thường dùng co liên tục dưới bậc cuối ở khung hẹp. |
| Font thật | Đo 81 cỡ 24–104pt. Đối chiếu thêm 2.016 số đo chuỗi thật, không có chuỗi vượt dự đoán. SF từ UIKit iOS Simulator 27.0. Roboto 800 lấy từ Pixel_8 API 36 và đo bằng CoreText. Độ rộng do Android Skia render còn cần nghiệm thu. |
| Ảnh fontScale | 79/79 cặp JPEG giống từng byte. Gồm bốn cỡ điện thoại, năm phép tính, tem, ngai vàng 8 người, đồng hạng 3 người, phòng 2–3 người, luật VI/EN, wrapper và bốn cỡ Pencil. Fixture render component thật qua RN Web, mô phỏng prop native và fontScale. |
| Web | 26/26 cặp ảnh giống từng byte và 26/26 snapshot DOM trùng khớp với `8aeb330`, ở mobile và desktop. |
| Hồi quy | 26 suite liên quan, TypeScript app/server, `test:copy` 2.347 khóa/0 sót. Export OTA cuối chứa cả bundle Hermes iOS và Android cùng tài nguyên Luyện tập trong WebView. |
| OTA local | `expo config` và introspect xác nhận URL, `fingerprint`, kiểm tra khi mở app và chờ 0 ms. Test kiểm metadata native và consent, config recovery mặc định, không có đường tự reload. |

[Ảnh và kiểm tra fontScale](screens/scale-comparison.json) · [Đối chứng web](screens/web-image-comparison.json) · [Kiểm font thật](actual-font-validation.json) · [Cách đo lại và dựng fixture](../../work/app-1.0.1-20261104/scripts/font-fit/README.md) · [Log suite](qa/checks.json)

Ảnh đại diện [50% của 460 ở 414×896, scale 1.35](screens/414x896-question-0-scale-1.35.jpg), [√9801 với Pencil](screens/744x1133-pencil-3-scale-1.35.jpg), [ngai vàng 8 người](screens/414x896-throne-8-scale-1.35.jpg), [luật Nước Rút 375×667](screens/375x667-help-sprint-scale-1.35.jpg) và [luật Leo Tháp EN](screens/390x844-help-zen-en-scale-1.35.jpg).

## OTA preview

Expo CLI đã publish ở tỷ lệ mặc định 100% lúc **13:33:15 VN**, rồi xác nhận hai chỉ thị về bundle nhúng lúc **13:34:11 VN** (iOS) và **13:34:16 VN** (Android). Kênh `preview` trỏ nhánh `preview`. Danh sách kênh sau diễn tập chỉ có `preview`. Bản thử chỉ nhằm kiểm publish và rollback, dùng môi trường preview hiện trống nên không có backend QA được gắn vào bundle. Chưa xác nhận thiết bị tải và mở OTA.

| Nền tảng | Runtime khớp local | Group publish | Group về bundle nhúng |
| --- | --- | --- | --- |
| iOS | `9752af772aff178859440b543148ea1991d140f7` | `1e5b952e-372c-413b-b4d0-ae34f778d7cf` | `43bff6dc-4927-4e1b-8d9d-0da5af3c5f7a` |
| Android | `79145925e283f09350fc24596055dfc1baba5adf` | `e6fe13dc-9ba9-471c-990a-ae5a7b043c69` | `a781a410-beb7-4348-92ab-e1fbbe2d7b8b` |

```sh
eas update:roll-back-to-embedded --channel preview --runtime-version 9752af772aff178859440b543148ea1991d140f7 --platform ios --message 'Preview rollback drill: embedded iOS' --json --non-interactive
eas update:roll-back-to-embedded --channel preview --runtime-version 79145925e283f09350fc24596055dfc1baba5adf --platform android --message 'Preview rollback drill: embedded Android' --json --non-interactive
eas update:list --branch preview --limit 10 --json --non-interactive
```

[Publish](qa/ota-preview-publish.json) · [Rollback iOS](qa/ota-preview-rollback-ios.json) · [Rollback Android](qa/ota-preview-rollback-android.json) · [Đọc lại từ Expo](qa/ota-preview-after-rollback.json) · [Quy trình rollout và quay lui](../../docs/engineering/ota-runbook.md)

Mốc lịch sử trước bước build/upload: Lúc có binary tương thích, xác nhận trên iPhone và iPad thật ở cỡ chữ thường/lớn, Android fontScale 1.0/1.3, và thử tải OTA preview rồi đóng mở app để xác nhận áp dụng sau lần khởi động kế tiếp. Bản 35 vẫn là build đã gửi Apple theo mốc trước. Lượt này chỉ publish và rollback trên OTA preview, không push Git, tạo binary, gửi App Review hoặc phát hành production.
