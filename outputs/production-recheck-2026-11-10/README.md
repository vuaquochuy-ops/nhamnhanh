# Kiểm tra lại production 10/11/2026

Huy xác nhận các mục QA đã ổn, còn chuyển domain và phòng hai người chưa tự thử được. Vòng QA này kiểm trực tiếp production 771986b, bundle index-de7efa44786966b706e141ebe6a44ee5, bắt đầu khoảng 01:37 VN.

## Kết quả

- Chạy lại toàn bộ 171/171 suite trên source production với database/server tạm. Không suite fail hoặc timeout. tests.log.
- Tạo một tài khoản QA tạm trên domain cũ, chuyển sang domain mới bằng script live. Cookie đăng nhập mang sang đúng user, UI hiển thị tên tài khoản QA. Kỷ lục hai chế độ, bàn phím, 480.000 ký tự dữ liệu và visitor giữ nguyên. Thời gian 4.051 ms gồm điều hướng/tải Home. Mở lại link cũ vẫn tới domain mới và giữ đăng nhập. Tài khoản QA đã được tự xóa sau kiểm tra. account-move-live.log.
- Khách có 3.460.000 ký tự chuyển sang domain mới trong 2.724 ms, giữ kỷ lục/visitor. Mở lại link cũ qua. popup-guest-move-live.log.
- 1v1 dùng hai context Chrome độc lập mô phỏng iPhone. Người A tạo phòng bằng UI, người B mở link mời domain cũ và được chuyển sang đúng phòng trên domain mới. Cả hai sẵn sàng và nhập đáp án qua UI. Người A giải đủ câu, server kết thúc với cause finish, cả hai nhận cùng người thắng và hiển thị kết quả/nút Rời phòng. rooms-live.log.
- Đua nhóm dùng hai context độc lập. Tạo phòng qua UI, peer vào đúng phòng qua link domain cũ. Cả hai nhập qua bàn phím UI, có người đạt đủ 30 câu. Hai phía nhận cùng round ID, reason finish, một ván được cộng vào buổi và không ai bị đánh dấu left. Sau kiểm tra cả hai rời phòng. rooms-live.log.
- Hai popup tải app, ưu tiên trước khảo sát, Tạo tài khoản, Để sau và reload qua trên production. Tracking start có ticketWaitMs, nguồn live và prefetch. popup-guest-move-live.log.
- Bàn phím luyện tập live đúng 123 và 789 sau khi đợi dữ liệu OPEN của bài học tải xong. Phím 2 nhận chạm. keypad-live.log.
- Bốn trang SEO live ở 320/390/1280 px không tràn ngang, ảnh tải đủ, link App Store campaign đúng và không page error. seo-live.log.
- Bundle khớp byte build sạch, năm URL sitemap đúng trang/canonical, assets khớp, API me cả hai domain 200, DB ready/writable/error null. http-live.log.

Các hồ sơ khách, tài khoản và room identities QA được ghi vào work/analytics/qa-test-identities.txt để loại khi phân tích. Câu trả lời tự động dùng seed/question đã cấp cho phòng QA, nhập qua nút giao diện. Hai context chạy trên cùng một máy, chưa thay cho hai iPhone thật hoặc đường mạng 5G.

## Lỗi bổ sung phát hiện trong vòng QA

Ở màn chuẩn bị thư viện luyện tập, các nút bắt đầu/tiếp tục vẫn bấm được trong khi OPEN hoặc lệnh trước chưa hoàn tất. useServerPlayer đang locked nên bấm lúc đó có thể bị bỏ qua. Đã tái hiện trên production khi tự động bấm ngay sau mở bài. Chờ OPEN rồi bấm thì vào bài và bàn phím hoạt động đúng.

Đã sửa cục bộ fc79061 trên nhánh codex/practice-start-loading-20261110. Dùng syncBusy để khóa các nút START/RESUME ở màn chuẩn bị trong thời gian chờ. Bổ sung hồi quy render thực cho trạng thái busy/ready/resume. TypeScript app, training-library-policy-ui, practice-localization, training-connection-client qua. Bản sửa chưa push/deploy.

Các lần script tự động dùng tên nút sai đã được sửa bộ chọn trợ năng. Log retry của công cụ được giữ riêng ở rooms-harness-retry.log, bốn ca PASS cuối trong rooms-live.log.

## Giới hạn tồn tại

Lỗi nhận snapshot bị mất phản hồi sau khi server đã tiêu mã, và cờ failed_recently giữ ở domain cũ, vẫn theo mốc đã ghi trong CURRENT trước release. Vòng này kiểm luồng thành công khách/tài khoản và link mời thực tế, chưa thêm thay đổi phục hồi mạng.
