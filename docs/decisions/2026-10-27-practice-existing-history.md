# Dùng lịch sử cũ cho mục tiêu luyện tập — 27/10/2026

Trạng thái: Huy duyệt sửa bằng “Ok triển khai sửa đi”, sau điều tra ảnh23:38. Đã implement/push main `d267fb4` trên `6fcc715`, Railway/Vercel production SUCCESS 00:08:52/00:09:02 VN ngày27/10; live API/bundle qua00:10. Bằng chứng xem [báo cáo](../../outputs/practice-history-investigation-2026-10-26/FIX.md).

Kỳ vọng sản phẩm: tài khoản đã có lịch sử phù hợp phải có thể hình thành mục tiêu ngay khi mở Góc luyện tập, không bắt buộc chơi ván mới chỉ vì vừa phát hành thư viện. Điều này thay giả định rollout ban đầu rằng chỉ dùng evidence thu từ sau activation. Không đồng nghĩa mọi tài khoản đều phải có mục tiêu nếu không có nhu cầu hợp lệ vượt ngưỡng.

Ưu tiên dữ liệu đủ xác minh: phục hồi full server-verified history với ownership/thời điểm/provenance, và dùng question telemetry cũ ở mức accuracy khi xác định duy nhất course. Không giả phép tính, tốc độ hoặc Master; thiếu thông tin miền thì chưa gợi ý nhánh cụ thể. Năm ván gần nhất phải xét chung hai nguồn, không để nguồn đầy đủ nhưng cũ chiếm ưu tiên thời gian. Giữ cutoff/claim/freepractice/UX/scoring và policy đã duyệt. Sửa gate production Tower để cả ván mới được ghi đúng nguồn.

[Contract code hiện hành](../../work/practice-production-20261026/docs/PRACTICE_HISTORY.md), [điều tra gốc](../../outputs/practice-history-investigation-2026-10-26/REVIEW.md). Các lựa chọn giới hạn đọc, cache, source precedence và xử lý thời gian chưa biết là cách triển khai thận trọng trong phạm vi đã duyệt; không nâng dữ liệu tổng thiếu thông tin thành chứng cứ chi tiết.
