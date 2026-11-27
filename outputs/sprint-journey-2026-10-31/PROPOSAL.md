# Đề xuất cải thiện journey Nước Rút

**Cập nhật phản hồi Huy31/10:** yêu cầu xem lại mốc60s; trọng tâm thảo luận mới là danh hiệu và vị trí tương đối. [Nguồn/phạm vi](../../docs/decisions/2026-10-31-sprint-social-comparison-direction.md). Các mục dưới giữ để truy vết Draft cũ, không coi mốc60s là hướng đã chọn để triển khai.

**Draft · Huy chưa duyệt.** Đề xuất trong lượt tiếp theo của phân tích 31/10/2026; dùng snapshot đã công bố 14:22:59 VN, không có lần kéo/query player mới. Nguồn và giới hạn quan sát tại [README](README.md). Đây là lựa chọn để cân nhắc/test, chưa phải policy sản phẩm hoặc quyền sửa/phát hành.

## Gói ưu tiên

### 1. Một mốc nhập môn bền vững trước mục tiêu 45 giây

Bài toán: 359/803 owner đủ 7 ngày hoàn thành nhưng chưa từng đạt45s; nhiều người có khả năng chơi nhưng chưa nhận được mốc tiến trình đầu. PB và thông báo thiếu bao nhiêu giây đã tồn tại.

Đề xuất thử: thêm mốc nhập môn **20 câu đúng trong ≤60s sau phạt, đạt một lần** trên chính đề bậc1. 60s là tham số thử khởi điểm dựa trên phân bố thời gian, chưa phải chuẩn đã hiệu chỉnh hoặc mức đã được Huy chốt. Mốc được giữ vĩnh viễn, lần sau kém không xóa; hiện như một bước hành trình trước mục tiêu45s. Không tạo bài bắt buộc riêng; một ván có thể vừa ghi nhận mốc nhập môn vừa đóng góp điều kiện45s. Người cũ giữ bậc/PB/tiến trình, không phải quay lại làm nhập môn. Chưa quyết định backfill badge người cũ hay cần bấm nhận, không hồi tố thành lượt45s.

Giữ điều kiện lên các bậc hiện hành 2/3 trong vòng thử đầu để cô lập tác động mốc sớm; mốc nhập môn không tự nhận là đã vượt bậc1 hoặc cấp NQ. Rủi ro: một badge dễ đạt có thể chỉ làm đẹp chỉ số. Đánh giá first completion, thêm một ván có input, lần đầu45s trong24h/7d và D1 đủ ngày; không gọi thử nghiệm thắng chỉ vì nhiều người nhận mốc60s. Hiệu ứng tiến trình sớm vẫn là giả thuyết, cần nhóm đối chứng.

### 2. Từ kết quả tới một bài luyện cụ thể

Bài toán: chỉ114/6.166resultplay có open thư viện gắn sourcePlay trong30phút; trong115visit gắn NướcRút,42 có trả lời,64 không trả lời có log cuối ở hub/catalog. Đây không phải CTR trên CTA exposure hoặc bằng chứng nội dung luyện vô hiệu.

Đề xuất: tại kết quả, dùng gợi ý hợp lệ ưu tiên nhất của selector hiện có để trình bày rõ một bài và lý do cụ thể. Bấm đi thẳng chuẩn bị đúng bài/điểm vào, giữ đường học/hỗ trợ đã duyệt; vẫn có lối xem các hướng khác. Sau luyện có đường thử lại đúng bậc đang chơi. Thiếu evidence thì giữ tự chọn bình thường, không bịa gợi ý và không dùng log để điều phối tự luyện.

Không thêm bài luyện mới, không đổi ngân hàng/pass/T hay tự mở bậc từ luyện. Thử giảm số quyết định ở đường guided; giữ mode/owner/sourcePlay để nối kết quả. Đo result→input luyện, hoàn thành đúng pha, quay game và kết quả ván sau; tách lỗi mạng, quit và không chọn bài. Không lấy số mở hoặc Master cũ thay cho hiệu quả thực tế.

### 3. BXH tốc độ đúng bậc, kèm trạng thái hành trình

Bài toán: thành tích mastery bậc2–5 đã có nhưng nằm ngoài bảng ranked chung; số account có PB server hợp lệ134/71/35/13. Chưa biết tác động nhân quả tới churn.

Đề xuất: chọn bậc trên BXH, mặc định bậc đang chơi; chỉ so thời gian cùng bậc/phiên bản đề tương thích. Hàng/hồ sơ ghi rõ đang chơi bậcX, đã chinh phục bậcY. Bảng chung kiểu hành trình để sau, tránh làm đồng thời nhiều cơ chế xếp hạng.

Nếu có nút phá kỷ lục ở bậc cũ đã mở, cần cho chơi lại đúng bậc đó; lượt này tách khỏi 2/3 lên bậc hiện tại. Eligibility dựa ticket/replay/mastery hợp lệ, không bật hàng loạt ranked=1 vì còn chạm NQ/thách đấu/offline. Giữ bản ghi và version lịch sử. Đo tính đúng PB/thứ hạng trước, rồi lượt sử dụng và chơi tiếp; không coi chỉ mở BXH là retention.

### 4. Vòng sau: thiết kế một bậc đệm ở đoạn 3→4

Bài toán: cohort vào bậc4 đủ7ngày chỉ10/32 vượt; nhóm từng đạt nhưng chưa vượt vẫn thử nhiều. P2/M5 có tỷ lệ sai/bỏ cao. Mẫu còn nhỏ.

Đề xuất biên soạn bậc đệm để giới thiệu phần nhóm câu mới rồi mới tăng mật độ ở bước tiếp. Số vị trí từng dạng và mốc giây cần mô phỏng/hiệu chỉnh riêng; chưa chốt blueprint hay cách đánh số lại. Giữ bậc/thành tích người cũ, không thêm chướng ngại hoặc reset. Đây là phương án thiết kế nội dung, không phải bản sửa UI nhỏ.

## Thứ tự thực hiện để có thể học từ kết quả

- Hoàn thiện thiết kế và cách đo ba mục đầu; chia thành các thay đổi độc lập để kiểm chứng.
- Test mốc nhập môn với nhóm đối chứng; không đổi thêm45s/2-trong-3 cùng lượt.
- Rút đường vào luyện và đưa BXH về đúng phạm vi, xác minh tính đúng trên web/native phù hợp trước khi phát hành.
- Sau đó hiệu chỉnh bậc đệm3→4. Mở bậc6+ là hướng tiếp cho nhóm giỏi: hiện12owner chinhphục5,10vẫnchơitiếp, nên ưu tiên sau các khoảng rơi lớn hơn.

Giữ nút restart và phản hồi/PB hiện hành. Chưa đề xuất thêm popup, streak, phần thưởng hoặc nhắc quay lại hàng loạt khi chưa xác định giả thuyết tương ứng. Không đổi code/player state, không commit/push/deploy trong lượt đề xuất.
