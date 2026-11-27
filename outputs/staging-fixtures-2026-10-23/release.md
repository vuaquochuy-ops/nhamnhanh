# Tài khoản test và benchmark gợi ý — staging 23/10/2026

Đã deploy riêng staging tại https://nham-practice-web-staging.up.railway.app/ . Nhánh `codex/practice-staging-20261022`, commit `3fd482eaf1ce5c2bcda8a8b78545baef00bb2866`. Deployment code `c2c0f1b5-72ce-4b71-9798-a5987b7d3957` SUCCESS. Sau import, đã xóa giá trị khóa bootstrap khỏi môi trường và redeploy `8c57fabc-5e91-4a38-8f58-1ac512e2a5f3` SUCCESS; bộ test và tài khoản vẫn còn trên volume staging. Endpoint import đã trả 404 sau lần redeploy này.

Một tài khoản staging riêng có bộ chọn 10 hồ sơ lịch sử khử danh và hai ca mô phỏng tốc độ P2/C8 trong Góc luyện tập. Mỗi case có tiến độ riêng, mục tiêu kỳ vọng và nút xem log lịch sử/đầu ra thực tế. Replay dùng thời điểm snapshot cố định, không thay đổi theo các ván test mới. Chọn case không sao thành tích vào game hay bảng xếp hạng. Kiểm thử HTTPS không để lại lượt luyện đang dở; tài khoản sẵn để Huy thử.

## Dữ liệu và phạm vi

Snapshot mới lúc **11:27:26.408 VN 23/10/2026**; sự kiện cuối server nhận **11:27:24.852 VN**. User cho phép tải snapshot đầy đủ vào thư mục riêng trên máy để lọc. Production chỉ được đọc qua kết nối analytics có sẵn; không sửa DB, biến môi trường hay deployment production trong công việc này.

Chỉ lịch sử đã lọc của 10 hồ sơ được nạp sang staging: **96 lượt, 3.514 câu**, bậc 1–4; gồm **1 hồ sơ tài khoản và 9 hồ sơ khách** theo ownership/claim do server ghi nhận. Không đồng nghĩa 10 người riêng biệt. Snapshot hiện không có research_flags; thiếu cờ không chứng minh mọi hồ sơ là người thật. Chọn mẫu có chủ đích theo bậc và đầu ra 0/1/2 hướng, không phải mẫu ngẫu nhiên.

Payload loại tên, ID nguồn/ticket/play/visitor, thông tin liên hệ, seed, câu đã gõ và credential production; dùng tài khoản/owner/run ID staging mới. Snapshot thô, mapping nguồn, mật khẩu test, payload và bảng đối chiếu từng hồ sơ chỉ ở `work/staging-fixtures/`, được bỏ qua trong Git, ngoài Docker build context. Thư mục private 0700, file nhạy cảm 0600. Git/báo cáo chung chỉ giữ code và kết quả aggregate.

Không chứng nhận timing lịch sử vì thiếu cờ gián đoạn. Các log này hỗ trợ **độ đúng**, không dùng tạo M/đích tốc độ. Hai ca tốc độ là **mô phỏng riêng, ghi nhãn**, mỗi ca 6 câu đúng trong 2 lượt, M=6s. Không tính chúng là hồ sơ production.

## Đối chiếu rule

Bộ kiểm chứng Python độc lập không gọi hàm recommendations. Dùng chung facts ánh xạ miền câu và benchmark đã duyệt; tự đếm bằng chứng, chọn hướng, tín chỉ/chặng và M/T/các mốc. Nó chỉ hỗ trợ các ca chưa đo được đóng góp ngân sách toàn ván và hai ca tốc độ kiểm soát, chủ động từ chối dữ liệu tham chiếu có ngân sách đo được.

- **10/10 hồ sơ lịch sử** và **2/2 ca mô phỏng** khớp cả local và HTTPS sau redeploy: dạng, hướng, chặng, M, T, các mốc, tín chỉ, nguồn bằng chứng và trạng thái ngân sách.
- 8 hồ sơ có tổng 15 hướng luyện đúng; 2 hồ sơ chưa đủ bằng chứng nên không ép có gợi ý.
- P2 mô phỏng: 6,00 → 5,12 → 4,23 → 3,34s, bộ nhanh 12 câu, ≥11 đúng.
- C8 mô phỏng: 6,00 → 5,23 → 4,45 → 3,67s, bộ nhanh 8 câu, ≥7 đúng; blueprint 1:2:1:4 giữ nguyên.

Đây là **tuân thủ rule trên bộ test**, chưa phải tỷ lệ chính xác toàn người chơi, xác nhận độc lập classifier/B, đánh giá sư phạm hoặc hiệu quả học. Huy có thể xem từng câu lịch sử và bảng đếm độc lập trong file private để đánh giá độ hợp lý của mục tiêu.

## Kiểm thử và giới hạn

Đã qua app/server TypeScript, Expo web export, 19 nhóm training acceptance, HTTP training regression, delete-account regression và kiểm tra Docker package (95 runtime dependencies). Suite fixture mới kiểm tra production gating, khóa/auth import một lần, rollback nguyên tử, login cookie, case ownership/CSRF, stale case, đồng hồ replay cố định sau hơn 7 ngày, giữ tiến độ riêng, không ghi ranked/NQ và xóa cả dữ liệu virtual owner khi xóa tài khoản.

Trên HTTPS sau redeploy: đăng nhập 200, cookie Secure/HttpOnly, chọn/đối chiếu cả 12 case, đọc đúng số lượt/câu, khách không truy cập fixture, tài khoản không có records/rating giả, case ban đầu trở về Hồ sơ 01 và không có lượt luyện dở. Health xác nhận staging; root/bundle mới được kiểm tra qua HTTP.

Browser QA bộ chọn mới chưa thực hiện: lần dùng browser trước đã bị automatic approval review chặn do hết hạn mức. Không chuyển qua công cụ khác để vượt chặn. Chưa thử bộ chọn mới trên điện thoại vật lý. Responsive engine trước đó đã có bằng chứng riêng tại `outputs/staging-2026-10-23/deployment.md`; không coi bằng chứng cũ là QA giao diện fixture mới.

Tiếp tục: Huy đăng nhập tài khoản trong file private, mở Góc luyện tập → Bộ kiểm thử staging, chọn Hồ sơ 01–10 hoặc Mô phỏng P2/C8, xem bằng chứng và thử luyện. Đánh giá chuyên môn về mục tiêu được giữ riêng với kiểm chứng kỹ thuật rule.

## Sửa ngôn ngữ bảng thử — 12:36 VN 23/10

Theo ảnh Huy gửi, đã bỏ mã dạng/chặng và thuật ngữ nội bộ khỏi chữ hiển thị. Commit `4c814c3` đổi tên, `cdb1861` dùng ví dụ đúng nội dung chặng; đều đã push đúng nhánh staging. Deployment cuối `e4278629-78a3-4c9c-a96e-47136a6f818b` SUCCESS lúc12:36:31 VN. HTTP root/bundle200, xác nhận bundle `index-c90fa84286591f4df1a6a9c685ab746b.js` có giao diện chữ mới.

Hồ sơ02 hiện giải thích Phần trăm → luyện đúng → 75% thuận tính, ví dụ75% của40; và Nhân hai chữ số có nhớ → luyện đúng → Nhân và giữ số nhớ. Các nút mô phỏng dùng tên dạng đầy đủ. M/T được diễn giải thành thời gian hiện tại/đích cuối; timing, replay, tín chỉ và mã kiểu câu đã thay bằng tiếng Việt dễ hiểu. Thông tin phương pháp nằm trong mục mở thêm. Lịch sử dùng tên chế độ và dạng toán, không in mã nguồn ra màn.

App TypeScript và Expo web export qua. React Native Web render tĩnh đủ12 hồ sơ không có P2/C8/M6/S3/M/T/Replay/Timing trong chữ hiển thị; case ảnh có tên đầy đủ. Đây không phải kiểm tra pixels browser. Giới hạn browser đã ghi ở trên vẫn còn; chưa dùng công cụ khác vượt hạn mức. Không đổi engine, API, dữ liệu hoặc tiến độ; không thao tác chọn case vào tài khoản đang được Huy test. Production không thay đổi.

## Lý do và câu sai ngay trên thẻ — 12:57 VN 23/10

Theo yêu cầu Huy, commit `9042d9bd9bcd373bfeb551245d83f4b85f50496d` đã push đúng nhánh staging và deploy SUCCESS: `56736bac-30c0-499c-8820-e1002e0592bc`, thành công12:55:19 VN. Bundle `index-cc351e607f38b365d712dea0720ee203.js`. Không đổi chính sách chọn gợi ý, nội dung, ngưỡng pass, dữ liệu mẫu hoặc production.

Giải thích được tạo từ chính các quan sát đã lọc mà bộ chọn sử dụng, bật riêng cho tài khoản fixture đã xác thực. Mỗi thẻ có số ván/sai/bỏ qua/câu đúng, điều kiện đủ bằng chứng, lỗi gần nhất giải thích nội dung luyện, thứ hạng và cơ sở thứ hạng; liệt kê đầy đủ các câu sai/bỏ qua, đáp án đúng và lượt/chế độ/vị trí câu. Bằng chứng ngoài chế độ tách riêng. Các câu cùng kiểu làm đúng sau lỗi cũ cũng được hiển thị, tránh khiến lỗi lịch sử trông như kết luận chưa biết làm. Tất cả dùng tên dễ hiểu.

Lượt/câu dùng cùng thứ tự với lịch sử, kể cả khi có dòng bị loại khỏi bộ chọn. Đáp án đúng được tính từ miền câu đã biên soạn; không bịa đáp án người chơi đã gõ. Thẻ gợi ý thật có nút bắt đầu riêng để việc đọc/chọn chữ lịch sử không vô tình mở luyện. Các ca chưa đủ bằng chứng vẫn không bị ép có gợi ý; có giải thích điều kiện còn thiếu.

Kiểm thử: app/server TypeScript, Expo web export,19 nhóm training acceptance, HTTP training/fixture qua. Suite mới dùng dữ liệu hoàn toàn mô phỏng để kiểm tra vị trí lịch sử, đáp án, khử trùng/lấy quan sát mới nhất, loại timeout/test/ngoài cửa sổ, nguồn bổ sung, bằng chứng đúng mới hơn, không lộ owner/run ID trong phần giải thích, chỉ đọc và giữ nguyên đầu ra chọn gợi ý.

Trên bản dữ liệu fixture local: đủ12 ca/17 hướng vẫn khớp bộ đối chiếu đã chuẩn bị; tất cả hàng sai/bỏ và đúng mới hơn khớp vị trí lịch sử. Riêng Hồ sơ02 vẫn có7 câu sai/bỏ phần trăm ở4 ván và2 câu nhân ở2 ván, kèm18×4 đúng mới hơn. React Native Web render tĩnh đủ12 ca kiểm tra137 hàng giải thích có câu và đáp án, không lộ mã nội bộ; không phải browser pixels.

HTTPS12:57:35 VN: tài khoản đang chọn Hồ sơ07; đọc2 gợi ý/42 hàng giải thích khớp chính xác các vị trí lịch sử. Không đổi case hoặc progress của Huy. Khách không nhận fixture/chi tiết; root/bundle200 có chữ hiển thị mới. Bằng chứng aggregate ở `explanations-http.json`. Giới hạn browser/máy thật đã ghi ở trên vẫn áp dụng.
