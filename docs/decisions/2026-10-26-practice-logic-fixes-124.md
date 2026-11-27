# Luyện tập: sửa các điểm audit 1, 2, 4

Ngày 26/10/2026. Nguồn: Huy yêu cầu audit theo bốn ảnh staging, sau báo cáo xác nhận “ok giải quyết trước 1,2,4 đi”. [Audit gốc](../../outputs/practice-logic-audit-2026-10-26/REVIEW.md).

Trạng thái: **đã được Huy duyệt sửa và tiếp đó yêu cầu “push lên stagging đi”**. Commit `2810f7b` trên `codex/practice-logic-fixes-20261026`, nền giao diện mới `2fcd9dc`, đã push FF lên đúng nhánh staging; Railway SUCCESS18:47:45 VN26/10, HTTPS18:48:12 VN qua. [Release](../../outputs/practice-logic-fixes-2026-10-26/release.md).

1. Chia từng phần D4/D4a/D5/D6/D7 nhận bội dương **không vượt** tổng. Nếu bội bằng tổng, hoàn thành ngay với hệ số tương ứng; không bắt chia 0 hoặc cộng thêm 0. Bội nhỏ vẫn hợp lệ, bội vượt tổng hoặc không chia hết vẫn sai. Thay riêng điều kiện loại bội bằng tổng trong quyết định 25/10 về ba lựa chọn; D3 vẫn phải tìm bội lớn nhất khi tìm dư.
2. Ô nhập bội có sức chứa ổn định theo số chữ số của tổng (240 → 3 ô), không thêm một ô theo chuỗi đang gõ. Giữ Kiểm tra cho đáp án nhiều độ dài; bội 15 vẫn được chấp nhận dù có ba ô. Các đáp án duy nhất giữ tự chấm theo số chữ số.
3. Mỗi START phần Tập/Tự làm chọn bộ mới từ toàn kho fact của đúng mục, ưu tiên chưa gặp rồi lâu chưa gặp, xáo thứ tự và không trùng fact trong bộ. Lưu danh sách đã chọn vào phiên để resume/reload không đổi đề. Lịch sử dùng ở đây chỉ là lần đã hiện câu trong chính mục luyện, không dùng bằng chứng game/M/probe để chọn đường tự luyện.

Ví dụ Hiểu cách làm giữ mẫu đã duyệt để khớp màn chuẩn bị. Giữ toàn bộ 83 mục/2.932 fact, số câu mỗi phần, d/target/benchmark, chấm độc lập và 12 miền nhỏ pending. Phiên cũ không có danh sách khóa tiếp tục theo chỉ số cũ đến khi bắt đầu lượt mới; không reset thành tích hoặc dữ liệu.

Audit 3 (mở rộng quyền tính thẳng) và 5 (rút hỗ trợ theo họ) chưa được duyệt triển khai. Yêu cầu tiếp theo đã cho phép phát hành đúng ba điểm1/2/4 lênstaging; không cho phép production, native hoặc reset fixture.
