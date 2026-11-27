# Luyện tập: trải nghiệm path liên tục, hồ sơ chỉ để giả lập

Ngày23/10/2026. Trạng thái: **Huy xác nhận rõ hành vi mong muốn** trong phản hồi ảnh14:51 và các lượt tiếp tục. Phạm vi: UI/điều phối luyện trên staging, giữ rule cơ chế đã chốt; không redesign hoặc deploy production.

Huy yêu cầu: “luồng tự luyện phải có cấu trúc như luồng bình thường chỉ là người chơi được tự chọn luyện từ bước nào”; staging chủ yếu để “trải nghiệm và test các luồng như user bình thường”, được chọn hồ sơ để giả lập.

Hệ quả triển khai:

- Bộ chọn hồ sơ là công cụ mô phỏng bên cạnh trải nghiệm bình thường, không thay hub bằng bảng oracle/kết quả kỳ vọng. Đối chiếu chi tiết và lịch sử vẫn mở được khi cần.
- Thẻ gợi ý vào trực tiếp path theo bằng chứng, không mở lại lựa chọn luyện đúng/nhanh hoặc chặng như tự do. Đủ bằng chứng tốc độ vẫn vào tốc độ ngay.
- Tự luyện dùng các bước nội dung đã biên soạn và cấu trúc hiển thị path chung. Người chơi chọn bước đầu, đi tiếp theo thứ tự từ đó; không dùng log/M/probe để chọn đường hoặc cấp tín chỉ. Mọi bước vẫn mở để chọn trước khi vào lượt.
- Mỗi bước cần được công bố cách làm/điều kiện; qua bước giữ tiến độ và tới chuẩn bị bước tiếp trong cùng session. Sai giữ mốc; retry xác nhận không reset phần học đã đạt.
- Refresh trình duyệt không tự reset dữ liệu server. Cung cấp nút bắt đầu lại riêng hồ sơ test, giữ nguồn lịch sử/các hồ sơ khác và snapshot dự phòng; thao tác pending trước reset không được áp vào lượt mới.

Đối chiếu nguồn cũ: 01-LATEST-DECISIONS/02-FREE-PRACTICE quy định hai nguồn luyện riêng, tự chọn chặng, cùng rule pass, không cấp thành tích bằng lựa chọn; spec điều phối v1.1 yêu cầu công bố đường rồi hoàn thành mốc/đi bước tiếp. Handoff UI đã cho phép gộp chọn/chuẩn bị trong một màn và không tạo29 màn riêng. Phản hồi mới làm rõ phần liên tục của tự luyện mà code isolated-stage trước đó chưa đáp ứng.

Không đổi quota kiểu, bộ8/7, mốc giây, selector Nước Rút hoặc nhập policy Cháy Não. Trạng thái commit/deploy/QA sở hữu ở outputs/staging-flow-2026-10-23/release.md; implementation ở game-staging/docs/TRAINING_PATH_EXPERIENCE.md. Sources snapshot giữ nguyên để truy vết.
