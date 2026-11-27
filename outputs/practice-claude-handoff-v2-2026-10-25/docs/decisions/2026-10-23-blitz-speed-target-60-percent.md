# Cháy Não: đích tốc độ là dưới 60% thời lượng thanh

Ngày: 23/10/2026. Trạng thái: **Đã chốt đích thời gian theo lời Huy trong chat hiện tại**. Phạm vi: chặng luyện tốc độ của các hướng luyện Cháy Não đang thiết kế; không tự áp dụng cho Nước Rút, Leo Tháp, Tổng hợp hoặc luyện tự do.

## Quyết định

Lấy **mốc thưởng điểm ×1,25 hiện có trong Cháy Não** làm đích thời gian cho từng câu luyện tốc độ: câu tự làm đúng với timing hợp lệ phải có `answerMs / budgetMs < 0,6`. `budgetMs` là toàn bộ thời lượng thanh của chính câu theo phiên bản luật/nội dung đã khóa; **60% là phần thời gian đã trôi qua, không phải 60% thanh còn lại**. So bằng số đo gốc, không làm tròn giây hiển thị để cho đạt. Đúng tại đúng mốc 60% không đạt mốc ×1,25 vì luật game dùng phép so sánh `<`.

Mốc hết thanh (`answerMs / budgetMs >= 1`) vẫn dùng để phát hiện câu quá lâu khi chọn hướng luyện. Một câu đúng trước khi hết thanh nhưng từ 60% trở lên chưa đạt đích tốc độ mới. Mốc ×1,5 dưới 35% là mức thưởng cao hơn, không phải điều kiện bắt buộc của hướng luyện này.

Ví dụ M4 có thanh 6.500 ms: làm đúng dưới 3.900 ms đạt đích thời gian; đúng ở 3.900 ms chưa đạt; đúng ở 6.499 ms chưa đạt đích tốc độ nhưng vẫn trước ngưỡng hết thanh; đúng từ 6.500 ms trở đi đã hết thanh.

## Lý do, giới hạn và phần còn mở

Huy nhận thấy mốc vừa kịp trước khi hết thanh quá dễ để gọi là thành thạo và chọn đề xuất dùng ranh giới thưởng điểm ở 60% thanh. Đây là **mốc thời gian từng câu**, lấy từ luật Cháy Não hiện hành; không phải benchmark tổng hợp P2/C8 của Nước Rút hoặc chuẩn tốc độ đã được hiệu chỉnh thực nghiệm.

Quyết định này chưa chốt bộ xác nhận toàn dạng: blueprint các kiểu câu, số câu, bao nhiêu câu vừa đúng vừa dưới mốc, số lỗi được phép, timing không hợp lệ và cách chia chặng vẫn phải thiết kế. Vì vậy chưa công nhận hoàn thành toàn dạng chỉ từ một câu đạt mốc. Nếu luật thanh đổi, phải khóa/version mốc theo lượt luyện; không chấm lại lịch sử bằng luật mới.

Nguồn: Huy xác nhận trong chat ngày 23/10/2026 sau khi đối chiếu mốc 60%/×1,25 với thanh hết giờ/NGU. Chi tiết vận hành thuộc [spec hướng luyện Cháy Não](../product/blitz-practice-direction.md), luật game đối chiếu ở [`speed.ts`](../../game/src/engine/speed.ts).
