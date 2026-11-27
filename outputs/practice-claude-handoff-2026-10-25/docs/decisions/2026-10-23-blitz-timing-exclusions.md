# Cháy Não: xử lý gián đoạn bằng loại trừ có phạm vi

Ngày23/10/2026. Trạng thái: **Huy yêu cầu hướng xử lý bằng loại trừ; chi tiết vận hành là đề xuất, chưa code/deploy**. Phạm vi: dùng log để gợi ý luyện Cháy Não, không tự thay điều kiện công nhận hoàn thành chặng tốc độ.

## Yêu cầu và lý do

Sau khi Codex loại toàn bộ tín hiệu tốc độ trong phép thử bảy tài khoản vì log chưa có cờ gián đoạn từng câu, Huy phản biện: “nếu chỉ vì việc có edge case thoát ra ngoài thì vẫn xử lí được mà, có thể đặt loại trừ”. Huy đồng thời yêu cầu đánh giá thêm khả năng cải thiện của trường hợp đã làm đúng81 câu.

Giữ nguyên tắc: không lấy khả năng có người thoát ứng dụng làm lý do chặn toàn bộ dữ liệu thời gian. Loại đúng phần có gián đoạn hoặc lỗi đo; giữ độ đúng khi còn hợp lệ. Đây không phải quyết định biến mọi nguồn thiếu thông tin thành timing đã xác minh.

## Chi tiết Codex đề xuất để đáp ứng

- Nếu có cờ/khoảng thời gian nền, ẩn, reload hoặc lỗi đồng hồ: loại timing những câu liên quan. Không tự trừ thời gian gián đoạn rồi coi số còn lại là thời gian nhẩm.
- Nếu chỉ biết ván có gián đoạn, chưa biết câu nào: loại phần timing chưa tách được; dữ liệu câu/ván khác vẫn được xét. Không coi chênh lệch cỡ đơn vị mili giây giữa hai phép đo là bằng chứng người chơi thoát ứng dụng.
- Với log cũ có ms, mã dạng/d và luật phù hợp, không có dấu hiệu lỗi/gián đoạn: cho phép phân tích và gợi ý từ thời gian game ghi nhận, kèm mức xác minh nguồn. Thiếu cờ từng câu không tự chặn mọi gợi ý; vẫn không gắn nhãn “đã xác minh liên tục” hoặc dùng để cấp mastery nếu chưa đạt hợp đồng xác nhận.
- Thiếu chính ms, budget/contract hoặc liên kết đúng câu thì không suy diễn thời gian. Không dùng không có thao tác làm dấu hiệu gián đoạn.

Những chi tiết này thuộc [spec §4.3–4.7](../product/blitz-practice-direction.md). Chưa có ngưỡng số học để nhận diện khoảng nền từ log tổng ván được Huy chốt; chưa thay schema hoặc backend.

## Phân biệt đề xuất mới

Rule phát hiện đã chốt vẫn là sai/bỏ trước, sau đó đúng tới NGU. Mốc60% là đích luyện từng câu. Ca không có sai/bỏ/NGU nhưng còn câu từ60% đến trước hết thanh làm lộ một khoảng trống: có thể còn dư địa tăng tốc dù chưa có trở ngại theo bộ chọn hiện tại.

Codex đề xuất nhánh **luyện nâng cao tự nguyện khi không có F/S**, ưu tiên phần đúng nhưng chưa đều dưới60%; không ép đủ hai hướng, không gọi là lỗi hoặc NGU. Đây là **Draft mới**, chưa thay mốc phát hiện S bằng60%, chưa áp Wilson của F sang tốc độ, chưa chốt thứ hạng/ngưỡng bằng chứng của nhánh này.

Nguồn: yêu cầu Huy trong chat cơ chế hiện tại ngày23/10/2026; phân tích chỉ đọc trên snapshot13:53:46 VN cùng ngày, sự kiện nhận gần nhất13:51:29. Dữ liệu từng tài khoản và script giữ riêng ngoài repo.

## Yêu cầu tiếp theo: đề xuất tổng quát ba tầng

Huy tiếp tục yêu cầu làm rõ cơ chế cho mọi dạng, gồm thứ tự sai/bỏ, đúng tới NGU và tối ưu nếu không có hai loại trước; không chỉ giải thích một ví dụ. Codex đã viết [bản đề xuất hoàn chỉnh](../product/blitz-three-tier-selection-proposal.md), giữ F đã chốt, đề xuất Wilson90% riêng cho S và một chỉ số ưu tiên O kết hợp lặp lại với phần thời lượng vượt đích. Gate hai câu của O, công thức S/O và không lấp O khi còn F/S đều là **đề xuất mới**, chưa phải quyết định production. Chi tiết chỉ có một nguồn tại bản đề xuất, không nhân lại thành policy trong record này.
