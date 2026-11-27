# 37. Chia từng phần, thương 31–79

**Draft — chờ Huy review** · `D4a` · nguồn D4a.

## Người chơi thấy đầu tiên

**276 ÷ 6 = 46**

Không cần đoán ngay 46. Tìm một số nhóm tròn dễ nhân mà chưa vượt 276; chia tiếp phần còn lại rồi cộng số nhóm.

Minh họa dự kiến (chưa render): Một thanh tổng chia thành phần đã chia 240 và phần còn lại 36; mỗi phần ghi cùng kích thước nhóm 6.

## Hướng dẫn từng bước

### 1. Chọn phần thương tròn

**6 × 40 = 240**

Thử 40 nhóm được 240, chưa vượt 276; thử 50 nhóm sẽ được 300, vượt 276. Vì vậy lấy 40 làm phần đầu.

Nếu sai: Mốc phải được tìm bằng so sánh bội ở hai phía, không đoán từ đáp án đã biết.

### 2. Tìm phần chưa chia

**276 − 240 = 36**

Giữ phần đã chia; tính số lượng còn lại.

Nếu sai: Trừ phần đã chia là 240, không trừ số nhóm 40.

### 3. Chia phần còn lại

**36 ÷ 6 = 6**

Tìm số nhóm trong bảng 6: 6 × 6=36. Có thể bắt đầu từ 5 nhóm rồi thêm/bớt từng nhóm.

Nếu sai: Giữ cùng số chia cho cả hai phần, không chia cho phần thương.

### 4. Ghép thương

**40 + 6 = 46**

Hai phần đều là số nhóm nên cộng lại.

Nếu sai: Cộng số nhóm; không ghép chữ số thành chuỗi hoặc cộng số bị chia.

## Từ học sang luyện

Nội dung bước đề xuất để review; một dòng giải thích/kiểm tra không tự trở thành gate bắt buộc.

1. Chọn phần thương tròn: 6 × 40 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
2. Tìm phần chưa chia: 276 − 240 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
3. Chia phần còn lại: 36 ÷ 6 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
4. Ghép thương: 40 + 6 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
5. Làm thẳng cả phép tính: 276 ÷ 6 — 20 câu / đạt 18 câu đúng và kịp mốc. Không gộp nhánh khác để lấp kho; bước con mới chưa đủ kho phải được review riêng.

Câu thử lại: **282 ÷ 6 = 47**.

Nền hỗ trợ: Bảng nhân và chia; tích với 10/100. Cho bảng bội gợi ý ở lượt học, bỏ bảng ở bài đo.

Phạm vi/biến thể: Đổi số chia; thương tròn, thương lẻ; với thương 3 chữ số chọn phần trăm rồi phần chục. Không lộ thương cuối ở bước chọn mốc.

## Sinh câu và benchmark

Giữ generator gốc của các mã nguồn; lọc theo method và miền ở mapping.json. Không sinh thêm miền số chỉ để đủ câu.

Dùng cùng một câu đích cho ví dụ và các bước cấu thành. Sinh câu đích mới trước rồi tính các bước bằng đúng phương pháp đã duyệt.

Bài làm thẳng: lấy đúng một dạng/mức, xáo thứ tự, ưu tiên chưa gặp/gặp lâu. Không chặn luyện lại; không dùng đảo đề để giả tăng số fact.

Kho con ít: vẫn dạy và cho thử có hỗ trợ; chưa tự biến thành bài20câu bằng cách kéo nội dung khác vào.

Câu được giúp hoặc đã thấy đáp án chỉ tính lượt học; không cấp đạt độc lập. Bài ngắn hữu hạn cần hợp đồng phủ/exposure mới trước khi implement.

Giữ hợp đồng hiện tại cho bài làm thẳng: 20 câu / đạt 18 câu đúng và kịp mốc. Không gộp nhánh khác để lấp kho; bước con mới chưa đủ kho phải được review riêng.

Mốc làm thẳng hiện có: 7.02–7.02 giây, theo nguồn. Từng câu làm thẳng: 60% × max(3000, round(2600 × d)) ms; lấy d của đúng nguồn và tác vụ. Giữ nguồn d khi miền mới đi qua nhiều nguồn.

Bước giải thích/kiểm tra không có gate thời gian. Bài chấm thao tác mới cần cấu hình lại atom/weight theo phương pháp được duyệt; chưa gán giây mới trong bản nội dung này.

## Xử lý lỗi

Giữ nguyên câu và câu trả lời vừa nhập; hiện đáp án đúng, chỉ rõ bước có thể kiểm tra. Không khẳng định người chơi có một lỗi tư duy cụ thể chỉ từ đáp án.

Mở một gợi ý trước; có thể xem đủ các bước. Khi cần tích con hoặc căn còn khó, mở hướng dẫn con tại chỗ.

Cho nhập sửa không chạy giờ; sau khi hiểu, chuyển câu khác cùng kiểu. Câu đã lộ lời giải không trở thành câu đạt độc lập.

Nếu đúng nhưng chậm: công nhận phần đúng, ghi rõ chưa kịp mốc, không gọi là sai toán.

Hết thời gian: hiện riêng trạng thái hết giờ, sau đó vẫn mở cách làm; không đoán nguyên nhân.

## Huy review

- [ ] Dạng và phạm vi đúng
- [ ] Cách giải thích dễ hiểu
- [ ] Các bước có mục đích rõ
- [ ] Ví dụ/sai/thử lại đủ
- [ ] Chia bài/N/ngưỡng được duyệt riêng

Góp ý: …
