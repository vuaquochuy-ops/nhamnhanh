# 80. Căn cộng bình phương rồi trừ

**Draft — chờ Huy review** · `X8-root-square` · nguồn X8.

## Người chơi thấy đầu tiên

**√81 + 4² − 7 = 18**

Tính căn và bình phương trước; cộng/trừ còn lại đi từ trái sang phải.

Minh họa dự kiến (chưa render): Hai thẻ căn/bình phương đổi thành 9 và 16, sau đó tuyến 9+16→25→18.

## Hướng dẫn từng bước

### 1. Căn

**√81 = 9**

Khoanh vùng 5–10 rồi thử 9 × 9=81.

Nếu sai: Căn trả về chiều cạnh 9.

### 2. Bình phương

**4 × 4 = 16**

Thay 4² bằng 16.

Nếu sai: Không tính 4 × 2.

### 3. Cộng trước

**9 + 16 = 25**

Hai phép+và−cùng ưu tiên nên đi từ trái sang phải.

Nếu sai: Chưa trừ 7 khi gộp hai phần đầu.

### 4. Trừ sau

**25 − 7 = 18**

Dùng 25 là kết quả đang giữ.

Nếu sai: Không bỏ dấu−hoặc quên số 7.

## Từ học sang luyện

Nội dung bước đề xuất để review; một dòng giải thích/kiểm tra không tự trở thành gate bắt buộc.

1. Căn: √81 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
2. Bình phương: 4 × 4 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
3. Cộng trước: 9 + 16 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
4. Trừ sau: 25 − 7 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
5. Làm thẳng cả phép tính: √81 + 4² − 7 — 20 câu / đạt 18 câu đúng và kịp mốc. Không gộp nhánh khác để lấp kho; bước con mới chưa đủ kho phải được review riêng.

Câu thử lại: **√100 + 5² − 8 = 27**.

Nền hỗ trợ: Có thể mở ngay phần hướng dẫn; kiến thức nền được gợi ý khi cần, không khóa bằng log cá nhân.

Phạm vi/biến thể: Căn 5–15, bình phương 3–12; đủ từng thành phần, không gộp với nhánh bình phương trừ căn.

## Sinh câu và benchmark

Giữ generator gốc của các mã nguồn; lọc theo method và miền ở mapping.json. Không sinh thêm miền số chỉ để đủ câu.

Dùng cùng một câu đích cho ví dụ và các bước cấu thành. Sinh câu đích mới trước rồi tính các bước bằng đúng phương pháp đã duyệt.

Bài làm thẳng: lấy đúng một dạng/mức, xáo thứ tự, ưu tiên chưa gặp/gặp lâu. Không chặn luyện lại; không dùng đảo đề để giả tăng số fact.

Kho con ít: vẫn dạy và cho thử có hỗ trợ; chưa tự biến thành bài20câu bằng cách kéo nội dung khác vào.

Câu được giúp hoặc đã thấy đáp án chỉ tính lượt học; không cấp đạt độc lập. Bài ngắn hữu hạn cần hợp đồng phủ/exposure mới trước khi implement.

Giữ hợp đồng hiện tại cho bài làm thẳng: 20 câu / đạt 18 câu đúng và kịp mốc. Không gộp nhánh khác để lấp kho; bước con mới chưa đủ kho phải được review riêng.

Mốc làm thẳng hiện có: 10.92–10.92 giây, theo nguồn. Từng câu làm thẳng: 60% × max(3000, round(2600 × d)) ms; lấy d của đúng nguồn và tác vụ. Giữ nguồn d khi miền mới đi qua nhiều nguồn.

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
