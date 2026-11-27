# QA staging · Lược bớt lời mời v2 · 03/11/2026

Bản staging `1b40ea2`, feature `41b4ee6`. Thử trên môi trường staging với hồ sơ Chrome headless riêng. Các ca có chữ “chơi” dùng ván thật trên web staging, qua nút game. UA Safari, Chrome Android, Threads và chế độ standalone là mô phỏng. Ca ngưỡng C4 riêng đặt bộ đếm 0/1/2, sau đó đối chiếu bằng ván thật ở luồng Chrome. Các mã thử dùng API staging, kỷ lục mẫu 149.

| Ca | Các bước và điều kiện đạt | Kết quả |
| --- | --- | --- |
| T1 · Nhận kỷ lục | Dùng link chuyển một lần, kiểm PB và URL, chơi hai ván ở đích, chờ hết hiệu ứng ở kết quả ván 2 | Safari và Chrome UA nhận PB149, giữ query, bỏ mã khỏi URL, giữ cờ qua reload. Chrome UA đã chơi hai ván, không C3, Home có C4. |
| T2 · Mở thẳng Chrome | Hồ sơ mới, chơi ván 1 và 2. Khi C3 hiện, tải lại mà chưa bấm nút. Chơi ván 3 và đợi | PASS trên staging với Chrome UA. C3 chỉ ở ván 2, cờ `prompted` đã lưu. |
| T3 · Từ chối chuyển | Mở với Threads UA, chơi ván đầu, bấm Để sau. Tải lại, chơi ván đầu của lượt mở mới, thử nút vàng | PASS trên staging với Threads UA. Lưu 1 lần từ chối, bảng không tự hiện lại, nút vàng mở được. |
| T4 · Thẻ Home | Kiểm 0/1/2 ván, kiểm lối Tài khoản, đối chiếu riêng ván chơi bên đích | PASS Safari/Chrome UA tại ngưỡng 0/1/2. Chrome UA sau nhận mã có C4 từ ván thật thứ 2. iPhone Safari thật thấy nút trong Tài khoản ở hồ sơ đã chơi trước đó. |
| T5 · Mở icon | Cấp mã, mở bản standalone, quan sát trước/sau 10 giây, mở lại và đối chiếu PB | PASS với chế độ standalone mô phỏng và mã thật từ staging. PB149, C8 còn ở khoảng giây 9 rồi ẩn, tải lại giữ PB và không hiện C8. |
| Ngoại lệ | Link lỗi, khảo sát đang mở, state cũ, C8 lỗi và R6, tracking | Đối chiếu bộ unit/HTTP/fixture trong báo cáo triển khai. |

Ảnh giao diện staging 375px: [C1](live/threads-ua-c1.png), [C3 ván 2](live/chrome-real-round-2-c3.png), [C4 sau hai ván ở đích](live/chrome-redeemed-two-real-rounds.png), [C8 ban đầu](live/staging-c8-first.png), [C8 sau 10 giây](live/staging-c8-after.png).

iPhone thật mở được staging trên Safari và thấy lối cài từ Tài khoản. Mirroring gián đoạn trước khi tạo icon mới. Các ca còn mở: Threads → Safari và đồng hồ C8 từ icon mới trên iPhone, Chrome/Threads → Chrome trên Android, cài qua hệ điều hành. Kết quả v1 cũ chỉ dùng tham chiếu. Lượt QA này chỉ dùng staging.

## Bổ sung iPhone thật lúc 15:51 VN

Safari nhận kết quả Leo Tháp 0 vừa có ở Threads, cùng Cháy Não 149 và Nước Rút bậc 3/5. Tạo icon mới NN QA7 từ Tài khoản và bảng Chia sẻ của Safari. Icon mở độc lập và hiển thị đúng ba giá trị. Không quan sát được C8 lúc vừa xuất hiện nên mốc 10 giây trên máy thật chưa xác nhận. Hồ sơ Safari từng cài icon, không dùng lượt này để kết luận điều kiện C3/C4 cho người mới.
