# Ma trận áp dụng cho 83 mục luyện

**Cập nhật25/10:** [bản prototype toàn thư viện](../practice-library-prototype-2026-10-25/README.md) nay đã có để thử83 mục. Cột trạng thái bên dưới là danh sách gap ở thời điểm đóng gói; recipe mới vẫn Draft, chưa có nghĩa các gap nội dung đã được Huy duyệt hoặc đã sẵn sàng production.

**Draft triển khai,25/10/2026.** Giữ danh mục 83 mục để kiểm kê; phân nhóm và phạm vi từng mục chưa được duyệt toàn bộ. Không phải 83 mục đã code/ready. [Đặc tả chính](../../docs/product/practice-learning-ux-spec.md).

Bốn mục M4/D6/X2-add/X2-sub có pilot theo flow 10 câu mới. C3 có prototype trước cần nối lịch mới. Những mục còn lại cần chuyển nội dung sang recipe, xử lý sai và giảm hỗ trợ. Không tự nhập 244 bước cũ làm các bài chấm độc lập.

Kho bên dưới là số target trong snapshot compiler của catalog 24/10, không phải số câu độc lập chưa gặp của một người chơi, hoặc bằng chứng cấp được mọi session. Bài kiểm tra miền nhỏ chưa chốt N/min; JSON để null.

Bài thường giữ hợp đồng 20/18 của đúng scope hiện có; phải kiểm tra nguồn/miền và benchmark trước phát hành. Đây không phải việc áp P2/C8 sang cả thư viện. Phần tập 10 câu mới là baseline đề xuất cho ba nhóm phức tạp; nhóm Nhớ chưa chốt số câu.

## Nhớ — 9 mục

**Mẫu tương tác đề xuất:** Gợi nhớ → gọi lại kết quả.

| ID / nội dung nguồn | Mục luyện | Điều cần làm trước ready | Kho đích | N/min kiểm tra | Trạng thái flow mới |
|---|---|---|---:|---|---|
|[C1](../practice-curriculum-review-2026-10-24/forms/C1.md)|Cộng một chữ số|Chọn hướng chính: nhớ tổng hay học bù 10; không vô tình biến bài nhớ thành đường nhận diện dài.|28|20/18|Cần biên soạn/review|
|[M1](../practice-curriculum-review-2026-10-24/forms/M1.md)|Bảng nhân 2–5|Gợi nghĩa nhóm và quan hệ gấp đôi, rồi gọi lại bảng; không bắt lặp thuật toán tách nhóm mọi câu.|26|20/18|Cần biên soạn/review|
|[M2](../practice-curriculum-review-2026-10-24/forms/M2.md)|Bảng nhân 6–9|Dạy mốc quen khi quên, sau đó gọi lại; không xem thuộc bảng 6–9 là hệ quả tự động của bảng 2–5.|22|20/18|Cần biên soạn/review|
|[D1](../practice-curriculum-review-2026-10-24/forms/D1.md)|Chia hết theo bảng 2–5|Gắn chia với bảng nhân tương ứng, sau đó gọi lại; không bắt thử từng số nhóm trong mọi câu.|28|20/18|Cần biên soạn/review|
|[D2](../practice-curriculum-review-2026-10-24/forms/D2.md)|Chia hết theo bảng 6–9|Gợi nhớ bằng phép nhân liên hệ khi quên; kiểm tra độc lập vẫn là phép chia.|28|20/18|Cần biên soạn/review|
|[S1](../practice-curriculum-review-2026-10-24/forms/S1.md)|Nhớ bình phương 3–12|Giải nghĩa bình phương là n×n, gợi nhớ ngắn rồi gọi lại; không trộn lập phương/lũy thừa 2.|10|Chưa chốt|Cần biên soạn/review|
|[S3](../practice-curriculum-review-2026-10-24/forms/S3.md)|Nhớ lũy thừa của 2|Dạy ký hiệu và các mốc gấp đôi tới 2¹¹; sau đó luyện nhớ, không nhập lại cả chuỗi mỗi câu.|5|Chưa chốt|Cần biên soạn/review|
|[S5](../practice-curriculum-review-2026-10-24/forms/S5.md)|Nhớ lập phương 3–10|Phân biệt n³ với 3 n/n²; minh họa tầng nếu cần, rồi gọi lại kết quả trong họ riêng.|8|Chưa chốt|Cần biên soạn/review|
|[ROOT6-12](../practice-curriculum-review-2026-10-24/forms/ROOT6-12.md)|Căn chính phương, căn 6–12|Gợi quan hệ bình phương–căn, sau đó tìm/gọi lại ứng viên; không đưa sẵn kết quả căn rồi chỉ yêu cầu nhân kiểm tra. Miền/N/min còn Draft; giữ completion riêng từng mức.|7|Chưa chốt|Cần biên soạn/review|

## Quy trình — 40 mục

**Mẫu tương tác đề xuất:** Giữ các phần và ghép kết quả.

| ID / nội dung nguồn | Mục luyện | Điều cần làm trước ready | Kho đích | N/min kiểm tra | Trạng thái flow mới |
|---|---|---|---:|---|---|
|[C2](../practice-curriculum-review-2026-10-24/forms/C2.md)|Cộng thêm số nhỏ, không qua chục|Giữ phần chục ở lại, chỉ thay phần đơn vị; bài ngắn thao tác không cần năm mức giả.|252|20/18|Cần biên soạn/review|
|[C5](../practice-curriculum-review-2026-10-24/forms/C5.md)|Cộng hai số không nhớ|Giữ giá trị theo hàng, cho thấy các tổng đang ghép về cùng câu đích.|655|20/18|Cần biên soạn/review|
|[C5 a](../practice-curriculum-review-2026-10-24/forms/C5a.md)|Trừ hai số không mượn|Giữ hàng chục/đơn vị và phân biệt trừ theo phần với đổi thứ tự toán hạng.|768|20/18|Cần biên soạn/review|
|[C5 b](../practice-curriculum-review-2026-10-24/forms/C5b.md)|Cộng hai số nhỏ có nhớ|Thể hiện phần đơn vị vượt 10 chuyển vào kết quả ra sao; không chỉ ghi “cộng có nhớ”.|344|20/18|Cần biên soạn/review|
|[C6](../practice-curriculum-review-2026-10-24/forms/C6.md)|Cộng hai số có nhớ|Có ví dụ nhớ sang hàng trăm; trung gian được giữ khi cộng đơn vị.|768|20/18|Cần biên soạn/review|
|[C7](../practice-curriculum-review-2026-10-24/forms/C7.md)|Trừ hai số có mượn|Chọn một phương pháp trừ rõ ràng; nếu mượn phải minh họa việc đổi hàng, không chỉ đưa kết quả.|768|20/18|Cần biên soạn/review|
|[C8](../practice-curriculum-review-2026-10-24/forms/C8.md)|Cộng số ba chữ số với số hai chữ số|Giữ hàng trăm trong cấu trúc; dạy trường hợp cộng phần chục/đơn vị tạo nhớ.|768|20/18|Cần biên soạn/review|
|[C9](../practice-curriculum-review-2026-10-24/forms/C9.md)|Trừ số hai chữ số khỏi số ba chữ số|Giữ tổng ban đầu và từng phần đã trừ; giải thích đổi hàng nếu phương pháp dùng mượn.|768|20/18|Cần biên soạn/review|
|[C9 a](../practice-curriculum-review-2026-10-24/forms/C9a.md)|Cộng có nhớ liên tiếp hai hàng|Ví dụ nhớ lan qua hai hàng; rút từng lớp, không xóa đồng thời các dấu nhớ.|768|20/18|Cần biên soạn/review|
|[C10](../practice-curriculum-review-2026-10-24/forms/C10.md)|Cộng hai số ba chữ số|Ghép theo giá trị hàng trăm/chục/đơn vị, không hiển thị lịch sử phép con ở cột rời.|768|20/18|Cần biên soạn/review|
|[C11](../practice-curriculum-review-2026-10-24/forms/C11.md)|Trừ hai số ba chữ số|Có ví dụ trừ phải qua nhiều hàng; chọn một quy trình và giữ ảnh hưởng các bước trước.|768|20/18|Cần biên soạn/review|
|[C12-add](../practice-curriculum-review-2026-10-24/forms/C12-add.md)|Cộng số bốn chữ số với số ba chữ số|Đề vẫn là số 4 chữ số; giữ hàng nghìn trong quá trình cập nhật các phần còn lại.|382|20/18|Cần biên soạn/review|
|[C13](../practice-curriculum-review-2026-10-24/forms/C13.md)|Cộng hai số bốn chữ số|Kiểm tra nhớ lan và kết quả dài; đủ inputMode/độ rộng trên mobile.|768|20/18|Cần biên soạn/review|
|[C14](../practice-curriculum-review-2026-10-24/forms/C14.md)|Trừ hai số bốn chữ số|Có ví dụ qua chữ số 0, giải thích đổi hàng; không coi phép trừ trung gian luôn dễ.|768|20/18|Cần biên soạn/review|
|[M3](../practice-curriculum-review-2026-10-24/forms/M3.md)|Nhân hai chữ số không nhớ|Tích phần chục/đơn vị ở cùng câu; giữ vị trí và ghép đúng giá trị.|29|20/18|Cần biên soạn/review|
|[M4](../practice-curriculum-review-2026-10-24/forms/M4.md)|Nhân 11|Pilot có nhân 10/nhân 1/cộng, rồi bỏ dần ô; review có nhớ và kết quả 4 chữ số trước ready toàn miền.|79|20/18|Pilot local, chưa visualQA|
|[M4 a](../practice-curriculum-review-2026-10-24/forms/M4a.md)|Nhân số hai chữ số nhỏ có nhớ|Có hướng dẫn phép nhân đơn vị tạo nhớ; không chỉ đổi số của M3 rồi bỏ trợ giúp.|39|20/18|Cần biên soạn/review|
|[M5-25](../practice-curriculum-review-2026-10-24/forms/M5-25.md)|Nhân 25 bằng chia trước|Giải thích 25=100÷4; chia đôi hai lần chỉ hợp lệ với miền/biểu diễn đã hỗ trợ.|22|20/18|Cần biên soạn/review|
|[M5-5](../practice-curriculum-review-2026-10-24/forms/M5-5.md)|Nhân 5 bằng chia trước|Giải thích 5=10÷2; xác nhận chia trước không tạo đầu vào ngoài miền, như số thập phân chưa dạy.|448|20/18|Cần biên soạn/review|
|[M6](../practice-curriculum-review-2026-10-24/forms/M6.md)|Nhân hai chữ số có nhớ|Giữ hai tích khi cộng có nhớ; trợ giúp nhân một chữ số với phần đơn vị.|477|20/18|Cần biên soạn/review|
|[M7](../practice-curriculum-review-2026-10-24/forms/M7.md)|Nhân các số từ 12 đến 19|Phép con như 8×17 phải có cách dựng hoặc trợ giúp con, không giả định tự nhiên dễ.|36|20/18|Cần biên soạn/review|
|[M9](../practice-curriculum-review-2026-10-24/forms/M9.md)|Nhân số ba chữ số với một chữ số|Giữ ba tích riêng theo hàng rồi ghép; bỏ dần một tích, không yêu cầu nhớ cả ba ngay.|768|20/18|Cần biên soạn/review|
|[M10](../practice-curriculum-review-2026-10-24/forms/M10.md)|Nhân hai số hai chữ số|Tích theo phần chục có thêm 0 đúng nghĩa; hướng dẫn con nếu 37×4 còn khó.|768|20/18|Cần biên soạn/review|
|[M11](../practice-curriculum-review-2026-10-24/forms/M11.md)|Nhân hai số hai chữ số lớn|Số lớn không tự là mức tự chủ mới; phải phủ các tích con khó và nhớ khi ghép.|768|20/18|Cần biên soạn/review|
|[M12](../practice-curriculum-review-2026-10-24/forms/M12.md)|Nhân số ba chữ số với hai chữ số|Cho mở hướng dẫn con tại phần 3 chữ số×1 chữ số; mobile giữ nguyên câu đích.|768|20/18|Cần biên soạn/review|
|[P1-10](../practice-curriculum-review-2026-10-24/forms/P1-10.md)|Lấy một phần mười|Giải thích một trong 10 phần; một thao tác nên cho đường hỗ trợ rút gọn cần review.|97|20/18|Cần biên soạn/review|
|[P1-50](../practice-curriculum-review-2026-10-24/forms/P1-50.md)|Lấy một nửa|Gắn 50%với một nửa, không tạo thêm thao tác giả để đủ nhiều mức.|241|20/18|Cần biên soạn/review|
|[P2-25](../practice-curriculum-review-2026-10-24/forms/P2-25.md)|Lấy một phần tư|Giữ quan hệ hai lần chia đôi; hình thể hiện vì sao còn một phần tư.|96|20/18|Cần biên soạn/review|
|[P2-75](../practice-curriculum-review-2026-10-24/forms/P2-75.md)|Lấy ba phần tư|Thấy một phần tư rồi ba phần tư; đạt 25%không thay pass 75%.|96|20/18|Cần biên soạn/review|
|[P2-20](../practice-curriculum-review-2026-10-24/forms/P2-20.md)|Lấy một phần năm|Chọn một đường 100%÷5 hoặc nhân 2 rồi÷10; lời học và tập dùng cùng phương pháp tham chiếu.|77|20/18|Cần biên soạn/review|
|[P4-5](../practice-curriculum-review-2026-10-24/forms/P4-5.md)|Tìm 5% từ 10%|Cho thấy 5%là nửa 10%; giữ cùng số gốc và đại lượng phần trăm.|24|20/18|Cần biên soạn/review|
|[P4-15](../practice-curriculum-review-2026-10-24/forms/P4-15.md)|Ghép 10% và 5%|Giữ 10%và 5%ở hai vị trí rồi ghép 15%; không mất số gốc khi tính.|24|20/18|Cần biên soạn/review|
|[P3](../practice-curriculum-review-2026-10-24/forms/P3.md)|Tìm phân số của một số|Chia theo mẫu rồi lấy theo tử; không lẫn tử/mẫu và không tự nhập phân số nếu game chưa cần.|245|20/18|Cần biên soạn/review|
|[P5](../practice-curriculum-review-2026-10-24/forms/P5.md)|Tìm phần trăm là bội của 5%|Tự xác định cần bao nhiêu phần 5%; việc đếm số phần cũng phải được dạy, không chỉ phép nhân cuối.|476|20/18|Cần biên soạn/review|
|[P6-up](../practice-curriculum-review-2026-10-24/forms/P6-up.md)|Tìm giá trị sau khi tăng|Tách giá trị tăng và giá trị mới; đáp án phần trăm chưa phải đáp án câu đích.|196|20/18|Cần biên soạn/review|
|[P6-down](../practice-curriculum-review-2026-10-24/forms/P6-down.md)|Tìm giá trị sau khi giảm|Tách giá trị giảm rồi trừ khỏi gốc; giữ rõ đang hỏi phần giảm hay giá trị sau giảm.|196|20/18|Cần biên soạn/review|
|[SQ13-19](../practice-curriculum-review-2026-10-24/forms/SQ13-19.md)|Bình phương 13–19|Dạy mốc và phần chênh trong đúng miền này; giữ các phần bình phương khi ghép. Ranh giới miền/N/min còn Draft, không gộp mức kế tiếp để đủ 20.|7|Chưa chốt|Cần biên soạn/review|
|[SQ20-29](../practice-curriculum-review-2026-10-24/forms/SQ20-29.md)|Bình phương 20–29|Dạy mốc và phần chênh trong đúng miền này; giữ các phần bình phương khi ghép. Ranh giới miền/N/min còn Draft, không gộp mức kế tiếp để đủ 20.|10|Chưa chốt|Cần biên soạn/review|
|[SQ30-39](../practice-curriculum-review-2026-10-24/forms/SQ30-39.md)|Bình phương 30–39|Dạy mốc và phần chênh trong đúng miền này; giữ các phần bình phương khi ghép. Ranh giới miền/N/min còn Draft, không gộp mức kế tiếp để đủ 20.|10|Chưa chốt|Cần biên soạn/review|
|[SQ40-50](../practice-curriculum-review-2026-10-24/forms/SQ40-50.md)|Bình phương 40–50|Dạy mốc và phần chênh trong đúng miền này; giữ các phần bình phương khi ghép. Ranh giới miền/N/min còn Draft, không gộp mức kế tiếp để đủ 20.|11|Chưa chốt|Cần biên soạn/review|

## Nhận diện — 20 mục

**Mẫu tương tác đề xuất:** Tự chọn quan hệ/mốc → dựng lời giải.

| ID / nội dung nguồn | Mục luyện | Điều cần làm trước ready | Kho đích | N/min kiểm tra | Trạng thái flow mới |
|---|---|---|---:|---|---|
|[C3](../practice-curriculum-review-2026-10-24/forms/C3.md)|Cộng qua hàng chục|Phải tự tìm chục tiếp theo, số còn thiếu và phần còn lại; không chỉ cho sẵn 4 rồi cộng.|387|20/18|C3 cũ, cần lịch mới|
|[C4](../practice-curriculum-review-2026-10-24/forms/C4.md)|Trừ qua hàng chục|Dạy vì sao lùi tới chục rồi trừ nốt; giữ đúng dấu và phần đã trừ.|395|20/18|Cần biên soạn/review|
|[M8](../practice-curriculum-review-2026-10-24/forms/M8.md)|Nhân các số gần 100|Học tự nhận mốc 100, độ thiếu của cả hai số và phần bù; quan hệ này cần dạy trước tính.|171|20/18|Cần biên soạn/review|
|[D3](../practice-curriculum-review-2026-10-24/forms/D3.md)|Tìm số dư|Chặn bởi hai bội kề nhau; số dư là phần còn lại và phải nhỏ hơn số chia.|453|20/18|Cần biên soạn/review|
|[D4](../practice-curriculum-review-2026-10-24/forms/D4.md)|Chia từng phần, thương hai chữ số|Dùng lượng/bội cụ thể, giữ hệ số kèm bội; tự chọn bội hợp lệ rồi đi tiếp theo lựa chọn đó.|84|20/18|Cần biên soạn/review|
|[D4 a](../practice-curriculum-review-2026-10-24/forms/D4a.md)|Chia từng phần, thương 31–79|Thương lớn hơn không đồng nghĩa đã biết chọn bội; dạy cách tìm bội trong miền 31–79.|200|20/18|Cần biên soạn/review|
|[D5](../practice-curriculum-review-2026-10-24/forms/D5.md)|Chia số ba chữ số cho một chữ số|Cần bội phần lớn hơn và đường chia hết phần còn lại; hỗ trợ phép con khi thương còn lớn.|768|20/18|Cần biên soạn/review|
|[D6](../practice-curriculum-review-2026-10-24/forms/D6.md)|Chia số ba chữ số cho hai chữ số|Pilot đã có tìm bội, bội+hệ số, rút ô trừ, direct; chưa coi browser/mobile đã nghiệm thu.|640|20/18|Pilot local, chưa visualQA|
|[D7](../practice-curriculum-review-2026-10-24/forms/D7.md)|Chia số bốn chữ số cho hai chữ số|Không sao chép mốc 10/20/30 củaD6 nếu không giúp giảm phần còn lại; biên soạn mốc phù hợp miền.|768|20/18|Cần biên soạn/review|
|[P7](../practice-curriculum-review-2026-10-24/forms/P7.md)|Tìm số gốc khi biết một tỷ lệ|Tự tìm quan hệ phần–toàn bộ hoặc phép ngược; kiểm tra ngược không được cho trước số gốc để tìm lại.|196|20/18|Cần biên soạn/review|
|[S9-square](../practice-curriculum-review-2026-10-24/forms/S9-square.md)|Bình phương 51–99|Phải dạy chọn mốc/độ chênh; không coi biết công thức 13–50 là tự động xử lý 51–99.|49|20/18|Cần biên soạn/review|
|[ROOT13-19](../practice-curriculum-review-2026-10-24/forms/ROOT13-19.md)|Căn chính phương, căn 13–19|Dạy tự khoanh khoảng, chọn ứng viên và kiểm tra bình phương; mở tính bình phương con tại chỗ, không cho sẵn căn cần tìm. Miền/N/min còn Draft; giữ completion riêng từng mức.|7|Chưa chốt|Cần biên soạn/review|
|[ROOT20-25](../practice-curriculum-review-2026-10-24/forms/ROOT20-25.md)|Căn chính phương, căn 20–25|Dạy tự khoanh khoảng, chọn ứng viên và kiểm tra bình phương; mở tính bình phương con tại chỗ, không cho sẵn căn cần tìm. Miền/N/min còn Draft; giữ completion riêng từng mức.|6|Chưa chốt|Cần biên soạn/review|
|[ROOT26-35](../practice-curriculum-review-2026-10-24/forms/ROOT26-35.md)|Căn chính phương, căn 26–35|Dạy tự khoanh khoảng, chọn ứng viên và kiểm tra bình phương; mở tính bình phương con tại chỗ, không cho sẵn căn cần tìm. Miền/N/min còn Draft; giữ completion riêng từng mức.|10|Chưa chốt|Cần biên soạn/review|
|[ROOT36-50](../practice-curriculum-review-2026-10-24/forms/ROOT36-50.md)|Căn chính phương, căn 36–50|Dạy tự khoanh khoảng, chọn ứng viên và kiểm tra bình phương; mở tính bình phương con tại chỗ, không cho sẵn căn cần tìm. Miền/N/min còn Draft; giữ completion riêng từng mức.|15|Chưa chốt|Cần biên soạn/review|
|[S9-root](../practice-curriculum-review-2026-10-24/forms/S9-root.md)|Căn chính phương, căn 51–99|Tìm khoảng và ứng viên trong 51–99; căn là tác vụ độc lập, không lấy pass bình phương thay thế.|49|20/18|Cần biên soạn/review|
|[X1](../practice-curriculum-review-2026-10-24/forms/X1.md)|Tìm số hạng còn thiếu một chữ số|Tự nhận phần thiếu từ tổng; không coi kiểm tra ngược là bước tìm đáp án.|112|20/18|Cần biên soạn/review|
|[X3](../practice-curriculum-review-2026-10-24/forms/X3.md)|Tìm số hạng còn thiếu hai chữ số|Mở hướng dẫn phép trừ con khi cần; giữ vai trò số đã biết/tổng/ẩn.|768|20/18|Cần biên soạn/review|
|[X4](../practice-curriculum-review-2026-10-24/forms/X4.md)|Tìm thừa số còn thiếu|Nhận quan hệ nhân–chia để tìm thừa số; map đúng cả tác vụ biến đổi từLeo Tháp.|126|20/18|Cần biên soạn/review|
|[X7](../practice-curriculum-review-2026-10-24/forms/X7.md)|Nhân hai số cách đều một mốc|Tự nhận mốc giữa và hai độ chênh bằng nhau; không lấy ví dụ 29×11 làm mẫu mặc định chỉ vì trùngNhân 11.|72|20/18|Cần biên soạn/review|

## Phối hợp — 14 mục

**Mẫu tương tác đề xuất:** Chọn cụm hợp lệ → thay tại chỗ.

| ID / nội dung nguồn | Mục luyện | Điều cần làm trước ready | Kho đích | N/min kiểm tra | Trạng thái flow mới |
|---|---|---|---:|---|---|
|[C12-chain](../practice-curriculum-review-2026-10-24/forms/C12-chain.md)|Cộng rồi trừ trong chuỗi ba số|Nếu dạy trái sang phải, lời dẫn nhất quán; nếu cho nhóm hạng thuận tiện phải có validator riêng.|386|20/18|Cần biên soạn/review|
|[X2-add](../practice-curriculum-review-2026-10-24/forms/X2-add.md)|Nhân trước, cộng sau|Pilot tự chọn cụm nhân và thay tại chỗ; không tính 15+3 trước; giữ nhánh cộng riêng.|391|20/18|Pilot local, chưa visualQA|
|[X2-sub](../practice-curriculum-review-2026-10-24/forms/X2-sub.md)|Nhân trước, trừ sau|Pilot giữ dấu trừ khi thay tích; không lẫn 30−3 với cụm được ưu tiên; nhánh trừ riêng.|377|20/18|Pilot local, chưa visualQA|
|[X5-add](../practice-curriculum-review-2026-10-24/forms/X5-add.md)|Tính ngoặc cộng rồi nhân|Tự chọn ngoặc trước, thay tổng ngoặc tại chỗ rồi nhân; không đổi ưu tiên khi rút hỗ trợ.|387|20/18|Cần biên soạn/review|
|[X5-sub](../practice-curriculum-review-2026-10-24/forms/X5-sub.md)|Tính ngoặc trừ rồi nhân|Tính hiệu trong ngoặc trước nhân; giữ dấu và thứ tự trong ngoặc.|381|20/18|Cần biên soạn/review|
|[X5 a-add](../practice-curriculum-review-2026-10-24/forms/X5a-add.md)|Ngoặc, nhân, rồi cộng|Giữ ba lớp: ngoặc→nhân→cộng cuối; mỗi lớp xong thay ngay trong biểu thức.|391|20/18|Cần biên soạn/review|
|[X5 a-sub](../practice-curriculum-review-2026-10-24/forms/X5a-sub.md)|Ngoặc, nhân, rồi trừ|Giữ ba lớp và dấu trừ cuối; không gộp các phép khi người chơi còn chưa thấy liên hệ.|377|20/18|Cần biên soạn/review|
|[X6-add](../practice-curriculum-review-2026-10-24/forms/X6-add.md)|Nhân và chia rồi cộng|Hai cụm nhân/chia độc lập, có thể làm theo cả hai thứ tự hợp lệ; ghép sau khi có đủ.|384|20/18|Cần biên soạn/review|
|[X6-sub](../practice-curriculum-review-2026-10-24/forms/X6-sub.md)|Nhân và chia rồi trừ|Hai cụm độc lập nhưng phép trừ cuối có thứ tự; chấp nhận các đường hợp lệ và giữ dấu.|384|20/18|Cần biên soạn/review|
|[X8-square-root](../practice-curriculum-review-2026-10-24/forms/X8-square-root.md)|Bình phương rồi trừ căn|Giữ bình phương và căn như hai cụm độc lập; kết quả thay tại chỗ trước lấy hiệu.|77|20/18|Cần biên soạn/review|
|[X8-root-square](../practice-curriculum-review-2026-10-24/forms/X8-root-square.md)|Căn cộng bình phương rồi trừ|Hai cụm căn/bình phương trước, sau đó cộng/trừ đúng thứ tự; không khóa một nhánh độc lập vô cớ.|691|20/18|Cần biên soạn/review|
|[X9](../practice-curriculum-review-2026-10-24/forms/X9.md)|Căn trong ngoặc rồi nhân|Căn trong ngoặc→hoàn thành ngoặc→nhân ngoài; mở trợ giúp căn tại chỗ khi cần.|768|20/18|Cần biên soạn/review|
|[T1-times 25-root](../practice-curriculum-review-2026-10-24/forms/T1-times25-root.md)|Nhân 25 cộng căn lớn|Phối hợp hai phương pháp nhân 25  và căn; trợ giúp con vẫn giữ đề lớn và kết quả nhánh kia.|291|20/18|Cần biên soạn/review|
|[T1-square-product](../practice-curriculum-review-2026-10-24/forms/T1-square-product.md)|Bình phương lớn trừ một tích|Bình phương và tích đều có nhiều thao tác; thu gọn từng cụm tại chỗ, không dựng một màn dày mọi bước.|477|20/18|Cần biên soạn/review|

## Rule chuyển từng dòng thành bài ready

1. Review phạm vi/nhóm và lấy một câu đích thật, không lấy tên dạng làm bằng chứng đã biết cách dạy.
2. Dạy rõ việc phải tự tìm, mọi phép con khó và đường sai/hint. Chuyển chuỗi bước cũ thành cấu trúc giữ kết quả.
3. Viết nhiệm vụ thực tế ở từng mức, xác định dữ kiện cho sẵn/được suy ra/đã nhập đúng; bỏ một lớp mỗi lần.
4. Khóa coverage, inputMode, canonical fact, assessment và benchmark của đúng nguồn; ngoại lệ thiếu N/min chưa phát hành bài đo.
5. Test logic và đường hợp lệ, visual/mobile thực tế, mapping/complete/migrate; chỉ đánh readytrong phạm vi đủ bằng chứng.

**Không thay đổi:** curriculum/form snapshot cũ, code game/selector, thành tích và database. FileJSONlà checklist, không có quyền chạy tự động để tạo/đóng mục tiêu.
