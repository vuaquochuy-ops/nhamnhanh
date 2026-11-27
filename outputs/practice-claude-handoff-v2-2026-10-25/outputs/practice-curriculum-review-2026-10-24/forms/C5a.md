# 06. Trừ hai số không mượn

**Draft — chờ Huy review** · `C5a` · nguồn C5a.

## Người chơi thấy đầu tiên

**76 − 32 = 44**

Tách 32 thành 30 và 2. Trừ lần lượt, luôn dùng kết quả vừa tìm được.

Minh họa dự kiến (chưa render): Thẻ số theo hàng, phần nào đang tính tô vàng; dòng kết quả chạy được giữ ngay bên dưới.

## Hướng dẫn từng bước

### 1. Trừ phần chục

**76 − 30 = 46**

Tách 32 theo hàng; giữ kết quả 46 cho thao tác tiếp theo.

Nếu sai: Phần đang xử lý là 30, không phải chữ số 3. Nếu qua hàng, giữ đầy đủ kết quả mới trước khi tính tiếp.

### 2. Trừ phần đơn vị

**46 − 2 = 44**

Tách 32 theo hàng; giữ kết quả 44 cho thao tác tiếp theo.

Nếu sai: Phần đang xử lý là 2, không phải chữ số 2. Nếu qua hàng, giữ đầy đủ kết quả mới trước khi tính tiếp.

## Từ học sang luyện

Nội dung bước đề xuất để review; một dòng giải thích/kiểm tra không tự trở thành gate bắt buộc.

1. Trừ phần chục: 76 − 30 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
2. Trừ phần đơn vị: 46 − 2 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
3. Làm thẳng cả phép tính: 76 − 32 — 20 câu / đạt 18 câu đúng và kịp mốc. Không gộp nhánh khác để lấp kho; bước con mới chưa đủ kho phải được review riêng.

Câu thử lại: **86 − 32 = 54**.

Nền hỗ trợ: Cộng/trừ qua chục. Với mượn qua 0, mở ví dụ bổ sung cách đổi 1 trăm thành 10 chục.

Phạm vi/biến thể: Phủ câu nhớ/mượn ở đơn vị, chục và nhiều hàng theo đúng miền nguồn. Có chữ số 0 thì không tạo bước cộng/trừ 0.

## Sinh câu và benchmark

Giữ generator gốc của các mã nguồn; lọc theo method và miền ở mapping.json. Không sinh thêm miền số chỉ để đủ câu.

Dùng cùng một câu đích cho ví dụ và các bước cấu thành. Sinh câu đích mới trước rồi tính các bước bằng đúng phương pháp đã duyệt.

Bài làm thẳng: lấy đúng một dạng/mức, xáo thứ tự, ưu tiên chưa gặp/gặp lâu. Không chặn luyện lại; không dùng đảo đề để giả tăng số fact.

Kho con ít: vẫn dạy và cho thử có hỗ trợ; chưa tự biến thành bài20câu bằng cách kéo nội dung khác vào.

Câu được giúp hoặc đã thấy đáp án chỉ tính lượt học; không cấp đạt độc lập. Bài ngắn hữu hạn cần hợp đồng phủ/exposure mới trước khi implement.

Giữ hợp đồng hiện tại cho bài làm thẳng: 20 câu / đạt 18 câu đúng và kịp mốc. Không gộp nhánh khác để lấp kho; bước con mới chưa đủ kho phải được review riêng.

Mốc làm thẳng hiện có: 3.9–3.9 giây, theo nguồn. Từng câu làm thẳng: 60% × max(3000, round(2600 × d)) ms; lấy d của đúng nguồn và tác vụ. Giữ nguồn d khi miền mới đi qua nhiều nguồn.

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
