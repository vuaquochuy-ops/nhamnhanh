# Spec chọn và sinh câu cho toàn bộ path Nước Rút — v1.0

Ngày 21/10/2026. **Đây là spec nội dung, chưa triển khai code game.** Phạm vi 29 mã đã đối chiếu tại [review toàn bộ path](sprint-all-paths-review-2026-10-21.md), gồm cả hai mã dự phòng S1/X1. Không khẳng định mọi mã có tần suất production như nhau.

Tài liệu này hoàn thiện phần còn thiếu: **mỗi đoạn có chính xác những kiểu câu nào, sinh thế nào, chọn câu tiếp theo thế nào, đúng/sai ghi tiến độ ra sao**. Mỗi dòng kiểu trong bảng là một mốc theo rule đã chốt; “mốc” và “kiểu cần làm được” chỉ là hai tên cho cùng một ô tiến độ. Một câu mới tự làm đúng hoàn thành một ô; đủ ô thì xong đoạn. Đây là độ phủ đại diện, không phải kiểm mọi phép tính trong kho hoặc tuyên bố đã nhớ toàn bộ bảng.

## 1. Thứ tự áp dụng tài liệu

- Chọn tối đa hai hướng luyện, mục tiêu và B/T: [spec chọn hướng](sprint-practice-direction-spec-2026-10-21.md), giữ nguyên.
- Điểm vào, hai câu thử, giữ tuyến, hỗ trợ và rule hết câu: [spec điều phối chung](sprint-practice-learning-path-proposal-2026-10-21.md), giữ nguyên.
- Với P2: [spec phần trăm v4.0](percentage-practice-path-spec-2026-10-21.md) quyết định S1–S8, số kiểu, cặp thử, bộ 12 ≥11/12 và tốc độ trên cùng bộ; bản này sao lại điều kiện sinh để kiểm đủ miền, không thay chuẩn đó.
- Với 28 mã còn lại: các bảng dưới là cấu hình nội dung thay phần còn sơ lược của review bản 2 và bộ thử 10 cũ. Không dùng lại các đoạn nền ngoài miền hoặc số mốc đề xuất cũ mâu thuẫn. Tài liệu này không biến đề xuất bộ 8 ≥7/8 cũ thành ngưỡng đã chốt.

## 2. Quy ước sinh câu và ghi tiến độ

### 2.1. Một kiểu là một điều kiện cụ thể

Với cộng/trừ: a,b là hai số, t,u là chục và đơn vị của a, w,v là chục và đơn vị của b; nếu b một chữ số thì w=0,v=b. Với a ba chữ số, t chỉ chữ số hàng chục, không phải toàn phần trước đơn vị. Với nhân a×b, b là multiplier. Với phần trăm/phân số, N là số gốc.

`h(N)` đếm số lần chuyển phần dư khi chia đôi theo chữ số từ trái sang phải, không đếm phần dư ở chữ số cuối. Thuật toán định nghĩa: r=0; với mỗi chữ số d, thay r bằng (10r+d) mod 2; nếu chưa đến chữ số cuối và r=1 thì tăng h. `H(N)=h(N)+h(N/2)` chỉ dùng khi N chia hết 4. P2 dùng `q=N/4`, `M(q)=1` khi q≥10 và q mod 10≥4. Các thuộc tính mô tả cấu trúc câu, không khẳng định người chơi dùng chiến thuật đó.

Sinh một câu bằng **miền chung của mã giao với điều kiện của đúng dòng kiểu**. Có thể liệt kê kho hữu hạn một lần rồi lọc theo kiểu; không cần thử ngẫu nhiên vô hạn. Khi sinh theo tham số, chọn các biến nguyên trong miền, lọc điều kiện kiểu rồi tính đáp án chính xác. Mỗi câu đích phải khớp đúng một dòng của mã đó. Hướng dẫn có thể dùng ký hiệu hoặc ví dụ ngoài miền được ghi nhãn; không được ghi nhận chúng thành câu đích.

Các ví dụ trong tài liệu có đáp án để biên soạn/review. Chúng **không mặc định đã lộ cho người chơi**. Khi đưa vào sản phẩm, hướng dẫn có lời giải và câu tự làm là hai vai trò khác nhau.

### 2.2. Đoạn F là hướng dẫn, không phải thêm một vòng kiểm tra

Ngoài P2, F của bản nội dung này là **chế độ hướng dẫn cho đoạn A đầu tiên**, không có một bộ kiểu/quota độc lập trùng A. Mã như `F_C4` trỏ tới cách dạy và pool A của C4. Người hai câu thử đều fail được xem cách làm rồi vào A với các ô còn thiếu; người có ít nhất một đúng vào A ngay. Không bắt nhập các phép trung gian rồi lại nhập cả câu chỉ để tăng progress.

Nếu cần câu để dạy tại F: ưu tiên giải thích ngay một câu thử vừa sai; nếu hai câu không phù hợp kiểu cần dạy, dùng một câu đã lộ cùng kiểu. Nếu chưa có, lấy một ví dụ ở pool lớn của A và đánh dấu đã lộ. Với pool ít, dùng ký hiệu hoặc ví dụ ngoài miền được ghi nhãn. Không lấy câu thuộc B khó hơn để làm điều kiện qua F. Trong B, mở cách làm của B tại chỗ khi cần, không tạo thêm cặp thử hoặc một bước nền bắt buộc mới.

Mỗi mục bên dưới chỉ rõ F dạy gì, được lấy từ pool nào và cách giải mẫu. Đây là cách trình bày nội dung nền, không thay rule pass một đúng/kiểu. P2 giữ S1/S3/S5 là các bước học thực có 4/4/6 kiểu; không đổi chúng thành F.

### 2.3. Khóa đường học và danh sách kiểu

Khởi tạo bằng log hợp lệ theo cửa sổ/nguồn đã chốt. Chỉ điền kiểu khi đề thực tế đủ rõ và câu đúng độc lập; sai mới ở cùng kiểu trước khởi tạo giữ kiểu còn thiếu theo rule bằng chứng hiện hành. Không dùng timing không tương thích để xóa/điền độ đúng. Không sửa tiến độ của lượt đã khởi tạo sau một lỗi mới.

Log xác nhận đã làm được kiểu của đoạn đầu → vào đoạn đó với tín chỉ sẵn có; đủ kiểu thì chuyển đoạn tiếp. Chỉ câu B đúng không tự chứng minh toàn bộ A, trừ quan hệ skip được cấu hình riêng của P2. Chưa đủ căn cứ thì hỏi cặp thử được ghi trong từng nhánh; khóa cả hai trước khi hỏi. Cả hai fail → F rồi A; ít nhất một đúng → A. Câu thử đúng hoàn thành đúng kiểu tương ứng, hai câu cùng kiểu chỉ hoàn thành một ô. Các đoạn B còn thiếu vẫn phải học. M5/P1/P2 có nhánh riêng; đến nhánh mới mới quyết định điểm vào nhánh đó, không bắt làm mọi cặp thử từ đầu.

Chọn nhánh có vấn đề đã xác định trong hướng luyện trước; nếu chưa tách được nhánh thì theo thứ tự ghi trong tài liệu. Không thu hẹp miền mục tiêu chỉ vì log chưa gặp một nhánh. Chỉ thu hẹp khi đầu vào mục tiêu có contract phạm vi cụ thể được xác minh. Danh sách ô và quan hệ skip được khóa cho lượt, không tự thêm ô vì người chơi vừa làm toàn câu dễ.

### 2.4. Chọn kiểu rồi chọn câu

1. Chọn đoạn đầu còn thiếu trên tuyến đã khóa. Trong đoạn chọn kiểu chưa xong theo thứ tự bảng. Nếu đầu vào đã chỉ rõ một kiểu yếu trong chính đoạn đang học, đưa kiểu ấy lên trước một lần khi khởi tạo; lưu thứ tự mới, không tính lại sau mỗi câu. Không nhảy qua đoạn tiền đề chưa hoàn thành.
2. Tạo pool = miền mã ∩ điều kiện kiểu. Khử đề thực chất trùng, loại các câu đã lộ đáp án, đã hỗ trợ hoặc đã dùng trong lượt khỏi pool xác nhận mới. Log đúng đã tính tín chỉ, không hỏi lại chỉ để làm đầy quota.
3. Lần đầu ở một kiểu, ưu tiên câu có phép thành phần thuận: tổng/phần dư/tích thành phần thấp hơn, sau đó trị số thấp hơn; đây là cách chọn câu đầu, không tạo cấp pass mới. Nếu có lỗi cụ thể đã ghi ở kiểu này, câu mới ưu tiên giữ đặc điểm gây vướng (ví dụ hàng chục 0) khi vẫn còn đề hợp lệ; không thêm quota phụ. Các thuộc tính phụ chưa được kiểm không được báo đã thành thạo.
4. Đúng độc lập ngay lần đầu → hoàn thành đúng một ô, chuyển kiểu thiếu tiếp theo. Sai/bỏ/mở trợ giúp → giữ nguyên ô, phản hồi ngay, giải thích câu đó, rồi chọn đề mới **cùng kiểu**. Không chuyển sang kiểu dễ hơn, tăng quota hoặc trừ ô khác.
5. Trong các ứng viên ngang nhau, chọn theo seed riêng của lượt và bỏ ứng viên sau khi dùng, lưu lại lựa chọn để tiếp tục đúng câu khi resume. Không bám cứng vào hai số minh họa trong bảng.

Để thứ tự “thuận trước” triển khai được: cộng dùng tổng đơn vị; trừ dùng phần cần bớt qua chục; nhân dùng tích đơn vị và multiplier; chia dùng thương; % dùng h/H rồi N; phân số dùng độ dài thương rồi tích đơn vị; ẩn dùng cấu trúc phép trừ đảo; biểu thức dùng nhớ/mượn trong ngoặc/phép cuối rồi số trung gian. Chỉ so trong cùng kiểu; không tự đổi thuộc tính đã khóa của kiểu/cặp thử.

**Khóa xếp ứng viên cụ thể:** các bộ số dưới đây được so từ trái sang phải, tăng dần; chỉ dùng sau khi lọc đúng kiểu, trùng/lộ và đặc điểm lỗi cần giữ. Nếu bằng nhau mới dùng seed để chọn. Đây là thứ tự biên soạn theo thao tác, không phải thứ hạng độ khó đã đo.

Định nghĩa `u(x)=x mod 10`, `t(x)=floor(x/10) mod 10`; `I(điều kiện)` bằng 1 nếu đúng, 0 nếu sai. Với cộng x+y: `c_u=I(u(x)+u(y)≥10)`, `c_t=I(t(x)+t(y)+c_u≥10)`. Với trừ x−y: `b_u=I(u(x)<u(y))`, `b_t=I(t(x)−b_u<t(y))`. `digits(x)` là số chữ số của x không âm. Nhãn cấu trúc không bắt người chơi tính theo cột.

| Họ / mã | Khóa xếp trong cùng kiểu |
|---|---|
| C1/C2/C3/C5/C5b/C6/C8 | (c_t, c_u, u(a)+u(b), a+b) |
| C4/C5a/C7/C9 | (b_t, b_u, max(0,u(b)−u(a)), a−b) |
| M1/M2 | (a×b, max(a,b)); gán kiểu theo thừa số chuẩn trước khi xếp |
| M3/M4a/M6 | (floor(u(a)×b/10), b, a) |
| M4 | (t(N)+u(N), N) |
| M5 ×25 | (H(N), N); M5 ×5: (h(N), N) |
| D1/D2 | (thương q, số chia d) |
| P1 10% / 50% | 10%: (N); 50%: (h(N), N) |
| P2 25% / 75% / 20% | 25%: (H(N), N); 75%: (H(N), M(N/4), N); 20%: (floor(2×u(N/10)/10), N) nếu N tận cùng 0, còn tận cùng 5 dùng (floor(2×t(N)/10), N) |
| P3 | k=N/d, tử r: (digits(k), floor(u(k)×r/10), k) |
| Bình phương S1 / căn S2 | (n), với n là cơ số hoặc căn không âm |
| X1/X3 | Áp khóa trừ cho phép đảo s−a: (b_t, b_u, max(0,u(a)−u(s)), s−a) |
| X2 | p=b×c; nhánh cộng: (c_t,c_u,p,a) của a+p; nhánh trừ: (b_t,b_u,p,a) của a−p |
| X5 | q=a±b; (nhớ/mượn đơn vị trong ngoặc, floor(u(q)×c/10), c, q) |

Lọc đặc điểm lỗi chỉ giữ các thuộc tính có thể đọc từ câu thực: đơn vị 0, đi qua trăm, nhớ/mượn đơn vị, tỷ lệ, phân số hoặc multiplier. Không suy “người chơi yếu giữ nhớ” từ một đáp án cuối. Nếu giao đặc điểm lỗi với pool mới rỗng, dùng pool còn lại cùng kiểu; ghi đã đổi đặc điểm, không coi câu đó chứng minh đã sửa đúng lỗi cụ thể cũ. Sai mới vẫn ở nguyên kiểu.

### 2.5. Trùng đề, hỗ trợ và pool nhỏ

Đề thực chất của cộng/nhân dùng cặp số không thứ tự. X2 cũng khử đổi chỗ hai thừa số trong tích; X5 nhánh cộng khử đổi chỗ hai số trong ngoặc, giữ nguyên multiplier. Không khử thứ tự phép trừ hoặc đổi ngoặc làm thay nghĩa. Với tìm ẩn, đổi ?+a thành a+? giữ cùng a và tổng vẫn là một đề thực chất, dù hai vị trí là hai kiểu đọc khác nhau. Đây là ngoại lệ biểu diễn cần ghi rõ: mỗi câu hiển thị chỉ thuộc một kiểu đọc, nhưng hai pool vị trí có thể chia sẻ quan hệ toán. Khi đã dùng quan hệ ở một vị trí, loại cùng quan hệ khỏi vị trí kia; phải đổi cả số/tổng để có bằng chứng mới. Vì vậy một sự kiện không hoàn thành hai ô và câu đổi vị trí không là đề mới. Với phần trăm/phân số, khóa gồm ký hiệu mục tiêu và N; 25%/75% cùng N là hai câu khác nhưng không đưa sát nhau trong bộ P2. Khóa trong mã không tự chuyển thành tín chỉ ở mã khác: phải qua điều kiện tương đương của spec chung.

**Bảng M1/M2 chia nhóm theo thừa số chuẩn:** lấy thừa số nhỏ nhất thuộc tập bảng của mã. Ví dụ 3×4 và 4×3 đều thuộc nhóm ×3 của M1; 6×7 và 7×6 đều thuộc nhóm ×6 của M2. Đây là quy tắc gán tiến độ duy nhất, không bắt người chơi dùng mẹo ×3/×6 nếu họ có cách khác.

Với mỗi kiểu, sổ giữ cả các phép tính cụ thể đã đúng/sai/chậm. Ưu tiên phép còn yếu khi chọn ứng viên. **Một đúng đại diện nhóm không được đổi nhãn thành “đã thuộc cả bảng/nhớ hết các giá trị”.** Các nhóm bình phương/căn dưới đây là độ phủ trong cùng A, không phải ba/hai cấp độ học. Nếu mục tiêu ban đầu chỉ đích danh một phép còn yếu, lấy giao với phép đó và giữ nhãn “luyện phép cụ thể”; không suy hoàn thành cả nhóm từ một phép ngoài phạm vi. Pool giao chỉ còn một đề phải báo giới hạn, không tạo thêm đề giả hoặc tự mở rộng mục tiêu.

Pool hiếm có đúng hai đề: dành cả hai cho tự làm nếu có thể; F giải thích câu đã sai hoặc dùng ví dụ khác. Nếu một đề sai rồi lộ lời giải, đề kia đúng vẫn hoàn thành kiểu theo chuẩn hiện hành. Nếu đã hết đề mới, áp đúng rule đã chốt: giữ kiểu còn thiếu, cho học/nghỉ; chỉ tái dùng đề ở lượt ôn sau ít nhất 24 giờ, cập nhật bằng chứng đề, không nhân bản sự kiện. Không dùng một câu ở kiểu khác để lấp chỗ. Hiển thị rõ “chưa còn câu mới phù hợp” thay vì vòng sinh vô hạn.

### 2.6. Cặp thử thay thế

Các cặp dưới là mặc định khi chưa có log đủ dùng. Nếu đề đã lộ/trùng, thay bằng đề mới **cùng kiểu được gán cho chính vị trí ấy**, giữ vùng dễ và hai đáp án khác nhau; khóa cả cặp trước câu đầu. Không đổi câu thứ hai theo kết quả câu đầu. Nếu không còn đủ cặp hợp lệ, cho vào F/A còn thiếu theo tuyến nền (P2: bước nền của nhánh), công bố lý do thiếu đề để thử; không gán hai fail giả, không tự skip nền. Các tín chỉ sẵn có vẫn giữ. Không chèn hai câu có đáp án giống nhau hoặc phép đảo số để tạo cảm giác đã đo hai lần.

### 2.7. Hoàn thành, trộn và tốc độ

Tổng kiểu của từng đoạn được công bố bằng các dòng thuộc đoạn đó. Đủ kiểu → xong đoạn ngay, đúng rule đã chốt. Các kiểu ở cùng A được tự chọn/giải không có nhãn mách phép; tên bước trên giao diện không được gợi sẵn đáp án hay số trung gian. Không đòi thêm một lượt “đúng hết lần nữa”.

Ngoài P2, bản này **không bật một bộ xác nhận có ngưỡng mới**. Phần nội dung hoàn thành khi các kiểu bắt buộc trên tuyến đã đủ; bộ 8 ≥7/8 của draft cũ không được tự thêm. Có thể tiếp tục luyện trộn tự chọn, nhưng không dùng nó làm cổng hoàn thành ẩn. P2 vẫn có S7/S8 bắt buộc đúng cấu hình hiện hành khi mục tiêu tương ứng cần.

Nếu hướng luyện là tốc độ: giữ mục tiêu T/B, bậc, timing và phiên bản từ bộ chọn hướng; dùng các pool dưới để chọn câu và ghi timing, không gán giây cho F/A/B hoặc tự lấy T của P2 cho mã khác. Chỉ báo “đạt mốc tốc độ” khi một checkpoint đã có cấu hình được chốt xác nhận; không lấy một câu nhanh, trung bình các kiểu cân bằng hoặc các câu đúng nhanh nhất để thay chuẩn đó. P2 có checkpoint cụ thể ở phần P2; với các mã chưa có checkpoint tốc độ đã chốt, vẫn có cấu hình câu luyện đầy đủ và hiển thị thời gian so với T, không tuyên bố đã xác nhận tốc độ của cả dạng. Việc điền pool câu không tạo ra một benchmark hoặc điều kiện pass mới.

## 3. Cấu hình chi tiết 29 dạng

Cột “Kho” đếm **đề thực chất khác nhau** trong miền mã sau khử đảo số, trước khi trừ lịch sử từng người. Hai ví dụ chỉ để đối chiếu, không phải toàn bộ bộ câu. Thứ tự dòng là thứ tự kiểu mặc định trong đoạn; nhánh và đoạn luôn theo đường ghi riêng.


### 3.1. C1 — cộng hai số một chữ số

**Miền sinh bắt buộc:** a,b nguyên 3–9; a+b.

**Đường học:** A; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** Cộng trong 10; bù đủ 10 rồi cộng phần còn lại. Cách giải mẫu: 8+5: tách 5 thành 2+3 → 10+3=13. Dưới 10 có thể đếm thêm từ số lớn hơn.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 3 + 5 = 8; 4 + 7 = 11.

**Kiểu được điền nếu thử đúng:** A1; A3.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| C1-A1 | a+b<10 | 3 + 3 = 6; 4 + 5 = 9 | 6 |
| C1-A2 | a+b=10 | 3 + 7 = 10; 5 + 5 = 10 | 3 |
| C1-A3 | a+b>10 | 3 + 8 = 11; 9 + 9 = 18 | 19 |

**Hoàn thành đoạn:** A: 3/3 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

### 3.2. C2 — hai chữ số cộng một chữ số, không nhớ

**Miền sinh bắt buộc:** a=10t+u; t=1–9, u=1–7; b=2…9−u. Không nhớ.

**Đường học:** A; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** Giữ hàng chục, chỉ cộng phần đơn vị rồi ghép. Cách giải mẫu: 23+4 → 20+(3+4)=27.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 23 + 4 = 27; 51 + 6 = 57.

**Kiểu được điền nếu thử đúng:** A1; A2.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| C2-A1 | u+v<9; t≤4 | 11 + 2 = 13; 46 + 2 = 48 | 84 |
| C2-A2 | u+v<9; t≥5 | 51 + 2 = 53; 96 + 2 = 98 | 105 |
| C2-A3 | u+v=9; t từ 1–9 | 11 + 8 = 19; 97 + 2 = 99 | 63 |

**Hoàn thành đoạn:** A: 3/3 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

### 3.3. C3 — hai chữ số cộng một chữ số, có nhớ

**Miền sinh bắt buộc:** a=10t+u; t=1–9, u=2–9; b=max(2,10−u)…9. Luôn nhớ đơn vị; kết quả tối đa 108.

**Đường học:** A → B; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** Bù tới chục rồi cộng phần còn lại; qua 100 được giải thích tại B. Cách giải mẫu: 27+5 → 27+3+2=32; tại B: 98+7 → 100+5=105.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 24 + 6 = 30; 37 + 5 = 42.

**Kiểu được điền nếu thử đúng:** A1; A2.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| C3-A1 | a+b<100; u+v=10 | 12 + 8 = 20; 88 + 2 = 90 | 56 |
| C3-A2 | a+b<100; u+v>10 | 12 + 9 = 21; 89 + 9 = 98 | 288 |
| C3-B1 | a+b=100 | 92 + 8 = 100; 98 + 2 = 100 | 7 |
| C3-B2 | a+b>100 | 92 + 9 = 101; 99 + 9 = 108 | 36 |

**Hoàn thành đoạn:** A: 2/2 kiểu; B: 2/2 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

### 3.4. C4 — hai chữ số trừ một chữ số, có mượn

**Miền sinh bắt buộc:** a=10t+u; t=1–9, u=0–7; b=u+1…9. Luôn mượn đơn vị; a hai chữ số.

**Đường học:** A; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** Trừ đến chục rồi trừ phần còn lại; số tròn chục dùng một chục để trừ. Cách giải mẫu: 52−7 → 52−2−5=45; 30−4 → 20+(10−4)=26.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 32 − 3 = 29; 54 − 8 = 46.

**Kiểu được điền nếu thử đúng:** A1; A1.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| C4-A1 | u>0; a−b≥10 | 21 − 2 = 19; 97 − 9 = 88 | 280 |
| C4-A2 | u=0; a−b≥10 | 20 − 1 = 19; 90 − 9 = 81 | 72 |
| C4-A3 | a−b<10, gồm u=0 hoặc u>0 | 10 − 1 = 9; 17 − 9 = 8 | 44 |

**Hoàn thành đoạn:** A: 3/3 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

### 3.5. C5 — hai chữ số cộng hai chữ số, không nhớ

**Miền sinh bắt buộc:** a=10t+u, b=10w+v; t=1–8, w=1…9−t; u=1–8, v=1…9−u. Không nhớ.

**Đường học:** A; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** Cộng chục số thứ hai rồi cộng đơn vị; giữ kết quả trung gian. Cách giải mẫu: 23+14 → 33+4=37.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 23 + 14 = 37; 42 + 25 = 67.

**Kiểu được điền nếu thử đúng:** A1; A1.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| C5-A1 | t+w≤8 và u+v≤8 | 11 + 11 = 22; 44 + 44 = 88 | 400 |
| C5-A2 | t+w=9, bất kể u+v trong miền | 11 + 81 = 92; 48 + 51 = 99 | 144 |
| C5-A3 | t+w≤8 và u+v=9 | 11 + 18 = 29; 44 + 45 = 89 | 112 |

**Hoàn thành đoạn:** A: 3/3 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

### 3.6. C5a — hai chữ số trừ hai chữ số, không mượn

**Miền sinh bắt buộc:** a=10t+u, b=10w+v; t=3–9, w=1…t−1; u=2–9, v=1…u. Không mượn.

**Đường học:** A; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** Trừ chục rồi đơn vị, giữ kết quả trung gian. Cách giải mẫu: 67−24 → 47−4=43; 54−24 → 34−4=30.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 67 − 24 = 43; 85 − 32 = 53.

**Kiểu được điền nếu thử đúng:** A1; A1.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| C5a-A1 | u−v>0; t−w≥2 | 32 − 11 = 21; 99 − 78 = 21 | 1008 |
| C5a-A2 | u=v: kết quả tận cùng 0 | 32 − 12 = 20; 99 − 89 = 10 | 280 |
| C5a-A3 | u−v>0; t−w=1 | 32 − 21 = 11; 99 − 88 = 11 | 252 |

**Hoàn thành đoạn:** A: 3/3 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

### 3.7. C5b — hai chữ số nhỏ cộng hai chữ số, có nhớ

**Miền sinh bắt buộc:** a=10t+u, b=10w+v; t=1–4, w=1–3, u,v=1–9; u+v≥10. Kết quả tối đa 88.

**Đường học:** A; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** Cộng chục rồi bù chục khi cộng phần đơn vị. Cách giải mẫu: 27+15 → 37+5 → 40+2=42.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 23 + 17 = 40; 36 + 18 = 54.

**Kiểu được điền nếu thử đúng:** A1; A2.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| C5b-A1 | u+v=10 | 11 + 19 = 30; 49 + 31 = 80 | 69 |
| C5b-A2 | u+v>10 | 12 + 19 = 31; 49 + 39 = 88 | 276 |

**Hoàn thành đoạn:** A: 2/2 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

### 3.8. C6 — hai chữ số cộng hai chữ số, có nhớ

**Miền sinh bắt buộc:** a=10t+u, b=10w+v; t,w=1–9, u,v=1–9; u+v≥10. Kết quả tối đa 198.

**Đường học:** A → B; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** Ghép hai phần; giải thích chuyển qua trăm ngay tại B. Cách giải mẫu: 27+15 → 37+5=42; 68+57 → 118+7=125.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 24 + 16 = 40; 37 + 25 = 62.

**Kiểu được điền nếu thử đúng:** A1; A2.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| C6-A1 | a+b<100; u+v=10 | 11 + 19 = 30; 45 + 45 = 90 | 128 |
| C6-A2 | a+b<100; u+v>10 | 12 + 19 = 31; 49 + 49 = 98 | 512 |
| C6-B1 | a+b=100 | 11 + 89 = 100; 49 + 51 = 100 | 36 |
| C6-B2 | a+b>100 | 11 + 99 = 110; 99 + 99 = 198 | 1169 |

**Hoàn thành đoạn:** A: 2/2 kiểu; B: 2/2 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

### 3.9. C7 — hai chữ số trừ hai chữ số, có mượn

**Miền sinh bắt buộc:** a=10t+u, b=10w+v; w=1–8, t=w+1…9; v=1–9, u=0…v−1.

**Đường học:** A; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** Trừ chục rồi bớt phần đơn vị; hai số sát nhau có thể tìm chênh lệch. Cách giải mẫu: 63−27 → 43−7=36; 31−29 có thể đếm từ 29 tới 31.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 63 − 27 = 36; 74 − 28 = 46.

**Kiểu được điền nếu thử đúng:** A1; A1.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| C7-A1 | u>0; t−w≥2 | 31 − 12 = 19; 98 − 79 = 19 | 1008 |
| C7-A2 | u=0; t−w≥2 | 30 − 11 = 19; 90 − 79 = 11 | 252 |
| C7-A3 | t−w=1: kết quả một chữ số | 20 − 11 = 9; 98 − 89 = 9 | 360 |

**Hoàn thành đoạn:** A: 3/3 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

### 3.10. C8 — ba chữ số cộng hai chữ số, có nhớ

**Miền sinh bắt buộc:** a=100h+10t+u với 10h+t=10–89; b=10w+v, w=1–9; u,v=1–9, u+v≥10. Kết quả tối đa 998.

**Đường học:** A → B; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** Giữ số ba chữ số, cộng chục rồi đơn vị; không bắt qua trăm ở nền. Cách giải mẫu: 124+18 → 134+8=142; tại B: 268+37 → 298+7 → 300+5=305.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 124 + 16 = 140; 243 + 28 = 271.

**Kiểu được điền nếu thử đúng:** A1; A2.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| C8-A1 | t+w≤8; u+v=10 | 101 + 19 = 120; 879 + 11 = 890 | 2592 |
| C8-A2 | t+w≤8; u+v>10 | 102 + 19 = 121; 879 + 19 = 898 | 10368 |
| C8-B1 | t+w=9: nhớ đơn vị mới làm qua trăm | 101 + 99 = 200; 889 + 19 = 908 | 3240 |
| C8-B2 | t+w≥10: cộng phần chục đã qua trăm | 111 + 99 = 210; 899 + 99 = 998 | 16200 |

**Hoàn thành đoạn:** A: 2/2 kiểu; B: 2/2 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

### 3.11. C9 — ba chữ số trừ hai chữ số, có mượn

**Miền sinh bắt buộc:** a=100h+10t+u với 10h+t=10–89; b=10w+v, w=1–9; v=1–9, u=0…v−1.

**Đường học:** A → B; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** Giữ trung gian sau khi trừ chục; qua hàng trăm được hướng dẫn tại B. Cách giải mẫu: 374−28 → 354−8=346; 304−18 → 294−8=286.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 374 − 28 = 346; 560 − 24 = 536.

**Kiểu được điền nếu thử đúng:** A1; A2.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| C9-A1 | t>w; u>0 | 121 − 12 = 109; 898 − 89 = 809 | 10368 |
| C9-A2 | t>w; u=0 | 120 − 11 = 109; 890 − 89 = 801 | 2592 |
| C9-B1 | t=0: đi qua hàng chục 0 | 100 − 11 = 89; 808 − 99 = 709 | 3240 |
| C9-B2 | 1≤t≤w; a−b<100 | 110 − 11 = 99; 198 − 99 = 99 | 2025 |
| C9-B3 | 1≤t≤w; a−b≥100 | 210 − 11 = 199; 898 − 99 = 799 | 14175 |

**Hoàn thành đoạn:** A: 2/2 kiểu; B: 3/3 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

### 3.12. M1 — bảng nhân 2–5

**Miền sinh bắt buộc:** Một thừa số 2–5, thừa số còn lại 2–9; chấp nhận hai thứ tự. Hai thứ tự cùng một phép nhân là một đề thực chất.

**Đường học:** A; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** Nhóm bằng nhau: ×2 gấp đôi; ×3 gấp đôi rồi thêm; ×4 gấp đôi hai lần; ×5 nửa của ×10. Cách giải mẫu: 3×7=14+7=21. Nếu đã biết tích, tự trả lời ngay; không bắt đọc mẹo.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 3 × 4 = 12; 5 × 7 = 35.

**Kiểu được điền nếu thử đúng:** A2; A4.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| M1-A1 | Nhóm ×2: f là thừa số nhỏ nhất nằm trong tập bảng 2–5 | 2 × 2 = 4; 2 × 9 = 18 | 8 |
| M1-A2 | Nhóm ×3: f là thừa số nhỏ nhất nằm trong tập bảng 2–5 | 3 × 3 = 9; 3 × 9 = 27 | 7 |
| M1-A3 | Nhóm ×4: f là thừa số nhỏ nhất nằm trong tập bảng 2–5 | 4 × 4 = 16; 4 × 9 = 36 | 6 |
| M1-A4 | Nhóm ×5: f là thừa số nhỏ nhất nằm trong tập bảng 2–5 | 5 × 5 = 25; 5 × 9 = 45 | 5 |

**Hoàn thành đoạn:** A: 4/4 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

**Diễn giải kết quả:** đã tự làm được các nhóm câu đại diện trong phạm vi luyện. Không đổi thành “đã nhớ mọi tích/thương/giá trị”. Sổ phép tính cụ thể và thời gian vẫn được giữ để chọn bài còn yếu ở lần luyện tiếp; không tăng số ô sau khi người chơi vừa đủ chuẩn.

### 3.13. M2 — bảng nhân 6–9

**Miền sinh bắt buộc:** Một thừa số 6–9, thừa số còn lại 3–9; chấp nhận hai thứ tự, khử trùng theo cặp không thứ tự.

**Đường học:** A; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** ×6=×5+×1; ×7=×5+×2; ×8 gấp đôi ba lần; ×9=×10−×1. Cách giải mẫu: 7×8=40+16=56; 9×6=60−6=54. Chỉ mở cách làm liên quan câu đang vướng.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 6 × 3 = 18; 9 × 4 = 36.

**Kiểu được điền nếu thử đúng:** A1; A4.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| M2-A1 | Nhóm ×6: f là thừa số nhỏ nhất nằm trong tập bảng 6–9 | 3 × 6 = 18; 6 × 9 = 54 | 7 |
| M2-A2 | Nhóm ×7: f là thừa số nhỏ nhất nằm trong tập bảng 6–9 | 3 × 7 = 21; 7 × 9 = 63 | 6 |
| M2-A3 | Nhóm ×8: f là thừa số nhỏ nhất nằm trong tập bảng 6–9 | 3 × 8 = 24; 8 × 9 = 72 | 5 |
| M2-A4 | Nhóm ×9: f là thừa số nhỏ nhất nằm trong tập bảng 6–9 | 3 × 9 = 27; 9 × 9 = 81 | 4 |

**Hoàn thành đoạn:** A: 4/4 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

**Diễn giải kết quả:** đã tự làm được các nhóm câu đại diện trong phạm vi luyện. Không đổi thành “đã nhớ mọi tích/thương/giá trị”. Sổ phép tính cụ thể và thời gian vẫn được giữ để chọn bài còn yếu ở lần luyện tiếp; không tăng số ô sau khi người chơi vừa đủ chuẩn.

### 3.14. M3 — hai chữ số nhân một chữ số, không nhớ

**Miền sinh bắt buộc:** a=10t+u; b=2–4; t,u=1…floor(9/b). Không nhớ ở các tích chữ số.

**Đường học:** A; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** Nhân phần chục và phần đơn vị, cộng đúng giá trị hàng. Cách giải mẫu: 23×3=60+9=69, không ghép chuỗi “60” và “9”.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 12 × 3 = 36; 21 × 4 = 84.

**Kiểu được điền nếu thử đúng:** A2; A3.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| M3-A1 | b=2; không nhớ ở hai tích chữ số | 11 × 2 = 22; 44 × 2 = 88 | 16 |
| M3-A2 | b=3; không nhớ ở hai tích chữ số | 11 × 3 = 33; 33 × 3 = 99 | 9 |
| M3-A3 | b=4; không nhớ ở hai tích chữ số | 11 × 4 = 44; 22 × 4 = 88 | 4 |

**Hoàn thành đoạn:** A: 3/3 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

### 3.15. M4 — nhân 11 hai chữ số

**Miền sinh bắt buộc:** N nguyên 12–97, N không chia hết 11; phép N×11. Đặt t=floor(N/10), u=N mod 10.

**Đường học:** A → B; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** N×11=N×10+N; mẹo tổng hai chữ số là cách rút gọn. Cách giải mẫu: 23×11=230+23=253; tại B: 46×11=460+46=506, tổng chữ số 10 phải nhớ sang trăm.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 23 × 11 = 253; 34 × 11 = 374.

**Kiểu được điền nếu thử đúng:** A1; A1.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| M4-A1 | N không tận cùng 0; t+u<10 | 12 × 11 = 132; 81 × 11 = 891 | 32 |
| M4-A2 | N tận cùng 0 | 20 × 11 = 220; 90 × 11 = 990 | 8 |
| M4-B1 | t+u=10 | 19 × 11 = 209; 91 × 11 = 1001 | 8 |
| M4-B2 | t+u>10 | 29 × 11 = 319; 97 × 11 = 1067 | 31 |

**Hoàn thành đoạn:** A: 2/2 kiểu; B: 2/2 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

### 3.16. M4a — hai chữ số nhỏ nhân 3 hoặc 4, có nhớ

**Miền sinh bắt buộc:** a=10t+u; t=1–3; b=3 hoặc 4; u=ceil(10/b)…9.

**Đường học:** A; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** Tích đơn vị có hai chữ số, phải cộng vào tích chục. Cách giải mẫu: 17×3=30+21=51; không ghép thành 321.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 14 × 3 = 42; 16 × 4 = 64.

**Kiểu được điền nếu thử đúng:** A1; A2.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| M4a-A1 | b=3 | 14 × 3 = 42; 39 × 3 = 117 | 18 |
| M4a-A2 | b=4 | 13 × 4 = 52; 39 × 4 = 156 | 21 |

**Hoàn thành đoạn:** A: 2/2 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

### 3.17. M5 — nhân 25 hai chữ số / nhân 5 ba chữ số

**Miền sinh bắt buộc:** Hai nhánh: ×25 có N=12–96 chia hết 4; ×5 có N chẵn 102–998. Không trộn điều kiện sinh hai nhánh.

**Đường học / nhánh 25:** 25-A → 25-B; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn / nhánh 25:** Chia 4 rồi nhân 100: vì 4×25=100. Cách giải mẫu: 80×25=(80÷4)×100=2000; tại B: 76÷2=38, chia đôi tiếp 19, rồi ×100=1900.

**Pool hướng dẫn:** câu đã sai/đã lộ ở 25-A; nếu chưa có, chọn một câu đúng miền 25-A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 40 × 25 = 1000; 60 × 25 = 1500.

**Kiểu được điền nếu thử đúng:** 25-A1; 25-A2.

**Đường học / nhánh 5:** 5-A → 5-B; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn / nhánh 5:** Chia đôi rồi nhân 10: vì 5=10÷2. Cách giải mẫu: 240×5=120×10=1200; tại B: 378÷2=180+9=189, rồi ×10=1890.

**Pool hướng dẫn:** câu đã sai/đã lộ ở 5-A; nếu chưa có, chọn một câu đúng miền 5-A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 248 × 5 = 1240; 426 × 5 = 2130.

**Kiểu được điền nếu thử đúng:** 5-A1; 5-A1.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| M5-25-A1 | b=25; N chia hết 20; q=N/4 tận cùng 0 | 40 × 25 = 1000; 80 × 25 = 2000 | 2 |
| M5-25-A2 | b=25; N chia hết 20; q tận cùng 5 | 20 × 25 = 500; 60 × 25 = 1500 | 2 |
| M5-25-B1 | b=25; N không chia hết 20; H(N)=0 | 44 × 25 = 1100; 88 × 25 = 2200 | 4 |
| M5-25-B2 | b=25; N không chia hết 20; H(N)=1 | 12 × 25 = 300; 96 × 25 = 2400 | 10 |
| M5-25-B3 | b=25; N không chia hết 20; H(N)=2 | 32 × 25 = 800; 76 × 25 = 1900 | 4 |
| M5-5-A1 | b=5; h(N)=0 | 200 × 5 = 1000; 888 × 5 = 4440 | 100 |
| M5-5-B1 | b=5; h(N)>0 và N<200 | 102 × 5 = 510; 198 × 5 = 990 | 49 |
| M5-5-B2 | b=5; N≥200 và h(N)=1 | 210 × 5 = 1050; 988 × 5 = 4940 | 200 |
| M5-5-B3 | b=5; N≥200 và h(N)=2 | 310 × 5 = 1550; 998 × 5 = 4990 | 100 |

**Hoàn thành đoạn:** 25-A: 2/2 kiểu; 25-B: 3/3 kiểu; 5-A: 1/1 kiểu; 5-B: 3/3 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

**Cơ cấu nhánh:** ×25 rồi ×5 mặc định, đổi nhánh trước chỉ khi hướng luyện có bằng chứng rõ và khóa thứ tự. Với luyện độ đúng không cần bắt chước tỷ lệ sinh ngẫu nhiên của game. Khi so thời gian M5 với B/T toàn mã, không lấy một bộ hai nhánh cân bằng để kết luận đạt: nguồn hiện tại chọn ×25 với xác suất 0,6 và ×5 với 0,4, trong từng nhánh còn có phân bố riêng. Giữ điều kiện tương thích/hiệu chỉnh trong spec chọn hướng.

### 3.18. M6 — hai chữ số nhân một chữ số, có nhớ

**Miền sinh bắt buộc:** a=10t+u; t=1–9, u=2–9; b=max(3,ceil(10/u))…9. Luôn có nhớ từ tích đơn vị.

**Đường học:** A; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** Hai tích phần rồi cộng; bắt đầu multiplier quen, mở rộng ngay trong A. Cách giải mẫu: 47×6=240+42=282. Nếu vướng tích, hướng dẫn tại câu đó, không tự chuyển sang path M2.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 14 × 3 = 42; 16 × 4 = 64.

**Kiểu được điền nếu thử đúng:** A1; A2.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| M6-A1 | 3≤b≤4; 10≤u×b<20 (nhớ 1) | 13 × 4 = 52; 96 × 3 = 288 | 45 |
| M6-A2 | 3≤b≤4; u×b≥20 (nhớ từ 2) | 15 × 4 = 60; 99 × 4 = 396 | 72 |
| M6-A3 | 5≤b≤7; 10≤u×b<20 (nhớ 1) | 12 × 5 = 60; 93 × 6 = 558 | 45 |
| M6-A4 | 5≤b≤7; u×b≥20 (nhớ từ 2) | 13 × 7 = 91; 99 × 7 = 693 | 171 |
| M6-A5 | 8≤b≤9; 10≤u×b<20 (nhớ 1) | 12 × 8 = 96; 92 × 9 = 828 | 18 |
| M6-A6 | 8≤b≤9; u×b≥20 (nhớ từ 2) | 13 × 8 = 104; 99 × 9 = 891 | 126 |

**Hoàn thành đoạn:** A: 6/6 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

### 3.19. D1 — chia hết theo bảng 2–5

**Miền sinh bắt buộc:** Số chia d=2–5; thương q=3–9; sinh số bị chia N=dq, hỏi N÷d.

**Đường học:** A; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** Tìm số nhóm d tạo thành N; nối với d×q=N rồi che gợi ý. Cách giải mẫu: 28÷4: vì 4×7=28 nên thương 7.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 12 ÷ 3 = 4; 35 ÷ 5 = 7.

**Kiểu được điền nếu thử đúng:** A2; A4.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| D1-A1 | Số chia d=2; thương q=3–9 | 6 ÷ 2 = 3; 18 ÷ 2 = 9 | 7 |
| D1-A2 | Số chia d=3; thương q=3–9 | 9 ÷ 3 = 3; 27 ÷ 3 = 9 | 7 |
| D1-A3 | Số chia d=4; thương q=3–9 | 12 ÷ 4 = 3; 36 ÷ 4 = 9 | 7 |
| D1-A4 | Số chia d=5; thương q=3–9 | 15 ÷ 5 = 3; 45 ÷ 5 = 9 | 7 |

**Hoàn thành đoạn:** A: 4/4 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

**Diễn giải kết quả:** đã tự làm được các nhóm câu đại diện trong phạm vi luyện. Không đổi thành “đã nhớ mọi tích/thương/giá trị”. Sổ phép tính cụ thể và thời gian vẫn được giữ để chọn bài còn yếu ở lần luyện tiếp; không tăng số ô sau khi người chơi vừa đủ chuẩn.

### 3.20. D2 — chia hết theo bảng 6–9

**Miền sinh bắt buộc:** Số chia d=6–9; thương q=3–9; N=dq, hỏi N÷d.

**Đường học:** A; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** Tìm số nhóm bằng nhau; minh họa với tích nhỏ rồi tự chia. Cách giải mẫu: 24÷6: bốn nhóm 6 tạo ra 24 nên thương 4.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 18 ÷ 6 = 3; 36 ÷ 9 = 4.

**Kiểu được điền nếu thử đúng:** A1; A4.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| D2-A1 | Số chia d=6; thương q=3–9 | 18 ÷ 6 = 3; 54 ÷ 6 = 9 | 7 |
| D2-A2 | Số chia d=7; thương q=3–9 | 21 ÷ 7 = 3; 63 ÷ 7 = 9 | 7 |
| D2-A3 | Số chia d=8; thương q=3–9 | 24 ÷ 8 = 3; 72 ÷ 8 = 9 | 7 |
| D2-A4 | Số chia d=9; thương q=3–9 | 27 ÷ 9 = 3; 81 ÷ 9 = 9 | 7 |

**Hoàn thành đoạn:** A: 4/4 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

**Diễn giải kết quả:** đã tự làm được các nhóm câu đại diện trong phạm vi luyện. Không đổi thành “đã nhớ mọi tích/thương/giá trị”. Sổ phép tính cụ thể và thời gian vẫn được giữ để chọn bài còn yếu ở lần luyện tiếp; không tăng số ô sau khi người chơi vừa đủ chuẩn.

### 3.21. P1 — 10% và 50%

**Miền sinh bắt buộc:** 10%: N=30–990 chia hết 10. 50%: N chẵn 20–500. Đáp án nguyên.

**Đường học / nhánh 10:** 10-A; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn / nhánh 10:** 10% là một phần mười. Cách giải mẫu: 10% của 470 = 470÷10 = 47.

**Pool hướng dẫn:** câu đã sai/đã lộ ở 10-A; nếu chưa có, chọn một câu đúng miền 10-A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 10% của 80 = 8; 10% của 240 = 24.

**Kiểu được điền nếu thử đúng:** 10-A1; 10-A2.

**Đường học / nhánh 50:** 50-A → 50-B; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn / nhánh 50:** 50% là một nửa; chuyển phần dư được giải thích tại B. Cách giải mẫu: 50% của 248 =124; tại B: 378÷2=180+9=189.

**Pool hướng dẫn:** câu đã sai/đã lộ ở 50-A; nếu chưa có, chọn một câu đúng miền 50-A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 50% của 48 = 24; 50% của 64 = 32.

**Kiểu được điền nếu thử đúng:** 50-A1; 50-A1.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| P1-10-A1 | p=10; N hai chữ số | 10% của 30 = 3; 10% của 90 = 9 | 7 |
| P1-10-A2 | p=10; N ba chữ số | 10% của 100 = 10; 10% của 990 = 99 | 90 |
| P1-50-A1 | p=50; h(N)=0; N hai chữ số | 50% của 20 = 10; 50% của 88 = 44 | 20 |
| P1-50-A2 | p=50; h(N)=0; N ba chữ số | 50% của 200 = 100; 50% của 488 = 244 | 50 |
| P1-50-B1 | p=50; h(N)=1 | 50% của 30 = 15; 50% của 500 = 250 | 121 |
| P1-50-B2 | p=50; h(N)=2 | 50% của 110 = 55; 50% của 398 = 199 | 50 |

**Hoàn thành đoạn:** 10-A: 2/2 kiểu; 50-A: 2/2 kiểu; 50-B: 2/2 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

### 3.22. P2 — 25%, 75%, 20% — giữ S1–S8

**Miền sinh bắt buộc:** 25%/75%: N=20–400 chia hết 4. 20%: N=20–400 chia hết 5. Giữ nguyên S1–S8 của spec P2 v4.0.

**Đường học / nhánh 25:** S1 → S2; có đúng ở cặp thử thì vào S2, skip học S1 theo v4.0.

**Hướng dẫn / nhánh 25:** 25% là một phần tư; giữ hai lần chia. Cách giải mẫu: 200 → 100 → 50; 132 → 66 → 33.

**Pool hướng dẫn:** trong từng bước S đã giữ nguyên, ưu tiên câu vừa sai/đã lộ cùng kiểu; khi cần minh họa mới chọn vùng đủ đề và đánh dấu đã lộ. Không đổi bước nền S1 thành F.

**Cặp thử:** 25% của 48 = 12; 25% của 28 = 7.

**Kiểu được điền nếu thử đúng:** S2.1; S2.2.

**Đường học / nhánh 75:** S3 → S4; có đúng ở cặp thử thì vào S4, skip học S3 theo v4.0.

**Hướng dẫn / nhánh 75:** 75% là ba phần tư; tính phần tư rồi nhân 3 hoặc lấy N trừ phần tư. Cách giải mẫu: 240÷4=60; 60×3=180; tại S4: 256÷4=64, 64×3=192.

**Pool hướng dẫn:** trong từng bước S đã giữ nguyên, ưu tiên câu vừa sai/đã lộ cùng kiểu; khi cần minh họa mới chọn vùng đủ đề và đánh dấu đã lộ. Không đổi bước nền S3 thành F.

**Cặp thử:** 75% của 48 = 36; 75% của 28 = 21.

**Kiểu được điền nếu thử đúng:** S4.1; S4.2.

**Đường học / nhánh 20:** S5 → S6; có đúng ở cặp thử thì vào S6, skip học S5 theo v4.0.

**Hướng dẫn / nhánh 20:** 20% là hai phần mười; số tận cùng 5 có thể nhân 2 rồi chia 10. Cách giải mẫu: 120÷10×2=24; 135×2÷10=27.

**Pool hướng dẫn:** trong từng bước S đã giữ nguyên, ưu tiên câu vừa sai/đã lộ cùng kiểu; khi cần minh họa mới chọn vùng đủ đề và đánh dấu đã lộ. Không đổi bước nền S5 thành F.

**Cặp thử:** 20% của 35 = 7; 20% của 75 = 15.

**Kiểu được điền nếu thử đúng:** S6.1; S6.2.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| S1.1 | p=25; N chia hết 20; q=N/4 tận cùng 0; N<100 | 25% của 40 = 10; 25% của 80 = 20 | 2 |
| S1.2 | p=25; N chia hết 20; q tận cùng 0; N≥100 | 25% của 120 = 30; 25% của 400 = 100 | 8 |
| S1.3 | p=25; N chia hết 20; q tận cùng 5; N<100 | 25% của 20 = 5; 25% của 60 = 15 | 2 |
| S1.4 | p=25; N chia hết 20; q tận cùng 5; N≥100 | 25% của 100 = 25; 25% của 380 = 95 | 8 |
| S2.1 | p=25; N không chia hết 20; H=0; N<100 | 25% của 44 = 11; 25% của 88 = 22 | 4 |
| S2.2 | p=25; N không chia hết 20; H=1 | 25% của 24 = 6; 25% của 288 = 72 | 18 |
| S2.3 | p=25; N không chia hết 20; H=2 | 25% của 32 = 8; 25% của 368 = 92 | 28 |
| S2.4 | p=25; N không chia hết 20; H≥3; N≥100 | 25% của 112 = 28; 25% của 396 = 99 | 26 |
| S3.1 | p=75; N chia hết 20; q tận cùng 0; 3q<100 | 75% của 40 = 30; 75% của 120 = 90 | 3 |
| S3.2 | p=75; N chia hết 20; q tận cùng 0; 3q≥100 | 75% của 160 = 120; 75% của 400 = 300 | 7 |
| S3.3 | p=75; N chia hết 20; q tận cùng 5; 3q<100 | 75% của 20 = 15; 75% của 100 = 75 | 3 |
| S3.4 | p=75; N chia hết 20; q tận cùng 5; 3q≥100 | 75% của 140 = 105; 75% của 380 = 285 | 7 |
| S4.1 | p=75; N không chia hết 20; H=0, M=0; 3q<100 | 75% của 44 = 33; 75% của 88 = 66 | 4 |
| S4.2 | p=75; N không chia hết 20; H=1, M=0 | 75% của 24 = 18; 75% của 288 = 216 | 14 |
| S4.3 | p=75; N không chia hết 20; H=2, M=0 | 75% của 32 = 24; 75% của 368 = 276 | 11 |
| S4.4 | p=75; N không chia hết 20; H≥3, M=0; 3q≥100 | 75% của 332 = 249; 75% của 372 = 279 | 2 |
| S4.5 | p=75; N không chia hết 20; H≤1, M=1 | 75% của 56 = 42; 75% của 96 = 72 | 4 |
| S4.6 | p=75; N không chia hết 20; H≥2, M=1 | 75% của 72 = 54; 75% của 396 = 297 | 41 |
| S5.1 | p=20; N tận cùng 0; N<100; N/5<10 | 20% của 20 = 4; 20% của 40 = 8 | 3 |
| S5.2 | p=20; N tận cùng 0; N<100; N/5≥10 | 20% của 50 = 10; 20% của 90 = 18 | 5 |
| S5.3 | p=20; N tận cùng 0; hàng trăm 1; đơn vị N/10 từ 0–4 | 20% của 100 = 20; 20% của 140 = 28 | 5 |
| S5.4 | p=20; N tận cùng 0; hàng trăm 2–4; đơn vị N/10 từ 0–4; N≤400 | 20% của 200 = 40; 20% của 400 = 80 | 11 |
| S5.5 | p=20; N tận cùng 0; N≥100; đơn vị N/10 là 5 | 20% của 150 = 30; 20% của 350 = 70 | 3 |
| S5.6 | p=20; N tận cùng 0; N≥100; đơn vị N/10 từ 6–9 | 20% của 160 = 32; 20% của 390 = 78 | 12 |
| S6.1 | p=20; N tận cùng 5; N<100; N/5<10 | 20% của 25 = 5; 20% của 45 = 9 | 3 |
| S6.2 | p=20; N tận cùng 5; N<100; N/5≥10 | 20% của 55 = 11; 20% của 95 = 19 | 5 |
| S6.3 | p=20; N tận cùng 5; hàng trăm 1; hàng chục 0–4 | 20% của 105 = 21; 20% của 145 = 29 | 5 |
| S6.4 | p=20; N tận cùng 5; hàng trăm 2–3; hàng chục 0–4 | 20% của 205 = 41; 20% của 345 = 69 | 10 |
| S6.5 | p=20; N tận cùng 5; hàng trăm 1; hàng chục 5–9 | 20% của 155 = 31; 20% của 195 = 39 | 5 |
| S6.6 | p=20; N tận cùng 5; hàng trăm 2–3; hàng chục 5–9 | 20% của 255 = 51; 20% của 395 = 79 | 10 |

**Hoàn thành đoạn:** S1: 4/4 kiểu; S2: 4/4 kiểu; S3: 4/4 kiểu; S4: 6/6 kiểu; S5: 6/6 kiểu; S6: 6/6 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

**Bộ S7 giữ nguyên:** 12 vị trí, 4 câu mỗi tỷ lệ. 25%: chia hết 20 / không chia hết 20 H≤1 / H=2 / H≥3. 75%: chia hết 20 / không chia hết 20 H≤1,M=0 / H≥2,M=0 / H≥2,M=1. 20%: tận cùng 0,N≥100 / tận cùng 5 hai chữ số / tận cùng 5 ba chữ số chục 0–4 / tận cùng 5 ba chữ số chục 5–9. Khóa cả bộ, không ba câu liên tiếp cùng tỷ lệ, không đặt 25% của N ngay trước 75% cùng N. Chọn câu mới trong đúng vị trí; pool vị trí có thể là hợp nhiều ô học, không được chọn ô khác chỉ vì còn đề.
**Pass S7/S8:** S7 ≥11/12; S8 dùng cùng blueprint, ≥11/12 và mean tất cả câu đúng ≤T với timing hợp lệ. Không hạ thành 10/12, thêm nợ sửa hay bắt sửa lỗi cuối để pass. Bộ vừa làm có thể xét đồng thời S7/S8. T và các mốc tốc độ theo v4.0; con số 3,34 giây là snapshot P2 bậc 4 tạm thời, không gán mọi bậc. Retry/hết pool theo v4.0.
**Pool hiếm:** S1.1, S1.3, S4.4 chỉ có 2 đề mỗi kiểu; không dùng câu ở các pool này làm ví dụ mở đầu khi còn cách giải thích khác. Riêng S4.4 là 75% của 332 và 372. Giữ S1/S2/S3 4 kiểu, S4/S5/S6 6 kiểu, tổng 30 trước log/skip.

### 3.23. P3 — phân số của một số

**Miền sinh bắt buộc:** Phân số r/d thuộc {2/3,3/4,2/5,3/5,4/5}; k=12–60; N=d×k. Hỏi (r/d) của N.

**Đường học:** A; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** Chia cho mẫu để lấy một phần, nhân tử để lấy đủ phần. Cách giải mẫu: 2/3 của 36: 36÷3=12, rồi 12×2=24; không chia tử rồi nhân mẫu.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 2/3 của 36 = 24; 3/4 của 80 = 60.

**Kiểu được điền nếu thử đúng:** A1; A3.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| P3-A1 | Phân số 2/3; k=N/3; (k mod 10)×2<10 | 2/3 của 36 = 24; 2/3 của 180 = 120 | 24 |
| P3-A2 | Phân số 2/3; k=N/3; (k mod 10)×2≥10 | 2/3 của 45 = 30; 2/3 của 177 = 118 | 25 |
| P3-A3 | Phân số 3/4; k=N/4; (k mod 10)×3<10 | 3/4 của 48 = 36; 3/4 của 240 = 180 | 19 |
| P3-A4 | Phân số 3/4; k=N/4; (k mod 10)×3≥10 | 3/4 của 56 = 42; 3/4 của 236 = 177 | 30 |
| P3-A5 | Phân số 2/5; k=N/5; (k mod 10)×2<10 | 2/5 của 60 = 24; 2/5 của 300 = 120 | 24 |
| P3-A6 | Phân số 2/5; k=N/5; (k mod 10)×2≥10 | 2/5 của 75 = 30; 2/5 của 295 = 118 | 25 |
| P3-A7 | Phân số 3/5; k=N/5; (k mod 10)×3<10 | 3/5 của 60 = 36; 3/5 của 300 = 180 | 19 |
| P3-A8 | Phân số 3/5; k=N/5; (k mod 10)×3≥10 | 3/5 của 70 = 42; 3/5 của 295 = 177 | 30 |
| P3-A9 | Phân số 4/5; k=N/5; (k mod 10)×4<10 | 4/5 của 60 = 48; 4/5 của 300 = 240 | 14 |
| P3-A10 | Phân số 4/5; k=N/5; (k mod 10)×4≥10 | 4/5 của 65 = 52; 4/5 của 295 = 236 | 35 |

**Hoàn thành đoạn:** A: 10/10 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

### 3.24. S1 — bình phương 3–12

**Miền sinh bắt buộc:** n nguyên 3–12; hỏi n². Mã S1 ở đây là dạng bình phương, khác bước S1 của P2.

**Đường học:** A; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** n²=n×n, khác 2n; dùng ví dụ đã lộ hoặc ký hiệu để giữ đề mới. Cách giải mẫu: 7²=7×7=49. Nếu 7² chưa lộ và còn cần tự làm, dùng minh họa ngoài miền như 2²=2×2=4, gắn nhãn chỉ để giải thích.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 3² = 9; 4² = 16.

**Kiểu được điền nếu thử đúng:** A1; A1.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| S1-A1 | n từ 3–5 | 3² = 9; 5² = 25 | 3 |
| S1-A2 | n từ 6–9 | 6² = 36; 9² = 81 | 4 |
| S1-A3 | n từ 10–12 | 10² = 100; 12² = 144 | 3 |

**Hoàn thành đoạn:** A: 3/3 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

**Diễn giải kết quả:** đã tự làm được các nhóm câu đại diện trong phạm vi luyện. Không đổi thành “đã nhớ mọi tích/thương/giá trị”. Sổ phép tính cụ thể và thời gian vẫn được giữ để chọn bài còn yếu ở lần luyện tiếp; không tăng số ô sau khi người chơi vừa đủ chuẩn.

### 3.25. S2 — căn số chính phương

**Miền sinh bắt buộc:** n nguyên 6–12; N=n²; hỏi √N, lấy căn không âm. Khác bước S2 của P2.

**Đường học:** A; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** √N hỏi số không âm nào bình phương thành N. Cách giải mẫu: √81=9 vì 9×9=81. Ưu tiên câu đã sai/đã lộ để giải thích; có thể minh họa ngoài miền √25=5, không ghi tín chỉ đích.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** √36 = 6; √100 = 10.

**Kiểu được điền nếu thử đúng:** A1; A2.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| S2-A1 | n=√N từ 6–9 | √36 = 6; √81 = 9 | 4 |
| S2-A2 | n=√N từ 10–12 | √100 = 10; √144 = 12 | 3 |

**Hoàn thành đoạn:** A: 2/2 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

**Diễn giải kết quả:** đã tự làm được các nhóm câu đại diện trong phạm vi luyện. Không đổi thành “đã nhớ mọi tích/thương/giá trị”. Sổ phép tính cụ thể và thời gian vẫn được giữ để chọn bài còn yếu ở lần luyện tiếp; không tăng số ô sau khi người chơi vừa đủ chuẩn.

### 3.26. X1 — tìm ẩn cộng một chữ số

**Miền sinh bắt buộc:** a=3–9, x=2–9; tổng s=a+x. Hiển thị ?+a=s hoặc a+?=s; không gán đổi vị trí là đề thực chất mới.

**Đường học:** A; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** Tổng trừ phần đã biết bằng phần thiếu; đọc cả hai vị trí. Cách giải mẫu: ?+5=12 → 12−5=7; thử lại 7+5=12 để giải thích, không bắt nhập thêm phép thử.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** ? + 3 = 8 → ? = 5; 4 + ? = 11 → ? = 7.

**Kiểu được điền nếu thử đúng:** A1; A4.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| X1-A1 | Ẩn bên trái; tổng ≤10 | ? + 3 = 10 → ? = 7; ? + 8 = 10 → ? = 2 | 21 |
| X1-A2 | Ẩn bên phải; tổng ≤10 | 3 + ? = 10 → ? = 7; 8 + ? = 10 → ? = 2 | 21 |
| X1-A3 | Ẩn bên trái; tổng >10 | ? + 3 = 11 → ? = 8; ? + 9 = 18 → ? = 9 | 35 |
| X1-A4 | Ẩn bên phải; tổng >10 | 3 + ? = 11 → ? = 8; 9 + ? = 18 → ? = 9 | 35 |

**Hoàn thành đoạn:** A: 4/4 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

### 3.27. X2 — thứ tự phép tính

**Miền sinh bắt buộc:** Nhánh cộng: a=5–40, b,c=3–9; a+b×c. Nhánh trừ: b,c=3–9, a=bc+1…bc+40; a−b×c.

**Đường học:** A → B; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** Nhân trước, giữ tích rồi cộng/trừ; nhánh trừ được giới thiệu tại B. Cách giải mẫu: 8+3×4=8+12=20; 60−7×8=60−56=4. Không chẩn đoán chắc lỗi thứ tự từ một đáp án sai.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 8 + 3 × 4 = 20; 7 + 4 × 5 = 27.

**Kiểu được điền nếu thử đúng:** A2; A1.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| X2-A1 | Nhánh cộng; u(a)+u(bc)<10 | 5 + 3 × 4 = 17; 40 + 9 × 9 = 121 | 543 |
| X2-A2 | Nhánh cộng; u(a)+u(bc)≥10 | 5 + 3 × 3 = 14; 39 + 9 × 9 = 120 | 465 |
| X2-B1 | Nhánh trừ; u(a)≥u(bc) | 13 − 3 × 4 = 1; 121 − 9 × 9 = 40 | 632 |
| X2-B2 | Nhánh trừ; u(a)<u(bc) | 10 − 3 × 3 = 1; 120 − 9 × 9 = 39 | 488 |

**Hoàn thành đoạn:** A: 2/2 kiểu; B: 2/2 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

### 3.28. X3 — tìm ẩn cộng hai chữ số

**Miền sinh bắt buộc:** a,x=11–79; s=a+x; chỉ hiển thị a+?=s. Không tự thêm ?+a.

**Đường học:** A → B; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** Tự chọn phép đảo s−a; rồi thực hiện phép trừ. Cách giải mẫu: 27+?=65 → 65−27=38. Câu trừ riêng không thay bằng chứng tự chọn phép đảo.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** 23 + ? = 57 → ? = 34; 32 + ? = 75 → ? = 43.

**Kiểu được điền nếu thử đúng:** A1; A1.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| X3-A1 | Tổng s<100; u(s)≥u(a): phép trừ đảo không mượn | 11 + ? = 22 → ? = 11; 79 + ? = 99 → ? = 20 | 1731 |
| X3-B1 | Tổng s<100; u(s)<u(a): phép trừ đảo có mượn | 11 + ? = 30 → ? = 19; 79 + ? = 98 → ? = 19 | 1260 |
| X3-B2 | Tổng s≥100; u(s)≥u(a) | 30 + ? = 100 → ? = 70; 79 + ? = 149 → ? = 70 | 825 |
| X3-B3 | Tổng s≥100; u(s)<u(a) | 21 + ? = 100 → ? = 79; 79 + ? = 158 → ? = 79 | 945 |

**Hoàn thành đoạn:** A: 1/1 kiểu; B: 3/3 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

### 3.29. X5 — biểu thức có ngoặc

**Miền sinh bắt buộc:** Cộng trong ngoặc: a,b=5–40. Trừ trong ngoặc: a=20–60, b=5…a−5. c=3–9; hỏi (a±b)×c.

**Đường học:** A → B; hai câu thử fail thì mở F trước đoạn đầu, có đúng thì vào thẳng đoạn đầu. Giữ tín chỉ log và kiểu còn thiếu.

**Hướng dẫn:** Ngoặc trước, giữ kết quả rồi nhân; tăng khó trong ngoặc trước khi tăng multiplier. Cách giải mẫu: (12+15)×3=27×3=81; tại B: (18+17)×3=35×3=105, rồi (38+27)×7=65×7=455.

**Pool hướng dẫn:** câu đã sai/đã lộ ở A; nếu chưa có, chọn một câu đúng miền A theo rule F ở §2.2. Khi lên đoạn sau, chỉ mở lời giải tương ứng lúc cần.

**Cặp thử:** (10 + 5) × 3 = 45; (28 − 6) × 3 = 66.

**Kiểu được điền nếu thử đúng:** A1; A2.

| Kiểu / ô tiến độ | Điều kiện chọn hoặc sinh câu | Hai câu đại diện có đáp án | Kho |
|---|---|---|---:|
| X5-A1 | Ngoặc cộng; không nhớ/mượn tại đơn vị; c=3 hoặc 4 | (5 + 10) × 3 = 45; (40 + 40) × 4 = 320 | 672 |
| X5-A2 | Ngoặc trừ; không nhớ/mượn tại đơn vị; c=3 hoặc 4 | (20 − 10) × 3 = 30; (60 − 50) × 4 = 40 | 1350 |
| X5-B1 | Ngoặc cộng; có nhớ/mượn tại đơn vị; c=3 hoặc 4 | (5 + 15) × 3 = 60; (39 + 39) × 4 = 312 | 660 |
| X5-B2 | Ngoặc trừ; có nhớ/mượn tại đơn vị; c=3 hoặc 4 | (20 − 11) × 3 = 27; (60 − 9) × 4 = 204 | 1192 |
| X5-B3 | Ngoặc cộng; c=5–9, bất kể nhớ/mượn trong ngoặc | (5 + 10) × 5 = 75; (40 + 40) × 9 = 720 | 3330 |
| X5-B4 | Ngoặc trừ; c=5–9, bất kể nhớ/mượn trong ngoặc | (20 − 10) × 5 = 50; (60 − 9) × 9 = 459 | 6355 |

**Hoàn thành đoạn:** A: 2/2 kiểu; B: 4/4 kiểu. Một câu đúng độc lập mới điền một kiểu; sai/hỗ trợ theo §2.4, giữ nguyên kiểu đang học.

**Làm rõ từ review:** ví dụ cũ (35−17)×4 có mượn trong ngoặc, nên được gán B2, không thuộc A2 theo điều kiện đã cụ thể hóa. A2 dùng ví dụ như (35−12)×4. Câu thử cộng cũ (8+7)×3 cũng có nhớ, nên đổi thành (10+5)×3 để thật sự thử ở A; câu thử trừ giữ nguyên. Đây là sửa gán nội dung và câu thử theo miền A, không thêm bước, thêm kiểu ẩn hoặc thay chuẩn pass.

## 4. Bảng số kiểu đã khóa theo nội dung

Các số dưới là số ô nội dung tối đa của cấu hình đầy đủ, trước log/skip. F không cộng thêm ô độc lập. Các nhánh P2 có skip riêng. Số câu thực tế gồm cả thử/sai/hỗ trợ và checkpoint nếu có; không hứa số câu bằng số ô.

| Mã | Số kiểu | Theo đoạn | Pool nhỏ nhất |
|---|---:|---|---:|
| C1 | 3 | A: 3 | 3 |
| C2 | 3 | A: 3 | 63 |
| C3 | 4 | A: 2, B: 2 | 7 |
| C4 | 3 | A: 3 | 44 |
| C5 | 3 | A: 3 | 112 |
| C5a | 3 | A: 3 | 252 |
| C5b | 2 | A: 2 | 69 |
| C6 | 4 | A: 2, B: 2 | 36 |
| C7 | 3 | A: 3 | 252 |
| C8 | 4 | A: 2, B: 2 | 2592 |
| C9 | 5 | A: 2, B: 3 | 2025 |
| M1 | 4 | A: 4 | 5 |
| M2 | 4 | A: 4 | 4 |
| M3 | 3 | A: 3 | 4 |
| M4 | 4 | A: 2, B: 2 | 8 |
| M4a | 2 | A: 2 | 18 |
| M5 | 9 | 25-A: 2, 25-B: 3, 5-A: 1, 5-B: 3 | 2 |
| M6 | 6 | A: 6 | 18 |
| D1 | 4 | A: 4 | 7 |
| D2 | 4 | A: 4 | 7 |
| P1 | 6 | 10-A: 2, 50-A: 2, 50-B: 2 | 7 |
| P2 | 30 | S1: 4, S2: 4, S3: 4, S4: 6, S5: 6, S6: 6 | 2 |
| P3 | 10 | A: 10 | 14 |
| S1 | 3 | A: 3 | 3 |
| S2 | 2 | A: 2 | 3 |
| X1 | 4 | A: 4 | 21 |
| X2 | 4 | A: 2, B: 2 | 465 |
| X3 | 4 | A: 1, B: 3 | 825 |
| X5 | 6 | A: 2, B: 4 | 660 |

## 5. Ví dụ chạy nội dung C4, C8 và P2

**C4 không có log:** thử 32−3 và 54−8; cả hai thuộc A1, nên cả hai đúng cũng chỉ điền A1. Cả hai sai → F giải thích ngay câu sai → vào A1 còn thiếu → đúng câu mới cùng A1 thì hiện 1/3 → A2 (số tròn chục, kết quả hai chữ số) → A3 (kết quả một chữ số). Sai ở A2 thì giải thích ở A2 rồi đổi câu A2, giữ 1/3. Không chuyển sang A1 và không yêu cầu hai/ba câu đúng trả nợ.

**C8 không có log:** thử 124+16 thuộc A1, 243+28 thuộc A2. Cả hai đúng → xong A ngay, đi B1 rồi B2; tổng tối thiểu bốn câu tự làm nếu sau đó không sai. Chỉ một đúng → còn một kiểu A, rồi hai kiểu B. Cả hai fail → xem F trên câu vừa sai rồi làm hai kiểu A và hai kiểu B bằng câu mới; tổng tối thiểu sáu câu trình bày, không đếm lời giải thành câu nhập. F không tạo thêm ba phép nền ngoài miền trước A.

**P2 nhánh 75%:** giữ nguyên 48 và 28 làm cặp thử S4.1/S4.2. Hai fail → S3 bốn kiểu còn thiếu → S4 sáu kiểu còn thiếu. Có đúng → vào S4, skip học S3, giữ tín chỉ câu thử đúng. Không dùng F của mã cộng/trừ để thay S3, không gộp bốn kiểu nền thành một thẻ rồi coi đã pass. S7 vẫn kiểm tra phần thuận tính.

**Bằng chứng có sẵn:** log C8 đúng 268+37 chỉ điền B1, không tự điền A1/A2/B2. Nếu A chưa có căn cứ thì cặp dễ A vẫn có thể chọn cách bắt đầu; B1 đã xong không bị mất. Log P2 có đúng S4 lại được phép skip S3 nếu thỏa điều kiện v4.0, vì đó là quan hệ riêng đã chốt, không suy lan sang mọi dạng.

## 6. Dữ liệu cấu hình và sự kiện cần lưu

Mỗi mã lưu: phiên bản miền nguồn, miền đích/nhánh mục tiêu, danh sách đoạn theo thứ tự, kiểu có ID ổn định và predicate, pool kiểu, cặp thử cùng thuộc tính thay thế, quan hệ skip, thẻ hướng dẫn, chuẩn hóa đề, rule chọn câu/hết pool. P2 giữ nguyên các ID S1.1…S6.6 trong namespace P2, không va chạm mã bình phương/căn S1/S2.

Mỗi lượt lưu: user đã xác minh, mục tiêu và B/T nếu có, path/config version, thứ tự nhánh/kiểu đã khóa, tín chỉ log và nguồn, quyết định điểm vào, câu thử và kết quả thật, đề đã dùng/lộ/hỗ trợ, kiểu được điền, checkpoint bộ nếu có, timing và trạng thái gián đoạn, seed/lựa chọn và điểm resume. Một observation ID không được nhập lại hai lần; một câu thực chất có nhiều quan sát được cập nhật sổ, không nhân số tín chỉ. Skip học có trạng thái riêng với hoàn thành bằng câu đúng.

Nếu mã/miền thực tế thay đổi, tạo version nội dung mới trước khi áp dụng cho lượt mới. Lượt đang học giữ mẫu số và tuyến đã khóa; không tự thêm kiểu do cập nhật thư viện. Dữ liệu không rõ nội dung chỉ hỗ trợ mô tả dạng, không tự suy ra kiểu.

## 7. Kiểm tra nghiệm thu nội dung

- Toàn bộ 29 miền đã đối chiếu phải khớp đúng một kiểu theo câu hiển thị; không câu ngoài miền hay kiểu rỗng. Khử giao hoán cộng/nhân không đổi kiểu. X1 có hai kiểu biểu diễn một quan hệ; phải áp khử trùng quan hệ khi chọn câu như §2.5, không gán một sự kiện cho cả hai vị trí.
- Mỗi kiểu có ít nhất hai đề thực chất ở miền đầy đủ; đếm lại sau khi giao với mục tiêu hẹp và lịch sử của người chơi. Không coi kho đếm trên giấy là số câu còn khả dụng.
- Mỗi cặp thử thuộc đúng đoạn được ghi, khác đề thực chất, khác đáp án; có cặp thay thế cùng kiểu khi loại cặp mẫu. Nếu đã cạn ở lịch sử thực, xử lý theo §2.6.
- Câu hướng dẫn đã lộ không hoàn thành kiểu; câu thử đúng tính thẳng vào kiểu; hai câu đúng cùng kiểu không tăng hai ô.
- Sai giữ cùng kiểu và mẫu số; đủ kiểu qua đoạn ngay; nghỉ/resume không chạy lại chọn điểm vào; đúng B không tự điền A nếu không có quan hệ được cấu hình.
- P2 giữ đủ 269 câu → 30 kiểu, các số kiểu 4/4/4/6/6/6; giữ ngưỡng S7/S8 và nội dung các rule đã chốt. Không đồng nhất pool học với tần suất sinh game hoặc hiệu quả học đã đo.

Kết quả kiểm miền, số đề thực chất và cặp thử được tạo từ phép liệt kê cục bộ, không truy vấn production và không sửa nguồn game. Kiểm chứng này xác nhận cấu hình nội dung có thể sinh được, không phải bằng chứng hoàn thành path chắc chắn vượt bậc.


## 8. Kết quả kiểm tra bản 1.0

- Đã điền 29 mã / 33 nhánh / 146 kiểu câu; 292 ví dụ đại diện được lấy từ các pool hợp lệ và tính đáp án.
- Đã liệt kê 103.199 cách hiển thị trong miền nguồn. Mỗi cách hiển thị khớp đúng một kiểu; sau chuẩn hóa còn 94.441 đề thực chất tính riêng trong từng mã. Không cộng số này thành số kỹ năng hay số bằng chứng người chơi.
- Không có kiểu rỗng; pool nhỏ nhất ở miền đầy đủ có hai đề thực chất. Lịch sử cá nhân hoặc mục tiêu hẹp vẫn có thể làm cạn pool, được xử lý tại §2.5.
- Đã kiểm 33 cặp thử mặc định và sự tồn tại của cặp thay thế giữ kiểu, khác đề thực chất và khác đáp án.
- P2 vẫn có đúng 269 câu / 30 kiểu. Các phần rule đã khóa trong v4.0 không đổi; dấu vân tay các nguồn game được đối chiếu không đổi.

Phần hoàn thành trong bản này là **nội dung và điều phối câu trong từng đoạn**. Việc xác nhận tốc độ toàn dạng ngoài P2 tiếp tục phụ thuộc checkpoint tương ứng đã có cấu hình, như §2.7; không dùng bản nội dung này để tuyên bố đã chốt thêm các checkpoint đó.
