# UI/UX Luyện tự do — Nhẩm Nhanh

## 1. Mục đích và nguyên tắc

Luyện tự do dành cho người chơi chủ động chọn kỹ năng muốn cải thiện.

Người chơi tự chọn:

- Dạng toán.
- Mục đích: luyện cho đúng hoặc luyện cho nhanh.
- Chặng nội dung muốn tập, nếu chọn luyện cho đúng.

Không phân tích log cá nhân, không đo M, không hỏi hai câu thử để xếp trình độ, không tự quyết định điểm bắt đầu.

Benchmark tốc độ vẫn lấy từ dữ liệu tổng hợp đã có. “Không dùng log cá nhân” không có nghĩa là bỏ benchmark.

Tất cả chặng nội dung đều mở. Người chơi chọn chặng cao không tự được ghi nhận đã hoàn thành các chặng thấp.

## 2. Luồng tổng thể

**Home → Luyện tập → Luyện dạng khác → Chọn dạng → Chọn mục đích → Chuẩn bị luyện → Làm bài → Kết quả.**

“Luyện dạng khác” là lối vào luyện tự do bên cạnh những hướng được hệ thống gợi ý.

Không cần thêm màn nếu có thể đặt lựa chọn và nội dung chuẩn bị trong cùng một màn.

## 3. Chọn dạng

Hiển thị các dạng có nội dung luyện đã cấu hình, dùng tên người chơi hiểu được.

Ví dụ:

- Phần trăm.
- Cộng qua hàng trăm.
- Nhân 11.

Mỗi dạng có một phép tính minh họa. Không hiển thị mã kỹ thuật như P2, C8 hoặc các điều kiện sinh câu.

Ví dụ:

**Phần trăm**  
75% của 268 = ?

Không tự gắn nhãn “bạn yếu dạng này” hoặc “nên luyện trước” trong danh sách luyện tự do.

## 4. Chọn mục đích — phải thấy benchmark trước khi bắt đầu

Sau khi chọn dạng, hiển thị hai lựa chọn:

| Lựa chọn | Nội dung |
|---|---|
| **Luyện cho đúng** | Tập cách giải, không áp lực thời gian |
| **Luyện cho nhanh** | Hiển thị mốc giây và độ đúng cần đạt |

Không chọn sẵn dựa trên dữ liệu cá nhân.

Ví dụ với phần trăm:

**Luyện cho đúng**  
Tập từng phần, tự chọn chặng muốn luyện.

**Luyện cho nhanh**  
Trung bình **≤3,34 giây/câu**.  
Cần đúng ít nhất **11/12 câu**.  
*Mốc tham khảo.*

Các số phải đến từ cấu hình của đúng dạng và phạm vi luyện, không hardcode một benchmark cho toàn bộ tính năng.

## 5. Nhánh “Luyện cho đúng”

### Chọn chặng

Dùng các chặng đã biên soạn trong thư viện path. Mọi chặng đều chọn được, không có khóa tiên quyết trong luồng tự do.

Ví dụ phần trăm:

- 25% thuận tính.
- 25% với các số còn lại.
- 75% thuận tính.
- 75% với các số còn lại.
- 20% số tận cùng 0.
- 20% số tận cùng 5.
- Trộn các tỷ lệ.

Mỗi thẻ chặng hiển thị:

- Tên chặng.
- Một câu minh họa.
- Nội dung hoặc số kiểu cần làm được.
- Trạng thái đã hoàn thành nếu người chơi từng hoàn thành chặng trong luyện tự do.

Không yêu cầu hoàn thành tất cả chặng mới được luyện chặng mong muốn.

### Chuẩn bị luyện

Ví dụ:

**75% với các số còn lại**

75% của 268 = ?

**Cách làm:** Tìm 25% trước, rồi nhân kết quả với 3.

**Mục tiêu:** Tự làm được 6 kiểu câu.

**Bắt đầu luyện**

Cách tiếp cận phải xuất hiện trước khi bắt đầu, trình bày ngắn. Phần giải thích chi tiết có thể mở thêm.

### Trong chặng

- Trải nghiệm nhập đáp án sát màn chơi bình thường.
- Không hiển thị đồng hồ đếm ngược hoặc yêu cầu tốc độ.
- Progress là **số kiểu đã làm được / tổng kiểu của chặng**.
- Một câu mới tự làm đúng, không hỗ trợ → hoàn thành một kiểu.
- Sai → giải thích tại chỗ rồi đưa câu mới cùng kiểu.
- Giữ nguyên các kiểu đã hoàn thành.
- Không tăng tổng số kiểu hoặc thêm câu trả nợ.

Ví dụ: “Đã làm được 3/6 kiểu câu”.

Không ghi “còn đúng 3 câu nữa sẽ xong” vì người chơi vẫn có thể trả lời sai ở các lần thử tiếp theo.

### Hoàn thành

Đủ các mốc thì báo **“Hoàn thành chặng”**.

Chặng trộn dùng cấu hình riêng đã chốt. Với phần trăm, bài trộn là 12 câu, đúng ít nhất 11 câu.

## 6. Nhánh “Luyện cho nhanh”

### Đích tốc độ

Bản đầu dùng benchmark sẵn có làm đích cố định cho từng dạng/phạm vi.

Không có:

- M cá nhân.
- Chặng tốc độ được tính từ M.
- Các mức 7 hoặc 5 giây tự đặt thêm.
- Bài kiểm tra đầu vào.

Các snapshot đang có để minh họa UI:

| Dạng | Mốc tốc độ | Bộ câu |
|---|---:|---|
| Phần trăm P2 | ≤3,34 giây/câu | 12 câu, đúng ít nhất 11 |
| Cộng qua hàng trăm C8 | ≤3,67 giây/câu | 8 câu, đúng ít nhất 7 |

Hai benchmark này hiện là tham chiếu tạm thời từ Nước Rút tương ứng. Không áp chúng cho mọi bậc, chế độ hoặc phạm vi câu.

Để dùng benchmark toàn dạng, lượt luyện nhanh phải dùng bộ toàn dạng có cơ cấu phù hợp. Không áp benchmark bộ trộn phần trăm cho riêng chặng 25% thuận tính.

### Chuẩn bị luyện

Ví dụ:

**Phần trăm · Luyện cho nhanh**

12 câu, trộn 25% · 75% · 20%.

**Đúng ít nhất 11/12 câu.**  
**Trung bình không quá 3,34 giây/câu.**

*Mốc tham khảo.*

**Bắt đầu luyện**

Có lựa chọn xem cách làm. Không bắt hoàn thành nhánh luyện cho đúng trước.

### Trong lượt luyện

- Làm cả câu, không cho sẵn kết quả trung gian.
- Hiển thị tiến độ câu, ví dụ **Câu 4/12**.
- Hiển thị mục tiêu tốc độ đang luyện.
- Mốc giây là mục tiêu trung bình, không phải thời hạn từng câu.
- Câu chậm vẫn được trả lời và vẫn tính vào kết quả.
- Thời gian phản hồi, lời giải và chuyển câu không tính vào thời gian giải.
- Câu có trợ giúp trước trả lời không được tính là tự làm đúng.
- Giữ nguyên kết quả bộ chính; câu sửa không thay điểm.

### Điều kiện đạt

Phải đồng thời đạt:

1. Ngưỡng độ đúng của bộ.
2. Trung bình thời gian tất cả câu đúng trong bộ không vượt benchmark.
3. Timing hợp lệ và tương thích với cấu hình benchmark.

Không loại câu đúng chậm để kéo trung bình. Không ghép các câu đúng từ nhiều bộ.

Lượt luyện chính là lượt xác nhận. Không cần bài thi bổ sung hoặc hai bộ đạt liên tiếp.

## 7. Hướng dẫn và phản hồi sau câu

### Câu tự làm đúng

Phản hồi ngắn như “Chuẩn rồi!” rồi tự chuyển câu tiếp theo. Không bắt bấm Tiếp tục sau mỗi câu.

### Câu tự làm sai

Hiển thị đáp án và cách giải ngắn, cụ thể. Không suy đoán chắc chắn nguyên nhân nhận thức từ đáp án cuối.

Tự chuyển sau 5 giây; có điều khiển tiếp tục hoặc dừng để đọc.

### Chuỗi hướng dẫn từng phần

Ví dụ 75% của 268:

1. Tính 25% của 268.
2. Đúng 67 → chuyển ngay sang nhân 67 với 3, giữ 67 hiển thị.
3. Sai → giúp tính lại tại bước đó.

Các câu hướng dẫn không tính mốc đúng độc lập hoặc benchmark. Chúng phục vụ học, không làm đẹp điểm bộ chính.

## 8. Màn kết quả

### Luyện cho đúng

**Hoàn thành chặng!**  
Bạn đã tự làm được 6/6 kiểu câu.

### Luyện cho nhanh — đạt

**Đạt mốc tốc độ!**  
11/12 câu đúng.  
Trung bình 3,20 giây/câu.  
Mục tiêu ≤3,34 giây/câu.

### Đủ đúng nhưng còn chậm

**Bạn đã làm đúng 12/12 câu.**  
Trung bình 3,80 giây/câu.  
Mục tiêu ≤3,34 giây/câu.

### Nhanh nhưng thiếu đúng

**10/12 câu đúng.**  
Cần ít nhất 11/12 để đạt mốc.  
Hiển thị thời gian thực tế, nhưng không báo đạt tốc độ.

Các lựa chọn sau lượt:

- **Luyện lại.**
- **Chọn chặng khác / Chọn dạng khác.**
- **Về chơi.**

Không xóa thành tích đã đạt vì lượt sau kém hơn. Người chơi có thể rời chặng bất cứ lúc nào; chặng chưa đạt vẫn ghi chưa đạt.

## 9. Progress và trạng thái cần phân biệt

- **Chặng học:** số kiểu đã làm được.
- **Bộ luyện nhanh hoặc bài trộn:** số câu đã làm trong bộ.
- **Kết quả:** bộ đó có đạt điều kiện hay chưa.

Không dùng chung một thanh tiến độ khiến người chơi hiểu số câu đã trả lời là số kỹ năng đã thành thạo.

Nếu timing gián đoạn hoặc thiếu, báo chưa xác nhận tốc độ; không tự ghi thành trả lời toán sai.

Nếu dạng chưa có benchmark hoặc bộ xác nhận tốc độ phù hợp, không tự tạo ngưỡng để dựng trạng thái “đạt chuẩn”. Cần đánh dấu phần cấu hình còn thiếu khi bàn giao triển khai.

## 10. Yêu cầu visual và nguồn nội dung

Giữ thiết kế web hiện có: SF Pro đúng font, navy, nền ô ly xanh nhạt, vàng ấm cho hành động chính, viền và bóng tiết chế. Desktop và mobile đều sát trải nghiệm chơi hiện tại.

Mỗi màn ưu tiên làm rõ: **đang luyện gì, cần đạt gì, bấm đâu để bắt đầu hoặc tiếp tục**. Chi tiết giải thích đặt sau hành động xem thêm.

Nguồn nội dung path:
`/Users/danghuy/Documents/Codex/2026-10-20/nham-practice-design/outputs/sprint-practice-question-generation-spec-2026-10-21.md`

Nguồn P2:
`/Users/danghuy/Documents/Codex/2026-10-20/nham-practice-design/outputs/percentage-practice-path-spec-2026-10-21.md`

Lưu ý: phần luyện tự do trong bản bàn giao này cập nhật quyết định mới nhất — tự chọn chặng, không dùng log cá nhân hoặc cặp thử để chọn điểm vào. Các rule đó vẫn thuộc luồng luyện được gợi ý, không đưa sang luyện tự do.