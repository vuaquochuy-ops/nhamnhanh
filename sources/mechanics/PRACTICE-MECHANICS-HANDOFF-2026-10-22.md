# Bàn giao cơ chế luyện tập Nhẩm Nhanh — cập nhật 22/10/2026

## 0. Việc cần tiếp tục trong chat mới

Người dùng muốn tiếp tục làm cơ chế luyện tập cho **Leo Tháp và Cháy Não**, sau đó tổng hợp thiết kế toàn hệ thống, gồm phần Tổng hợp nếu đó là chế độ luyện riêng. Không tiếp tục chỉ mở rộng Nước Rút, không quay lại review toàn bộ path hoặc yêu cầu chốt lại những ngưỡng đã chốt.

Đây là context sản phẩm và cơ chế, chưa phải yêu cầu triển khai code, deploy hay chỉnh Figma. Cần đọc luật và bộ sinh thật của từng chế độ trước khi cụ thể hóa cơ chế chọn mục tiêu. Không tự suy luật Leo Tháp/Cháy Não từ tên hoặc sao chép ngân sách thời gian của Nước Rút.

Thứ tự hợp lý để làm tiếp: hiểu mục tiêu/điều kiện thành công của chế độ → xác định vấn đề từ log → chọn tối đa hai hướng luyện phù hợp → xác định năng lực đích/benchmark → dùng thư viện path tương thích → tổng hợp phần dùng chung và cấu hình từng chế độ.

## 1. Cách đọc trạng thái và tài liệu

- Những quyết định mới trong chat, được ghi ở đây về **M và C8**, cập nhật phần tương ứng trong spec cũ. Chúng chưa được đồng bộ ngược vào các spec nguồn.
- Spec hiện hành và cấu hình nội dung đã chốt có giá trị hơn các draft/mô phỏng cũ.
- Có spec/đã review nội dung không đồng nghĩa backend và sản phẩm production đã triển khai đầy đủ.
- Không coi việc chốt rule sản phẩm là bằng chứng rule đã tối ưu về học tập hoặc dự đoán chắc chắn qua bậc.

Tài liệu nguồn trong workspace `/Users/danghuy/Documents/Codex/2026-10-20/nham-practice-design`:

1. `outputs/sprint-practice-direction-spec-2026-10-21.md`: chọn dạng, vấn đề, mục tiêu; benchmark; hai ưu tiên; bằng chứng liên chế độ.
2. `outputs/sprint-practice-learning-path-proposal-2026-10-21.md`: v1.1 tạo và điều phối path chung.
3. `outputs/sprint-practice-question-generation-spec-2026-10-21.md`: nội dung/sinh/chọn câu cho 29 mã.
4. `outputs/percentage-practice-path-spec-2026-10-21.md`: P2 v4.0 hiện hành; không lấy các v3.x làm chuẩn mới.
5. `outputs/sprint-all-paths-review-2026-10-21.md`: review nội dung tất cả path, không tự thay ngưỡng pass.
6. `work/UI-CONTINUATION.md`: chỉ dẫn UI, liên kết bản mới hơn và các lưu ý Figma.

Repo game đã được đối chiếu trong các lần làm trước:
`/Users/danghuy/Documents/Codex/2026-10-16/ti-p-t-c-d-n/work/nham-nhanh`.
Ví dụ bộ sinh dạng ở `src/engine/skills.ts`. Cần xác minh trạng thái hiện tại khi tiếp tục.

## 2. Định hướng sản phẩm và điều người dùng quan tâm

Vòng lặp mong muốn: người chơi muốn chinh phục điều đang khó → nhận ra mình tiến bộ → thấy sướng vì làm chủ hơn → tiếp tục chơi và chọn thử thách tiếp theo.

Insight interview người dùng cung cấp:
- Có người đến để kích thích não, thay cho mạng xã hội, ở lại vì muốn lên bậc 5 nhưng vướng câu phần trăm.
- Có người chơi vì thú vị, cảm thấy có thể làm tốt hơn; có lúc chơi ngay buổi sáng thay vì lướt mạng xã hội.
- Persona chơi nhiều đến vì thử thách bạn bè, ở lại vì muốn lên bậc 5.

Đây là căn cứ định tính cho hướng mastery, không tự suy thành kết luận nhân quả hay tỷ lệ người dùng đã được chứng minh bằng số liệu.

Ba thứ phải tách:
1. **Mục tiêu game:** kết quả người chơi muốn, ví dụ mở bậc 5.
2. **Vấn đề quan sát được:** sai/bỏ phần trăm, hoặc cộng qua hàng trăm chậm lặp lại.
3. **Mục tiêu năng lực:** tự giải đúng các kiểu đại diện, hoặc giải nhanh hơn mà giữ độ đúng.

Không suy nguyên nhân nhận thức từ một đáp án cuối: chậm không chứng minh không hiểu; sai không chứng minh quên một thao tác cụ thể. Mục tiêu hệ thống suy ra cần được trình bày như đề xuất, cho người chơi chọn hướng khác.

Yêu cầu xuyên suốt: phản hồi ngay, độ khó hợp lý, tiến độ dễ hiểu và nằm trong tầm kiểm soát. Không để hệ thống tự kéo người chơi lên xuống sau từng lỗi. Không tạo quota ẩn, nợ sửa hoặc liên tục dời đích.

## 3. Kiến trúc chung cho các chế độ

**Bộ chọn mục tiêu riêng theo chế độ → thư viện path theo kỹ năng → bộ điều phối dùng chung → xác nhận theo mục tiêu → trở lại chơi thật.**

- Nước Rút đã có bộ chọn mục tiêu cụ thể.
- Leo Tháp, Cháy Não và phần Tổng hợp chưa có đầy đủ cơ chế riêng trong context này.
- Path kỹ năng có thể tái sử dụng khi phép toán, miền số, biến thể và mức trợ giúp tương đương. Không mặc định cùng mã dạng là đủ tương đương.
- Mục tiêu có thể khác: độ đúng, tốc độ, độ ổn định… tùy luật và bằng chứng. Không mặc định mọi chế độ đều cần cổng thời gian.
- Giây giữa các chế độ không tự chuyển ngang; cần timing/bối cảnh tương thích hoặc hiệu chỉnh được xác minh.
- Một dạng không cần một engine học mới ở mỗi chế độ. Phần riêng là cách chọn mục tiêu, phạm vi câu, benchmark và checkpoint thích hợp.

## 4. Bộ chọn mục tiêu Nước Rút đã chốt

### 4.1. Dữ liệu và nguồn bằng chứng

- Bảy ngày, lấy tối đa năm lượt Nước Rút có trả lời gần nhất sau khi loại dữ liệu không hợp lệ/test đã xác nhận. Bổ sung lượt hợp lệ tiếp theo trong cùng cửa sổ khi loại test.
- Cùng danh tính được xác minh, đúng bậc/phiên bản nội dung/luật.
- Câu hợp lệ của lượt dở có thể bổ sung bằng chứng từng dạng. Tính đóng góp vào ngân sách cả ván chỉ dùng ván hoàn thành đối chiếu được với server, tổng log khớp và không gián đoạn; chọn tối đa ba ván tham chiếu trong cửa sổ.
- Không cần đủ ba ván hoàn thành mới được gợi ý một hướng luyện.
- Khử trùng câu/lượt giữa telemetry, kết quả server và bảng tổng hợp. Câu được giúp hoặc xem lời giải không thành bằng chứng tự làm độc lập.
- Khi cần bổ sung, lấy tối đa năm lượt gần nhất có dạng tương đương mỗi chế độ trong cửa sổ đã định. Giữ tách nguồn/thời gian theo bối cảnh.

### 4.2. Khi nào đủ bằng chứng về vấn đề?

- **Độ đúng:** sai/bỏ ở ít nhất hai lượt Nước Rút hợp lệ.
- **Tốc độ:** ít nhất năm câu đúng trong ít nhất hai lượt; chậm hơn benchmark B ở ít nhất hai lượt; B ít nhất đạt mức tạm thời.
- Bổ sung độ đúng: có dấu hiệu sai/bỏ ở ít nhất một lượt Nước Rút và cùng vấn đề ở ít nhất hai lượt độc lập của chế độ khác trên nội dung tương đương. Nêu rõ nguồn bổ sung.
- Chỉ sai ở chế độ khác, chưa thấy trong Nước Rút: theo dõi, không tuyên bố Nước Rút đã sai lặp lại.
- Log chế độ khác giúp đánh giá độ đúng, mức biến động, hoặc khả năng từng làm nhanh. Không lấy số giây đó làm thẳng T/M Nước Rút.
- Thiếu bằng chứng ở thành phần nào thì giữ chưa xác minh thành phần đó, không lấy bằng chứng sai để tự kết luận cũng yếu tốc độ.

### 4.3. Benchmark B

- Lấy 30 ngày, cùng dạng/bậc/luật/nội dung; người thật sự vượt bậc, tối đa hai ván đạt trong cửa sổ dẫn đến vượt bậc mỗi người.
- Loại test và chính người đang được đánh giá; dùng câu đúng hợp lệ từ ván được xác minh, không gián đoạn.
- Mỗi người: tính trung bình thời gian câu đúng của dạng. **B = trung vị các trung bình đó giữa các người.** Không để một người chơi nhiều áp đảo mẫu.
- Đủ mẫu quy ước: ≥20 người và ≥40 câu đúng.
- Tạm thời: ≥5 người và ≥10 câu đúng; ghi trạng thái tạm thời.
- Dưới ngưỡng: chưa giao mục tiêu tốc độ bằng số giây.
- Đã bỏ cách dùng `0,9 × d` làm chuẩn năng lực mặc định.

### 4.4. Dư địa cải thiện, bù thời gian và hai ưu tiên

Với ván tham chiếu i và dạng g:
- `D[i] = max(0, thời gian kết quả − mốc qua bậc)`.
- `F[i,g] = thời gian các lần sai/bỏ + phạt thực tế`, chỉ đưa vào dư địa luyện độ đúng khi vấn đề đủ bằng chứng.
- `H[i,g] = max(0, tổng thời gian câu đúng − số câu đúng × B[g])`, chỉ dùng khi tốc độ và benchmark đủ bằng chứng.
- Lợi thế ở dạng làm nhanh được giữ bằng thời gian thực tế. Không bắt mọi dạng cùng về một chuẩn hoặc chọn dạng chỉ vì nó mất nhiều giây nhất.
- Xếp theo phần dư địa hữu ích cho khoảng thiếu của cả ván: trung bình `min(khoảng thiếu còn lại, dư địa hợp lệ của dạng)`. Sau hướng thứ nhất, trừ phần đã bù rồi tính lại hướng thứ hai, tránh cộng trùng.
- Khi hòa: số ván được giúp → chất lượng benchmark nếu xét tốc độ → mức lặp lại/bằng chứng → độ mới → mã dạng để ổn định kết quả.
- Benchmark cho biết dư địa tương đối, không chứng minh công sức học ít hơn hay số giây chắc chắn lấy lại.
- **Tối đa hai hướng.** Nếu chưa đủ bù để qua bậc, không tự thêm hướng thứ ba và không tự ép mục tiêu nhanh hơn B. Chơi/luyện mới sẽ giúp cập nhật vòng đề xuất sau.
- Không có đủ bằng chứng thì trả một hoặc không có hướng; không bịa để đủ hai.
- Hai hướng có thể không đủ để đảm bảo qua bậc; vẫn là hai next step có ích nhất theo bằng chứng.

Mốc qua bậc phải đọc từ server/luật hiện hành. Spec lịch sử ghi sprint-mastery-v3: 20 câu đúng, tổng thời gian gồm phạt trong 45/49/53/55/60 giây ứng với bậc 1–5, đạt 2 trong 3 lượt. Không tự đổi hoặc suy luật các chế độ khác từ đây.

### 4.5. Fixture huydepzai

Sau loại đúng lượt test có chuỗi bỏ liên tiếp do người dùng xác nhận, kết quả lịch sử v3 vẫn chọn:
1. **P2 phần trăm — độ đúng.**
2. **C8 cộng qua hàng trăm — tốc độ.**

Nhân 11 M4 giữ theo dõi, chưa thay hai ưu tiên kể cả có bằng chứng chế độ khác. Đây là snapshot, không tuyên bố tài khoản hiện tại còn đúng các số đó. Các mô phỏng số câu v3.x không tự áp sang path v4.0.

## 5. Cách tạo path từ dạng + mục tiêu

Không sinh path tự do sau mỗi đáp án. Biên soạn cấu trúc theo họ phép tính, review, gắn version; khi dùng cho một người chỉ chọn điểm vào và điền tín chỉ.

Sáu bước biên soạn:
1. Đóng phạm vi đích: miền số, phép toán, biến thể, điều kiện đúng/tốc độ.
2. Phân tích một chiến thuật tham chiếu hợp lệ và các thành phần; chấp nhận cách đúng khác.
3. Xác định trục khó có ý nghĩa: nhớ/mượn, nối thao tác, giữ kết quả, chọn tỷ lệ/chiến thuật… không chỉ tăng trị số.
4. Gom thành ít bước có năng lực mới cần học. Không tách mỗi phép trung gian thành một checkpoint.
5. Đặt mốc hữu hạn phủ các kiểu đại diện; mỗi mốc có điều kiện câu, ví dụ và pool thay thế đủ dùng.
6. Gắn cặp thử, đoạn nền fallback, quan hệ skip, checkpoint trộn/tốc độ nếu mục tiêu cần.

Mẫu vai trò: **nền khi cần → tự ghép cả câu → biến thể trong phạm vi đích → trộn nếu cần tự phân biệt → tăng tốc nếu cần**. Không phải năm bước bắt buộc cho mọi dạng.

Phân biệt:
- **Bước/chặng:** năng lực người chơi hiểu được.
- **Mốc/kiểu:** một vùng câu đại diện cần làm được trong bước.
- **Câu:** một ví dụ cụ thể của mốc.

Một câu sai không tự chứng minh hỏng bước con nào. Nếu đã đủ bằng chứng làm đúng nhưng chậm thì vào luyện tốc độ phù hợp, không bắt học lại nền.

## 6. Điều phối path dùng chung đã chốt

### Điểm bắt đầu

- Ưu tiên log hợp lệ; điền mốc đã tự làm đúng và chọn điểm vào một lần cho mỗi nhánh.
- Trước khởi tạo, xét quan sát hợp lệ mới nhất của từng mốc; không lấy đúng cũ che lỗi mới ở mốc đó.
- Chỉ skip nền theo quan hệ tác giả path cấu hình. Không suy làm được một câu khó là đã làm được mọi câu dễ/mọi kỹ năng khác.
- Thiếu căn cứ: hai câu thử dễ tại điểm toàn phần được cấu hình. Đây là hai câu luyện đầu, không một bài thi đầu vào riêng.
- **Cả hai không tự làm đúng → tuyến nền đã cấu hình. Ít nhất một đúng → tuyến toàn phần/nâng cao, skip đúng phần nền cho phép.**
- Khóa cả cặp trước khi hỏi. Sai câu đầu không chen nền hoặc đổi câu thứ hai theo lỗi.
- Câu thử đúng điền mốc tương ứng. Hai câu cùng kiểu chỉ điền một ô.
- Ngắt phiên không rõ nguyên nhân không tự coi là fail.

### Học và tiến độ

- Mỗi mốc cần **một câu mới tự làm đúng ngay lần đầu, không hỗ trợ**. Đủ các mốc thì qua bước.
- Sai/bỏ/mở hỗ trợ: phản hồi và hướng dẫn tại chỗ, câu mới cùng mốc. Không thêm quota sửa, không đòi hai/ba câu đúng trả nợ.
- Sau chốt tuyến, sai ở bước cao không tự quay nền hoặc mở lại cặp thử. Có thể chủ động xem hướng dẫn nền.
- Giữ mốc đã hoàn thành qua nghỉ/resume; cửa sổ log hết bảy ngày không làm mất tiến độ đã công bố.
- Progress = mốc hoàn thành / tổng mốc cố định. Tổng lần thử có thể tăng, mẫu số mốc không tăng.
- Skip phần học có trạng thái riêng, không tạo giả các quan sát nền.
- Không còn hai chuẩn quota “pass nhanh/pass tiêu chuẩn” kiểu cũ. Đi nhanh bằng log, skip có cấu hình hoặc đạt luôn mốc cao hơn.

### Câu mới, trợ giúp và kho nhỏ

- Câu đã được giải/hướng dẫn/sửa cùng đề không thành bằng chứng tự làm mới trong lượt.
- Đảo hai số cộng/nhân không tạo một đề thực chất mới. Giữ nguyên nghĩa khi khử trùng.
- Một quan sát chỉ điền một mốc trực tiếp, không đếm trùng.
- Pool hết: giữ chưa xong, cho học/nghỉ; không tạo pass giả, hạ chuẩn hoặc sinh vô hạn. Theo spec hiện hành chỉ tái dùng ở lượt ôn sau ít nhất 24 giờ, cập nhật bằng chứng đề, không nhân thành nhiều quan sát độc lập.
- Một đúng đại diện nhóm bảng nhân/bình phương/căn không được ghi “đã thuộc cả bảng”.

### Checkpoint

- Một bộ cố định, khóa cơ cấu và ngưỡng trước khi làm.
- Giữ điểm thật; không thay câu sai bằng câu sửa, ghép câu đúng nhiều bộ hoặc bắt trả nợ sau khi đã đạt ngưỡng công khai.
- Chưa đạt: giữ toàn bộ tiến độ học và các checkpoint đã đạt, hướng dẫn rồi thử bộ mới khi sẵn sàng.
- Không yêu cầu hai bộ liên tiếp để công nhận nếu cấu hình chưa quy định.

## 7. Nội dung 29 dạng đã biên soạn

Spec sinh câu có đủ miền, hướng dẫn, cặp thử, kiểu/mốc, pool, chọn câu thay thế và ghi tiến độ cho:

| Họ | Mã và tổng kiểu nội dung trước log/skip |
|---|---|
| Cộng/trừ | C1:3; C2:3; C3:4; C4:3; C5:3; C5a:3; C5b:2; C6:4; C7:3; C8:4; C9:5 |
| Nhân | M1:4; M2:4; M3:3; M4:4; M4a:2; M5:9; M6:6 |
| Chia | D1:4; D2:4 |
| Phần trăm/phân số | P1:6; P2:30; P3:10 |
| Bình phương/căn | S1:3; S2:2 |
| Tìm ẩn/biểu thức | X1:4; X2:4; X3:4; X5:6 |

S1/X1 dạng có cả mã dự phòng; không khẳng định mọi mã đều đang xuất hiện ngang nhau trong production. Đừng nhầm mã kỹ năng S1/S2 với tên bước S1/S2 của P2.

Ngoài P2, F là cách hướng dẫn trong đoạn A, **không thêm quota nền riêng trùng A**. P2 S1/S3/S5 là bước học thật, không rút thành một thẻ hướng dẫn F.

Hoàn thiện nội dung 29 dạng **không đồng nghĩa 29 checkpoint tốc độ đã cấu hình đủ**. Ngoài P2 và C8 mới chốt bên dưới, không tự gán bộ 8 hay bộ 12 cho các dạng khác.

## 8. P2 phần trăm v4.0 đã chốt

### Phạm vi

- 25%/75%: N=20…400, chia hết 4; 20%: N=20…400, chia hết 5; đáp án nguyên.
- Các câu như 25% của 163/294 không thuộc contract này. Không mở rộng phạm vi khi chuyển chế độ nếu chưa xác minh.
- Cách giải mẫu: 25%=N/4; 75%=3×(N/4) hoặc N−N/4; 20%=N/5 hoặc hai lần 10%. Chấp nhận cách đúng khác.

### Ba nhánh, sáu bước

| Nhánh | Nền | Toàn phần/nâng cao | Cặp thử nâng cao |
|---|---|---|---|
| 25% | S1: N chia hết 20, 4 mốc | S2: N còn lại chia hết 4, 4 mốc | 25% của 48; 25% của 28 |
| 75% | S3: N chia hết 20, 4 mốc | S4: N còn lại chia hết 4, 6 mốc | 75% của 48; 75% của 28 |
| 20% | S5: N tận cùng 0, 6 mốc | S6: N tận cùng 5, 6 mốc | 20% của 35; 20% của 75 |

Thứ tự mặc định 25%→75%→20%, có thể ưu tiên nhánh có vấn đề rõ trước. Quyết định điểm vào khi đến mỗi nhánh.

- Hai câu thử đều fail → đủ mốc nền còn thiếu rồi lên nâng cao; ít nhất một đúng → skip học nền, vào nâng cao.
- Log có đúng độc lập ở bước nâng cao và không có bằng chứng nền chưa làm được chưa được sửa có thể skip nền theo đúng cặp.
- Ví dụ đúng 25% của 28 điền S2.2 và có thể skip học S1; không tự điền các mốc nền giả hoặc chứng minh 75%.
- Lỗi ở S4/S6 sau đó không tự quay S3/S5.
- Mốc phủ cấu trúc chia/nhân, số hai/ba chữ số, có nhớ… chi tiết bảng trong spec P2; không tự đổi số mốc khi review nội dung.
- 30 mốc là cấu hình đầy đủ trước log/skip, không phải mọi người bắt buộc làm 30 câu. Tổng số lần thử/hướng dẫn còn có thể tăng nếu sai; không hứa một tổng câu hoàn thành cố định.

### S7: tự nhận diện khi trộn

- Bộ cố định 12 câu, 4 câu mỗi tỷ lệ; phủ thuận tính và các biến thể đã cấu hình.
- Không nhãn mách chiến thuật; không ba câu cùng tỷ lệ liên tiếp; tránh 25% của N ngay trước 75% cùng N.
- **≥11/12 tự làm đúng → đạt.** Cho phép một lỗi ở bất kỳ vị trí nào, không thêm điều kiện ẩn mọi kiểu phải đúng.
- ≤10/12: chưa đạt; xem lại lỗi rồi bộ mới khi sẵn sàng, giữ S1–S6.
- Không gom đúng rải rác hoặc câu sửa để thành bộ đạt.

### S8: tốc độ nếu mục tiêu cần

- Cùng cơ cấu bộ 12, **≥11/12 đúng + trung bình tất cả câu đúng của bộ ≤ mốc tốc độ + timing toàn bộ hợp lệ/tương thích**.
- Bộ S7 vừa làm có thể xác nhận S8 ngay nếu đủ điều kiện, không yêu cầu thêm lượt thi riêng.
- Benchmark snapshot 21/10 P2 bậc 4: B=3,3375 → T=3,34 giây/câu, 9 người/36 câu đúng, trạng thái tạm thời. Không áp 3,34 cho mọi người, bậc, tỷ lệ hoặc từng bước S1–S6.
- Blueprint luyện khác tần suất đề game: dùng benchmark như mục tiêu luyện tạm thời khi timing tương thích, không tuyên bố đã hiệu chỉnh hoàn hảo hoặc đảm bảo qua bậc.
- **Cập nhật M ở phần 10 bên dưới thay cách yêu cầu lấy M từ bộ xác nhận đầu trong mục 8.3 của spec P2 cũ khi đã có M hợp lệ từ bộ chọn mục tiêu.** Các rule khác của P2 không đổi.

## 9. C8 vừa chốt trong chat — chưa đồng bộ spec nguồn

C8 thật: số ba chữ số + số hai chữ số, luôn nhớ từ đơn vị sang chục, kết quả tối đa 998. Không phải mọi phép cộng ba chữ số.

Nội dung khi còn cần học độ đúng:
- F: hướng dẫn cách cộng chục rồi đơn vị tại A, không ô/quota độc lập.
- A1: đơn vị đủ đúng 10, chưa qua trăm; ví dụ 124+16.
- A2: đơn vị vượt 10, chưa qua trăm; ví dụ 243+28.
- B1: đơn vị nhớ khiến phép cộng đi qua trăm; ví dụ 268+37.
- B2: cộng chục đã đi qua trăm, vẫn có nhớ đơn vị; ví dụ 268+57.
- Mỗi kiểu một đúng độc lập; A 2/2, B 2/2. Cặp thử A1/A2; hai fail xem F rồi A, có đúng vào A. Log B đúng không tự hoàn thành mọi kiểu A.

**Người đủ bằng chứng làm đúng nhưng chậm vào luyện tốc độ thẳng**, không bắt đi lại F/A/B, không hai câu thử đầu vào.

Cấu hình xác nhận tốc độ C8 đã rút từ đề xuất 12 câu xuống:
- **8 câu/bộ, đúng ít nhất 7/8**.
- Cơ cấu **A1:1, A2:2, B1:1, B2:4**, khóa trước, trộn câu mới. Gần tần suất bộ sinh hơn việc chia đều bốn kiểu; không coi số lượng đề trong pool là xác suất sinh.
- Đạt mốc khi cùng bộ ≥7/8 tự làm đúng, mean tất cả câu đúng ≤ mốc, timing hợp lệ/tương thích.
- Một lỗi được phép ở bất cứ kiểu nào; không thêm cổng đúng riêng từng kiểu.
- Không thêm bộ thi xác nhận sau lượt luyện; lượt luyện đã là bộ xác nhận.
- Không yêu cầu hai bộ liên tiếp; chưa đạt chỉ giữ mốc, không xóa hoặc ép về nền.
- 8×3,67≈29 giây là thời gian trả lời ước tính khi ở tốc độ đích, chưa gồm phản hồi/hướng dẫn; không hứa toàn lượt chỉ 29 giây.
- 7/8 là lựa chọn giảm độ dài, không có bằng chứng đã tối ưu độ tin cậy. Quan sát chuyển giao trong game thật.

**Không đổi P2 12/11 sang 8/7. Không dùng C8 8/7 làm mặc định cho 28 mã khác.**

## 10. M, T và chặng tốc độ — cập nhật mới nhất

### M đã có trước khi gợi ý luyện tốc độ

Người dùng đã chỉ ra: nếu hệ thống đề xuất người chơi đang chậm thì phải có bằng chứng tốc độ trước, không thể đợi vào luyện mới đo rồi mới biết.

Quyết định hiện tại:
- **M là mức thời gian hiện tại, lấy từ chính tập log hợp lệ đã dùng để chọn hướng luyện tốc độ.** Tóm tắt vận hành: trung bình thời gian các câu đúng hợp lệ của dạng trong tập được chọn, không chọn riêng câu nhanh.
- Không cần một bộ luyện hoàn chỉnh mới được xác định là chậm; rule chọn hướng đã yêu cầu đủ mẫu/lặp lại/benchmark như phần 4.
- **T là đích năng lực** từ bộ chọn mục tiêu, thường về B khi benchmark đủ dùng, làm tròn lên 0,01 giây cho mốc thực thi.
- Không có bài đo M hoặc thi đầu vào riêng trước khi cho luyện nhanh.
- Thiếu bằng chứng tốc độ: chưa được tự động gợi ý với kết luận chậm. Người chơi vẫn được tự chọn luyện; lượt đầu có thể bổ sung dữ liệu, nhưng không trình bày kết luận chưa có như đã có.
- Tự chọn luyện có số đo ban đầu không đồng nghĩa đã đủ bằng chứng để kết luận đó là nút thắt Nước Rút.

### Tối đa ba chặng cố định

Với M>T:

`T_i = ceil_to_0.01[T + (M−T) × (1−i/3)]`, i=1,2,3.

Ví dụ minh họa M=4,97, T=3,67 → **4,54 → 4,11 → 3,67 giây/câu**.

- Khóa mục tiêu khi tạo lộ trình; không tính lại sau từng lỗi/lượt chậm hoặc dời đích sau thành công.
- Đạt mốc cao hơn trong một bộ hợp lệ → công nhận luôn mốc dễ hơn.
- Ví dụ bộ C8 đúng 7/8, mean 4,05: đạt 4,54 và 4,11, tiếp tục 3,67.
- Một bộ hợp lệ đạt luôn T cuối có thể hoàn thành ngay. Nếu M≤T, không dựng ba chặng chậm giả, xét thẳng xác nhận mốc cuối.
- M từ game là mốc xuất phát chia đường; **công nhận đạt mốc trong luyện vẫn cần bộ đúng cấu hình**, không lấy một câu nhanh hoặc mean log rời rạc thay checkpoint.
- Kết quả mới giúp theo dõi tiến bộ và đề xuất vòng sau, không xóa tiến độ đã đạt.

### Đo thời gian

- Câu hướng dẫn có trung gian, gợi ý hoặc lời giải không tính vào benchmark/điểm tự làm của bộ.
- Chặng độ đúng không ép đạt giây; đúng dù chậm vẫn là đúng.
- Chặng tốc độ đo câu tự làm; mean bao gồm **mọi câu đúng** trong chính bộ, không bỏ câu đúng chậm; thời gian phản hồi/hướng dẫn ngoài câu không tính.
- Timing phải tương thích về bắt đầu/kết thúc, nhập liệu, thiết bị/gián đoạn hoặc có hiệu chỉnh đã xác minh. Không mặc định game/practice tương đương chỉ vì cùng phép tính.
- Timing thiếu/gián đoạn: ghi chưa xác nhận tốc độ, không tự coi toán sai.

## 11. UX/flow đã thống nhất, không cần thiết kế lại cơ chế

- Vào luyện từ **Home**. Chưa cần entry luyện câu sai ở kết quả Nước Rút.
- Là web trước, desktop và mobile responsive; trải nghiệm làm bài sát các màn chơi bình thường và bàn phím số hiện có.
- Màn chọn luyện: tối đa hai ưu tiên rõ bằng UI; thẻ ngang trên desktop, không hai cột dọc kiểu app; có lựa chọn luyện dạng khác tùy thích.
- Bản entry mới ở chat UI có các lựa chọn **Tổng hợp / Cháy Não / Nước Rút / Leo Tháp**. Tab có UI không có nghĩa cơ chế từng chế độ đã hoàn thiện.
- Từ ngữ người chơi: luyện dạng gì, hiện tại thế nào, đích gì và bấm bắt đầu. Không đưa ký hiệu M/T, công thức, mã A1/B2 vào UI.
- Trước khi bấm bắt đầu luyện cần có cách tiếp cận/giải dễ hiểu. Người đã làm được nên có lối vào luyện trực tiếp, hướng dẫn vẫn mở khi cần.
- Giai đoạn đầu có hướng dẫn từng phần, giữ cùng bài toán để chuyển tiếp mượt; dần rút hỗ trợ để người chơi tự làm toàn câu.
- Ví dụ 75% của 268: hỏi 25% của 268=67 → đúng thì chuyển ngay sang 67×3=201, giữ kết quả trung gian hiển thị. Sai thì báo tính lại và giúp đúng bước, không rời sang bài toán mới khi chuỗi hướng dẫn chưa hoàn tất.
- Câu hướng dẫn không tính mốc đúng độc lập/benchmark. Chúng vẫn là tương tác thật; không giấu khỏi tổng số câu/lần thử nếu báo số lượng.
- Câu tự làm đúng: phản hồi ngắn/khen rồi tự chuyển, không bắt bấm Tiếp tục mỗi câu.
- Câu tự làm sai: chỉ rõ đáp án/cách làm hoặc lỗi có thể xác minh; tránh chẩn đoán sai nguyên nhân. Có tự chuyển sau 5 giây và điều khiển tiếp tục/dừng để không mất kiểm soát. Trong chuỗi hướng dẫn sai thì sửa tại bước đang học như ví dụ trên.
- Chuyển chặng giải thích ngắn đang đổi điều gì, tránh màn ngắt liên tục.
- Progress mốc học và progress bộ xác nhận là hai đơn vị khác nhau: không nhầm 3/8 câu đã làm với 3 kỹ năng đã đạt.
- Cuối path: “Đạt mục tiêu luyện …”, có CTA trở lại chơi thật. Không ghi đảm bảo qua bậc, 99% xác suất pass, top X% khi chưa có dữ liệu.

Ví dụ design C8:
- Thẻ: “Cộng qua hàng trăm / Bạn đã làm được. Giờ luyện nhanh hơn. / Hiện tại 4,97 giây/câu → Mục tiêu 3,67 giây/câu / Luyện cộng”. Các số là ví dụ/snapshot, không hardcode.
- Trước bộ: “8 câu · Đúng ít nhất 7 câu / Mục tiêu lượt này: trung bình ≤4,54 giây/câu”.
- Kết quả: đạt độ đúng + đạt mốc → công nhận; đạt luôn mốc cao → bỏ qua mốc thấp; đủ đúng nhưng chậm → luyện tiếp mốc; thiếu đúng → xem lại rồi thử bộ mới. Không mất mốc cũ.

## 12. Vibe/UI và tài sản đã có

UI đang được làm riêng trong chat **Continue sprint practice UI design**, thread `01a15fbb-8c25-7d33-bd72-3a66e764a094`, host local. Nếu dựa vào nội dung mới của chat đó cần dùng read_thread; không tự gửi tin sang đó khi chưa được người dùng yêu cầu.

Vibe được chọn: giấy ô ly xanh nhạt, chữ SF Pro đúng font, navy, vàng ấm cho ưu tiên/CTA, viền rõ, bóng cứng tiết chế, tile ưu tiên hơi nghiêng. Có sức sống nhưng ít thông tin, vào hiểu ngay. Giữ consistency web thật; không quay về thiết kế app, đơn sắc buồn ngủ hoặc trang trí quá nhiều.

Figma file `gOYhpJe7smO4AX73qEY835`. Trang đã chọn `61:938`, desktop entry `61:1006`, mobile `61:2869`. Có 25 trạng thái desktop và 25 mobile của đợt trước, sau đó entry được review tiếp trong chat mới. Không chạy plugin cũ 50 màn đè entry mới.

Nguồn cũ an toàn:
- `outputs/ui-selected/approved-selection-reference.png`.
- `outputs/ui-selected/review.html`: gallery ảnh, không phải game tương tác.
- `outputs/ui-selected/nham-practice-selected-ui.fig`.

Nguồn UI mới hơn nằm ở `/Users/danghuy/Documents/Codex/2026-10-22/em`:
- `work/figma-practice-entry-review/HANDOFF.md`.
- `outputs/nham-approved-22oct-review.html` và các bản export entry mới; kiểm tra file/nhật ký hiện tại trước khi dựa vào bản cụ thể.
- Entry đã chỉnh theo feedback: ví dụ phép tính là thông tin chính, category nhỏ, badge cản lớn nhất trong thẻ đầu, lựa chọn chế độ bớt nổi khi inactive, mục tiêu 4→5 chỉnh được.

Figma native từng có cảnh báo chưa kết nối đồng bộ cloud. Có backup .fig cục bộ; không khẳng định cloud đã cập nhật nếu chưa kiểm chứng. Không đổi font thay thế khi người dùng yêu cầu đúng font.

## 13. Phần đã làm và phần còn lại

**Đã chốt về sản phẩm:**
- Bộ chọn hai hướng luyện Nước Rút, benchmark/dư địa và bằng chứng liên chế độ.
- Khung phân rã path và điều phối chung, đơn giản/cố định/giữ tiến độ.
- Nội dung từng đoạn và sinh/chọn câu cho 29 mã trong phạm vi Nước Rút đã review.
- P2 v4.0 gồm bộ xác nhận 12/11.
- C8 bộ tốc độ 8/7 và việc M lấy trước từ cơ chế chọn mục tiêu; đây là cập nhật chat chưa đồng bộ spec.
- UX hướng dẫn không tính benchmark, giảm friction, entry từ Home, web + mobile.

**Chưa xong, không được tuyên bố ready:**
- Bộ chọn mục tiêu/benchmark/checkpoint riêng cho Leo Tháp, Cháy Não và cơ chế Tổng hợp.
- Cấu hình checkpoint tốc độ cho mọi dạng khác ngoài P2/C8; không tự copy một con số.
- Hiệu chỉnh timing/blueprint luyện với game thật và đánh giá chuyển giao.
- Đồng bộ cập nhật M/C8 vào các spec nguồn, xử lý rõ chỗ cũ mâu thuẫn.
- Xác minh hiện trạng backend và nối trọn hệ thống từ dữ liệu đến UI, lưu/resume/progress.
- Kiểm tra UI/UX mới nhất trong chat riêng và trạng thái cloud Figma.
- Staging để test trước production. Người dùng muốn test ở môi trường riêng; **không push thẳng lên web đang có người chơi**. Chưa có căn cứ cho rằng staging đã được tạo/deploy.

## 14. Những hướng cũ không dùng lại

- `0,9 × d` hoặc mọi dạng cùng bắt về một tốc độ cố định.
- Chỉ chọn câu/dạng mất lâu nhất mà không so benchmark và đóng góp khoảng thiếu.
- Thêm dạng thứ ba hoặc ép nhanh hơn benchmark chỉ để mô hình đủ qua bậc.
- Bài thi đầu vào riêng dù đã có log; bắt correct-but-slow học lại nền.
- Cửa sổ 24/36 câu, chuỗi đúng hoặc nợ sửa hai/ba câu của các draft P2 cũ.
- Cứ sai ở nâng cao là tự quay nền, nhánh lên/xuống đổi sau mỗi câu.
- Sửa câu sai để thay điểm bộ, gom các câu đúng đẹp từ nhiều bộ, bỏ câu đúng chậm khi tính mean.
- Một câu khó tự chứng minh mọi bước dễ; một đúng của nhóm bảng nhân thành thuộc cả bảng.
- Bộ 8/7 cho mọi mã, hoặc đổi P2 12/11 do rút C8 còn 8 câu.
- Coi xong path là chắc chắn qua bậc/mastery bền vững hoặc dựng % mastery/top không có bằng chứng.

## 15. Cách cộng tác với người dùng

Nói tiếng Việt rõ, đơn giản, giải thích từ ví dụ cụ thể. Người dùng đã phải nhiều lần yêu cầu giải thích dễ hiểu; tránh đưa ra nhiều tầng rule khi chưa giải thích được người chơi sẽ thấy gì.

Đừng yêu cầu chốt lại thứ đã chốt hoặc nói “thiếu mốc” mơ hồ. Nói chính xác thiếu cấu hình kiểu câu, bộ xác nhận hay code nối dữ liệu. Không tự thay benchmark/ngưỡng pass trong review nội dung. Phân biệt đề xuất mới, quyết định đã chốt và kiểm chứng thực nghiệm.

Mục tiêu chat tiếp theo là hoàn thiện các chế độ còn lại trên nền chung này, giữ trải nghiệm đơn giản và kiểm soát được. Không cần bắt đầu lại toàn bộ Nước Rút hoặc UI.
