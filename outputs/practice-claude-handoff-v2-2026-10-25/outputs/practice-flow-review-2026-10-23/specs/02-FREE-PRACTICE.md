# Luyện tự do — cơ chế và UI đã chốt

## 1. Hợp đồng với người chơi

Bạn chọn dạng và mục đích luyện, biết trước điều kiện hoàn thành, tự chọn chặng. Không test/xếp trình độ hoặc tự thay đường dựa trên log. Nội dung và điều kiện pass được cấu hình theo dạng, không dựng riêng engine UI cho 29 dạng.

Flow: **Home → Luyện tập → Luyện dạng khác → Chọn dạng → Chọn mục đích → Chuẩn bị → Làm bài → Kết quả.**

Có thể gộp chọn mục đích/chặng/chuẩn bị trong cùng màn theo thiết kế đã duyệt; không thêm màn chỉ vì sơ đồ có nhiều nhãn.

## 2. Chọn dạng và mục đích

Danh mục dùng tên dễ hiểu và câu ví dụ nổi bật, không lộ mã P2/C8 hoặc typeId. Không tự gắn nhãn người chơi yếu một dạng trong catalog tự do.

Hai lựa chọn, không chọn sẵn theo dữ liệu cá nhân:

| Mục đích | Nội dung hiển thị |
|---|---|
| Luyện cho đúng | Tập cách giải, không áp lực thời gian; tự chọn chặng |
| Luyện cho nhanh | Mốc giây trung bình + số câu/độ đúng cần đạt, trước khi bấm bắt đầu |

Ví dụ P2: “Trung bình ≤3,34 giây/câu · Cần đúng ít nhất 11/12 câu · Mốc tham khảo”. Số lấy từ config tương thích, không hardcode toàn app.

## 3. Luyện cho đúng: tự chọn chặng nhưng có điều kiện qua

Tất cả chặng mở, không prerequisite lock. Chọn chặng không tạo completion hoặc skip thành tích các chặng trước.

Ví dụ P2: S1 25% thuận tính; S2 25% các số còn lại; S3 75% thuận tính; S4 75% các số còn lại; S5 20% tận cùng 0; S6 20% tận cùng 5; S7 bài trộn. Các mã chỉ để engine/biên soạn, UI dùng tên.

Trước chặng hiển thị:
- Tên và câu ví dụ.
- Cách giải ngắn, có xem chi tiết.
- Điều kiện qua chặng cụ thể: “Tự làm đúng 6/6 kiểu câu. Mỗi kiểu cần một câu mới, không gợi ý.”
- CTA bắt đầu.

Rule trong S1–S6 và chặng kiểu distinct_types:
- Danh sách requiredTypeIds khóa trước.
- Một câu mới tự làm đúng ngay lần đầu, không hỗ trợ → hoàn thành đúng một kiểu.
- Nhiều câu đúng cùng kiểu không thay thế kiểu khác.
- Sai/bỏ/trợ giúp → chưa hoàn thành kiểu, giải thích rồi đề mới cùng kiểu, giữ các kiểu đã đạt.
- Không tăng tổng, trả nợ, trừ thành tích hoặc yêu cầu chuỗi đúng.
- Câu hướng dẫn có trung gian không tính độc lập. Sau hướng dẫn phải có câu mới tự làm cho kiểu còn thiếu.
- Đủ kiểu → qua chặng ngay. Chính các câu tự làm là kiểm tra, không thi lại sau khi đã đủ chuẩn.

Progress kiểu 3/6 với số/dấu tick, không gọi đó là ba kỹ năng đã master vĩnh viễn. Tổng lần thử có thể nhiều hơn số kiểu.

Chặng fixed_batch như P2 S7 giữ hợp đồng riêng: 12 câu, ≥11 đúng. Không dùng tích lũy distinct_types thay bộ trộn, không ghép các câu nhiều lượt.

## 4. Luyện nhanh: một đích từ benchmark

Không có M hoặc các cấp 7/5 giây tự đặt. Người chơi vào bộ toàn dạng, biết benchmark trước khi bắt đầu. Không yêu cầu qua luyện đúng trước.

| Dạng | Đích snapshot tạm thời | Bộ |
|---|---|---|
| P2 | T=3,34 giây/câu | 12 câu, ≥11 đúng, cơ cấu S7/S8 |
| C8 | T khoảng 3,67 giây/câu | 8 câu, ≥7 đúng, A1:A2:B1:B2=1:2:1:4 |

Mỗi config cần benchmarkId/version/scope, B thô và T thực thi, provisional, blueprint, timing context. Không áp đích này cho mọi bậc/mode hoặc chặng nhỏ hơn. Lấy config đã xác minh trước khi triển khai, không gọi snapshot là dữ liệu mới.

Chuẩn bị P2: “12 câu, trộn 25% · 75% · 20%. Đúng ít nhất 11/12. Trung bình ≤3,34 giây/câu. Mốc tham khảo.” Có xem cách làm, không phải bài đầu vào.

Khi luyện:
- Hỏi cả câu, không cho sẵn kết quả trung gian.
- Khóa cả blueprint, ngưỡng và đích trước lượt. Sinh câu mới hợp lệ, trộn theo config.
- HUD phân biệt câu hiện tại/total, số đúng và mục tiêu mean. Thời gian câu hiện tại không phải kết quả mean bộ.
- Câu vượt T vẫn trả lời được. T không phải deadline từng câu.
- Tính elapsed từ câu sẵn sàng tương tác đến submit; không cộng feedback/hướng dẫn/chuyển câu. Cần định nghĩa timing tương thích ở engine.
- Trợ giúp trước trả lời không tính đúng độc lập; câu sửa không thay điểm bộ.

Đạt khi cùng một bộ đầy đủ: correctCount≥minCorrect, mean tất cả câu đúng≤T, timing đủ hợp lệ. Giữ dữ liệu câu chậm, không lọc để pass. Không có bài xác nhận thứ hai hoặc điều kiện hai bộ liên tiếp.

Thiếu benchmark hoặc bộ phù hợp: trạng thái chưa có mốc tốc độ, không bịa ngưỡng/cấp thành tích. Có lối chọn luyện đúng. Kiểm tra nguồn khác trước khi kết luận 27 dạng chắc chắn chưa có trên backend.

## 5. Feedback và hướng dẫn

- Đúng: khen ngắn rồi tự chuyển. Thiết kế hiện hành dùng khoảng 0,75 giây; đây là thời lượng chuyển UI, không ngưỡng học tập.
- Sai: đáp án/cách làm ngắn và đúng câu, tự chuyển sau 5 giây; có dừng đọc và tiếp tục. Không suy nguyên nhân nhận thức chưa kiểm tra.
- Chuỗi hướng dẫn 75% của 268: hỏi 25%=67, đúng chuyển sang 67×3, giữ 67; sai tính lại tại bước. Không auto rời bài toán giữa chuỗi hướng dẫn chưa xong.
- Hướng dẫn trước lượt không tự đánh dấu câu tương lai chưa tạo là assisted. Xem lời giải đúng câu đang làm thì đánh dấu câu đó assisted.
- Đóng/mở trợ giúp phải quay lại đúng context, không sinh câu mới để làm mất dấu assisted hoặc cấp tín chỉ.
- Pause/resume không reset progress; nếu timing không còn đủ tin cậy thì giữ trạng thái chưa xác nhận tốc độ.

## 6. Kết quả và lịch sử

Các trạng thái:
- Chặng distinct_types hoàn thành: đủ requiredTypeIds.
- Bộ trộn pass/fail: đủ bộ và ngưỡng đúng tương ứng.
- Speed pass: đủ đúng/nhanh/timing.
- Đủ đúng nhưng chậm: ghi mean thực tế và T, chưa đạt tốc độ.
- Thiếu đúng: ghi correctCount/minCorrect; không cho đạt vì mean thấp.
- Timing invalid: chưa xác nhận tốc độ, không đổi thành lỗi toán.
- Rời chặng/chưa xong: lưu tiến độ hợp lệ; không giả hoàn thành.

Luyện lại, chọn chặng/dạng khác, về chơi là các hành động phù hợp. Lượt sau kém hơn không xóa thành tích cũ. Dấu hoàn thành chỉ xuất hiện sau kết quả đủ điều kiện được lưu, có trạng thái đang lưu/lỗi lưu rõ ràng.

## 7. Câu mới và kho hữu hạn

Dùng config nội dung nguồn, không học thuộc một danh sách ví dụ cố định trên ảnh. Khử trùng đề thực chất; đảo hai số cộng/nhân không thành câu mới.

Đề đã lộ/sửa cùng đề không là quan sát độc lập mới. Hết pool giữ chưa xong, cho học/nghỉ; không lặp giả để pass. Rule hiện hành cho ôn lại sau ít nhất 24 giờ cập nhật bằng chứng đề, không nhân thành nhiều quan sát độc lập. Cần UI hết câu và khả năng tiếp tục đã định nghĩa.

## 8. Dữ liệu và cấu trúc triển khai

Một flow chung nhận catalog/skill/stage/config. Tách distinct_types, mixed fixed_batch, speed fixed_batch; dùng chung question/input/feedback/help/result components.

Engine quyết định credit/outcome, UI render. Không cộng số tick theo số lần click. Store session/source=free_practice/configVersion/question exposure/assistance/firstAttempt/timing/progress/result và state resume; ngăn gửi lặp cộng trùng.

Không kéo log cá nhân từ lịch sử game để điều phối free mode. Lịch sử hoàn thành của chính luyện tự do được dùng để hiển thị/lưu tiến độ, không khóa chặng khác.
