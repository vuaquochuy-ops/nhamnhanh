# Cơ chế còn đang hoàn thiện

Trạng thái: có quyết định/hướng yêu cầu và đề xuất mới; chưa có một spec toàn bộ đã chốt. Tổng hợp từ ba lượt cuối chat **Hoàn thiện cơ chế luyện tập** (01a1629d-4ab7-7292-b3c7-40fbbf23f67f), đọc ngày 22/10/2026.

Bàn giao nền yêu cầu tiếp tục Leo Tháp → Cháy Não → Tổng hợp; dùng thư viện path chung nhưng bộ chọn mục tiêu/benchmark theo mode. Các lượt giữa của chat mới chưa được đọc hết trong migration này. Trước khi tiếp tục Leo Tháp phải dùng read_thread/cursor để tìm phần đã thảo luận, không suy rằng chưa có quyết định.

## Cháy Não — hướng được Huy yêu cầu làm rõ

Huy phản biện yêu cầu “ít nhất năm câu đúng có timing” chỉ để nhận diện quá thời gian. Benchmark phát hiện hiện dùng mức NGU/hết thanh:
- Sai hoặc bỏ: chưa làm được câu đó; không cộng thêm nhãn chậm.
- Đúng nhưng chạm/vượt NGU: làm được nhưng chưa trong thời gian.
- Đúng trước NGU: không có vấn đề ở câu này.

Đây là hướng phân loại được người dùng nêu và trợ lý đã sửa theo. Không tự coi mọi ngưỡng chọn ưu tiên của trợ lý sau đó đã được duyệt.

## Đề xuất cuối chat, còn Draft

- Dùng tối đa năm lượt hợp lệ gần nhất trong bảy ngày; cho phép tín hiệu sớm khi chưa đủ năm ván.
- Nếu chưa có hướng rõ, xem thêm năm lượt trước; phân biệt dạng chưa gặp lại với đã gặp và cải thiện.
- Lặp lại ở ít nhất hai lượt tăng độ chắc chắn; một lần chỉ nói “vừa vướng”.
- Không thấy vấn đề thì cho tự chọn, không ép đủ hai thẻ và không tự gắn điểm yếu.
- Ưu tiên dự kiến: vấn đề lặp lại còn xuất hiện gần đây → tín hiệu sớm gần đây → vấn đề cũ chưa được kiểm tra lại; ngang nhau xét sai/bỏ trước quá thời gian, rồi độ mới.
- Một dạng có cả sai và chậm chỉ chiếm một thẻ; luyện làm đúng trước.

Cửa sổ 7 ngày, số lượt 5→10, hai lượt và thứ tự này là đề xuất chưa có xác nhận cuối. Không áp gate ≥5 câu đúng của Nước Rút lên phát hiện vấn đề Cháy Não.

## Việc tiếp tục

Đọc phần Leo Tháp giữa chat, lập bảng quyết định đã chốt/đề xuất, chốt thuật toán chọn hướng cho Cháy Não cùng ví dụ đủ/thiếu dữ liệu, rồi xác định vai trò phần Tổng hợp. Chỉ sau đó cập nhật spec chuyên đề và đưa sang triển khai theo yêu cầu Huy.
