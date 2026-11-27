# 82. Nhân 25 cộng căn lớn

**Draft — chờ Huy review** · `T1-times25-root` · nguồn T1.

## Người chơi thấy đầu tiên

**36 × 25 + √1024 = 932**

Tách hai cụm độc lập: nhân 25 bằng chia 4 rồi nhân 100; căn 1024 tìm qua bình phương 32; cuối cùng cộng.

Minh họa dự kiến (chưa render): Hai cột có toàn bộ hướng dẫn riêng; giữ 900 và 32 trên màn, nối bằng dấu cộng.

## Hướng dẫn từng bước

### 1. Chia 4

**36 ÷ 4 = 9**

36 ÷ 2=18; 18 ÷ 2=9.

Nếu sai: Đây là bước đổi cách nhân 25, chưa phải tích.

### 2. Nhân 100

**9 × 100 = 900**

25=100/4.

Nếu sai: Không nhân tiếp 25 sau khi nhân 100.

### 3. Tìm căn

**√1024 = 32**

30²=900, 40²=1600; đuôi 4 gợi 2 hoặc 8; thử 32²=(30+2)²=900+120+4=1024.

Nếu sai: Đuôi 4 không tự cho đáp án 2 hoặc 4; phải ghép với khoảng và kiểm tra.

### 4. Cộng hai phần

**900 + 32 = 932**

Chỉ cộng khi cả tích và căn đã có giá trị.

Nếu sai: Không cộng 1024 chưa lấy căn.

## Từ học sang luyện

Nội dung bước đề xuất để review; một dòng giải thích/kiểm tra không tự trở thành gate bắt buộc.

1. Chia 4: 36 ÷ 4 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
2. Nhân 100: 9 × 100 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
3. Tìm căn: √1024 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
4. Cộng hai phần: 900 + 32 = ? — Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.
5. Làm thẳng cả phép tính: 36 × 25 + √1024 — 20 câu / đạt 18 câu đúng và kịp mốc. Không gộp nhánh khác để lấp kho; bước con mới chưa đủ kho phải được review riêng.

Câu thử lại: **40 × 25 + √1089 = 1033**.

Nền hỗ trợ: Có thể mở ngay phần hướng dẫn; kiến thức nền được gợi ý khi cần, không khóa bằng log cá nhân.

Phạm vi/biến thể: Nhân 25 có số nguồn 24–96 bội 4; kho role chỉ 19 fact vẫn phải có dạy. Căn 26–50 không gộp đạt chung với bài căn.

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
