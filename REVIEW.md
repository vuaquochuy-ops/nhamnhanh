# Các điểm cần Huy review

Lần gom này đã xác định được nguồn cho nhiều phần; không cần chốt lại P2/C8 hoặc thiết kế đã duyệt.

## Project đã dùng được; còn vài chat cần thao tác tay

Ngày 23/10, Huy đã tạo Project **Nhẩm nhanh** và công cụ xác nhận đúng thư mục. Đã xác nhận 31 chat chuyển thành công. Hai chat **Plan game distribution and testing** và **Respond to greeting** cần Huy kéo vào Project trong sidebar, vì app yêu cầu xác nhận thêm thư mục nguồn. Chat đang làm việc được app nhận lệnh chuyển nhưng danh sách chưa cập nhật. Xem [MIGRATION.md](MIGRATION.md) để hoàn tất.

Project đã dùng được cho chat mới. Các thư mục/checkout cũ vẫn giữ nguyên.

## Nội dung cần review khi tiếp tục đúng luồng

| Điểm | Vì sao cần review | Nguồn/việc chuẩn bị đã có |
| --- | --- | --- |
| Cháy Não: rule chọn tối đa hai dạng | Các ngưỡng lặp lại hai lượt, cửa sổ 5→10 ván/7 ngày và ưu tiên tín hiệu sớm vẫn là đề xuất cuối chat, chưa có xác nhận cuối. | docs/product/open-mechanics.md |
| Leo Tháp và Tổng hợp | Bộ bàn giao yêu cầu tiếp tục thiết kế; các lượt giữa của chat mới chưa được đọc hết. Cần đọc tiếp trước khi nói còn thiếu hoặc chốt lại. | Chat Hoàn thiện cơ chế luyện tập; cursor đọc tiếp trong nguồn chat |
| Benchmark/checkpoint 27 dạng | Gói hiện có chưa cung cấp đủ cấu hình; cần tìm nguồn/đo và chốt phần thiếu trước khi mở luyện nhanh tương ứng. | sources/practice-approved/00-START-HERE.md |
| Đồng bộ tiến trình web↔app | Cùng backend/user_id chưa bảo đảm mọi progress luyện được đồng bộ. Phạm vi đồng bộ tài khoản cần quyết định ở vòng app chung. | docs/analytics/README.md; chat phát hành |
| Kết quả test build 17 trên máy thật | Nguồn chưa chứng minh hết crash, nhạc iPad, feel nhập/viết. Huy muốn giữ một đợt build chung sau web. | docs/engineering/releases.md |
| Đơn vị mục tiêu 10K | Kế hoạch hiện tính theo thiết bị, mục tiêu được gọi “user”. Cần thống nhất đơn vị khi đánh giá đạt mục tiêu; không đổi số liệu cũ âm thầm. | docs/growth/README.md |

Các mục này được lưu để review đúng lúc, không phải yêu cầu bạn trả lời tất cả trước khi tiếp tục công việc.

## Giới hạn nguồn cần biết

- Đã đọc các lượt gần nhất, chưa đọc toàn bộ 34 chat.
- Google Sheet được dẫn từ chat có bằng chứng tạo/đọc, chưa mở lại Sheet trong lượt gom.
- Figma cloud, Apple và Railway chưa được kiểm tra live trong lượt này.
- Danh sách chat công cụ trả tối đa 50 chat gần nhất; có thể còn chat cũ hoặc ChatGPT không có trong danh mục.
- Inventory chỉ xác nhận file tồn tại và vị trí. Các file private/player raw giữ tại nguồn, không được copy sang hub.
