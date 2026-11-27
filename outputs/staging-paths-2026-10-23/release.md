# Đường học đầy đủ theo spec — staging23/10

Yêu cầu Huy: cập nhật mọi dạng/path/bước để trải nghiệm toàn bộ luồng; nếu chưa đủ rule/spec phải báo rõ. Phạm vi lượt này là thư viện học chung cho Nước Rút và luyện tự do; cơ chế chọn mục tiêu Cháy Não/Leo Tháp đang ở luồng riêng.

## Đã đối chiếu và triển khai

Spec nội dung21/10 đã có29 dạng,48 chặng,146 kiểu câu, cùng cặp thử và rule điều phối. Compiler kiểm tra toàn bộ thứ tự chặng theo nhánh và ánh xạ kiểu sang spec; kho hữu hạn có94.441 đề thực chất. Chi tiết từng dạng/chặng ở [coverage.md](coverage.md), dữ liệu aggregate ở [coverage.json](coverage.json). Nguồn snapshot giữ nguyên, không viết lại lịch sử.

Commit `557e1f141fd8886a43daead17e706e32a44a3987`, nhánh `codex/practice-staging-20261022`, đã push. Railway nhận deployment `02901f9e-1461-420e-abca-e2ebfea6845f`, pending tại thời điểm ghi phần này; trạng thái cuối/HTTPS được ghi riêng bên dưới sau khi hoàn tất. URL riêng https://nham-practice-web-staging.up.railway.app/ . Không push main, không đổi production/database/volume hoặc nạp lại hồ sơ.

- Bổ sung bước tính cụ thể cho bảng nhân, chia theo tích ngược, bình phương/căn, nhớ/mượn; mỗi bước có kết quả nguyên đúng và nối tới đáp án cuối. Ví dụ268+37 đi qua298→300→305;304−18 đi294→290→286. Các phép nhân đã đảo hai thừa số vẫn dùng mẹo đúng nhóm bảng nhân.
- Sửa lời hướng dẫn theo đúng nhánh nhân25/nhân5,10%/50%; nhân hai chữ số giải thích cộng hai tích theo giá trị hàng, không hướng dẫn ghép chuỗi số. Dùng chữ hiển thị rõ ràng, không lộ F/A/B hoặc ghi chú biên soạn vào UI.
- Màn chuẩn bị guided liệt kê các chặng; lúc luyện hiện vị trí trong thứ tự nhánh đã khóa. Kết quả tự luyện thành công có nút sang chuẩn bị chặng tiếp theo. Đây là điều hướng tự chọn, không cấp tín chỉ/khóa chặng hoặc dùng log cá nhân chọn đường.
- Giữ8/7 cho bộ trộn/tốc độ đã cấu hình, giữ rule distinct_types riêng, source/bậc/benchmark/M/T và cửa sổ gợi ý hiện hành. Không biến bộ trộn thành cổng ẩn ở những dạng spec không có bộ trộn.

## Phần chưa đủ để bật toàn bộ tốc độ

Luyện đúng và tuyến nội dung của29 dạng có cấu hình. Tốc độ mới P2/C8 có cấu hình runtime đầy đủ.27 dạng còn lại thiếu bộ8 câu và mốc giây/scope đã xác minh để công nhận đạt; giữ trạng thái chưa có mốc phù hợp, không đặt T bằng benchmark của dạng khác hoặc 0,9×d.

Đã kiểm tra ngoài gói bàn giao: báo cáo aggregate lịch sử `sprint-benchmark-validation-2026-10-21.json` tồn tại, có nhiều dòng thống kê theo bậc (23 dòng dạng ở bậc4), không phải chỉ có hai số P2/C8. Nó không tự cung cấp đủ blueprint8/scope/timing cho mọi dạng. Báo cáo `sprint-compensated-benchmarks-draft-2026-10-21.json` ghi rõ Draft, không dùng làm policy đã chốt. Không kéo snapshot mới hoặc hiệu chỉnh benchmark người chơi trong lượt review/config này.

Vướng cần quyết định thật: căn số chính phương có miền n=6…12, chỉ7 đề khác nhau. Không thể sinh8 câu đích mới độc lập mà giữ nguyên miền cùng quy tắc chống lặp. Spec cho dùng√25 để minh họa ngoài miền nhưng không cho tính thành đề đích. Chưa tự mở miền hoặc tính câu lặp là mới. Bình phương có10 đề nên cũng phải giữ xử lý hết pool sau những đề đã lộ; không tạo thành tích giả.

## Kiểm thử và giới hạn

Qua TypeScript app/server, Expo web export,23 nhóm engine acceptance; đi hết47 chặng học và1 bộ trộn, mọi guided route, nhánh cả hai câu thử sai ở29 dạng, giữ tín chỉ khi sai/hỗ trợ, bỏ qua nền đúng rule, hết pool/resume, điều hướng chỉ sau pass. Kiểm tra số học của mọi bước hướng dẫn trên94.497 membership: số nguyên không âm, mỗi biểu thức đúng, kết thúc ở đáp án câu hỏi. Preview không cấp completion và không dùng lại ngay ví dụ đã lộ để ghi tiến độ.

Qua HTTP training, fixture account, explanation regression trên database tạm; không đổi bộ chọn hoặc gợi ý/tiến độ của10 hồ sơ. Dockerfile.staging package test qua96 dependency và khởi động thật từ filesystem tối thiểu theo COPY. Bundle local `index-71198845f666143ae386579aae05e213.js`.

Chưa visual QA mới trên browser/máy thật. Hạn mức browser đã bị automatic approval review chặn ở lượt trước, không dùng công cụ khác vượt chặn; kiểm tra API/Expo không thay thế kiểm tra layout tương tác. Giữ component, font, tỷ lệ phép tính/numpad đã duyệt.

## Kết quả triển khai và HTTPS cuối

Railway deployment `02901f9e-1461-420e-abca-e2ebfea6845f` của commit557e1f1 SUCCESS lúc **14:11:48 VN23/10** theo commit status GitHub của Railway. Các dòng pending ở trên là lịch sử trong lượt triển khai, không phải blocker hiện tại.

HTTPS **14:13:11 VN** qua: catalog29 dạng đúng bản compiled; preview hướng dẫn và khởi tạo riêng đủ48/48 chặng, đúng số kiểu/bộ, không tín chỉ giả, không dùng lại ngay ví dụ đã lộ. Chỉ dùng khách staging tổng hợp riêng, không đăng nhập/chuyển case hay chỉnh tiến độ tài khoản Huy. Hai dạng tốc độ khởi tạo8/7;27 dạng chưa có mốc trả lỗi400 phù hợp, không giả thành công. Khách test rời các lượt đã mở; chưa giải câu để tạo completion.

Trang và bundle200, bundle public trùng local `index-71198845f666143ae386579aae05e213.js`, có chữ chuyển chặng và danh sách đường học mới. Bằng chứng aggregate: [http.json](http.json). Đây là kiểm tra HTTP/bundle, chưa phải pixels/touch/browser hoặc máy thật.
