# 60. Bình phương 51–99

**Draft — chờ Huy review** · `S9-square` · nguồn S9.

## Người chơi thấy đầu tiên

**63² = 3969**

Vẽ hình vuông cạnh 63. Tách mỗi cạnh thành 60+3; tổng diện tích gồm một ô lớn, hai dải bên cạnh và một ô vuông nhỏ. Không chỉ nhớ một công thức dài ký hiệu.

Minh họa dự kiến (chưa render): Hình vuông chia 4 miền: 60 × 60, 60 × 3, 3 × 60, 3 × 3. Tô màu vàng hai dải, xanh ô góc; nhãn trùng các bước.

## Hướng dẫn từng bước

### 1. Tìm phần hơn mốc

**63 − 60 = 3**

Cạnh 63 gồm đoạn 60 và đoạn 3.

Nếu sai: Độ chênh chưa phải diện tích; không chỉ cộng 3 vào bình phương mốc.

### 2. Tính hai dải cạnh

**120 × 3 = 360**

Mỗi dải là 60 × 3; có 2 dải, nên 180+180=360.

Nếu sai: Phải có 2 dải; chỉ lấy 180 sẽ thiếu một phần.

Tách tiếp nếu phép con còn khó: 100 × 3 = 300; 20 × 3 = 60; 300 + 60 = 360.

### 3. Tính ô vuông góc

**3 × 3 = 9**

Góc còn lại có cả hai cạnh bằng độ chênh. Dùng bảng bình phương 3–12 hoặc lưới nhỏ để tính.

Nếu sai: Không bỏ ô góc; cũng không dùng 2 ×độ chênh thay cho độ chênh × chính nó.

### 4. Gộp mốc và hai dải

**3600 + 360 = 3960**

Mốc 60²=3600; giữ kết quả này để thêm ô góc.

Nếu sai: Bình phương mốc chỉ là phần lớn, chưa đủ toàn bộ hình.

### 5. Thêm ô góc

**3960 + 9 = 3969**

Bốn phần đã lấy mỗi phần đúng một lần.

Nếu sai: Kiểm tra đủ một ô lớn, hai dải, một ô góc.

## Từ học sang luyện

Nội dung bước đề xuất để review; một dòng giải thích/kiểm tra không tự trở thành gate bắt buộc.

1. Tìm phần hơn mốc: 63 − 60 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
2. Tính hai dải cạnh: 120 × 3 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
3. Tính ô vuông góc: 3 × 3 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
4. Gộp mốc và hai dải: 3600 + 360 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
5. Thêm ô góc: 3960 + 9 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
6. Làm thẳng cả phép tính: 63² — 20 câu / đạt 18 câu đúng và kịp mốc. Không gộp nhánh khác để lấp kho; bước con mới chưa đủ kho phải được review riêng.

Câu thử lại: **64² = 4096**.

Nền hỗ trợ: Bình phương cơ bản; nhân số tròn chục; cộng các phần.

Phạm vi/biến thể: Đề xuất miền 51–99. Dùng mốc tròn chục phía dưới; nếu đúng mốc thì nhớ trực tiếp bình phương mốc, không tạo bước × 0. Mốc 60² được dạy trước: 6² × 100.

## Sinh câu và benchmark

Giữ generator gốc của các mã nguồn; lọc theo method và miền ở mapping.json. Không sinh thêm miền số chỉ để đủ câu.

Dùng cùng một câu đích cho ví dụ và các bước cấu thành. Sinh câu đích mới trước rồi tính các bước bằng đúng phương pháp đã duyệt.

Bài làm thẳng: lấy đúng một dạng/mức, xáo thứ tự, ưu tiên chưa gặp/gặp lâu. Không chặn luyện lại; không dùng đảo đề để giả tăng số fact.

Kho con ít: vẫn dạy và cho thử có hỗ trợ; chưa tự biến thành bài20câu bằng cách kéo nội dung khác vào.

Câu được giúp hoặc đã thấy đáp án chỉ tính lượt học; không cấp đạt độc lập. Bài ngắn hữu hạn cần hợp đồng phủ/exposure mới trước khi implement.

Giữ hợp đồng hiện tại cho bài làm thẳng: 20 câu / đạt 18 câu đúng và kịp mốc. Không gộp nhánh khác để lấp kho; bước con mới chưa đủ kho phải được review riêng.

Mốc làm thẳng hiện có: 14.04–14.04 giây, theo nguồn. Từng câu làm thẳng: 60% × max(3000, round(2600 × d)) ms; lấy d của đúng nguồn và tác vụ. Giữ nguồn d khi miền mới đi qua nhiều nguồn.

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
