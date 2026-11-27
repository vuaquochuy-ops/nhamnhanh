# 74. Ngoặc, nhân, rồi cộng

**Draft — chờ Huy review** · `X5a-add` · nguồn X5a.

## Người chơi thấy đầu tiên

**(18 + 12) × 4 + 25 = 145**

Dùng 3 chặng: trong ngoặc→nhân→cộng/trừ phần cuối. Giữ một kết quả ở mỗi chặng.

Minh họa dự kiến (chưa render): Ba ô xếp thành tuyến; ngoặc 30, tích 120, rồi ô cuối có 25 và dấu.

## Hướng dẫn từng bước

### 1. Ngoặc trước

**18 + 12 = 30**

Ngoặc gộp hai số thành một số.

Nếu sai: Chưa cộng/trừ 25 vào trong ngoặc.

### 2. Nhân tiếp

**30 × 4 = 120**

Dùng 30 thay cả ngoặc.

Nếu sai: 4 nhân với cả 30, không chỉ với số 12.

### 3. Phần cuối

**120 + 25 = 145**

Nhân hết mới xử lý phần cộng/trừ.

Nếu sai: Giữ đúng dấu+của đề.

## Từ học sang luyện

Nội dung bước đề xuất để review; một dòng giải thích/kiểm tra không tự trở thành gate bắt buộc.

1. Ngoặc trước: 18 + 12 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
2. Nhân tiếp: 30 × 4 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
3. Phần cuối: 120 + 25 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
4. Làm thẳng cả phép tính: (18 + 12) × 4 + 25 — 20 câu / đạt 18 câu đúng và kịp mốc. Không gộp nhánh khác để lấp kho; bước con mới chưa đủ kho phải được review riêng.

Câu thử lại: **(19 + 12) × 4 + 25 = 149**.

Nền hỗ trợ: Có thể mở ngay phần hướng dẫn; kiến thức nền được gợi ý khi cần, không khóa bằng log cá nhân.

Phạm vi/biến thể: Hai dấu riêng; không gộp với dạng chỉ có ngoặc không có phần cuối.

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
