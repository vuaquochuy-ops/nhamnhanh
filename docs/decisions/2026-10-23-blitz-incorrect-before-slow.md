# Cháy Não: ưu tiên sai/bỏ trước đúng nhưng tới NGU

**Cập nhật sau quyết định lịch sử:** Huy ngày23/10 phản biện ưu tiên loại tuyệt đối khi chỉ có lỗi/NGU hiếm trên nhiều câu làm tốt, yêu cầu phân phối hợp lý giữa các hướng. Nguyên tắc cứng trong record này đã được **mở lại**, không tiếp tục dùng để khóa tối ưu. Xem [yêu cầu mới](2026-10-23-blitz-reopen-priority-gates.md). Chưa có tham số thay thế được duyệt.

Ngày: 23/10/2026. Trạng thái: **Đã chốt nguyên tắc thứ tự theo yêu cầu Huy trong chat hiện tại**. Phạm vi: bộ chọn tối đa hai dạng cần luyện Cháy Não.

## Quyết định và lý do

Xét các dạng có bằng chứng sai hoặc chủ động bỏ qua trước; sau đó mới xét dạng chỉ có bằng chứng làm đúng nhưng chạm/vượt mốc NGU. Trong mỗi loại, xét mức lặp lại rồi số ván có vấn đề. Quyết định này thay draft cũ xếp mức lặp lại và số ván trước, chỉ dùng sai/bỏ để phá hòa.

Huy muốn ưu tiên vấn đề người chơi cảm nhận rõ và dễ đồng tình với hướng luyện. Vì vậy một lỗi mới, hợp lệ vẫn có thể đứng trước một dạng đúng quá lâu ở nhiều ván; câu chữ phải nói rõ đây là tín hiệu sớm, không gọi là hay sai.

Một dạng có cả hai loại chỉ chiếm một vị trí. Khi xếp vào loại sai/bỏ, dùng bằng chứng sai/bỏ để xét mức lặp lại và số ván; số ván chậm được giữ riêng để giải thích và luyện tiếp, không làm lỗi sai có vẻ lặp lại nhiều hơn.

## Giới hạn và phần còn đề xuất

Nguyên tắc ưu tiên loại vấn đề và xét lặp lại trong từng loại đã chốt. Cửa sổ bảy ngày, 5→10 ván, ngưỡng hai ván, phá hòa độ mới và các quy ước kỹ thuật vẫn là cấu hình draft. Cách lỗi chỉ có trong lịch sử cạnh tranh với vấn đề hiện tại, điều kiện mở H sau khi đổi ưu tiên, và ngăn gợi ý lỗi cũ ngay sau khi đã luyện đạt cần được review riêng; không coi các ngoại lệ mới là quyết định Huy.

Nguồn: yêu cầu trực tiếp của Huy ngày 23/10/2026: ưu tiên sai/bỏ trước rồi mới đúng tới NGU; trong từng nhóm xét lặp lại và số ván. Chi tiết, hệ quả và edge case nằm ở [spec Cháy Não](../product/blitz-practice-direction.md).

Cập nhật tiếp theo cùng ngày: nguyên tắc xem số cơ hội và mốc đánh giá từ ván mới sau luyện đạt đã được Huy làm rõ tại [quyết định tiếp theo](2026-10-23-blitz-evidence-after-training.md). Phần ngăn gợi ý lại lỗi trước luyện không còn là câu hỏi sản phẩm chưa chốt; schema/triển khai vẫn chưa thực hiện. Năm ván gần nhất là cửa sổ chính, nhánh H và ứng viên chỉ có trong lịch sử vẫn Draft.
