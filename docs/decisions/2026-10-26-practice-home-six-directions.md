# Màn vào luyện tập: 6 hướng luyện có tag chế độ, kèm bảng master

Trạng thái: Đã chốt bởi Huy 26/10/2026 (bố cục/hướng sản phẩm). Đã code prototype local `library.html?view=home` trong gói Claude v2; chưa nối selector, chưa push/deploy/native.

Nguồn: chat Claude 26/10 kèm hai ảnh concept cũ “Luyện tập đê” (mobile/desktop có tab chế độ và mục tiêu Bậc 4→5): “tôi đã chốt bỏ phần chọn mục tiêu theo các chế độ mà các hướng cần luyện sẽ được phân tích và đưa ra ngay màn này tổng là 6, và dạng nào phục vụ cho chế độ nào thì sẽ có cái tag ở kèm dạng đấy (1 dạng có thể có hai tag) … + thêm cái bảng thống kê master vào đây”.

Quyết định:
- Bỏ tab chọn mục tiêu theo chế độ (Tổng hợp/Cháy Não/Nước Rút/Leo Tháp) và khối mục tiêu bậc theo chế độ trên màn vào.
- Màn vào hiển thị ngay 6 hướng luyện đã phân tích. Mỗi dạng một lần, có tag các chế độ nó phục vụ; một dạng có thể có hai tag.
- Màn vào có bảng thống kê master (số dạng đã đạt bài tự làm trên tổng số dạng có ngưỡng).

Không đổi: policy selector, benchmark, số câu, ngưỡng pass, 12 miền nhỏ `minQualified=null` (không tính vào master). Nhất quán với [home ưu tiên dạng gợi ý 24/10](2026-10-24-practice-home-suggestions.md).

Còn mở: thứ tự/cách chọn đúng 6 hướng từ selector khi có ít hơn 6 gợi ý hợp lệ; lý do hiển thị trên thẻ phải lấy từ tập quan sát của selector.

Cập nhật tích hợp Codex 26/10: [quyết định/phạm vi triển khai](2026-10-26-practice-claude-v2-staging.md). Đã thay dữ liệu mẫu bằng selector thật; ít hơn sáu thì chỉ hiện hướng hợp lệ, không thay policy để bù số. Xem release riêng để xác nhận deployment.
