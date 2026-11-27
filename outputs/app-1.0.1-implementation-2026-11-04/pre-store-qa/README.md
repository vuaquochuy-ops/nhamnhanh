# QA trước App Store — Nhẩm Nhanh 1.0.1

Kiểm ngày 05/11/2026 giờ Việt Nam. Nhánh `codex/app-1.0.1-20261104`, commit `818b51f`. Bản iOS Release cài local **1.0.1 (30)**, Android local **1.0.1 (8)**. Nền app `119240b`, web đã ghép `a236f21` tại `14fb07c`. Trạng thái đề xuất **chưa gửi App Review** vì link 1v1 chưa được domain/Apple nhận và các ca phần cứng chưa nghiệm thu.

## Phát hiện trước phát hành

| Mức | Phát hiện | Bằng chứng và bước còn lại |
| --- | --- | --- |
| Chặn tính năng | Link 1v1 `?vs=123456` thiếu trong AASA công khai | Origin và Apple CDN cùng trả quy tắc `group`, `c`, `mode=sprint`, `reset`, `/r/*` và đều thiếu `vs`. Build đã có entitlement và parser. Bản cập nhật AASA có sẵn ở `70a9c8a` trên nhánh web riêng. Cần đưa đúng delta lên domain theo lệnh riêng, kiểm Apple CDN và bấm link trên iPhone cả khi app đóng và đang mở. [Origin](aasa-nham-nhanh.vercel.app.json) · [Apple CDN](aasa-app-site-association.cdn-apple.com.json) |
| Việc đi kèm bản phát hành | Chính sách VI/EN công khai chưa có mục hướng dẫn tắt analytics trong app | Chính sách vẫn có phần Pencil/ML Kit. Bản sửa câu chữ đã chuẩn bị ở `f370573`. Kiểm thêm hồ sơ App Privacy cùng [bản khai](../STORE_DATA_DISCLOSURE_DRAFT.md) và trạng thái App Store Connect khi đến bước phát hành. [VI](privacy-production.html) · [EN](privacy-production-en.html) |
| Cảnh báo công cụ | Expo Doctor 20/21 | Với CocoaPods 1.16.2, mục duy nhất còn lại là hai sai lệch patch. Expo `57.0.30` so với `~57.0.31` và expo-sharing `57.0.23` so với `~57.0.24`. Đây là kết quả kiểm dependency, chưa thấy lỗi runtime do sai lệch này. [Log](expo-doctor-pods.log) |

## Thiết bị thật

- **iPhone 13 Pro Max**. Đọc lại đúng build (30). Lệnh CoreDevice mở thành công, iPhone Mirroring hiển thị Home có Nước Rút, Cháy Não, Leo Tháp, Góc luyện tập, góp ý và ba tab. Mirroring thực hiện được phím tắt App Switcher. Các lần chạm điều hướng không đổi màn và chọn thẻ Nhẩm Nhanh từ App Switcher cũng không phản hồi. Khởi động lại app vẫn thấy hiện tượng. Chưa đủ căn cứ quy lỗi cho Nhẩm Nhanh. Lần thử đưa URL 1v1 trực tiếp bằng CoreDevice bị hệ thống chặn do khóa. Lần mở lại cuối qua CoreDevice timeout. [Build](iphone-build.txt) · [Launch](iphone-launch.txt) · [Thử URL](iphone-payload-versus.txt).
- **iPad Air 3, iPadOS 18.7.8**. Đọc lại đúng build (30). Lần đầu mở qua Mac timeout, lần thử lại thành công. Sau đó chụp được màn Chơi bằng CoreDevice. Ảnh có lựa chọn Apple Pencil và gợi ý Luyện tiếp. Chưa xác minh thao tác bằng Pencil, Scribble, bàn phím nổi/rời và âm/rung. [Build](ipad-build.txt) · [Launch](ipad-launch-retry.txt) · [Ảnh iPad thật](ipad-home-build30.png).
- **Android**. Kế thừa bằng chứng cài Pixel_8 build (8), điều hướng cử chỉ và ma trận ảnh từ lượt sửa bàn phím. Chưa có Android vật lý cho lượt này. [Bản cài](../final-local-builds.json) · [Ảnh bàn phím](../keyboard-screens/index.html).

## Kiểm tự động trên commit phát hành

- **184/184 qua trong một lượt chạy mới**, database và server kiểm thử tạm. Có solo/67/điểm và chấm bài, bảng theo bậc/NQ, auth/guest/khôi phục/đồng bộ, 1v1 và Đua nhóm, luyện tập, giới hạn khảo sát, analytics consent, audio, Pencil client và bàn phím. [Log](regression.log).
- TypeScript app và server qua. Swift Pencil qua 24 ca chuẩn hóa/chọn ứng viên, 1.000 số và 13 ca thời gian nhập. Đây là kiểm logic nhận dạng/chờ, chưa đo độ trễ nét viết thật. [TypeScript app](typescript-app.log) · [Server](typescript-server.log) · [Swift](pencil-swift.log).
- iOS (30) đã xác minh chữ ký, entitlement, Pencil/Feedback, Hermes/DOM và privacy manifest ở lượt build. Android (8) qua chữ ký và căn 16 KB. Kế thừa export iOS/Android/web và 90 ảnh bàn phím đã đo trên đúng commit. [Bản cài](../final-local-builds.json) · [Ảnh](../keyboard-screens/index.html).
- Lượt này gọi GET health production và nhận `ok: true`. Kết quả tương thích giao thức 1.0.0/1.0.1 trước đây với backend `a236f21` giữ là bằng chứng lịch sử. [Lượt trước](../lobby-compat-production.log).

## Thao tác trên iPhone giả lập

XCTest chạy bản simulator với JavaScript từ `818b51f` và backend/SQLite chỉ nghe localhost. Bản này dùng bundle ID QA riêng và bỏ ML Kit cho simulator. Các lần chạy đầu lộ điều kiện chờ sai trong kịch bản solo và cờ luyện tập chưa bật ở backend QA. Sau khi chỉnh kịch bản và cấu hình QA, **6 ca** dưới đây qua trong các lượt kiểm. Không chỉnh code sản phẩm.

- **Điều hướng**. Home, Ngôi đền Tổng và Bậc 1–5 với bảng dữ liệu QA trống, Cùng bạn, mở bàn phím số ở ô mã và Tài khoản. [Log](simulator-release-smoke.log) · [Bậc 5](simulator-screens/temple-tier-5.png) · [Bàn phím ô mã](simulator-screens/friends-keyboard.png).
- **Solo**. Cả ba chế độ mở được từ Home, xác nhận luật lần đầu và nhận thao tác bỏ qua. Leo Tháp qua ba lần bỏ để đến kết quả rồi trở về Home. Nước Rút và Cháy Não kiểm vào ván và bỏ một câu. [Log](simulator-verified.log) · [Nước Rút](simulator-screens/sprint-play.png) · [Cháy Não](simulator-screens/blitz-play.png) · [Kết quả Leo Tháp](simulator-screens/tower-result.png).
- **Luyện tập**. Mở được Home của WebView và vào danh mục thấy đủ 83 dạng trên dữ liệu QA. [Trang luyện tập](simulator-screens/practice-home.png) · [Danh mục](simulator-screens/practice-catalog.png).
- **Đua nhóm**. Tạo phòng bằng form native, thấy vé mời lớn, mã, nút gửi/sao chép/QR và số người 1/8. [Form](simulator-screens/group-entry.png) · [Vé mời](simulator-screens/group-ticket.png).
- **1v1**. Tạo phòng và thấy vé mời native với nút sao chép link. [Log](simulator-versus.log) · [Vé mời](simulator-screens/versus-ticket.png).

## Ma trận nghiệm thu

| Phần | Đã xác minh | Còn mở trên thiết bị thật |
| --- | --- | --- |
| Khởi động, tab Chơi, cấu hình build | Hai thiết bị mở đúng app. Đã thấy Home trên iPhone và iPad. | Điều hướng và thao tác sau khi Home hiện trên cả hai. |
| Nước Rút, Cháy Não, Leo Tháp | Hồi quy engine, kết quả, chấm bài, lưu tiến trình và 67 qua. Vào ba chế độ và tới kết quả Leo Tháp trên simulator. | Chơi đủ ba ván. Quan sát PB/VÃI!, hình và tiếng 67, giữ ô nhập và cảm giác thao tác. |
| Ngôi đền, bậc 1–5, NQ | Hồi quy render/data và API qua. Tổng/B1–B5 mở và tải trên simulator. | Đổi Tổng/B1–B5, gần bạn, NQ và tải lại. |
| Tài khoản, khôi phục, quyền riêng tư | Hồi quy auth, đăng xuất thành khách, khôi phục, xóa, analytics consent qua. | Next/Go, Autofill, clipboard Zalo, đăng nhập/đăng xuất bằng tài khoản QA, trạng thái công tắc trên cài mới, mở policy. |
| 1v1 | Hồi quy mã, tạo/vào phòng, luật 20 câu, lịch sử và chấm bài qua. Tạo phòng và thấy vé mời trên simulator. | Hai máy chơi đủ trận, chia sẻ và Universal Link. AASA hiện chặn luồng mở thẳng. |
| Đua nhóm | Hồi quy phòng chờ B, mã đủ sáu số, 8 người, chia sẻ, g3 và chấm bài qua. Tạo phòng và thấy vé mời trên simulator. | App + web, sao chép/dán link, đủ tám người, trận và kết quả trên máy thật. |
| Luyện tập VI/EN | Hồi quy luồng học, cầu nối DOM, dịch và tiến trình qua. Home và danh mục 83 dạng mở trên simulator. | Làm xong một bài mỗi ngôn ngữ và mở lại. |
| Bàn phím | 90 ảnh, 18 form và 5 cấu hình, có iPad dọc/ngang và Pixel. | Chuyển ô, Return, chạm ngoài/kéo đóng, phục hồi cuộn, bàn phím nổi/rời, Scribble. |
| Âm, rung và Pencil | Adapter, thời gian Pencil, xử lý gián đoạn âm qua test. Huy nghe đủ câu đúng/combo và thử Leo Tháp lại trên build (26) trước đó. | Build (30) cần chơi bằng bút và nghe hiệu ứng khi quay lại sau nền, khóa/mở khóa, Control Center, tắt/bật âm. |
| Góp ý/khảo sát, an toàn, web-only | Hồi quy giới hạn hiển thị, báo cáo/chặn và ẩn ghi chú Safari native qua. | Kiểm màn kết quả và modal trên máy thật, dùng dữ liệu QA khi gửi. |

[Checklist máy thật đầy đủ](../DEVICE_CHECKLIST.md) · [Nguồn kế hoạch và danh sách tính năng](../../app-1.0.1-plan-2026-11-04/CODEX_PLAN.md).

Lượt QA không push, upload TestFlight/Google Play, gửi App Review hay deploy.
