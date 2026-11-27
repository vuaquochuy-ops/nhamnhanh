# 23. Nhân số hai chữ số nhỏ có nhớ

**Draft — chờ Huy review** · `M4a` · nguồn M4a.

## Người chơi thấy đầu tiên

**27 × 3 = 81**

Tách 27 thành 20 và 7. Nhân từng phần với 3, rồi cộng các tích.

Minh họa dự kiến (chưa render): Hình chữ nhật chia thành các dải theo giá trị hàng. Mỗi dải ghi cả chiều dài, chiều rộng và diện tích.

## Hướng dẫn từng bước

### 1. Nhân phần 20

**20 × 3 = 60**

20 là 2 phần 10. Tính 2 × 3 trước rồi nhân với 10. Nếu tích con còn khó, tiếp tục tách 3 theo hàng ngay trong hướng dẫn.

Nếu sai: Giữ giá trị hàng: nhân với 30 là gấp 3 rồi gấp 10. Không dùng kết quả nhân 3 thay cho nhân 30.

### 2. Nhân phần 7

**7 × 3 = 21**

Tính 7 × 3; có thể tách 3 thành chục và đơn vị rồi cộng hai tích.

Nếu sai: Giữ giá trị hàng: nhân với 30 là gấp 3 rồi gấp 10. Không dùng kết quả nhân 3 thay cho nhân 30.

### 3. Cộng các tích

**60 + 21 = 81**

Mỗi phần của số ban đầu đã được nhân đúng một lần.

Nếu sai: Cộng toàn bộ tích thành phần, không bỏ phần nhỏ hoặc nhân chúng với nhau.

## Từ học sang luyện

Nội dung bước đề xuất để review; một dòng giải thích/kiểm tra không tự trở thành gate bắt buộc.

1. Nhân phần 20: 20 × 3 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
2. Nhân phần 7: 7 × 3 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
3. Cộng các tích: 60 + 21 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
4. Làm thẳng cả phép tính: 27 × 3 — 20 câu / đạt 18 câu đúng và kịp mốc. Không gộp nhánh khác để lấp kho; bước con mới chưa đủ kho phải được review riêng.

Câu thử lại: **28 × 3 = 84**.

Nền hỗ trợ: Bảng nhân; cộng nhiều hàng. Không tạo gate phụ nếu kho tích con quá nhỏ.

Phạm vi/biến thể: Số 10–39 nhân 3 hoặc 4; có nhớ ở đơn vị. Tích con chục và đơn vị đều được giải thích.

## Sinh câu và benchmark

Giữ generator gốc của các mã nguồn; lọc theo method và miền ở mapping.json. Không sinh thêm miền số chỉ để đủ câu.

Dùng cùng một câu đích cho ví dụ và các bước cấu thành. Sinh câu đích mới trước rồi tính các bước bằng đúng phương pháp đã duyệt.

Bài làm thẳng: lấy đúng một dạng/mức, xáo thứ tự, ưu tiên chưa gặp/gặp lâu. Không chặn luyện lại; không dùng đảo đề để giả tăng số fact.

Kho con ít: vẫn dạy và cho thử có hỗ trợ; chưa tự biến thành bài20câu bằng cách kéo nội dung khác vào.

Câu được giúp hoặc đã thấy đáp án chỉ tính lượt học; không cấp đạt độc lập. Bài ngắn hữu hạn cần hợp đồng phủ/exposure mới trước khi implement.

Giữ hợp đồng hiện tại cho bài làm thẳng: 20 câu / đạt 18 câu đúng và kịp mốc. Không gộp nhánh khác để lấp kho; bước con mới chưa đủ kho phải được review riêng.

Mốc làm thẳng hiện có: 4.368–4.368 giây, theo nguồn. Từng câu làm thẳng: 60% × max(3000, round(2600 × d)) ms; lấy d của đúng nguồn và tác vụ. Giữ nguồn d khi miền mới đi qua nhiều nguồn.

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
