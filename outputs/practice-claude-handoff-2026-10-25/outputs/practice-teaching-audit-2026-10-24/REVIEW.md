# Audit nội dung và luồng học của toàn bộ dạng luyện tập

Ngày 24/10/2026. **Trạng thái: kết quả audit và đề xuất Draft, chưa được Huy duyệt để triển khai.** Không sửa app, benchmark, tiến độ hoặc dữ liệu người chơi; không push/deploy.

## Kết luận

Vấn đề người chơi gặp ở 2¹¹ xuất hiện ở nhiều dạng khác. Nguyên nhân chung: chương trình phân rã được phép toán, nhưng chưa bảo đảm người chơi đã được dạy cách tìm kết quả của mỗi phần. Có lời giải số học đúng không đồng nghĩa có hướng dẫn hữu ích cho người chưa biết làm.

| Mức | Số mục | Ý nghĩa |
| --- | ---: | --- |
| A | 17 | Cần biên soạn lại phần dạy hoặc nấc tư duy; chỉ thêm nút hướng dẫn là chưa đủ. |
| B | 35 | Khung thao tác nhìn chung dùng được; thiếu ví dụ đại diện, giải thích phép con hoặc hỗ trợ đúng lúc. |
| C | 8 | Chưa thấy cần đổi cấu trúc trong các mẫu đã đọc; vẫn chịu vấn đề luồng học chung. Không phải chứng nhận đã đạt chất lượng học tập. |

Đây là phân loại chuyên môn sản phẩm từ nội dung/code, không phải tỷ lệ người chơi gặp lỗi hay đo hiệu quả giáo dục. Không suy ra “52 dạng không thể chơi”; 52 mục có thay đổi nội dung cụ thể được đề xuất ngoài sửa luồng chung.

## Phạm vi và bằng chứng

- Checkout `work/practice-operation-v1`, branch `codex/practice-operation-v1`, HEAD `b67b2feccbe2b014b4cdeeb438518750054e5fdd`, working tree sạch lúc kiểm tra đầu/cuối. Staging không được kiểm tra hoặc cập nhật trong lượt này.
- Toàn bộ **65 mã dạng nguồn → 60 mục luyện → 74 nhánh phương pháp → 226 điểm vào bước**.
- Đọc 74 ví dụ phương pháp và 226 ví dụ bước, cấu trúc phép con, rule gộp và lời giải sinh theo câu.
- Khởi tạo owner giả lập trong bộ nhớ, gọi đúng hàm runtime ở từng điểm vào: **226/226 trả bài sẵn sàng với 20 câu, tổng 4.520 câu sinh mẫu**. Giữ 293 mẫu đại diện để đọc lời giải: câu đầu, đại diện nguồn trong nhóm và mẫu có lời giải dài. Không phải 4.520 câu đã chơi bằng UI hoặc đã được giáo viên duyệt từng câu.
- Hai ảnh do Huy gửi xác nhận vấn đề trên màn chuẩn bị và màn chơi lũy thừa. Không có ảnh live mới cho 59 mục khác: browser local trước đó bị URL policy chặn; không dùng đường vòng. Những kết luận nội dung ở các mục khác dựa vào source/runtime, không phải nghiệm thu hình ảnh toàn bộ thư viện.
- Dữ liệu chi tiết: [inventory.json](inventory.json), [bảng phân loại](classifications.json), [phụ lục 74 nhánh/226 bước](METHODS.md), [script lấy mẫu](inspect.mjs). Chạy script từ thư mục `work/practice-operation-v1/server` bằng `node --import tsx ../../../outputs/practice-teaching-audit-2026-10-24/inspect.mjs`.

### Ảnh bằng chứng người dùng

Màn chuẩn bị chỉ giới thiệu 3², trong khi phạm vi ghi cả 2⁷–2¹¹ và lập phương:

![Màn chuẩn bị lũy thừa do Huy cung cấp](01-user-power-prep.png)

Màn chơi hỏi 2¹¹ trong 5,46 giây, không có hướng dẫn ngay tại câu:

![Màn chơi 2¹¹ do Huy cung cấp](02-user-power-play.png)

## Audit luồng từ góc nhìn người chơi

| Chặng | Điều hiện có | Vấn đề và mức chắc chắn | Đề xuất |
| --- | --- | --- | --- |
| Chọn dạng/bước | Tên, ví dụ, bước đã đạt, mốc thời gian | Tên nhóm/ví dụ đơn lẻ có thể làm người chơi hiểu hẹp hơn miền câu thực tế. Xác nhận trên ảnh lũy thừa; source cho các dạng khác. | Nói rõ các trường hợp sẽ gặp, giới thiệu đủ phương pháp trước khi đo. |
| Chuẩn bị | Lời dẫn ngắn; cách làm chi tiết nằm dưới CTA, mặc định thu gọn | Dễ vào làm mà chưa thấy cách làm. Một ví dụ dễ nhất không đại diện cho cả miền. Xác nhận từ ảnh và code. | Lối “Học cách làm” rõ trước lượt đo; người đã biết được vào luyện thẳng. |
| Học qua thao tác | Có các bài phép con tính giờ | Chưa có lượt làm theo hướng dẫn không tính giờ; phép con có thể vẫn khó. Source xác nhận. | Cho thao tác với ví dụ có hỗ trợ; giảm hỗ trợ trước lượt tự làm. Không biến mọi phần học thành một gate 20 câu. |
| Làm 20 câu | Giữ bố cục game, benchmark từng câu, tự chấm | Không có nút nhờ hướng dẫn ở UI này; câu được trộn theo biến thể/lịch sử, không theo độ khó tăng dần trong bài. Source xác nhận. | Giữ geometry game; thêm cách mở hướng dẫn, tách phần học tăng dần khỏi bài đo hỗn hợp. |
| Sai hoặc quá giờ | Feedback tự chuyển sau 700 ms; xem lời giải chi tiết ở kết quả | Không đủ cơ hội sửa hiểu nhầm ngay lần đầu; lời giải đôi khi chỉ nhắc lại đáp án. Source xác nhận. | Có hành động dừng xem cách làm; phần giải thích chờ người chơi đọc rồi tiếp tục. Câu đã trợ giúp không tính tự làm đạt chuẩn. |
| Xem lại/luyện lại | Đã có nhóm Sai/Hết giờ/Chậm và chi tiết | Phân nhóm kết quả không tự chữa được nội dung hướng dẫn thiếu. | Giữ tổng hợp gọn; chi tiết phải chỉ ra cách tìm đáp án và cho thử lại có hỗ trợ. |

## 17 mục cần sửa phần dạy hoặc nấc tư duy trước

### 1. Lũy thừa, căn và bình phương: 4 mục

- **G_POWER_RECALL — Nhớ lũy thừa cơ bản:** 23 kiến thức kết quả của ba họ: bình phương 3–12 (10), 2⁷–2¹¹ (5), lập phương 3–10 (8). Chỉ có ví dụ 3². Lời giải 2¹¹ là nhân liên tiếp mười một số 2, chưa đưa mốc gấp đôi để tìm 2048. Cần phần học riêng từng họ rồi mới trộn để kiểm tra nhớ.
- **G_ROOT_RECALL — Căn 6–50:** ví dụ √36; câu thực tế có √2116. Lời giải “46 × 46 = 2116; √2116 = 46” chỉ giúp kiểm tra số 46 sau khi đã biết nó, chưa giúp tìm ra 46. Cần dạy quan hệ căn–bình phương và cách tìm khoảng/ứng viên, hoặc nói rõ đây là ôn các kết quả đã học theo dải.
- **G_SQUARE_METHOD — Bình phương 13–50:** dùng mốc 10/25, nhưng chưa dạy chọn mốc và vì sao ghép các phần đó. Phần chênh lại cần bình phương, có thể tiếp tục khó. Cần chọn mốc phù hợp và giải đến thao tác người học làm được.
- **S9 — Bình phương 51–99/căn số lớn:** ví dụ 51² dùng phần chênh 1² rất dễ; câu khác có thể yêu cầu 37² trong một bước rồi chỉ cho “37 × 37 = 1369”. Nhánh căn cũng chỉ nhân ngược đáp án. Cần biên soạn riêng hai phương pháp, không dùng một ví dụ suy biến đại diện cả miền.

### 2. Chia cần tìm/ước lượng thương: 6 mục

**D3, D4, D4a, D5, D6, D7.** Đường chia phần lớn → phần dư → ghép thương có ý tưởng hợp lý, nhưng bước khó nhất là tìm phần thương ban đầu chưa được dạy.

- D3 hỏi thương nguyên của 59 ÷ 7 rồi lời giải chỉ cho 8. Ví dụ 73 ÷ 3 bắt đầu luôn từ 24 nhóm.
- D4 hỏi “Phần chục của thương 112 ÷ 4”, cho kết quả 20 mà chưa nói chọn 20 thế nào. Có thể dạy 4 × 20 = 80 ≤ 112 < 4 × 30 = 120, còn 32; 32 ÷ 4 = 8; tổng 28. Các phép so sánh chỉ là gợi ý trực quan, không yêu cầu nhập biểu thức vào numpad.
- D5 có thương ba chữ số nhưng phần 130 vẫn được gom vào tên “phần chục”. Cần giải thích theo hàng/khối phù hợp.
- D6/D7 có lời giải “Dùng bảng nhân 23/39”; không nên giả định người học thuộc các bảng đó. Cần dạy thử bội, ước lượng, kiểm tra và điều chỉnh, đồng thời chỉ cách nhân số chia.

### 3. Phần trăm: 3 mục

- **P5 — Phần trăm tổng quát:** ví dụ 15% nói “10% + 5%”, các thao tác lại dùng “5% × 3”. Hai cách đều đúng, nhưng sự chuyển phương pháp chưa được giải thích. Câu 65% của 120 dùng 120 ÷ 20 = 6 rồi 6 × 13 = 78: phải dạy vì sao có 13 nhóm 5%.
- **P6 — Tăng/giảm phần trăm:** thiếu giải thích số gốc và phần thay đổi; không thể chỉ dùng lời dẫn “tìm phần dễ tính”. Cần ví dụ tăng và giảm riêng, kết nối phần thay đổi với số ban đầu.
- **P7 — Tìm số gốc:** lời dẫn giống bài tính xuôi. Cần dạy vì sao số gốc = phần đã biết × 100 ÷ p. Giữ nhân 100 trước để các ô nhập vẫn là số nguyên; không vô tình tạo yêu cầu nhập số thập phân qua bước tìm 1%.

### 4. Đổi phương pháp/biểu thức nhiều kỹ năng: 4 mục

- **X7 — Hiệu hai bình phương:** 29 × 11 biến thành 20² − 9², nhưng chưa dạy tìm mốc giữa 20, khoảng lệch 9, và lý do phép đổi đúng. Lời dẫn về ngoặc/nhân/chia không giải thích được mẹo này.
- **X8 — Hỗn hợp lũy thừa/căn:** bài con cho sẵn giá trị căn/bình phương rồi chỉ luyện cộng trừ. Làm thẳng lại đòi tự tìm các giá trị đó. Thiếu đoạn học và giảm hỗ trợ.
- **X9 — Nhiều tầng:** tương tự ở căn và nhân hai chữ số. Ví dụ √64 + 2 thành 10 che mất độ khó ở câu (√196 + 13) × 15.
- **T1 — Chuỗi hai tầng:** các nhánh cần bình phương, nhân hai số, ×25 và căn; lời giải có chỗ chỉ nhắc kết quả. Việc bỏ một gate do chỉ có 19 phép ×25 không có nghĩa được bỏ phần dạy ×25.

## 35 mục giữ khung nhưng cần bổ sung

- **Cộng/trừ:** C1, C2, C3, C4, C5b, C6, C7, C8, C9, C9a, C10, C11, C12, C13, C14. Thiếu ví dụ phủ nhớ/mượn, hoặc phép con có nhớ/mượn chỉ hiện đáp án. C3 dùng 12 + 8 dừng ngay 20 nên không dạy phần còn lại; nên dùng 16 + 7 = 16 + 4 + 3. C10 dùng số có hàng chục bằng 0 khiến các bước đổi ví dụ. Nhãn “phần trăm” cần đổi “hàng trăm”.
- **Nhân:** M1, M2, M3, M4a, M6, M7, M8, M9, M10, M11, M12. Bảng nhân cần lối học nếu chưa thuộc; phép nhân con nhiều chữ số cần cách tính, không chỉ kết quả. M8 thiếu ví dụ phía trên 100; M9 dùng 105 có hàng chục bằng 0; M10/M11 chưa chỉ rõ × số tròn chục.
- **Chia theo bảng:** D1, D2. Nhân ngược là gợi ý hợp lý với người đã thuộc bảng nhưng chưa phải cách học cho người chưa nhớ.
- **Phần trăm/phân số:** P2, P3. Giữ đường, giải thích phần tư/một phần năm và tử/mẫu, tránh tách số thành chính nó cộng 0.
- **Tìm ẩn/biểu thức:** X3, X4, X5, X5a, X6. Quy tắc đổi phép hoặc thứ tự làm nhìn chung đúng; cần hỗ trợ phép con tại nơi người chơi bị vướng.

**8 mục chưa thấy cần thay cấu trúc:** C5, C5a, M4 (Nhân 11), M5, P1, P4, X1, X2. Vẫn bổ sung học/trợ giúp chung và ví dụ phủ biến thể; không mặc định mọi dạng cần ba bài.

## Nguyên nhân trong implementation

1. Dùng cấu trúc phép toán để sinh đường và lời giải; thiếu lớp mô tả kiến thức tiên quyết, lý do chọn phương pháp và chiến lược tìm kết quả.
2. Chọn một ví dụ ngắn/dễ, đôi khi có số 0 hoặc 1, nên bỏ qua thao tác xuất hiện trong câu khó.
3. Lời giải dự phòng chỉ là `phép tính = đáp án`. Với căn hoặc chia, lời giải thường dùng chính đáp án cần tìm để giải thích ngược.
4. Đã chọn bỏ một số bài phép con để đáp ứng kho 20 câu, nhưng chưa có phần học thay thế cho kỹ năng bị bỏ.
5. Phần luyện tính giờ đang nhận cả vai trò học mới và kiểm tra độ thuần thục; không có đoạn học theo nhịp người chơi.
6. Kiểm thử hiện có xác nhận kết quả toán học, kho câu, phân phối và chuyển trạng thái. Những kiểm tra đó chưa xác nhận nội dung giúp người chưa biết tự tìm đáp án.

## Đề xuất rule nội dung và luồng mới — Draft

### Giữ bài đo; bổ sung việc học trước và trong khi luyện

**Chọn dạng → học cách làm hoặc vào luyện thẳng → thử có hỗ trợ → tự làm 20 câu → xem kết quả/luyện lại.**

- Người mới thấy một ví dụ có số cụ thể, mỗi thao tác nói rõ làm gì và vì sao. Ví dụ phải có thao tác chính của dạng, không chọn 0/1 để né khó.
- Tiếp theo là vài thao tác người chơi tự nhập với gợi ý, không đếm ngược. Đây là phần học, không phải bài bắt buộc 20 câu và không cấp pass.
- Giảm hỗ trợ theo thứ tự: có kết quả con → tự tìm kết quả con → tự làm toàn phép. Những kỹ năng nền phức tạp có phần giải thích hoặc lối sang bài tương đương; không tự chọn đường bằng log cá nhân trong luyện tự do.
- Người đã biết được bấm vào luyện thẳng. Không thêm onboarding dài hoặc bài kiểm tra chẩn đoán bắt buộc.
- Bài đo vẫn **20 câu, cần 18 câu đúng, tự làm và kịp benchmark hiện hành**. Chưa đề xuất đổi d, hạ mốc, hoặc chấm đạt chỉ vì đã xem bài học.
- Màn làm bài giữ vị trí phép tính, keypad, thanh và feedback đã duyệt. Cho mở “Cách làm” ngay tại câu; thời gian dừng, đánh dấu đã trợ giúp, câu đó không tính tự làm đạt chuẩn. Không tự chạy tiếp trong lúc đọc.
- Sau sai/quá giờ có lối xem giải thích và thử lại; lượt thử có trợ giúp không thay kết quả lần đầu. Nút tiếp tục do người chơi chủ động khi đã mở lời giải.
- Bài học có thể tăng độ khó từ dễ đến khó theo biến thể đã giới thiệu. Bài đo sau học có thể trộn để kiểm tra tổng hợp; cần mô tả rõ hai mục đích này.

### Ba mẫu biên soạn

| Loại | Cách dạy cần có | Ví dụ |
| --- | --- | --- |
| Nhớ kết quả | Chia họ kiến thức, mốc dễ nhớ/cách suy ra, ôn từng nhóm trước khi trộn | 2⁷ = 128 → gấp đôi lần lượt tới 2¹¹; bình phương và lập phương được giới thiệu riêng. |
| Tính theo phương pháp | Dạy vì sao tách như vậy và cách tìm từng phần; lời giải không dừng ở phép con khó | Chia: tìm mốc bội → kiểm tra → chia phần dư → ghép thương. |
| Biểu thức/đổi dạng | Dạy nhận cấu trúc, kiến thức nền cần dùng, thay kết quả con và giảm gợi ý | X7 nhận mốc giữa; X8 học căn/bình phương rồi mới ghép. |

### Giải quyết kho nhỏ mà vẫn giữ 20/18

Không thể biến năm câu 2⁷–2¹¹ thành một bài **20 kết quả độc lập** chỉ bằng đảo thứ tự hay đổi cách viết. Đó vẫn là cùng kiến thức cần nhớ. Không nên kéo thêm miền số chưa được duyệt chỉ để đủ kho.

Đề xuất giữ nhóm 23 kiến thức lũy thừa cho bài đo trộn 20 câu như hiện tại, nhưng có ba phần học riêng trước đó. Phần học không bắt buộc 20 câu. Với các thao tác nền bị bỏ do kho nhỏ ở C2/M3/M4a/X8/X9/T1, khôi phục phần học có hỗ trợ; không tự khôi phục tất cả thành gate 20 câu.

Phải phân biệt “tự nhớ lại ở lượt này” với “chưa từng nhìn đáp án”. Các phần học mới cần ghi nhận trợ giúp/phơi lộ đúng theo rule hiện hành, không âm thầm làm cạn kho 24 giờ hoặc tự bỏ rule chống lộ đáp án. Nếu vẫn yêu cầu 20 câu chưa lộ trước đó ngay sau khi dạy hết 23 fact, hai yêu cầu xung đột về sức chứa; cần chốt cách tách lượt học và lượt đo trước khi code. Bản Draft này không tự đổi policy đó.

### Checklist biên soạn cho mỗi phương pháp

1. Mục tiêu tư duy và kiến thức cần có được gọi tên.
2. Phương pháp có lý do, không lấy chính đáp án cần tìm làm giả thiết.
3. Ví dụ có đủ thao tác chính; phủ các nhánh khác nhau về cách nghĩ (nhớ/mượn, tăng/giảm, trên/dưới mốc).
4. Mỗi phép con khó có hướng dẫn tiếp hoặc bài nền rõ; không lặp lại chính bài khó ở cấp thấp hơn mà chỉ đổi tên.
5. Có lượt người chơi nhập với hỗ trợ và lối bỏ qua cho người đã biết.
6. Lời giải câu thực tế khớp phương pháp vừa học; không thay chiến lược mà không giải thích.
7. Tách phần học và phần đo; giữ hợp đồng 20/18/benchmark và xử lý trợ giúp rõ.
8. Kiểm tra kho hữu hạn/phơi lộ, tương thích keypad và nội dung cũ trước khi thêm gate/miền số.
9. Duyệt tính đúng toán học **và** duyệt khả năng lần theo lời giải; sau đó thử với người chưa biết phương pháp. Lượt audit hiện tại chưa có thử nghiệm người học này.

### Thứ tự xử lý đề xuất

1. Làm mẫu **Nhớ lũy thừa + D4 + P7 + X7**: bốn kiểu thiếu khác nhau. Chốt nội dung và trải nghiệm học/trợ giúp trước khi nhân rộng. Có thể dùng Nhân 11 làm đối chứng cho khung đã hợp lý.
2. Áp dụng luồng học/trợ giúp chung, giữ bố cục chơi quen thuộc. Chốt tương tác với cửa sổ phơi lộ trước khi nối chấm điểm.
3. Viết lại phần dạy cho 17 mục A; bổ sung theo bảng 35 mục B; giữ cấu trúc 8 mục C nếu không xuất hiện bằng chứng mới.
4. Kiểm tra đủ biến thể, độ khó đại diện, không chỉ đủ câu/đúng đáp án; kiểm tra màn học và sai/quá giờ trên desktop/mobile khi browser cho phép. Không cần đẩy staging trong giai đoạn đề xuất này.

## Khả năng tiếp cận và giới hạn

- Nhãn “phần chục của thương”, “phần trăm” và lời dẫn chung tăng gánh nặng hiểu thuật ngữ; có bằng chứng source. Cần giải thích bằng số cụ thể và gọi đúng hàng.
- Đồng hồ ngay từ lần đầu gặp kiến thức có thể cản trở việc đọc; đây là rủi ro UX từ luồng, chưa có số liệu người dùng để định lượng.
- Cần kiểm tra đọc số mũ/căn bằng screen reader và focus khi mở trợ giúp. Chưa kiểm tra assistive technology; không khẳng định pass/fail WCAG.
- 16 nhánh chỉ có một bước không tự động là lỗi. 92/293 mẫu giữ lại có lời giải một dòng cũng chỉ là cờ để đọc tiếp, không phải 92 lỗi; phép nhớ đơn giản có thể dùng lời giải ngắn.

## Bảng rà soát đủ 60 mục

A/B/C theo định nghĩa đầu báo cáo. Mỗi hàng là một mục người chơi thấy; cột mã nguồn cho biết các nhóm được gộp. Số bước là tổng qua các nhánh của mục.

| Mục / nguồn | Mức | Nhánh / bước | Vấn đề quan sát | Đề xuất |
| --- | --- | ---: | --- | --- |
| **C1 — 1 chữ số + 1 chữ số**<br>Nguồn: C1 | B | 1 / 1 | Ví dụ cộng đôi3+3 không giới thiệu trường hợp9+5 cần bù10; guide của câu9+5 có chiến lược nhưng chỉ tới sau bài. | Giữ một bước; thêm ví dụ cộng đôi và qua10, hướng dẫn được mở ngay khi cần. |
| **C2 — 2 chữ số + 1 chữ số, không nhớ**<br>Nguồn: C2 | B | 1 / 1 | Có cách tách đơn vị/chục trong ví dụ, nhưng đã bỏ bài thao tác riêng vì miền nền nhỏ; chỉ còn làm thẳng có giờ. | Giữ20câu làm thẳng; thêm lượt làm theo hướng dẫn tách đơn vị→ghép chục, không ép thành một bài20 phép đơn vị trùng nhau. |
| **C3 — 2 chữ số + 1 chữ số, có nhớ**<br>Nguồn: C3 | B | 1 / 3 | Ví dụ12+8 dừng đúng20 nên không minh họa bước cộng phần còn lại; câu thực tế16+7 cần cả hai thao tác. | Dùng ví dụ có phần dư như16+7=16+4+3; giải thích chọn4 để lên20, không chỉ hiện16+4=20. |
| **C4 — 2 chữ số − 1 chữ số, có mượn**<br>Nguồn: C4 | B | 1 / 3 | Có tách về chục rồi trừ tiếp, nhưng guide bước40−2 chỉ cho38. | Giữ đường; minh họa trừ qua chục bằng đếm lùi/tách2, hỗ trợ tại câu đang vướng. |
| **C5 — 2 chữ số + 2 chữ số, không nhớ**<br>Nguồn: C5 | C | 1 / 3 | Tách số hạng thành chục+đơn vị phù hợp miền không nhớ; chưa thấy phải thay cấu trúc bước trong mẫu. | Giữ đường; thêm phần học/giải thích tại câu dùng chung, không tạo thêm gate. |
| **C5a — 2 chữ số − 2 chữ số, không mượn**<br>Nguồn: C5a | C | 1 / 3 | Tách số trừ thành chục+đơn vị phù hợp miền không mượn. | Giữ đường; minh họa giá trị hàng và duy trì một ví dụ xuyên suốt. |
| **C5b — 2 chữ số nhỏ + 2 chữ số, có nhớ**<br>Nguồn: C5b | B | 1 / 3 | Điểm khó là21+9/77+5 qua chục, nhưng bước đơn vị thường chỉ hiện đáp án. | Giải thích bù chục ở chính thao tác cuối, không chỉ tách số hạng ban đầu. |
| **C6 — 2 chữ số + 2 chữ số, có nhớ**<br>Nguồn: C6 | B | 1 / 3 | Có tách chục/đơn vị nhưng129+7=136 không chỉ cách xử lý nhớ; mẫu13+17 chưa phủ nhớ sang trăm. | Dạy bù10 và một ca nhớ sang trăm; chỉ trộn ca khó sau khi đã giới thiệu. |
| **C7 — 2 chữ số − 2 chữ số, có mượn**<br>Nguồn: C7 | B | 1 / 3 | Guide21−4=17/10−9=1 không chỉ cách mượn hoặc lùi qua chục. | Dạy trừ về chục rồi phần còn lại; giữ các bước đã có. |
| **C8 — 3 chữ số + 2 chữ số, có nhớ**<br>Nguồn: C8 | B | 1 / 3 | Bài tách chục/đơn vị nhưng câu365+8 vẫn cần bù10 mà guide chỉ ghi373. | Bổ sung cách bù10, chuyển qua trăm khi xuất hiện. |
| **C9 — 3 chữ số − 2 chữ số, có mượn**<br>Nguồn: C9 | B | 1 / 3 | Phép con700−30 hoặc424−8 có mượn nhưng chỉ hiện kết quả. | Dạy mượn qua số0 và tách qua chục/trăm, hỗ trợ trong câu. |
| **C9a — 3 chữ số + 2 chữ số, nhớ hai hàng**<br>Nguồn: C9a | B | 1 / 3 | Đích yêu cầu nhớ hai hàng; đường hiện vẫn tách hai phần và các phép con không chỉ sự chuyển hàng. | Một ví dụ nhớ hai hàng đầy đủ, tô mốc đổi chục/trăm, không áp thêm thời gian mới. |
| **C10 — 3 chữ số + 3 chữ số, có nhớ**<br>Nguồn: C10 | B | 1 / 4 | Ví dụ126+107 bỏ phần chục; vào bước chục lại dùng ví dụ khác. NhãnTính phần trăm dễ bị hiểu thành%. | Chọn ví dụ có đủ trăm/chục/đơn vị và nhớ; đổi thànhTính hàng trăm. |
| **C11 — 3 chữ số − 3 chữ số, có mượn**<br>Nguồn: C11 | B | 1 / 4 | Có đường trăm/chục/đơn vị nhưng các phép102−80/22−9 chưa giải thích mượn; nhãnphần trăm mơ hồ. | Thêm ca mượn qua0 và lời giải tầng dưới; tên hàng trăm rõ. |
| **C12 — 4 chữ số + 3 chữ số, hoặc chuỗi 3 số**<br>Nguồn: C12 | B | 2 / 7 | Hai nhánh cộng lớn/chuỗi cộng-trừ; nhánh chuỗi dùng lời dẫn ngoặc/nhân/chia không liên quan. Nhánh cộng có tênphần trăm. | Dạy riêng giá trị hàng và quy tắc trái sang phải của cộng/trừ; giữ nhánh tách biệt. |
| **C13 — 4 chữ số + 4 chữ số, có nhớ**<br>Nguồn: C13 | B | 1 / 5 | Các phép con10954+40/10011+9 vẫn có nhớ; tách theo hàng không giải thích cách nhẩm chỗ nhớ. | Dạy rõ mốc bù hàng; gọi tênhàng nghìn/hàng trăm/hàng chục, không chỉ dán kết quả. |
| **C14 — 4 chữ số − 4 chữ số, có mượn**<br>Nguồn: C14 | B | 1 / 5 | Các bước theo hàng vẫn chứa phép trừ có mượn; guide chỉ viết kết quả; tênphần trăm mơ hồ. | Thêm ví dụ mượn qua0 và câu gợi ý tách số trừ; đổi nhãn hàng. |
| **M1 — Bảng nhân 2–5**<br>Nguồn: M1 | B | 1 / 1 | Một bài nhớ toàn bảng2–5, ví dụ2×2; guide thực tế4×4 chỉ cho16. | Tổ chức ôn theo bảng, dùng nhóm bằng nhau/gấp đôi; sau phần học mới kiểm tra hỗn hợp20câu. |
| **M2 — Bảng nhân 6–9**<br>Nguồn: M2 | B | 1 / 1 | Ví dụ6×3 bằng cộng6số3 chưa giúp nhẩm nhanh7×8/9×9; guide chỉ cho tích. | Ôn các bảng6–9 với mốc dễ và cách suy ra fact; cho tự chọn vào làm thẳng nếu đã biết. |
| **M3 — 2 chữ số × 1 chữ số, không nhớ**<br>Nguồn: M3 | B | 1 / 1 | Rút thành một bài làm thẳng; ví dụ11×2 giản lược nhân đơn vị×1 nên không lộ đủ việc nhân hai phần. | Ví dụ không suy biến như23×3; làm theo chục/đơn vị trước khi tự làm, không thêm gate nền thiếu20fact. |
| **M4 — Nhân 11**<br>Nguồn: M4 | C | 1 / 3 | Nhân11 có chuỗi×10→cộng số ban đầu→làm thẳng, phù hợp mục tiêu thao tác. | Giữ đường; phần học mở ví dụ có nhớ và kết quả4chữ số, có giải thích khi sai. |
| **M4a — 2 chữ số nhỏ × 3 hoặc 4, có nhớ**<br>Nguồn: M4a | B | 1 / 1 | Có đủ ví dụ tách14×3 nhưng không có lượt làm theo vì bị rút còn làm thẳng. | Giữ bộ20; bổ sung luyện có hỗ trợ tách tích và cộng phần có nhớ trước lượt đo. |
| **M5 — ×25 hai chữ số / ×5 ba chữ số**<br>Nguồn: M5 | C | 2 / 5 | Hai phương pháp×5/×25 có cách chia đôi/chia4 rồi nhân10/100; có hướng dẫn cụ thể chia4. | Giữ đường; dạy vì sao5=10÷2/25=100÷4 và cách nối lại bước×100 đã không tách thành gate. |
| **M6 — 2 chữ số × 1 chữ số, có nhớ**<br>Nguồn: M6 | B | 1 / 4 | Đã chia các tích thành phần; bước3×4 hay6×3 vẫn chỉ hiện đáp án, chưa có lối ôn bảng nhân khi bị vướng. | Giữ đường; gắn hỗ trợ bảng nhân/cộng có nhớ tại từng phép con. |
| **M7 — 12–19 × 12–19**<br>Nguồn: M7 | B | 1 / 2 | Bước12×2 có hỗ trợ, nhưng làm thẳng19×15 vẫn dùng15×9 như một kết quả có sẵn. | Dạy nhân số hai chữ số với đơn vị trước khi ghép; khôi phục thao tác đã bỏ trong phần học, không tự thêm gate20. |
| **M8 — Số gần 100**<br>Nguồn: M8 | B | 1 / 3 | Có phương pháp bù100; ví dụ91×91 chỉ minh họa trừ, trong kho còn các ca cộng bù trên100. | Giới thiệu cả dưới/trên100, dạy chọn dấu; giữ các bước và hỗ trợ nhân phần chênh. |
| **M9 — 3 chữ số × 1 chữ số**<br>Nguồn: M9 | B | 1 / 6 | Ví dụ105×3 bỏ hàng chục; bước chục dùng số khác. Phép3×20 guide chỉ cho60; nhãnNhân phần trăm mơ hồ. | Chọn số có đủ ba hàng, dạy×20=×2rồi×10, đổiNhân hàng trăm. |
| **M10 — 2 chữ số × 2 chữ số tổng quát**<br>Nguồn: M10 | B | 1 / 4 | Đã chia bước nhưng bước đầu23×20 hay73×80 chỉ có đáp án, thiếu×số tròn chục. | Dạy nhân đơn vị rồi thêm0; hỗ trợ phép con tương đươngM6 trước khi ghép. |
| **M11 — 2 chữ số lớn × 2 chữ số lớn**<br>Nguồn: M11 | B | 1 / 4 | Tương tựM10 ở miền lớn:56×50=2800 và87×80=6960 không chỉ cách tính. | Giữ đường, dạy×5/×8rồi×10 và nhân phần đơn vị có nhớ; không coi một phép con là đương nhiên dễ. |
| **M12 — 3 chữ số × 2 chữ số**<br>Nguồn: M12 | B | 1 / 4 | Bước113×3 tách thành110×3+3×3 nhưng110×3 còn là phép khó chưa giải tiếp; bài cuối có219×40. | Lời giải lồng phải nối được đến hàng trăm/chục/đơn vị và×10; có lối ônM9. |
| **D1 — Chia hết cho 2–5**<br>Nguồn: D1 | B | 1 / 1 | Một bước chia theo bảng2–5; hướng dẫn thường nhân ngược với đáp án đã biết. | Ôn cặp tích↔thương/nhóm bằng nhau; nếu đã biết thì vào thẳng20câu. |
| **D2 — Chia hết bảng 6–9**<br>Nguồn: D2 | B | 1 / 1 | Một bước chia bảng6–9, guide72÷9 nêu9×8=72 nhưng không giúp người chưa nhớ bảng. | Ôn các cặp tương ứng trước lượt đo; hỗ trợ bảng nhân trong câu. |
| **D3 — Số dư (2 chữ số ÷ 1 chữ số)**<br>Nguồn: D3 | A | 1 / 4 | Bước tìm thương nguyên59÷7 chỉ ghi=8; ví dụ73÷3 bắt đầu luôn từ24nhóm, chưa dạy tìm24. | Dạy tìm bội lớn nhất không vượt số bị chia, kiểm tra bội kế tiếp rồi lấy phần dư. |
| **D4 — 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số**<br>Nguồn: D4 | A | 1 / 4 | Bước đầuPhần chục thương112÷4 chỉ cho20, không cho cách ước lượng20. | Hướng dẫn so4×20=80≤112<4×30=120 rồi chia phần còn lại; phần học phải dạy chọn mốc. |
| **D4a — 3 chữ số ÷ 1 chữ số, thương 31–79**<br>Nguồn: D4a | A | 1 / 6 | Phần chục thương459÷9=50 và bảng nhân số tròn chỉ là đáp án; chưa có chiến lược chọn50. | Ước mốc theo bảng nhân/giá trị hàng, so bội trên-dưới; không dùng chính thương cần tìm làm lời giải. |
| **D5 — 3 chữ số ÷ 1 chữ số**<br>Nguồn: D5 | A | 1 / 6 | Thương có thể3chữ số nhưng vẫn gom phần130 vào một thao tácphần chục; ví dụ126÷9 quá nhỏ để đại diện. | Tách cách tìm phần lớn theo hàng trăm/chục, rồi hiệu chỉnh và phần dư; minh họa thương2và3chữ số. |
| **D6 — 3 chữ số ÷ 2 chữ số**<br>Nguồn: D6 | A | 1 / 6 | Ước thương với số chia2chữ số chưa được dạy; phép con115÷23 chỉ dùngbảng nhân23. | Dạy thử bội/ước lượng và kiểm tra, hỗ trợ nhân số chia; tránh giả định thuộc bảng11–29. |
| **D7 — 4 chữ số ÷ 2 chữ số**<br>Nguồn: D7 | A | 1 / 6 | Tương tựD6; phép con351÷39 giải bằng39×9=351, ví dụ1008÷48 có thương21 quá dễ so miền. | Dạy ước lượng theo mốc và điều chỉnh; minh họa ca thương lớn/nhân hai chữ số rõ. |
| **P1 — 10%, 50% của số tròn**<br>Nguồn: P1 | C | 2 / 2 | 10%↔÷10 và50%↔÷2 là chuyển đổi rõ, mỗi nhánh có ví dụ tương ứng. | Giữ một bước mỗi nhánh; hỗ trợ chia10/chia2 tại câu nếu chưa thành thạo. |
| **P2 — 25%, 75%, 20%**<br>Nguồn: P2 | B | 3 / 10 | 25%/75% đã có chia đôi→chia đôi;20% dùng×2÷10 nhưng lời dẫn chung, helper có tách20+0 thừa. | Giữ đường; dạy ý nghĩa phần tư/ba phần tư/một phần năm, loại bước0, thêm ví dụ lớn và giúp ngay lúc sai. |
| **P3 — Phân số của một số**<br>Nguồn: P3 | B | 1 / 3 | Cóchia mẫu→nhân tửnhưng lời dẫn không gọi rõ mẫu số/tử số; các phép con vẫn đòi hỏi chia/nhân đã biết. | Nêu mẫu số chia số thành bao nhiêu phần, tử số lấy bao nhiêu; hỗ trợ phép con, giữ đường. |
| **P4 — 5%, 15%**<br>Nguồn: P4 | C | 2 / 5 | 5%=nửa10%;15%=10%+5%, hướng dẫn và các kết quả nối nhau đúng. | Giữ đường; hiển thị cả thao tác bị gộp trong phần học và hỗ trợ chia10/chia2. |
| **P5 — x% tuỳ ý**<br>Nguồn: P5 | A | 1 / 3 | Ví dụ15% nói10%+5%, nhưng các bước dùng5%×3; chưa dạy đổi65% thành13nhóm5%. | Chọn một phương pháp thống nhất, giải thích5%=÷20 vàsố phần=p÷5, có ví dụ65% hoặc85%. |
| **P6 — Tăng/giảm x%**<br>Nguồn: P6 | A | 2 / 8 | Đường có5%→nhân→cộng/trừ nhưng lời dẫn chỉtìm phần dễ; chưa dạy giữ số gốc và tăng/giảm nghĩa là gì. | Dạy số gốc±phần thay đổi, giải thích phần trăm trước khi tính; tách ví dụ tăng/giảm. |
| **P7 — Tìm số gốc**<br>Nguồn: P7 | A | 1 / 3 | Bài tìm số gốc dùng lời dẫn lấy một phần dễ tính như bài tính xuôi; phép18000÷60 giải bằngđã biết300. | Dạy vì sao số gốc=phần đã biết×100÷p; giữ nhân100trước để ô nhập luôn số nguyên; hỗ trợ chia số tròn. |
| **G_POWER_RECALL — Nhớ lũy thừa cơ bản**<br>Nguồn: S1, S3, S5 | A | 1 / 1 | Gộp23fact của bình phương/lập phương/lũy thừa2, chỉ dạy3²;2¹¹ không có mốc gấp đôi. | Giữ một bài20câu nhóm nếu giữ rule hiện hành, nhưng học riêng ba họ trước; lũy thừa2dùng chuỗi gấp đôi. |
| **G_ROOT_RECALL — Nhận căn chính phương · 6–50**<br>Nguồn: S2, S6, S8 | A | 1 / 1 | Một ví dụ√36 nhưng kho căn6–50; guide√2116 nêu46×46, tức kiểm tra lại đáp án. | Dạy quan hệ bình phương↔căn và tìm khoảng/candidate; học theo dải trước khi trộn45fact. |
| **G_SQUARE_METHOD — Bình phương từ mốc · 13–50**<br>Nguồn: S4, S7 | A | 1 / 5 | Hai mốc10/25 gom một nhánh; chưa giải thích vì sao công thức đúng/chọn mốc nào; bình phương phần chênh có thể khó tiếp. | Dạy mốc và ba thành phần của(m+r)²; giới hạn phần chênh hoặc hỗ trợ đến phép nền, không dừng ởk². |
| **S9 — n² (51–99) và √ 4 chữ số**<br>Nguồn: S9 | A | 2 / 7 | Nhánh căn cần tìm51–99 nhưng chỉ nhân ngược đáp án; nhánh bình phương51² dùng1², câu khác đòi37² mà chỉ cho37×37. | Căn dùng khoảng và kiểm tra ứng viên; bình phương chọn mốc hợp lý/hỗ trợ phần chênh, không dùng ví dụ suy biến51² đại diện toàn miền. |
| **X1 — Tìm ẩn cộng 1 chữ số**<br>Nguồn: X1 | C | 1 / 1 | Phép ngược tổng−số đã biết được nói rõ, một thao tác đích phù hợp. | Giữ một bước; thêm giải thích thay?bằng số kiểm tra lại và trợ giúp tại câu. |
| **X2 — Thứ tự phép tính**<br>Nguồn: X2 | C | 2 / 6 | Thứ tự nhân trước cộng/trừ được nói rõ và tách đúng thành nhân→ghép. | Giữ đường; highlight đúng toán tử đang làm, có lối ôn bảng nhân nếu cần. |
| **X3 — Tìm ẩn cộng 2 chữ số**<br>Nguồn: X3 | B | 1 / 1 | Nêu đúng phép ngược nhưng104−67=37 không có cách trừ, bỏ qua khó khăn số học bên trong. | Giữ một bước tìm ẩn; lồng hướng dẫn trừ có mượn hoặc liên kết bài phù hợp. |
| **X4 — Tìm ẩn nhân**<br>Nguồn: X4 | B | 1 / 1 | Nêu đúng phép chia tìm ẩn, nhưng152÷8=19 không chỉ cách chia. | Giữ nhiệm vụ tìm ẩn; hỗ trợ chia từng phần chứ không coi đổi ký hiệu là đã giải xong. |
| **X5 — Có ngoặc**<br>Nguồn: X5 | B | 2 / 6 | Có ngoặc→nhân, nhưng bước ngoặc vẫn cần cộng/trừ có nhớ và lời giải toàn phép chỉ ghi đáp án con. | Giữ đường; lồng hướng dẫn phép con, chỉ rõ đang thay kết quả vào vị trí nào. |
| **X5a — Có ngoặc rồi cộng/trừ thêm**<br>Nguồn: X5a | B | 2 / 8 | Khung ba thao tác đúng; phụ thuộc cộng/trừ và nhân2chữ số vẫn chưa có hỗ trợ đúng nơi vướng. | Giữ đường, giải thích theo từng nút và cho mở cách nhẩm nút đó. |
| **X6 — Ba phép tính**<br>Nguồn: X6 | B | 2 / 8 | Có nhân/chia→ghép; các phép bảng nhân/chia được coi đã thuộc; lời dẫn chung cóngoặckhi không có ngoặc. | Dạy hai nhánh song song và phép ghép; sửa lời dẫn, hỗ trợ bảng nhân/chia. |
| **X7 — Hiệu hai bình phương**<br>Nguồn: X7 | A | 1 / 2 | Đích29×11 được đổi thành20²−9² nhưng không nói tìm mốc giữa; lời dẫn lại làngoặc/nhân/chia. | Dạy nhận hai số đối xứng quanh mốc20,hiệu9, công thức tích=hiệu hai bình phương; không chỉ luyện400−81. |
| **X8 — Hỗn hợp luỹ thừa/căn**<br>Nguồn: X8 | A | 2 / 5 | Bước căn/bình phương bị bỏ khỏi đường, chỉ luyện ghép số cho sẵn; vào làm thẳng lại đòi cả hai kỹ năng. | Giới thiệu/ôn căn và bình phương trước, giữ hỗ trợ số con rồi giảm dần; không tự coi học cộng/trừ là biết căn. |
| **X9 — Nhiều tầng**<br>Nguồn: X9 | A | 1 / 3 | Chặng đầu cho sẵn kết quả căn, làm thẳng lại hỏi√196 rồi27×15; ví dụ√64+2 cho kết quả tròn10 quá dễ. | Dạy/ôn căn đúng miền6–20 và nhân2chữ số; ví dụ không suy biến, có bước bỏ hỗ trợ rõ. |
| **T1 — Chuỗi hai tầng**<br>Nguồn: T1 | A | 2 / 7 | Bước37² chỉ viết37×37; nhánh×25không có gate riêng vì kho19fact, căn26–50 vẫn chỉ nhân ngược. | Tách ba kỹ năng nền trong phần học: bình phương,×25,căn; hỗ trợ từng nút rồi ghép, không coi cắt gate là bỏ học. |

## Vị trí source đối chiếu

- [src/training/OperationPrep.tsx:8](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/practice-operation-v1/src/training/OperationPrep.tsx:8) — Mặc định thu gọn ví dụ; CTA bắt đầu đặt trước giải thích chi tiết.
- [src/training/OperationPlay.tsx:21](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/practice-operation-v1/src/training/OperationPlay.tsx:21) — Props/actions màn chơi; không có trợ giúp tại câu. Desktop thông báo cách làm hiện sau bài.
- [src/training/OperationPracticeScreen.tsx:73](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/practice-operation-v1/src/training/OperationPracticeScreen.tsx:73) — Feedback tự chuyển câu sau 700 ms.
- [server/trainingOperations.ts:59](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/practice-operation-v1/server/trainingOperations.ts:59) — Phân phối theo nhóm biến thể và xáo trộn; không phân phối theo mức khó tăng dần.
- [server/trainingOperations.ts:188](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/practice-operation-v1/server/trainingOperations.ts:188) — Backend đã có help đánh dấu assisted và timing không hợp lệ.
- [server/trainingOperations.ts:200](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/practice-operation-v1/server/trainingOperations.ts:200) — Qualified yêu cầu đúng, không trợ giúp, timing hợp lệ và dưới mốc.
- [server/trainingOperationsContent.ts:195](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/practice-operation-v1/server/trainingOperationsContent.ts:195) — Chọn ví dụ; nhiều ví dụ chọn prompt ngắn/đáp án nhỏ.
- [server/trainingOperationsContent.ts:250](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/practice-operation-v1/server/trainingOperationsContent.ts:250) — Tạo các bước từ atom và cấu hình authoredStageIds.
- [server/trainingOperationsContent.ts:294](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/practice-operation-v1/server/trainingOperationsContent.ts:294) — Helper lời giải phép con; căn nhân ngược, số mũ khai triển, fallback chỉ kết quả.

Không có thay đổi hành vi hoặc quyết định sản phẩm được triển khai trong lượt này. Báo cáo này là đề xuất để Huy xem và chốt.
