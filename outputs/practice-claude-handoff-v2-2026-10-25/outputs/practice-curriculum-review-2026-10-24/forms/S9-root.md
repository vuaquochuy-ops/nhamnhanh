# 66. Căn chính phương, căn 51–99

**Draft — chờ Huy review** · `S9-root` · nguồn S9.

## Người chơi thấy đầu tiên

**√3969 = 63**

Tìm cạnh của hình vuông có 3969 ô. Dùng mốc bình phương để khoanh vùng, lọc ứng viên theo đuôi, rồi tính bình phương để chọn. Khi đã quen sẽ nhớ cặp nhanh hơn.

Minh họa dự kiến (chưa render): Hình vuông ẩn chiều cạnh?, ô diện tích 3969 ở giữa; bên cạnh 2 thẻ mốc và danh sách ứng viên, thử mỗi thẻ để so diện tích.

## Hướng dẫn từng bước

### 1. Khoanh vùng từ các mốc

**60² = 3600**

70²=4900; 3969 nằm giữa hai bình phương mốc, nên căn ở giữa 60 và 70.

Nếu sai: Cần tìm số nào bình phương ra 3969, không chia 3969 cho 2.

### 2. Chọn ứng viên

**63 × 63 = 3969**

Trong miền đang học, các số có bình phương tận cùng 9 là 63, 67. Thử ứng viên bằng cách tách bình phương đã học; chọn số khớp đúng 3969.

Nếu sai: Chữ số cuối chỉ giúp lọc ứng viên, không đủ để kết luận. Ví dụ có thể có hai ứng viên.

Tách tiếp nếu phép con còn khó: 63 × 6 = 378; 378 × 10 = 3780; 60 × 63 = 3780; 60 × 3 = 180; 3 × 3 = 9; 180 + 9 = 189; 3 × 63 = 189; 3780 + 189 = 3969.

### 3. Trả lời căn

**√3969 = 63**

Đáp án là độ dài cạnh, không phải diện tích hình vuông.

Nếu sai: Phép nhân ở trên là kiểm chứng sau khi tìm ứng viên, không phải đưa sẵn đáp án không giải thích.

## Từ học sang luyện

Nội dung bước đề xuất để review; một dòng giải thích/kiểm tra không tự trở thành gate bắt buộc.

1. Thử có hướng dẫn: √3969 — Lượt học, không phải bài đo.
2. Làm thẳng cả phép tính: √3969 — 20 câu / đạt 18 câu đúng và kịp mốc. Không gộp nhánh khác để lấp kho; bước con mới chưa đủ kho phải được review riêng.

Câu thử lại: **√4096 = 64**.

Nền hỗ trợ: Bình phương cùng miền. Có thể xem học bình phương gợi ý, không bắt buộc phải đạt trước.

Phạm vi/biến thể: Miền căn đề xuất 51–99. Điều kiện đầu bài đã biết là số chính phương; chữ số cuối 0→căn 0, 1→1/9, 4→2/8, 5→5, 6→4/6, 9→3/7. Luôn phối hợp khoảng và kiểm tra.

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
