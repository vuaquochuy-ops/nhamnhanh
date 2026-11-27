# Bộ luyện tám câu — staging 23/10/2026

Yêu cầu mới Huy: mọi bộ trộn và bộ xác nhận tốc độ về8 câu. Runtime dùng8/≥7 tự làm đúng, bao gồm P2 vốn12/11. Không thay chặng học theo kiểu hoặc đích giây của từng dạng. [Quyết định](../../docs/decisions/2026-10-23-practice-eight-question-batches.md).

Nhánh `codex/practice-staging-20261022`, commit `3032d65e567fc5dcb7443777ddb4c42c33bb1d64`, đã push đúng nhánh. Railway đã nhận deployment `57cf376b-cfac-490e-a795-4c4ab167a19f`, trạng thái đang pending lúc ghi phần này. URL riêng https://nham-practice-web-staging.up.railway.app/ . Không push main hoặc sửa production.

Sửa đóng gói tiếp theo: `ab28c4c4192b43026c161d349f7ca6d41c0f0dcf` đã push; deployment `d0ab4fab-8234-4044-b5b8-43d02fbcbdce` pending lúc13:42:47 VN. Bản3032d65 chưa được xác nhận online; phát hiện Dockerfile không copy module policy mới vào backend image, sửa cả Dockerfile thường/staging trên riêng nhánh staging. Regression package được mở rộng chọn Dockerfile staging và thực sự khởi động boot.ts trên filesystem tối thiểu theo COPY; cả2 biến thể qua96 dependency. Không lấy test local đầy đủ checkout làm bằng chứng đóng gói Docker.

## Thay đổi

- Policy chung8 câu/7 đúng, có version và khóa trong session mới; UI bài trộn đọc cùng cấu hình. Ngưỡng của session cũ đọc từ hợp đồng đã khóa.
- P2 mixed và speed dùng chung bộ8:25/75/20%=3/3/2. Mỗi tỷ lệ có câu thuận tính và nâng cao; câu mới không trùng thực chất. C8 giữ1–2–1–4.
- B thô/provenance và T P2=3340ms, C8=3670ms giữ nguyên; vẫn provisional, không khẳng định đã hiệu chỉnh mới cho bộ ngắn hoặc tự điền benchmark cho27 dạng thiếu. Không đổi bộ chọn gợi ý, cửa sổ bằng chứng hoặc nạp lại10 hồ sơ.
- Lượt12 câu đã bắt đầu trước cập nhật giữ bộ/ngưỡng/tiến độ đã khóa khi resume, cả retry sau hết pool. Không cắt câu để tự pass; lượt mới8/7. Tín chỉ và thành tích cũ không bị xóa.

## Kiểm thử local

Qua app/server TypeScript, Expo web export và20 nhóm engine acceptance. Kiểm tra8 vị trí, đúng7/8 pass và6/8 fail, bao phủ25/75/20% cùng các nhánh nền/nâng cao, giữ đích chính xác3340ms, đúng chậm vẫn vào mean, timing invalid, hoàn thành mọi chặng/luồng guided, khôi phục bộ12/11 cũ không được pass sai theo ngưỡng7.

Qua HTTP training regression và fixture account regression bằng database tạm cục bộ: P2 guided8/7, xác thực/CSRF/isolation/idempotency, lưu/tiếp tục, fixed replay clock, không ranked writes và xóa test-account. Suite explanation provenance vẫn qua. Thử nghiệm không dùng tài khoản test mà Huy đang thao tác, không đổi case/tiến độ đang chọn.

Build local bundle `index-2710b7246255584352109f2579ce822c.js`. Các kiểm tra local không phải bằng chứng đã online. Phần HTTPS/deploy cuối sẽ cập nhật sau khi Railway hoàn tất.

## Kết quả phát hành cuối

Railway deployment `d0ab4fab-8234-4044-b5b8-43d02fbcbdce` của commit `ab28c4c4192b43026c161d349f7ca6d41c0f0dcf` SUCCESS lúc **13:44:04 VN23/10** theo commit status Railway trên GitHub. Đây là bản cuối đã online; các dòng pending ở trên là lịch sử trong lượt triển khai.

HTTPS lúc **13:44:19 VN**: catalog P2/C8 đều8/7; khởi tạo riêng ba lượt khách test mới cho P2 mixed, P2 speed và C8 speed đều có total8/minCorrect7. P2 giữ T3340ms, C8 giữ3670ms. Trang/bundle200; bundle public trùng bản local `index-2710b7246255584352109f2579ce822c.js`, có policy version mới. Các lượt khách đã rời về trạng thái lưu; không đăng nhập/chuyển case/chỉnh tiến độ tài khoản test của Huy. Không nạp lại hồ sơ, không thay volume/biến môi trường hoặc production. Bằng chứng aggregate ở [http.json](http.json).

Browser/máy thật: chưa thực hiện visual QA mới. Hạn mức browser đã bị automatic approval review chặn ở lượt trước; không dùng công cụ khác vượt chặn. Bản này đổi cấu hình/chữ và số ô, giữ component/tỷ lệ/flow đã duyệt.
