# 83. Bình phương lớn trừ một tích

**Draft — chờ Huy review** · `T1-square-product` · nguồn T1.

## Người chơi thấy đầu tiên

**34² − 12 × 13 = 1000**

Tính bình phương và tích ở hai cột.34² dùng mốc 30; 12 × 13 tách 13 thành 10+3. Lấy hiệu ở cuối.

Minh họa dự kiến (chưa render): Bên trái hình vuông 34 tách 30+4; bên phải hình chữ nhật 12 × 13 tách 10+3; 2 thẻ kết quả 1156 và 156.

## Hướng dẫn từng bước

### 1. Hai dải của bình phương

**60 × 4 = 240**

34=30+4; hai dải 30 × 4 có tổng 240.

Nếu sai: Không quên hai dải hoặc dùng chỉ 30 × 4.

### 2. Cộng ô vuông lớn và ô góc

**900 + 240 + 16 = 1156**

30²=900, 4²=16; gộp đủ bốn miền.

Nếu sai: Không bỏ ô góc 16.

### 3. Nhân phần chục

**12 × 10 = 120**

Tách 13=10+3.

Nếu sai: 120 chưa phải tích 12 × 13.

### 4. Nhân phần đơn vị

**12 × 3 = 36**

Còn 3 nhóm 12.

Nếu sai: Không cộng 3 vào tích 120.

Tách tiếp nếu phép con còn khó: 10 × 3 = 30; 2 × 3 = 6; 30 + 6 = 36.

### 5. Gộp tích

**120 + 36 = 156**

12 × 13=156.

Nếu sai: Giữ 156 để trừ khỏi bình phương.

### 6. Lấy hiệu

**1156 − 156 = 1000**

Hai tác vụ lớn đều đã xong.

Nếu sai: Không trừ 12 hoặc 13 riêng.

## Từ học sang luyện

Nội dung bước đề xuất để review; một dòng giải thích/kiểm tra không tự trở thành gate bắt buộc.

1. Hai dải của bình phương: 60 × 4 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
2. Cộng ô vuông lớn và ô góc: 900 + 240 + 16 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
3. Nhân phần chục: 12 × 10 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
4. Nhân phần đơn vị: 12 × 3 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
5. Gộp tích: 120 + 36 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
6. Lấy hiệu: 1156 − 156 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
7. Làm thẳng cả phép tính: 34² − 12 × 13 — 20 câu / đạt 18 câu đúng và kịp mốc. Không gộp nhánh khác để lấp kho; bước con mới chưa đủ kho phải được review riêng.

Câu thử lại: **35² − 14 × 12 = 1057**.

Nền hỗ trợ: Có thể mở ngay phần hướng dẫn; kiến thức nền được gợi ý khi cần, không khóa bằng log cá nhân.

Phạm vi/biến thể: Bình phương 31–50; thừa số 12–29 và 11–29; không giả định bình phương lớn là fact đã thuộc sẵn.

## Sinh câu và benchmark

Giữ generator gốc của các mã nguồn; lọc theo method và miền ở mapping.json. Không sinh thêm miền số chỉ để đủ câu.

Dùng cùng một câu đích cho ví dụ và các bước cấu thành. Sinh câu đích mới trước rồi tính các bước bằng đúng phương pháp đã duyệt.

Bài làm thẳng: lấy đúng một dạng/mức, xáo thứ tự, ưu tiên chưa gặp/gặp lâu. Không chặn luyện lại; không dùng đảo đề để giả tăng số fact.

Kho con ít: vẫn dạy và cho thử có hỗ trợ; chưa tự biến thành bài20câu bằng cách kéo nội dung khác vào.

Câu được giúp hoặc đã thấy đáp án chỉ tính lượt học; không cấp đạt độc lập. Bài ngắn hữu hạn cần hợp đồng phủ/exposure mới trước khi implement.

Giữ hợp đồng hiện tại cho bài làm thẳng: 20 câu / đạt 18 câu đúng và kịp mốc. Không gộp nhánh khác để lấp kho; bước con mới chưa đủ kho phải được review riêng.

Mốc làm thẳng hiện có: 18.72–18.72 giây, theo nguồn. Từng câu làm thẳng: 60% × max(3000, round(2600 × d)) ms; lấy d của đúng nguồn và tác vụ. Giữ nguồn d khi miền mới đi qua nhiều nguồn.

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
