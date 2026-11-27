# Đối chiếu thư viện luyện với bộ sinh Cháy Não

Kiểm tra lúc **2026-10-23 15:53:42 giờ Việt Nam**, từ code/nội dung cố định. Không có truy vấn hoặc phân tích dữ liệu người chơi trong lượt này.

Nguồn game/main `a681f7c97c2290ed25bbb4d4088795c1c527087a`; thư viện ở game-staging nhánh codex/practice-staging-20261022 `a0d2db20923c2ae6b5d9c0932a89a9697a88fe39`. Script đọc bằng git show, không dùng thay đổi UI chưa commit của chat khác. Không sửa game, không push/deploy.

## Kết luận

- Danh mục bộ sinh mà Cháy Não sử dụng:65 mã; thư viện hiện có29 mã,49 chặng học/trộn,146 kiểu. Thiếu36 mã để nói đã bao phủ toàn danh mục.
- Kiểm tra20.000 câu sinh/mã đã có, tổng580.000 câu; không phát hiện câu ngoài miền luyện sau chuẩn hóa biểu diễn tương đương. Đây là kiểm tra mẫu có seed, không phải vét cạn hay chứng minh chất lượng sư phạm.
- Tất cả146 kiểu hiện có gắn được chặng học;29 blueprint đều8 slot và không gọi kiểu không tồn tại. Một bộ8 không có nghĩa kiểm tra hết mọi kiểu của dạng.
-27 dạng có78 cấu hình tốc độ Nước Rút;0 cấu hình Cháy Não. Công thức đích60% tính được từ đúng luật b8 nhưng chưa là hợp đồng runtime đã tích hợp.
- S2 có miền luyện rộng hơn game: thêm√169. Trong game câu này thuộc S6 với d khác. Cần giải quyết phạm vi bộ8 trước khi xác nhận tốc độ Cháy Não cho S2.
-65 mã là nội dung tiềm năng của engine; không suy thành mọi ván60 giây gặp65 mã,45% số câu được phủ hoặc55% người chơi bị thiếu bài. Không dùng danh mục để suy tần suất hay ưu tiên sản xuất theo người chơi.

##29 dạng đã có

Các con số thời gian dưới đây **tính từ luật b8**, chưa phải cấu hình tốc độ Cháy Não đã triển khai. Tất cả có20.000/20.000 câu sinh mẫu được nhận diện. Số chặng gồm học và mixed, không gồm mốc tốc độ.

| Mã | Dạng | Chặng hiện có | Số kiểu | Đích từng câu b8, phải nhỏ hơn |
| --- | --- | --- | ---: | ---: |
|C1|1 chữ số + 1 chữ số|A: Cộng hai số một chữ số|3|1.872s|
|C2|2 chữ số + 1 chữ số, không nhớ|A: Giữ chục, cộng đơn vị|3|2.34s|
|C3|2 chữ số + 1 chữ số, có nhớ|A: Kết quả dưới 100 → B: Kết quả từ 100|4|2.808s|
|C4|2 chữ số − 1 chữ số, có mượn|A: Bớt qua một chục|3|3.12s|
|C5|2 chữ số + 2 chữ số, không nhớ|A: Cộng chục và đơn vị|3|3.432s|
|C5a|2 chữ số − 2 chữ số, không mượn|A: Trừ chục và đơn vị|3|3.9s|
|C5b|2 chữ số nhỏ + 2 chữ số, có nhớ|A: Cộng có nhớ|2|4.368s|
|C6|2 chữ số + 2 chữ số, có nhớ|A: Kết quả dưới 100 → B: Kết quả từ 100|4|4.68s|
|C7|2 chữ số − 2 chữ số, có mượn|A: Trừ có mượn|3|4.992s|
|C8|3 chữ số + 2 chữ số, có nhớ|A: Cộng chưa qua trăm → B: Cộng qua trăm|4|6.24s|
|C9|3 chữ số − 2 chữ số, có mượn|A: Trừ chưa qua trăm → B: Trừ qua trăm|5|6.552s|
|M1|Bảng nhân 2–5|A: Nhân với 2, 3, 4, 5|4|1.872s|
|M2|Bảng nhân 6–9|A: Nhân với 6, 7, 8, 9|4|2.496s|
|M3|2 chữ số × 1 chữ số, không nhớ|A: Nhân với 2, 3, 4|3|3.432s|
|M4|×11 (hai chữ số)|A: Nhân 11 không nhớ → B: Nhân 11 có nhớ|4|3.9s|
|M4a|2 chữ số nhỏ × 3 hoặc 4, có nhớ|A: Nhân với 3 hoặc 4|2|4.368s|
|M5|×25 hai chữ số / ×5 ba chữ số|25-A: Nhân 25 thuận tính → 25-B: Nhân 25 với số còn lại → 5-A: Nhân 5 thuận tính → 5-B: Nhân 5 với số còn lại|9|4.68s|
|M6|2 chữ số × 1 chữ số, có nhớ|A: Nhân và giữ số nhớ|6|4.992s|
|D1|Chia hết cho 2–5|A: Chia theo bảng 2–5|4|2.34s|
|D2|Chia hết bảng 6–9|A: Chia theo bảng 6–9|4|3.12s|
|P1|10%, 50% của số tròn|10-A: Tìm 10% → 50-A: 50% thuận tính → 50-B: 50% với số còn lại|6|3.12s|
|P2|25%, 75%, 20%|S1: 25% thuận tính → S2: 25% với các số còn lại → S3: 75% thuận tính → S4: 75% với các số còn lại → S5: 20% số tận cùng 0 → S6: 20% số tận cùng 5 → mixed: Trộn các tỷ lệ|30|4.68s|
|P3|Phân số của một số|A: Tìm phân số của một số|10|5.46s|
|S1|n², n từ 3 đến 12|A: Bình phương từ 3 đến 12|3|2.34s|
|S2|√ số chính phương ≤ 144|A: Căn bậc hai của số chính phương → mixed: Bộ trộn 8 căn bậc hai|2|3.9s|
|X1|Tìm ẩn cộng 1 chữ số|A: Tìm số hạng còn thiếu|4|2.34s|
|X2|Thứ tự phép tính|A: Phép nhân rồi phép cộng → B: Phép nhân rồi phép trừ|4|4.68s|
|X3|Tìm ẩn cộng 2 chữ số|A: Tìm số thiếu, không mượn → B: Tìm số thiếu, có mượn|4|4.68s|
|X5|Có ngoặc|A: Tính trong ngoặc, không nhớ → B: Tính trong ngoặc và nhân|6|6.24s|

##36 mã chưa có path

Ví dụ do bộ sinh nguồn sinh với seed cố định; không lấy từ log người chơi. Các mô tả là phạm vi của generator, cần biên soạn path/bước/kiểu riêng trước khi cấp bài luyện đích.

| Mã | Phạm vi trong bộ sinh | Ví dụ | d |
| --- | --- | --- | ---: |
|C9a|3 chữ số + 2 chữ số, nhớ hai hàng|238 + 97|4.5|
|C10|3 chữ số + 3 chữ số, có nhớ|331 + 199|5|
|C11|3 chữ số − 3 chữ số, có mượn|485 − 267|5.5|
|C12|4 chữ số + 3 chữ số, hoặc chuỗi 3 số|327 + 200 − 388|6.5|
|C13|4 chữ số + 4 chữ số, có nhớ|5166 + 3195|7.5|
|C14|4 chữ số − 4 chữ số, có mượn|9670 − 3024|8|
|M7|12–19 × 12–19|18 × 17|4.5|
|M8|Số gần 100|105 × 91|5|
|M9|3 chữ số × 1 chữ số|867 × 6|5.5|
|M10|2 chữ số × 2 chữ số tổng quát|27 × 73|7|
|M11|2 chữ số lớn × 2 chữ số lớn|84 × 62|8|
|M12|3 chữ số × 2 chữ số|732 × 18|11|
|D3|Số dư (2 chữ số ÷ 1 chữ số)|Dư của 30 ÷ 7|3|
|D4|2–3 chữ số ÷ 1 chữ số, thương 2 chữ số|184 ÷ 8|3.5|
|D4a|3 chữ số ÷ 1 chữ số, thương 31–79|532 ÷ 7|4.5|
|D5|3 chữ số ÷ 1 chữ số|798 ÷ 6|5|
|D6|3 chữ số ÷ 2 chữ số|351 ÷ 27|7|
|D7|4 chữ số ÷ 2 chữ số|2240 ÷ 32|9|
|P4|5%, 15%|15% của 300|4|
|P5|x% tuỳ ý|40% của 520|6|
|P6|Tăng/giảm x%|60 giảm 40%|6|
|P7|Tìm số gốc|20% của ? là 108|8|
|S3|2^k, k từ 7 đến 11|2⁹|3.5|
|S4|n², n từ 13 đến 25|23²|4|
|S5|n³, n từ 3 đến 10|7³|4|
|S6|√ số chính phương ≤ 625|√196|5|
|S7|n², n từ 26 đến 50|44²|7|
|S8|√ số chính phương ≤ 2500|√1849|7|
|S9|n² (51–99) và √ 4 chữ số|√5329|9|
|X4|Tìm ẩn nhân|? × 7 = 154|3.5|
|X5a|Có ngoặc rồi cộng/trừ thêm|(32 + 20) × 5 − 22|4.5|
|X6|Ba phép tính|5 × 3 − 15 ÷ 3|6|
|X7|Hiệu hai bình phương|73 × 67|6.5|
|X8|Hỗn hợp luỹ thừa/căn|9² − √64|7|
|X9|Nhiều tầng|(√169 + 3) × 7|9.5|
|T1|Chuỗi hai tầng|44² − 19 × 28|12|

## Bằng chứng, cách chạy và giới hạn

- [Kết quả đầy đủ](audit.json): từng dạng, kiểu, chặng, scope benchmark hiện có và số câu sinh kiểm tra.
- [Script](audit.cjs): `node outputs/blitz-library-audit-2026-10-23/audit.cjs`, chạy từ hub. Cần TypeScript module trong checkout staging; không cài mới, không gọi network.
- So miền theo canonical: hoán vị cộng/nhân đơn, nhân trong biểu thức, cộng trong ngoặc và vị trí ẩn cộng tương đương. Đây là đối chiếu khả năng sinh nội dung, không xác nhận mọi biến thể giao diện/mọi kỹ thuật giải được hướng dẫn tốt.
- Chưa đo hiệu quả sau luyện, chưa kiểm thử UI hoặc máy thật; audit này không chứng minh bản runtime Cháy Não đã tích hợp.
- [Tài liệu nối hệ thống, điểm vào và ý nghĩa mục tiêu](../../docs/product/blitz-shared-path-integration.md).
