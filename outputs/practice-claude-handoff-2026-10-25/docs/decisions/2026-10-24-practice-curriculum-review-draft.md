# Soạn nội dung toàn thư viện và đối chiếu bộ chọn mục tiêu

- Ngày:24/10/2026, giờ Việt Nam.
- Trạng thái: Huy yêu cầu biên soạn để review; **nội dung/phân mức/mapping cụ thể là Draft**, không phải quyết định áp dụng toàn bộ.
- Nguồn: Huy trong chat `01a1683d-4f58-7393-8250-dfbe7c86e95f`: “generate hướng dẫn, các bước, của toàn bộ các dạng… review từng cái một”, đồng thời hỏi bộ chọn mục tiêu theo dạng có còn khớp khi tách.

## Đã làm

Tạo [bộ review](../../outputs/practice-curriculum-review-2026-10-24/README.md),83bài/phương pháp phủ65mã nguồn,244bước giải thích/gợi ý sai,83câu thử lại; giữ nội dung cách làm hiển thị đầu bài. Trang65436/curriculum-review.htmlđọc từng bài, lưu/xuất góp ý local. Minh họa là brief, chưa render toàn thư viện.

Đối chiếu staging source `c34b286`: resolver vẫn gộp ba nhóm cũ, nên chưa khớp việc tách mới. [Đề xuất mapping/selector](../../outputs/practice-curriculum-review-2026-10-24/selector-alignment.md) đưa source+method+miền/tác vụ về bài/mức trước aggregate/rank/top-K và cutoff; giữ công thức/ngưỡng của từng mode và guard profile/budget/role của Leo Tháp. Đạt từng bài không đóng nhu cầu bài khác. Không tạo mục tiêu giả khi hết nhu cầu; log mới vẫn có thể tạo nhu cầu lại.

## Không nâng đề xuất thành quyết định

[Nguyên tắc ngoại lệ miền nhỏ](2026-10-24-practice-small-domain-exceptions.md) đã chốt vẫn có hiệu lực. Bốn mức bình phương13–50, năm mức căn6–50, N bằng số fact, ceil(0,9N), cách dạy và hợp đồng phủ/exposure mới đều chưa được Huy duyệt cụ thể. Không áp vào game chỉ vì file nội dung đã đầy đủ. Dạng thường giữ20/18; Nhân11 giữ ba bài/mốc hiện có. Một dòng giải thích/kiểm tra không tự trở thành gate mới.

## Trạng thái và kiểm tra

394phương trình,166ví dụ/retry theo miền,26.521target ánh xạ duy nhất đủ65nguồn/83bài; VM83màn/327ô thử+notes/export, HTTP200qua. Không phải thử hiệu quả học, browser visual QA hay acceptance runtime selector. Không đổi game/DB/selector, không push/deploy/migrate thành tích; hai checkout luyện tập sạch cuối lượt. Chỉ thêm route đọc review vào public của prototype độc lập.

Điểm tiếp tục: review nội dung trước, chốt miền/N/step mới, rồi thiết kế migration và nối selector đồng bộ; giữ lịch sử/bài dở cũ theo hợp đồng đã khóa.

## Làm rõ số mục và thêm bộ câu để review

Huy hỏi83/83là dạng hay bài và yêu cầu thấy các câu trong bài. Đã làm rõ đây là83mục luyện theo phương pháp/mức phủ65mã nguồn;83/83chỉ là số mục bộ lọc đang hiển thị. Một mục có nhiều bước, mỗi bước có bộ câu; Nhân11vẫn1mục/3bước, không thành3dạng gốc.

Bổ sung danh sách câu của từng bước, đáp án ẩn, đổi bộ mẫu và kho phân trang. Câu đích dùng snapshot hiện có; phép con theo phương pháp Draft được tạo để review, không tuyên bố generator game đã đổi. Kho ít hiện đúng số, không tự lặp/ghép hoặc áp ngoại lệ bài ngắn toàn thư viện. Không thay trạng thái phê duyệt của cách chia mức/N/benchmark mới. Chi tiết kiểm tra ở README của bộ review.

## Rà từng mục rồi phân nhóm trải nghiệm

Huy yêu cầu phân83mục theo những mục chỉ cần luyện phép cấu thành và những mục còn cần pattern, rồi đi từng nhóm để chốt cách học/luyện cho dễ hiểu và thích thú. Đây là hướng làm việc đã yêu cầu; không phải phê duyệt một taxonomy hoặc rule mới cụ thể.

[Đề xuất đủ83mục](../../outputs/practice-curriculum-review-2026-10-24/learning-groups.md) gán nhóm chính9nhớ/40quytrình/20nhận diện-dựng/14phối hợp; có ghi nền và nhận diện lồng bên trong.83IDđủ, không trùng. Bốn nhóm/từng gán đềuDraft; không gộp bài/kho, không thêm gate hoặc suy ra benchmark mới. Game/viewer/content/selector chưa đổi.
