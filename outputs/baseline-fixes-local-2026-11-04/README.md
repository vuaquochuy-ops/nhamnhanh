# Sửa baseline local — 04/11/2026

Code local theo kế hoạch Huy đã duyệt. Chưa push/deploy.

## Nguồn

- Checkout: `work/baseline-fixes-20261104`, nhánh `codex/baseline-fixes-local-20261104`.
- Nền: `4da309804baeb88fa775fedb235ee0e5889a69a1` (main đã fetch trước khi tạo worktree).
- Checkout release `work/sprint-result-20261031` và `dist-escape/` giữ nguyên.
- Không gộp gói prompt-budget G1–G4 hoặc guide-v2 đang được xử lý riêng.

## Phạm vi sửa

1. Harness ba suite tower-client/tower-screen/practice-client bổ sung Platform và môi trường VM đúng với app; giữ replay/assertion cũ.
2. Room mới khởi tạo rõ vs6/legacy. UI chỉ hiển thị hướng dẫn đấu máu khi server gửi rõ vs7; phòng lịch sử vs7 giữ nguyên, không mở lại arm B.
3. PB bằng nhau hiển thị “Bằng kỷ lục của bạn” ở cả kết quả cũ và bố cục mới của ba chế độ. Chênh 1 ms không bị trình bày thành chậm 0. Không đổi lưu/so sánh PB.
4. Bổ sung catalog EN và biên hiển thị Text/nhãn trợ năng của luyện tập RN. Thư viện web JSX dùng biên dịch riêng, hỗ trợ tìm bằng tên EN và VI. Tái sử dụng bốn file localized từ checkout native `work/app-practice-key-fix-20261029`, chỉ lấy phần dịch; không merge code/layout/rule native. Ghép mảnh câu + số trước khi dịch ở biên hiển thị. Giá trị input, ID, link, callback, phép tính và dữ liệu engine giữ nguyên. Provider bao phủ cả trạng thái backend/tải/lỗi.
5. Báo cáo gom số lượt xem theo màn hình trong một lần đọc, tổng hợp câu hỏi theo ván rồi giải phóng payload trung gian và lập chỉ mục sự kiện theo ván cho báo cáo cảm giác chơi. Mastery tái sử dụng payload trong vòng lặp. Log chỉ ghi thời gian từng nhóm và tên nhóm dữ liệu làm đổi revision. Quy tắc cache và quyền riêng tư giữ nguyên.

## Kiểm thử local

- Bộ hồi quy chạy đủ 152 suite trên localhost và SQLite tạm. 150 qua ngay, 2 qua khi chạy lại: `training-net` với bản export tại `dist` và `training-connection-client` sau khi mock JSX nhận được lớp dịch mới. Không timeout. [Log hồi quy](qa/regression.log) · [Staging HTTP](qa/training-net-recheck.log) · [Mock luyện tập](qa/training-connection-client-recheck.log).
- Bốn suite từng lỗi trên baseline đều qua trong bộ hồi quy: tower-client, tower-screen-qa, practice-client và copy. Bộ quét copy báo 2.083 key, 0 thiếu.
- 1.256 render host SSR VI/EN, bốn kích thước 320/390/820/1440: phòng missing-rules/vs6/vs7, ba chế độ PB first/improved/equal/worse ở hai bố cục, zero và 1 ms; 60 dạng luyện RN, prep/catalog/play/review/guided và nhãn trợ năng. Không còn copy VI ngoài tên riêng/brand/picker trong mẫu EN.
- Thư viện web: 8.180 render, 8.179 đối chiếu DOM VI bằng code nền, 7.432 chuyển trạng thái, 1.219 mục copy từ JSX/JS/JSON/server. 0 mục VI còn sót; số, công thức, input và tìm EN/VI giữ đúng.
- 228 đối chiếu toàn output activation/engagement/feel giữa bản nền và bản sửa bằng fixture tổng hợp: lịch sử, cùng timestamp, filter, null/0/future fields, và dữ liệu đầu vào giữ nguyên.
- TypeScript app/server và export web sạch PASS. Web build trỏ về localhost, bật thư viện luyện tập. [Log export](qa/web-export.log).

## Benchmark

Dùng cố định snapshot read-only 03/11 23:06:48 VN: 2.038.942 research_events. Không kéo dữ liệu người chơi mới cho benchmark kỹ thuật. Bản clone APFS chỉ bổ sung index tương ứng DDL nguồn; index không thể phục hồi vì export thiếu cột được ghi trong log. Cả baseline/candidate dùng cùng file, transaction đọc, Node v24.10.0 và heap 2.048 MiB. Đây là giới hạn benchmark local, không phải cam kết thời gian trên container production.

Baseline đo 271,1 giây ở lượt đầu và 123,8 giây khi cache đĩa nóng. Bản sửa cuối đo 229,7 giây khi chạy cùng bộ hồi quy và 210,8 giây khi chạy riêng. Bản sửa chậm hơn mốc baseline cache nóng đã đo, nên chưa đạt tiêu chí xác nhận giảm 30%. CPU profile vẫn tập trung ở việc đọc và giải mã payload. Lượt chạy riêng tạo đủ output và báo cáo JSON trước khi tiện ích `time -l` trả lỗi quyền đọc `kern.clockrate` khi in thống kê hệ thống.

SHA-256 toàn bộ 7.718.053 byte khớp giữa hai bản. RSS cuối lượt cache nóng khoảng 2,15 GB ở baseline và 1,82 GB ở bản sửa chạy riêng. Chỉ bản sửa chạy riêng ghi RSS đỉnh nên chưa so được đỉnh hai bản. [Baseline cache nóng](qa/report-before-warm.json) · [Bản sửa chạy riêng](qa/report-isolated.json).

## Giới hạn / còn tiếp

- QA layout tương tác còn mở vì Work tắt điều khiển trình duyệt local. Kiểm thử host SSR không đo bố cục trên trình duyệt hoặc thiết bị.
- Chưa thử máy thật, iPhone hoặc Threads. EN mới nằm trong bản local để review.
