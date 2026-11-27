# Đưa toàn bộ luồng luyện mới lên staging

Trạng thái: Huy đã yêu cầu phát hành staging ngày24/10/2026; source `1972111` đã push lên `codex/practice-staging-20261022`, Railway03274d75 SUCCESS01:09:22 VN24/10, HTTPS01:11:09 VN đã qua; xem [release](../../outputs/practice-staging-2026-10-24/release.md). Không phải lệnh phát hành production hoặc native.

Nguồn: yêu cầu Huy sau khi sửa home và phần xem lại kết quả: “các cơ chế cũ chỉ còn lại việc chọn mục tiêu cải thiện, path, bài được chia ra sao phân phối như thế nào đã được cập nhật mới nhất và xây lại từ đầu trong chat này”.

## Ranh giới nguồn chuẩn

- Giữ bộ chọn mục tiêu/rào cản theo chế độ đang có. Đầu ra chọn dạng và lý do; không dùng các đường A/B, probe, kiểu đã đạt, mixed/speed gate hoặc milestones cũ để thay đường luyện mới.
- Path, cách tách thao tác, kho câu/cơ cấu và phân phối, benchmark từng câu, cách chấm và UI lấy từ implementation hiện hành của chat này:65 dạng nguồn →60 mục/74 phương pháp/226 bước;20 câu mỗi bước,18 câu đúng độc lập đủ nhanh; retry ngay với20fact khác nhau trong một bộ. Nhân11 giữ2,1/3,3/3,9giây.
- Luyện tự do tự chọn theo catalog đã duyệt, không dùng lịch sử cá nhân/M/probe chọn đường. Luyện gợi ý vào bước của đường mới theo loại mục tiêu.
- Home ưu tiên gợi ý thật; bài đang luyện là mục phụ. Màn chơi giữ component game với benchmark. Xem lại bài tổng hợp trước, mở chi tiết sau.
- TrainingScreen chỉ có một lối vào mới; bỏ nút và màn “Bài luyện phiên bản trước”. Công cụ fixture hiển thị mục tiêu và rule bài mới, không mô tả8/7/mean như điều kiện bài mới.
- Không xóa lịch sử hoặc biến kết quả8/7 cũ thành đạt18/20. Code/record cũ dùng cho tương thích/rollback/selector nội bộ không phải policy người chơi hiện hành. Phiên operation cũ có hợp đồng đã khóa vẫn giữ nguyên.

Phạm vi là Nước Rút/Cháy Não trên staging riêng; không suy ra selector Leo Tháp đã chốt hoặc native đã cập nhật. Visual QA còn blocked bởi CUA; Huy yêu cầu phát hành để xem, không biến publish thành nghiệm thu trực quan.

## Sửa lỗi chọn nội dung ở chuẩn bị — ảnh01:12

Các nút đổi phương pháp/bước phải thao tác được. Implementation59a30c1 bỏ disabled theo guided. Theo rule tự chọn vốn có, lựa chọn khác chuyển source sang free và giữ mode đích; chọn lại mục đang được gợi ý không tự bỏ guided. Đây là sửa nối điều khiển UI và request, không đổi selector, điều kiện đạt hoặc tự cấp bước. Nút chỉ tạm khóa khi đang gửi thao tác. Trạng thái phát hành trong [báo cáo hotfix](../../outputs/practice-prep-selection-2026-10-24/README.md).
