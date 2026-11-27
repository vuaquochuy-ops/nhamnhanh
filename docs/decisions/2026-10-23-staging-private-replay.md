# Tài khoản staging và replay hồ sơ khử danh

Ngày: 23/10/2026. Trạng thái: **Huy đã cho phép**, phạm vi riêng staging; đây không phải thay đổi gameplay production.

Huy yêu cầu một tài khoản test có dữ liệu mẫu để tự kiểm tra gợi ý và benchmark mục tiêu luyện. Sau khi làm rõ, Huy chọn: chỉ đọc khoảng 10 hồ sơ thật, khử danh rồi sao lịch sử cần thiết sang staging; không sửa production. Đầu nối hiện chỉ hỗ trợ full analytics snapshot. Sau khi auto-review chặn phạm vi tải ban đầu, Huy đã cho phép tải snapshot toàn bộ về thư mục riêng trên máy để lọc 10 hồ sơ; snapshot thô không vào Git, báo cáo chung hoặc staging.

Triển khai: một tài khoản staging riêng, 10 case lịch sử khử danh theo ownership/claim server, thêm hai case mô phỏng P2/C8 ghi nhãn để kiểm tra tốc độ. Alias, tài khoản, mật khẩu, owner và run ID staging đều mới. Không sao tài khoản thật, thông tin liên hệ, seed, ID nguồn hoặc credential production. Bộ replay có đồng hồ đánh giá cố định; tiến độ luyện dùng thời gian thực và tách theo case. Tài khoản staging thông thường vẫn dùng nguồn và đồng hồ live.

Lịch sử tải ngày 23/10 thiếu cờ đồng hồ gián đoạn, nên chỉ dùng độ đúng; không tự chứng nhận M/tốc độ dù có số ms. Benchmark B/T vẫn giữ cấu hình đã duyệt, không hiệu chỉnh từ 10 hồ sơ này. Hai case mô phỏng tách khỏi mẫu lịch sử khi báo kết quả.

Nguồn ủy quyền: phản hồi Huy trong chat “Triển khai Nhẩm Nhanh lên staging”, ID `01a1633b-e068-7160-a064-a89dc68636e4`, ngày 23/10. Lý do kỹ thuật và kiểm thử: `game-staging/docs/PRACTICE_STAGING.md`. Bằng chứng release: `outputs/staging-fixtures-2026-10-23/release.md`.

Giới hạn: 10 hồ sơ quan sát không mặc định là 10 người; không có cờ test không chứng minh hoàn toàn là người thật. Đối chiếu rule trên mẫu có chủ đích không thay đánh giá chuyên môn về mục tiêu, độ chính xác toàn người chơi hoặc hiệu quả học. Không có ủy quyền deploy production mới từ quyết định này.
