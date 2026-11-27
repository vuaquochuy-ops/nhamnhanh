# Cháy Não: chọn ngưỡng nhu cầu0,05 và cho phép gợi ý sớm

**Cập nhật26/10:** Công thức T/max(A,T) đã được Huy duyệt bổ sung làm policy V1, không còn chờ chốt; [quyết định mới](2026-10-26-practice-policy-v1.md). Code local83bdd5e, chưa push/deploy. Phần dưới giữ lịch sử/phạm vi tại thời điểm quyết định cũ.

Ngày23/10/2026. Trạng thái: **Đã chốt lựa chọn sản phẩm theo xác nhận Huy; chưa code/deploy**. Phạm vi: điều kiện đủ tư cách cạnh tranh tối đa hai hướng gợi ý luyện Cháy Não, không áp sang Nước Rút, Leo Tháp hoặc luyện tự do.

## Quyết định

Huy xác nhận “ok tôi thấy hợp lý” ngay sau đề xuất: cho phép gợi ý sớm như cột0,05; lỗi hiếm được theo dõi; khi chỉ có một quan sát phải nói rõ tín hiệu sớm. Dùng **τ=0,05** làm ngưỡng nhu cầu được chọn cho cơ chế đang hoàn thiện.

- Điểm nhu cầu **≥0,05**: đủ tư cách cạnh tranh trong danh sách tối đa hai dạng; không tự có thẻ nếu có hai dạng ưu tiên cao hơn.
- Điểm dưới0,05: giữ quan sát và theo dõi, không cố điền thẻ cho đủ hai.
-0,05 là ngưỡng điểm nội bộ sau điều chỉnh bằng chứng, **không phải tỷ lệ lỗi thô5%**, xác suất người chơi yếu hoặc ngưỡng pass luyện.
- Lỗi hiếm như sai1/100 hoặc1/10 không tự chiếm ưu tiên. Không dùng bất kỳ một lỗi/NGU nào làm cổng khóa mọi nhu cầu tăng tốc khác.
- Mẫu1/1 không bị cấm tuyệt đối: có thể cạnh tranh như tín hiệu sớm, phải nói “Bạn vừa vướng một câu dạng này”, không gọi “hay sai” hoặc chắc chắn yếu.
- Gợi ý là tự nguyện; người chơi vẫn chọn được bài khác. Không có rào buộc phải chơi đủ năm ván hoặc lỗi phải trải qua hai ván.

## Các ví dụ Huy được trình bày trước khi đồng ý

Giả sử các câu khác đều đúng và nhanh; điểm độ đúng dùng Wilson hai phía90% đã chốt:

| Sai/bỏ / gặp | Điểm xấp xỉ | Với ngưỡng0,05 |
|---|---:|---|
|1/100 |0,00223 | Theo dõi |
|1/10 |0,02263 | Theo dõi |
|3/30 |0,04068 | Theo dõi |
|1/4 |0,05791 | Có thể cạnh tranh gợi ý |
|2/10 |0,06856 | Có thể cạnh tranh gợi ý |
|2/5 |0,14271 | Có thể cạnh tranh gợi ý |
|4/4 |0,59652 | Có thể cạnh tranh gợi ý |
|1/1 |0,26987 | Có thể cạnh tranh, nhãn tín hiệu sớm |

Đây là minh họa số học, không phải phân tích snapshot mới hoặc tỷ lệ gợi ý đúng thực tế. Lựa chọn0,05 là quyết định sản phẩm chấp nhận mời luyện sớm, chưa chứng minh mức tối ưu thực nghiệm.

## Phạm vi xác nhận và phần còn mở

Đã chốt lựa chọn0,05 và cách diễn giải mẫu ít. Không tiếp tục ghiτ chưa được duyệt hoặc yêu cầu Huy quyết lại0,05/0,10/0,125.

Không suy xác nhận ngắn này thành duyệt mọi công thức kỹ thuật của bộ chọn: chỉ số tốc độ dạng diện tích, cách so A/T và bộ pass tốc độ toàn dạng vẫn cần hoàn thiện ở nguồn chuyên đề.0,10/0,125/0,15 là cấu hình đối chiếu lịch sử, không tự thay ngưỡng đã chọn. Không có lệnh sửa game, ghi gợi ý về tài khoản, commit/push hoặc deploy trong lượt xác nhận này.

Nguồn chi tiết: [cơ chế nhu cầu §5–8](../product/blitz-balanced-selection-proposal.md); [audit trước quyết định](../../outputs/blitz-balanced-audit-2026-10-23/README.md). Quyết định này ưu tiên hơn các trạng tháiτ chưa chốt trong audit và draft lịch sử.
