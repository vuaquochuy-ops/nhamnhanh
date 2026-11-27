# Đặc tả chọn mục tiêu và tối đa hai hướng luyện Cháy Não

Ngày 23/10/2026 · Phiên bản tài liệu 2.3 · Wilson90% là nguồn phương pháp xếp tỷ lệ lỗi; sau khi mở lại ba tầng cứng, **Huy đã chọn ngưỡng nhu cầu0,05 và gợi ý sớm có diễn giải mẫu ít**. Công thức tốc độ/so A–T vẫn còn Draft. Các đoạn chính sách cũ bên dưới phải đọc cùng cập nhật đầu tài liệu. Chưa code hoặc deploy.

**Yêu cầu mới nhất, ưu tiên hơn bản ba tầng:** Huy phản biện một lỗi/NGU hiếm trên nhiều câu làm tốt vẫn tự thành ưu tiên và việc khóa tối ưu bởi bất kỳ F/S nào. Không tiếp tục coi “một lỗi là đủ để ưu tiên” hoặc F trước mọi tốc độ là policy hiện tại đã đồng ý. Sau đó Huy đã chọn **τ=0,05**: điểm≥0,05 đủ tư cách cạnh tranh hai dạng, dưới đó chỉ theo dõi;1/1 có thể gợi ý sớm nhưng không gọi hay sai. Xem [quyết định0,05](../decisions/2026-10-23-blitz-minimum-need-005.md), [ghi nhận mở lại](../decisions/2026-10-23-blitz-reopen-priority-gates.md) và [cơ chế nhu cầu/phần còn Draft](blitz-balanced-selection-proposal.md). Mốc100%/60%, cửa sổ năm ván, mốc sau luyện và công thức Wilson cho tỷ lệ lỗi giữ phạm vi cũ; công thức T/thang so A–T chưa tự được duyệt theo việc chọn ngưỡng. Bản ba tầng và các ví dụ thứ tự tuyệt đối còn bên dưới là nguồn lịch sử để đối chiếu.

## 0. Trạng thái, phạm vi và thứ tự áp dụng

Đây là bản hợp nhất cuộc trao đổi về **chọn dạng cần luyện trong Cháy Não**, bao gồm bằng chứng, thời gian, dữ liệu ít, mở rộng lịch sử, xếp ưu tiên và đầu vào cho thư viện path chung.

Tài liệu không sửa luật chơi Cháy Não; không thiết kế lại điểm, combo hay độ khó; không thay rule Nước Rút; chưa tự đặt bộ pass tốc độ toàn dạng khi thiếu cấu hình. Việc hoàn tất spec này không đồng nghĩa chế độ luyện đã sẵn sàng triển khai đầy đủ.

### 0.1. Những nguyên tắc đã được thống nhất trong trao đổi

1. Trước mắt giúp người chơi xử lý **câu hay sai/bỏ** hoặc **làm đúng nhưng lâu đến hết thanh thời gian, vào mức NGU**. Chưa tối ưu số điểm thu hồi được.
2. Sai/bỏ thuộc hướng **luyện làm đúng**. Không đòi làm nhanh khi câu còn chưa làm đúng.
3. Đúng nhưng hết thanh thuộc hướng **luyện làm trong thời gian**. Benchmark vận hành tạm dùng là thanh hiện hành của từng câu.
4. Không yêu cầu tối thiểu năm câu đúng mới nhận diện được quá thời gian.
5. Dữ liệu ít vẫn có thể dùng tín hiệu sớm; không đợi đủ năm ván.
6. Có thể xem thêm năm ván trước đó khi năm ván gần nhất chưa làm rõ pattern.
7. Đáp án đúng nhưng có gián đoạn hoặc thiếu chính dữ liệu đo thời gian: ghi nhận làm đúng; loại timing phần bị ảnh hưởng. Cập nhật23/10 tại §4.3: thiếu cờ gián đoạn từng câu không tự chặn toàn bộ gợi ý từ log có số đo; chất lượng nguồn và điều kiện xác nhận mastery vẫn phải phân biệt.
8. Tận dụng thư viện path và bộ điều phối đã chốt; chưa sửa code hoặc deploy.
9. **Mọi hướng luyện được chọn cho Cháy Não đều có đích cuối gồm làm đúng rồi làm trong thời gian.** Người còn sai học cách làm đúng trước. Người đã có bằng chứng làm đúng tương ứng có thể vào thẳng chặng tốc độ. Đây là quyết định Huy làm rõ ngày 23/10, thay cách hiểu “chỉ sai thì luyện đúng xong” trong bản 1.0.
10. **Đích thời gian của từng câu luyện tốc độ là làm đúng dưới 60% thời lượng thanh của câu** (ranh giới thưởng ×1,25 đang có trong Cháy Não). Huy chốt mốc này ngày 23/10 vì vừa kịp trước khi hết thanh chưa thể hiện thành thạo. Điều kiện pass một bộ/toàn dạng vẫn cần cấu hình riêng.
11. **Ưu tiên dạng sai/bỏ trước dạng chỉ đúng nhưng tới NGU; trong từng loại xét mức lặp lại rồi số ván có vấn đề.** Đây là quyết định Huy thay thứ tự draft cũ: không để nhiều ván chậm lấn một tín hiệu sai/bỏ hợp lệ chỉ vì số lượng lớn hơn. Một dạng có cả hai loại vẫn chỉ chiếm một vị trí.
12. **Mức chắc chắn phải xét cả số cơ hội gặp và số lần sai/bỏ.** Một lần gặp, một lần sai chưa tương đương nhiều lần gặp đều sai; không ép tín hiệu đơn lẻ thành kết luận hay sai.
13. **Sau khi luyện đạt một dạng, bắt đầu đánh giá lại dạng đó từ các ván mới.** Không dùng các lỗi trước lần hoàn thành để tiếp tục gợi ý lại; giữ log gốc/thành tích và áp mốc riêng theo dạng/phạm vi.
14. **Không xếp số ván lỗi lên trước tỷ lệ sai một cách tuyệt đối:** 2/2 câu sai qua hai ván được đứng trước 3/30 câu sai qua ba ván. Thay cách v1.5 số ván trước bằng rule đã chốt ở §7.4.
15. **Không ép lỗi phải qua hai ván mới được ưu tiên hoặc coi là rõ:** 4/4 câu sai mới trong một ván được đứng trước 3/30 câu sai ở nhiều ván. Số ván chỉ phá hòa sau điểm Wilson, không phải hàng rào xếp hạng.
16. **Đã chốt Wilson 90% cho nhóm sai/bỏ:** lấy cận dưới của khoảng hai phía 90%, z=1,6448536269514722; điểm cao trước. Nếu hòa: số ván có lỗi → số câu gặp → độ mới → mã dạng. Xét tối đa hai dạng, ưu tiên F trước S; không tự chuyển công thức này sang S hoặc H. Xem [quyết định](../decisions/2026-10-23-blitz-wilson-90-ranking.md).

### 0.2. Các quy ước vận hành được đóng thành cấu hình trong bản này

Đã chốt: F trước S, năm ván gần nhất là cửa sổ chính, xếp F bằng Wilson hai phía 90% và khóa phá hòa tại §7.4, không rào hai ván, đánh giá lại từ ván mới sau luyện đạt. Các chi tiết còn lại — cửa sổ bảy ngày; điều kiện đọc thêm tối đa năm ván; ứng viên chỉ có trong lịch sử; cách xếp hạng riêng cho S và bộ pass tốc độ toàn dạng — vẫn **Draft hoặc chưa hoàn tất**, không được coi đã duyệt theo việc chốt Wilson. Các tham số sản phẩm đã chốt chưa phải ngưỡng tối ưu được kiểm chứng thực nghiệm.

Các chi tiết xử lý dữ liệu mới được làm rõ ở đây — chẳng hạn trạng thái timing ba giá trị, chỉ đếm loại vấn đề đang được dùng làm căn cứ xếp nhóm, cách xử lý dữ liệu mâu thuẫn — là **quy ước kỹ thuật đề xuất** để tránh hai cách triển khai cho cùng một rule. Chúng không tự thay quyết định sản phẩm cũ.

**Bản đề xuất đầy đủ mới nhất ngày23/10:** Huy yêu cầu cơ chế áp dụng cho mọi dạng theo ba tầng sai/bỏ → đúng tới NGU → tối ưu khi không có hai loại trước. Chi tiết mới về xếp S, điều kiện/điểm O, lấy tối đa hai và dữ liệu ít được tập trung tại [Draft bộ chọn ba tầng](blitz-three-tier-selection-proposal.md). Wilson cho F và các mốc đã chốt trong tài liệu nền này giữ nguyên; không coi S/O được duyệt theo việc đã duyệt F. Các draft S cũ bên dưới không cộng thêm vào thứ tự trong bản đề xuất mới.

### 0.3. Tài liệu liên quan

- Context mới nhất: [bản bàn giao 22/10](../../sources/mechanics/PRACTICE-MECHANICS-HANDOFF-2026-10-22.md).
- [Tạo và điều phối path chung v1.1](../../sources/practice-approved/specs/sprint-practice-learning-path-proposal-2026-10-21.md).
- [Nội dung và sinh câu cho 29 dạng](../../sources/practice-approved/specs/sprint-practice-question-generation-spec-2026-10-21.md).
- [P2 v4.0](../../sources/practice-approved/specs/percentage-practice-path-spec-2026-10-21.md).

Nếu nguồn cũ mâu thuẫn về M/C8, áp dụng cập nhật trong bản bàn giao: M có trước từ log; C8 tốc độ 8 câu, ≥7 đúng; P2 giữ 12 câu, ≥11 đúng. Các cấu hình đó không tự trở thành bộ xác nhận Cháy Não.

## 1. Mục tiêu và đầu ra

### 1.1. Ba thứ phải phân biệt

| Thành phần | Ý nghĩa | Ví dụ |
|---|---|---|
| Mục tiêu game | Điều người chơi muốn đạt khi chơi thật | Chơi trôi chảy hơn, ít mắc ở câu, phá kỷ lục cá nhân |
| Vấn đề quan sát được | Điều log thực sự cho thấy | Sai nhân 11 ở hai ván; đúng phần trăm nhưng hết thanh |
| Mục tiêu năng lực | Điều người chơi sẽ luyện | Tự giải đúng nhân 11 rồi làm trong thời gian; hoặc vào thẳng luyện phần trăm trong thời gian khi đã làm đúng |

Không quy đổi vấn đề thành lời hứa “luyện xong thêm X điểm”. Không suy nguyên nhân nhận thức chỉ từ đáp án cuối. “Chưa làm được” là nhãn điều phối cho câu/kiểu đang vướng, không phải kết luận người chơi không biết toàn bộ dạng đó.

### 1.2. Kết quả bộ chọn

Mỗi lần tính, bộ chọn trả về **0, 1 hoặc 2 hướng luyện khác dạng**. Mỗi hướng có:

- Dạng và phạm vi nội dung tương thích.
- Đích cuối chung: làm đúng **và** làm trong thời gian. Lưu điểm vào: học độ đúng trước hay vào thẳng chặng tốc độ.
- Nhóm ưu tiên và loại bằng chứng: lặp lại hiện tại, tín hiệu sớm hiện tại, lịch sử chưa được kiểm tra lại.
- Số ván có vấn đề, số cơ hội gặp dạng, số câu sai/bỏ/quá thời gian.
- Cửa sổ dữ liệu, nguồn, độ mới, giới hạn timing.
- Câu giải thích người chơi đọc được.
- Khả năng bắt đầu path: có cấu hình nội dung và xác nhận phù hợp hay còn thiếu.

Không bắt đầu bằng chọn sẵn hai thẻ rồi tìm lý do điền vào. Chọn các hướng có căn cứ trước; số lượng tối đa là hai.

## 2. Dữ liệu và cửa sổ xét

### 2.1. Đơn vị và danh tính

- **Ván/lượt:** một lần chơi client có định danh riêng. Ván hoàn thành và ván dở có thể cùng cung cấp câu hợp lệ.
- **Câu/quan sát:** một lần tự làm độc lập đã trả lời hoặc chủ động bỏ qua, gắn đúng ván và thứ tự câu.
- Chỉ nối dữ liệu tài khoản/khách bằng liên kết ownership hoặc claim đã xác minh. Không đồng nhất thiết bị với con người.
- Một ticket server có thể được tái sử dụng bởi nhiều lượt client. Không dùng một kết quả hoàn thành để tuyên bố mọi lượt cùng ticket đã hoàn thành.

### 2.2. Chọn tập ván

Tại thời điểm tính `evaluatedAt`:

1. Xét các ván bắt đầu trong khoảng từ `evaluatedAt − 7 ngày` đến `evaluatedAt`.
2. Chỉ xét Cháy Não, cùng danh tính và phiên bản luật/nội dung tương thích. Bản đầu không tự nhập thời gian từ chế độ khác hoặc luật cũ chưa xác minh tương thích.
3. Loại ván test đã xác nhận và ván không có quan sát nào dùng được.
4. Sắp theo thời điểm bắt đầu ván giảm dần. Khi trùng thời điểm, dùng định danh ván để thứ tự ổn định.
5. **R:** tối đa năm ván đầu — nhóm gần nhất.
6. **H:** tối đa năm ván tiếp theo — nhóm lịch sử, chỉ dùng khi có điều kiện mở rộng ở §5.

Năm ván là cùng một tập chung cho mọi dạng; không lấy riêng năm ván xấu nhất hoặc năm ván có dạng đó cho từng dạng. Khi loại test hoặc dữ liệu hỏng, lấy ván hợp lệ tiếp theo trong cùng cửa sổ để bù, nếu có.

Với dạng đã luyện đạt, áp thêm mốc đánh giá riêng tại §11.1: các ván trước hoặc đã bắt đầu trước khi luyện đạt không cung cấp bằng chứng mới cho dạng đó, dù vẫn nằm trong R/H chung để đánh giá các dạng khác. Không lấy ngược các ván trước mốc để bù đủ năm cho dạng vừa luyện.

R vẫn là nguồn chính. H và các ứng viên chỉ có trong H tại §6.3 là nhánh Draft, không phải mặc định mọi lần đều dùng mười ván. Tranh luận F lịch sử so với S hiện tại chỉ phát sinh nếu bật nhánh đó; nó không tồn tại khi chỉ xét R.

“Có quan sát dùng được” gồm câu đúng hợp lệ dù timing chưa xác minh. Một ván không có câu của dạng g vẫn thuộc R nhưng không được tính là đã làm tốt g.

Không ép đủ năm/mười ván bằng cách vượt quá bảy ngày. Nếu bản đầu chỉ có ba ván hợp lệ, dùng ba ván đó.

### 2.3. Nguồn và khử trùng

Ưu tiên kết quả câu đã được server chấm lại khi nối được **đúng lượt**; bổ sung telemetry để biết bối cảnh, timing và ván dở. Không cộng hai nguồn thành hai quan sát.

- Khóa khử trùng tối thiểu: danh tính + ván client + thứ tự câu.
- Các batch telemetry có thể gửi lại cùng câu. Câu đó chỉ tính một lần.
- Nếu nguồn mâu thuẫn về đúng/sai và không có nguồn đáng tin hơn: để quan sát chưa xác định, không tự chọn kết quả bất lợi hơn.
- Nếu chỉ thời gian mâu thuẫn: giữ kết quả toán hợp lệ, để timing chưa xác minh.
- Không đếm câu sửa cùng đề, câu có gợi ý/lời giải hoặc replay cùng đề như nhiều phép thử độc lập. Đảo hai số cộng/nhân không tạo một đề mới về mặt bằng chứng.
- Một lỗi lặp lại cùng đề có thể dùng để xem lại bài đó, nhưng không tự chứng minh vấn đề lặp lại qua nhiều câu mới/ván độc lập.
- Bảng tổng hợp không có play/rules không được biến số hàng thành số ván có vấn đề.

Nếu biết đúng mã dạng nhưng không có đề hoặc đặc trưng chi tiết, có thể dùng để gợi ý **cả dạng** theo contract đã xác minh; không tự điền kiểu/mốc con trong path.

## 3. Phân loại từng câu

Mỗi quan sát hợp lệ nhận **một** kết quả chính:

| Mã nội bộ | Điều kiện | Ý nghĩa sản phẩm |
|---|---|---|
| `not_yet_correct` | Sai hoặc chủ động bỏ qua | Chưa làm được câu đó; ưu tiên làm đúng |
| `correct_over_budget` | Đúng + timing hợp lệ + `answerMs ≥ budgetMs` | Làm được nhưng quá thời gian |
| `correct_within_budget` | Đúng + timing hợp lệ + `answerMs < budgetMs` | Làm được trong thời gian |
| `correct_time_unknown` | Đúng nhưng timing không dùng được/chưa rõ hoặc thiếu benchmark câu | Ghi nhận làm đúng; chưa đánh giá thời gian |

Quan sát chưa xác định được đúng/sai không nằm trong bốn loại trên; không dùng để gợi ý lỗi hoặc tốc độ.

### 3.1. Sai/bỏ không tính thêm là quá thời gian

Sai sau hai giây, sai sau chín giây, bỏ trước hoặc sau hết thanh đều chỉ là `not_yet_correct`. Thời gian có thể giữ để tham khảo nhưng không tạo thêm tín hiệu luyện nhanh.

Nếu cùng một dạng có hai vấn đề thì chúng phải đến từ **các câu khác nhau**: có câu sai/bỏ, và có câu đúng nhưng quá thời gian.

### 3.2. Câu chưa trả lời khi ván hết giờ

Cháy Não có giới hạn cả ván, không có timeout toán học bắt buộc cho từng câu. Câu đang hiện khi hết 60 giây:

- Không tự tính là sai hoặc bỏ qua.
- Không tự tính là đúng nhưng quá thời gian.
- Không biến thời gian ván còn lại thành thời gian cần để giải câu.
- Có thể lưu riêng việc chưa trả lời để nghiên cứu sau; không đưa vào bộ chọn v1 này.

Tương tự, đóng tab, restart hoặc mất terminal không tự chứng minh câu hiện tại không làm được.

### 3.3. Ví dụ nhân 11 với thanh 6.500 ms

| Tình huống | Phân loại |
|---|---|
| 49 × 11, đáp án sai sau 3.000 ms | Chưa làm được |
| 49 × 11, đáp án sai sau 9.000 ms | Chưa làm được; không tính thêm tốc độ |
| Chủ động bỏ qua sau 9.000 ms | Chưa làm được; giữ sự kiện là bỏ qua |
| Đúng sau 9.000 ms, không gián đoạn | Đúng nhưng quá thời gian |
| Đúng đúng tại 6.500 ms, timing hợp lệ | Đúng nhưng quá thời gian |
| Đúng sau 6.499 ms, timing hợp lệ | Đúng trong thời gian |
| Đúng sau 23 giây gồm 20 giây sang ứng dụng khác | Đúng; thời gian không dùng để đánh giá |
| Ván hết khi câu còn chưa trả lời | Chưa có kết quả câu để phân loại |

## 4. Benchmark thanh thời gian và độ tin cậy của phép đo

### 4.1. Benchmark dùng cho bộ chọn

Benchmark là **mốc hết thanh của chính câu**, theo luật/nội dung lúc câu xuất hiện. Với nguồn b8 hiện được đối chiếu, `budgetMsForD(d) = max(3000, round(2600 × d))`.

Ví dụ: M4 có d=2,5 → 6.500 ms; M4a có d=2,8 → 7.280 ms; P2 có d=3 → 7.800 ms. Đây là ví dụ đối chiếu luật hiện hành, không phải danh sách hardcode độc lập.

- Chạm ngưỡng (`≥`) đã thuộc mức NGU; không dùng số giây đã làm tròn trên màn hình để chấm.
- Ưu tiên budget được lưu kèm câu và được đối chiếu đúng version. Nếu phải dựng lại, phải có đủ metadata đáng tin và dùng chính hàm của version đó.
- Không có budget hoặc không dựng lại chắc chắn → đúng nhưng thời gian chưa đánh giá.
- Không lấy `d`, 0,9×d, benchmark người vượt bậc Nước Rút hoặc mốc thưởng ×1,25/×1,5 thay mốc hết thanh.
- Không lấy trung bình của cả dạng để che một lần vượt thanh. Phân loại từng câu trước, rồi tổng hợp số ván có vấn đề.

Benchmark này là **ranh giới vận hành của game đang dùng để phát hiện câu hết thanh**, không phải đích thành thạo. Nếu sửa thanh sau này, phải version hóa; không âm thầm chấm lại lịch sử bằng thanh mới.

### 4.1a. Đích tốc độ cho chặng luyện Cháy Não

Sau bước phát hiện trở ngại, chặng luyện tốc độ có **đích thời gian từng câu đã chốt**: câu tự làm đúng, timing hợp lệ và `answerMs / budgetMs < 0,6`, tương ứng nhận mức thưởng ×1,25 hoặc cao hơn theo luật b8. Đây là **60% thời lượng đã dùng**, tính từ lúc câu hiện ra; không phải 60% thanh còn lại. So với `budgetMs` của chính câu đã khóa theo version, bằng số đo gốc; câu đúng đúng tại 60% không đạt vì luật game dùng `< 0,6`. Không dùng giây hiển thị đã làm tròn để đảo kết quả ở ranh giới.

| Mốc từng câu | Vai trò |
|---|---|
| `answerMs / budgetMs >= 1` | Phát hiện câu đúng nhưng hết thanh/NGU khi chọn hướng luyện |
| `0,6 <= answerMs / budgetMs < 1` | Đúng trước khi hết thanh, nhưng chưa đạt đích tốc độ luyện |
| `answerMs / budgetMs < 0,6` | Đạt đích thời gian của câu luyện, nếu đáp án đúng và timing hợp lệ |

Ví dụ M4 có `budgetMs = 6.500`: đáp án đúng ở 3.899 ms đạt mốc; ở 3.900 ms chưa đạt; ở 6.499 ms vẫn trước khi hết thanh nhưng chưa đạt mốc luyện; từ 6.500 ms đã hết thanh. Với P2 có `d=3`, budget b8 là 7.800 ms nên mốc dưới 60% là **dưới 4.680 ms**. Đây là mốc Cháy Não của câu P2, không phải T=3,34 giây từ snapshot Nước Rút.

Mốc 60% là quyết định về **thời gian mỗi câu**, chưa đủ công nhận thành thạo toàn dạng. Blueprint, kích thước bộ, số câu vừa đúng vừa dưới mốc, số lỗi và cách xử lý timing chưa hợp lệ vẫn phải chốt. Mốc ×1,5 dưới 35% là thành tích cao hơn, không bắt buộc để đạt đích này.

### 4.2. “Đúng nhưng thời gian chưa đánh giá” nghĩa là gì?

Đáp án là một bằng chứng; thời gian có thể là bằng chứng riêng không đủ tin cậy.

Ví dụ: câu xuất hiện → sang ứng dụng khác 20 giây → quay lại và nhập đúng sau tổng cộng 23 giây. Không thể kết luận mất 23 giây để tính; cũng không được tự trừ 20 giây rồi khẳng định tính trong ba giây, vì người chơi có thể vẫn nghĩ trong lúc ở ứng dụng khác.

Kết quả: giữ đúng; không gắn “nhanh”, “chậm” hoặc “cần luyện tốc độ” từ quan sát này. Điều này không sửa kết quả/điểm game thật; chỉ giới hạn cách bộ chọn sử dụng bằng chứng.

### 4.3. Hợp đồng timing ba trạng thái

**Cập nhật sau phép thử dữ liệu ngày23/10:** Huy yêu cầu xử lý trường hợp thoát ứng dụng bằng loại trừ có phạm vi, không lấy edge case này làm lý do chặn toàn bộ log thời gian. Bảng dưới là phân loại chất lượng nguồn; điều kiện `valid` chặt không còn được dùng làm hàng rào loại mọi gợi ý từ log cũ. Chi tiết vận hành đề xuất: log có ms, budget/luật và liên kết câu phù hợp, không thấy dấu hiệu gián đoạn/lỗi đo, có thể dùng cho gợi ý theo thời gian game ghi nhận với mức xác minh còn giới hạn. Không tự đổi trạng thái nguồn thành valid hoặc dùng bằng chứng đó cấp mastery. Thiếu chính số đo/budget/liên kết câu vẫn không đánh giá thời gian. Xem [yêu cầu và phần Draft](../decisions/2026-10-23-blitz-timing-exclusions.md); các chỗ còn ghi “timing hợp lệ” để chọn hướng cần đọc cùng cập nhật này.

| Trạng thái | Điều kiện | Dùng cho bộ chọn |
|---|---|---|
| `valid` | Có số đo, mốc bắt đầu/kết thúc đáng tin, gắn đúng câu; đủ bằng chứng liên tục và không có gián đoạn đã biết | Có thể phân loại trong/quá thời gian |
| `interrupted_or_invalid` | Biết có nền/ẩn/reload/khôi phục hoặc lỗi đo, thời gian âm, đảo mốc, gắn nhầm câu… | Chỉ dùng độ đúng nếu còn hợp lệ |
| `unknown` | Thiếu dữ liệu để xác minh liên tục, thiếu version hoặc phép đo chưa đối chiếu được | Chỉ dùng độ đúng nếu còn hợp lệ |

**Không có bản ghi gián đoạn không tự bằng không có gián đoạn.** Chỉ được đánh `valid` khi đường đo có khả năng phát hiện những gián đoạn liên quan và xác nhận được khoảng câu đó, hoặc có phép đo tương đương đã được kiểm chứng.

Mốc đo mục tiêu: từ lúc câu thực sự sẵn sàng cho người chơi tới lúc nộp đủ đáp án/bỏ qua theo cùng quy ước game; gồm nhẩm và nhập liệu; không gồm countdown hoặc hướng dẫn ngoài câu. Không lấy thời điểm server nhận batch làm thời điểm trả lời.

### 4.4. Đứng yên suy nghĩ không phải gián đoạn

Nếu màn chơi liên tục hiện và phép đo hợp lệ, người chơi không bấm gì trong chín giây rồi trả lời đúng thì vẫn là đúng nhưng quá thời gian nếu vượt thanh. Không được dùng “không có thao tác” để tự loại câu chậm.

Các chỉ số `inputActiveMs` hoặc cửa sổ sau thao tác không thay thế được thời gian giải câu. Visibility cũng chỉ là chỉ báo vận hành; không chứng minh người chơi thực sự chú ý hay nguyên nhân chậm.

### 4.5. Gián đoạn theo câu và theo ván

- Nếu biết chính xác khoảng gián đoạn: chỉ loại timing các câu giao với khoảng đó; giữ timing những câu khác đã được xác minh.
- Nếu chỉ biết ván có gián đoạn nhưng không xác định được câu nào: chưa xác minh timing của các câu có thể bị ảnh hưởng; không tự chọn các câu nhanh làm đại diện sạch.
- Câu đúng/bỏ/sai hợp lệ vẫn đóng góp cho độ đúng, kể cả ván dở hoặc ván có timing chưa rõ.
- Không cần ván hoàn thành để xác nhận timing một câu nếu đường đo câu đã đầy đủ.
- Không lấy “cộng thời gian câu gần đủ 60 giây”, “server lưu thành công” hoặc “activeMs gần 60 giây” làm chứng minh tuyệt đối mọi câu không gián đoạn.

### 4.6. Giới hạn dữ liệu/code đã đối chiếu

Nguồn kiểm tra ngày 23/10 cho thấy `QuestionMeasure` có số thứ tự, mã dạng, d, ms, outcome; `PlayClock` có tổng visible/input time. Bộ đo hiện tại chưa thể hiện đầy đủ hợp đồng trạng thái timing theo từng câu như spec này yêu cầu. Log kết quả được server chấm lại xác minh đề/kết quả/thứ tự thời gian, không tự chứng minh người chơi không sang ứng dụng khác.

Do đó dữ liệu cũ chỉ có ms mà không đủ thông tin xác minh cần giữ mức chất lượng nguồn `unknown`. Sau cập nhật Huy yêu cầu tại §4.3, không tự biến trạng thái này thành “không thể gợi ý tốc độ”: phân biệt thiếu cờ liên tục với thiếu chính số đo/budget/liên kết câu. Trường hợp đầu có thể dùng để gợi ý với giới hạn nguồn theo đề xuất vận hành; trường hợp sau chưa đánh giá thời gian. Gián đoạn đã biết phải được loại theo câu/khoảng ảnh hưởng. Không yêu cầu người chơi nhập lại hoặc làm bài thi đầu vào chỉ vì log chưa có cờ mới.

Phân tích snapshot 22/10 từng dùng tập lọc activeMs và log đầy đủ để quan sát xu hướng. Tập lọc nghiên cứu đó không tự trở thành xác nhận `valid` cho từng câu trong production.

### 4.7. Draft mới: dư địa tăng tốc khi không có sai/bỏ hoặc NGU

Huy yêu cầu tự đánh giá thêm trường hợp nhiều câu đúng, không câu tới NGU, thay vì dừng ở kết quả bộ chọn rỗng. Phải phân biệt **kết quả rule đã chốt** với **nhận xét khả năng cải thiện**: chưa có F/S vẫn có thể có câu làm đúng nhưng từ60% đến trước hết thanh.

Đề xuất Codex: khi không có F/S, có thể đưa mục luyện nâng cao tự nguyện cho dạng chưa đều dưới60%, dựa vào số câu gặp, số câu chưa đạt, thời gian thực và sự lặp lại. Không đổi S từ100% thành60%, không gọi những câu này là lỗi/NGU, không áp Wilson của F sang đây, không ép đủ hai gợi ý. Nếu chỉ một dạng có căn cứ rõ thì chỉ đề xuất một dạng; một câu sát ranh giới cần diễn giải đúng mức, không tự kết luận thành điểm yếu.

Đây là nhánh Draft, chưa có công thức xếp hạng, ngưỡng mẫu hoặc chính sách ưu tiên so với lịch sử được duyệt. Đề xuất chi tiết mới theo yêu cầu Huy đã có tại [bộ chọn ba tầng §6–8](blitz-three-tier-selection-proposal.md): chỉ mở O khi F/S trong R đều rỗng; K_O≥2 có thể cùng ván; điểm kết hợp W90 tỷ lệ chưa đạt và phần thời lượng vượt60%. Các chi tiết đó vẫn chưa được Huy chốt. Nhận xét theo dữ liệu thật không tự cấp thành thạo toàn dạng; đích60% của từng câu vẫn giữ nguyên.

## 5. Tín hiệu sớm, vấn đề lặp lại và mở rộng lịch sử

### 5.1. Hai vấn đề được đếm độc lập

Với dạng g, tập ván W:

- `F(g,W)`: tập ván có ít nhất một câu `not_yet_correct` mới, hợp lệ của g.
- `S(g,W)`: tập ván có ít nhất một câu `correct_over_budget` mới, hợp lệ của g.
- `E(g,W)`: tập ván có quan sát hợp lệ của g, gồm cả đúng nhưng timing unknown.

Cho mỗi loại vấn đề riêng:

- 0 ván: chưa quan sát thấy loại vấn đề đó.
- 1 ván: tín hiệu sớm.
- ≥2 ván: vấn đề lặp lại.

Các nhãn trên mô tả **lặp lại qua ván**; với F không phải hàng rào xếp hạng. Nhiều câu mới sai trong một ván là nhiều quan sát lỗi thực sự và có thể được ưu tiên cao theo §7.4, dù chưa lặp lại qua ván.

Không gộp một ván sai và một ván đúng quá lâu thành “sai lặp lại” hoặc “chậm lặp lại”. Có hai tín hiệu khác nhau, mỗi tín hiệu mới xuất hiện ở một ván.

Một ván có ba lỗi không thành ba ván. Một ván vừa có câu sai vừa có câu đúng quá lâu được ghi vào cả F và S. Tổng số ván có vấn đề của dạng lấy hợp hai tập để không đếm đôi khi mô tả; **xếp hạng dùng riêng số ván của loại đang được ưu tiên** theo §7, không lấy hợp F/S để làm tăng số ván sai.

### 5.1a. Số cơ hội và mức chắc chắn

Ngoài F/S/E, mỗi dạng cần ghi số câu mới độc lập hợp lệ đã gặp; số câu sai/bỏ; số ván thực sự gặp dạng; số ván có sai/bỏ. Với tốc độ, mẫu số chỉ gồm câu đúng có timing/budget hợp lệ, không tính timing unknown là câu nhanh. Tỷ lệ câu sai và tỷ lệ ván có lỗi là hai đơn vị khác nhau; hiển thị rõ mẫu số, không gọi số ván là số lần gặp câu.

| Quan sát minh họa | Cách hiểu |
|---|---|
| Gặp một câu, sai một câu trong một ván | Tín hiệu sớm; tỷ lệ 1/1 không chứng minh thường sai |
| Gặp ba câu mới ở ba ván, cả ba đều sai | Bằng chứng lặp lại qua ván mạnh hơn 1/1; vẫn không gán xác suất tin cậy tuyệt đối |
| Gặp mười câu ở năm ván, chỉ sai một câu | Có lỗi đơn lẻ trong nhiều cơ hội, chưa gọi là cứ gặp đều sai |
| Cùng sai hai câu: một dạng gặp hai câu, dạng khác gặp mười câu | Mô tả riêng 2/2 và 2/10; cùng số lỗi không có nghĩa cùng mức thường xuyên, không biến 2/2 thành kết luận chắc chắn từ mẫu lớn |
| Gặp bốn câu mới trong một ván, cả bốn đều sai | Có nhiều lần sai trong cùng ván; mạnh hơn một câu về số quan sát nhưng chưa phải lặp lại qua nhiều ván |

Đã chốt ở §7.4: xếp toàn bộ F bằng cận dưới Wilson của khoảng hai phía **90%**, z≈1,645; không có hai tầng theo số ván. Mức này ưu tiên cho mẫu ít có tỷ lệ lỗi cao vẫn cạnh tranh được hai vị trí trong cửa sổ ngắn, chưa được chứng minh tối ưu bằng dữ liệu game. Điểm giảm sức nặng mẫu ít, nhưng không hứa 1/1 luôn sau mọi mẫu lớn có tỷ lệ thấp.

### 5.2. Điều kiện mở rộng xác định trước

1. Nếu `|R| < 5`: dùng R; không chờ đủ mẫu, không có lượt thứ sáu để lấy thêm.
2. Nếu `|R| = 5` và có bất kỳ dạng g mà `|F(g,R)| ≥ 2` hoặc `|S(g,R)| ≥ 2`: dừng ở R.
3. Nếu `|R| = 5` nhưng không có dạng nào thỏa điều kiện lặp lại trên: đọc H và xét R∪H theo các nhóm ở §6.
4. H có ít hơn năm ván thì dùng số có sẵn; H rỗng vẫn trả kết quả từ R.

Một dạng có hai loại tín hiệu sớm, mỗi loại một ván, chưa chặn mở rộng vì chưa có **cùng loại vấn đề** lặp lại.

Mở rộng để làm rõ pattern; không mở rộng thêm lần thứ ba, không vượt mười ván, không vượt bảy ngày và không mở chỉ vì mới chọn được một thẻ.

**Edge case cần review sau quyết định ưu tiên sai/bỏ:** với điều kiện Draft hiện tại, R có một lỗi F nhưng S đã lặp lại ở hai ván thì vẫn dừng ở R, dù F mới là loại đang được ưu tiên. Đề xuất chưa chốt: khi R có F nhưng chưa có F lặp lại, có thể mở H để làm rõ F, dù S đã lặp lại. Không tự mở H chỉ để tìm một lỗi cũ chen lên trước vấn đề hiện tại khi R không có F.

**Cập nhật sau khi bỏ rào hai ván:** điều kiện mở H dùng số ván F ở trên là draft cũ cần review lại. Không coi 4/4 câu sai trong một ván là vấn đề chưa rõ chỉ vì chưa đủ hai ván, cũng không bắt đọc thêm lịch sử trước khi ưu tiên dạng đó theo §7.4.

## 6. Tạo ứng viên và xếp nhóm

Tính mức bằng chứng **riêng cho từng loại F/S của từng dạng**. Mức của S không nâng mức của F. §7 chọn loại dùng để xếp hạng và lấy mức bằng chứng tương ứng; các tên nhóm 1/2/3 dưới đây là mức bằng chứng, không phải hai loại ưu tiên sai/chậm.

**Đính chính sau phản biện Huy:** nhóm 1/2 theo số ván chỉ còn là mô tả bằng chứng và cấu hình Draft cho S/nhánh lịch sử. Trong F của R không dùng nhóm 1 trước nhóm 2 làm khóa ưu tiên: dùng chung điểm tại §7.4, không buộc lỗi trải qua hai ván. Nhóm 3 chỉ có trong H vẫn là nhánh chưa chốt.

### 6.1. Nhóm 1 — vấn đề lặp lại, còn xuất hiện gần đây

Với mỗi loại vấn đề t (F hoặc S):

- Có ít nhất hai ván mang t trong tập đang xét.
- Có ít nhất một ván mang **chính loại t đó** trong R.

Loại vấn đề đáp ứng hai điều kiện trên được mức bằng chứng nhóm 1.

Ví dụ: F có một ván trong R và hai ván trong H → độ đúng lặp lại hiện tại. F chỉ có trong H, S mới có một ván trong R → không gọi F là vấn đề còn xuất hiện hiện tại; S vẫn là tín hiệu sớm.

### 6.2. Nhóm 2 — tín hiệu sớm hiện tại

Loại vấn đề chưa thuộc nhóm 1 nhưng có xuất hiện ở ít nhất một ván trong R được nhóm 2 mô tả theo ván. Có thể gợi ý ngay. Nếu chỉ một câu lỗi thì không viết “hay sai”; nếu có bốn câu sai mới trong ván thì ghi đúng “Bạn vừa sai/bỏ 4 trong 4 câu đã gặp”. Không vì chỉ một ván mà ép thứ hạng F thấp hơn.

### 6.3. Nhóm 3 — Draft: vấn đề lịch sử chưa được kiểm tra lại

Chỉ xét khi đã mở H:

- Loại vấn đề đang xét (F hoặc S) lặp lại trong H ở ít nhất hai ván.
- `E(g,R)` rỗng: chưa có quan sát dùng được của dạng này trong R.

Gợi ý là ôn/kiểm tra lại vấn đề từng gặp, không khẳng định đang yếu ở hiện tại. Nếu có bất kỳ quan sát g trong R thì không dùng đường vào nhóm 3 này.

### 6.4. Bằng chứng mới tốt, thiếu timing và lỗi cũ

Các trường hợp được xử lý cụ thể:

| R của dạng g | H của dạng g | Kết quả |
|---|---|---|
| Có lỗi cùng loại | Có lỗi cùng loại ở ván khác | Có thể đủ nhóm 1 |
| Có tín hiệu khác loại, chưa lặp lại | Vấn đề cũ không xuất hiện lại | Nhóm 2 theo tín hiệu hiện tại; không nâng độ chắc chắn bằng cách trộn loại |
| Không gặp dạng | Có vấn đề lặp lại | Nhóm 3 |
| Có quan sát, tất cả đúng trong thời gian | Có lỗi/quá lâu cũ | Không gợi ý tự động chỉ từ H |
| Chỉ có đúng nhưng timing unknown, không có vấn đề hiện tại | Có vấn đề cũ | Chưa tạo ưu tiên tự động; ghi phần thời gian chưa xác minh |
| Không có vấn đề ở R và H | Không có vấn đề | Không tạo ứng viên |

Quy ước “đã gặp gần đây thì không vào nhóm 3” là cách giữ gợi ý lịch sử thận trọng. Một câu đúng mới **không chứng minh thành thạo toàn dạng**, cũng không xóa lịch sử. Nếu cần kiểm tra lại kiểu cũ chưa gặp, người chơi vẫn có thể tự chọn luyện; bộ chọn bản đầu không tự suy độ tương đương của những kiểu không có metadata.

Nếu R có cả quan sát tốt lẫn vấn đề, các quan sát tốt không xóa những vấn đề hiện tại để tránh đề xuất. Tất cả vẫn được hiển thị trong bằng chứng.

### 6.5. Không lén dùng lịch sử ngoài cửa sổ

Nếu không mở H, không được dùng H để tăng số ván, sửa nhóm, phá hòa hoặc kết luận mục tiêu tốc độ. Có thể dùng dữ liệu khác để điền mốc path nếu hợp đồng riêng cho phép, nhưng phải tách rõ khỏi bằng chứng chọn ưu tiên trong spec này.

## 7. Xếp tối đa hai dạng

### 7.1. Phạm vi tính điểm xếp hạng

Nhóm 1 và 2: chỉ tính các loại vấn đề có xuất hiện trong R; có thể bổ sung các lần **cùng loại** trong H nếu H đã mở. Không dùng một lỗi cũ khác loại để nâng nhóm hoặc thắng phá hòa.

**Phạm vi rule đã chốt:** Wilson F tại §7.4 chỉ tính trên R sau mốc luyện đạt tương thích. Đoạn bổ sung H và nhóm lịch sử ở mục này là nhánh Draft; không lấy H tăng N/L/V của công thức đã chốt hoặc đổi hai ưu tiên trong ví dụ R khi chưa có chính sách riêng.

Nhóm 3: tính các loại vấn đề lặp lại trong H; các tín hiệu đơn lẻ khác loại không thêm mục tiêu luyện tự động.

Đây là quy ước kỹ thuật làm rõ nguyên tắc không trộn bằng chứng sai thành bằng chứng chậm, không dùng lỗi cũ khác loại để làm tăng sức nặng của một tín hiệu hiện tại.

Sau khi xác định loại có hiệu lực, mỗi dạng nhận một **loại xếp hạng**: F nếu có F đủ tư cách theo các điều kiện trên; nếu không thì S. Nếu có cả F/S, giữ cả hai để chọn điểm vào path, nhưng điểm xếp F chỉ dùng các số gặp/sai/bỏ và ván lỗi của F. Ví dụ F ở một ván và S ở bốn ván không thành năm ván lỗi F; F vẫn có thể đứng cao nếu nhiều câu mới sai trong ván đó, theo §7.4.

### 7.2. Thứ tự sắp xếp

Sắp ứng viên theo các khóa có phạm vi rõ ràng:

Với F xuất hiện trong R, dùng rule **đã chốt** tại §7.4: **cận dưới Wilson 90% → số ván lỗi → số câu gặp → độ mới → mã dạng**, không có tầng lặp lại/tín hiệu sớm ở phía trước. Các draft số ván trước tuyệt đối, rào hai ván, điểm L/(N+k) và Wilson 95% minh họa cũ được thay bởi xác nhận mới nhất của Huy.

1. **Loại xếp hạng:** F (sai/bỏ) trước S (chỉ đúng tới NGU).
2. **Trong F của R:** sắp theo điểm và khóa phá hòa tại §7.4.
3. **Trong S:** giữ Draft nhóm 1 trước nhóm 2; trong cùng nhóm, số ván S lớn hơn → S mới hơn → mã dạng ổn định. Chưa tự chuyển công thức F sang S.
4. **Ứng viên chỉ trong H:** nhánh và quan hệ với ứng viên R vẫn chưa chốt; không tự cho nhãn lịch sử nâng/hạ điểm F trong R.

Sai/bỏ mới ở một ván vẫn đứng trước S lặp lại nhiều ván theo quyết định ưu tiên loại của Huy. Trong F, một ván hay nhiều ván không tự quyết định thứ tự; chỉ dùng số ván phá hòa sau điểm Wilson đã chốt.

**Tình huống lịch sử chỉ thuộc nhánh mở rộng Draft:** cửa sổ chính là R gồm năm ván gần nhất. Chỉ khi bật H và ứng viên nhóm 3 mới phát sinh khả năng F chỉ có trong H đứng trước S đang xuất hiện ở R. Huy chưa chốt chính sách cho nhánh này; không trình bày nó như vấn đề trong năm ván chính. Đề xuất tách nhóm 3 thành ôn lại sau các vấn đề hiện tại vẫn chưa được áp thành quyết định.

Rule §7.4 dùng điểm Wilson trong F của R trước số ván cụ thể, không có tầng bằng chứng chặn phía trước. Không dùng điểm game, tổng thời gian chậm, combo, d hoặc độ khó danh mục thay các khóa đã công bố. Chưa áp công thức này sang S hoặc nhánh H.

### 7.3. Kết quả chọn

- Lấy tối đa hai mã dạng khác nhau đầu danh sách.
- Không bắt buộc một thẻ độ đúng và một thẻ tốc độ.
- Dạng có cả hai mục tiêu vẫn chỉ chiếm một vị trí; không được thêm điểm vì có hai nhãn.
- Không tự thêm dạng thứ ba để “đủ giúp tăng điểm”.
- Nếu chỉ có một ứng viên thì hiện một.
- Nếu không có ứng viên thì chuyển sang trạng thái không có ưu tiên tự động ở §10.

Dùng điểm Wilson để ưu tiên là rule sản phẩm đã chốt, không phải dự báo xác suất sai hoặc công sức học. Giữ cả số cơ hội, số lỗi và số ván để giải thích được; không tự thêm công thức khác ngoài bản đã công bố.

### 7.4. Đã chốt: cận dưới Wilson 90% cho tỷ lệ sai/bỏ

Phạm vi rule này chỉ là R: tối đa năm ván gần nhất hợp lệ, sau mốc luyện đạt của từng dạng nếu có. Không kéo H vào công thức để làm thay đổi kết quả đang minh họa. Chỉ dùng câu mới tự làm, đã xác minh kết quả và contract; câu đúng có timing unknown vẫn là một cơ hội độ đúng, còn kết quả toán chưa biết thì không tính là cơ hội đã giải quyết.

Mỗi dạng có ba số bắt buộc:

- `N`: số câu đã gặp có kết quả đúng/sai/bỏ hợp lệ.
- `L`: số câu sai hoặc chủ động bỏ qua; mỗi câu chỉ tính một, không cộng thêm vì thời gian chậm.
- `V`: số ván có ít nhất một câu sai/bỏ; nhiều lỗi trong cùng ván chỉ tăng L, không tăng V.

Giữ thêm số ván thực sự gặp dạng để giải thích, nhưng không dùng nó thay N khi tính tỷ lệ theo câu. Chỉ có L ≥ 1 mới vào danh sách sai/bỏ; N=0 hoặc L=0 không tạo ứng viên F.

Xếp **toàn bộ F chung một danh sách**, giảm dần theo **cận dưới Wilson của tỷ lệ sai/bỏ**, lấy cận dưới từ khoảng Wilson **hai phía 90%**, z=1,6448536269514722. **Huy đã chốt rule này ngày 23/10.** Không chia tầng theo số ván và không cộng một số k tùy chọn vào số lần gặp. Rule thiết kế đã duyệt chưa đồng nghĩa có code/deployment.

Wilson là phương pháp ước lượng khoảng cho tỷ lệ nhị thức được NIST trình bày và OHID sử dụng trong hướng dẫn kỹ thuật. Công thức kết hợp tỷ lệ quan sát và độ rộng bất định do cỡ mẫu. **Dùng cận dưới làm điểm xếp hạng và mức 90% là lựa chọn sản phẩm đã được Huy chốt**, không phải nguồn thống kê xác nhận đây là thuật toán luyện tối ưu.

Với p=L/N và N>0:

`score = (p + z²/(2N) − z × sqrt(p(1−p)/N + z²/(4N²))) / (1 + z²/N)`

N=0 không có điểm; L=0 không tạo ứng viên F. Tính và so ở độ chính xác gốc; không làm tròn điểm để xếp thứ tự. UI giữ số quan sát L/N, V và ví dụ câu; không dùng điểm làm lời khẳng định “có X% khả năng người chơi yếu” hoặc “90% chắc chắn dạng này phải đứng trước”. Nếu điểm bằng nhau: V lớn hơn → N lớn hơn → lỗi mới hơn → mã dạng ổn định.

| Ví dụ giả định | N | L | V | Điểm Wilson 90% | Thứ tự trong bảng |
|---|---:|---:|---:|---:|---:|
| Cộng có nhớ | 4 | 4 | 1 | 0,59652 | 1 |
| Ví dụ thêm: sai 8/10 | 10 | 8 | 4 | 0,54079 | 2 |
| Nhân 11 | 2 | 2 | 2 | 0,42503 | 3 |
| Ví dụ thêm: sai 3/4 | 4 | 3 | 2 | 0,35617 | 4 |
| Ví dụ thêm: sai 4/6 | 6 | 4 | 3 | 0,34701 | 5 |
| Chia hết | 1 | 1 | 1 | 0,26987 | 6 |
| Phần trăm | 30 | 3 | 3 | 0,04068 | 7 |

Nếu chỉ có bốn dạng chính 4/4, 2/2, 1/1 và 3/30 thì chọn 4/4 và 2/2. Nếu có cả dạng 8/10 thì chọn 4/4 rồi 8/10 theo Wilson 90%. 4/4 trong một ván và 2/2 qua hai ván đều đứng trước 3/30 nhiều ván. Không yêu cầu lỗi trải qua hai ván mới được xét là đáng luyện.

**Lý do chốt 90%:** bộ chọn đưa tối đa hai gợi ý tự nguyện, không cấp thành tích/mastery hoặc khóa chơi; cửa sổ năm ván có thể rất ít lần gặp từng dạng, trong khi Huy muốn tận dụng các lỗi mới. Chọn mức giảm sức nặng mẫu ít vừa phải hơn 95%/99%, để mẫu nhỏ có tỷ lệ lỗi cao vẫn cạnh tranh được hai vị trí ưu tiên. Một gợi ý chưa thật trúng có thể bỏ qua hoặc chọn dạng khác. Đây là lý do sản phẩm, không phải bằng chứng thực nghiệm 90% tối ưu. Cả 90% và 95% đều xếp 4/4 trước 8/10 trong bảng này; không chọn mức để ép riêng một fixture.

**90/95/99% chỉ đổi điểm xếp thứ tự, không đổi điều kiện có ứng viên:** với mọi mức, một câu lỗi hợp lệ vẫn có thể được gợi ý, không cần chờ thêm ván; chưa có lỗi thì không tạo F. Vì chưa dùng ngưỡng điểm tối thiểu, không được giải thích 95%/99% là tự bắt người chơi chờ đủ dữ liệu hoặc 90% là cho phép sai thêm 10% gợi ý. Tính kịp thời ở đây là khả năng vào hai vị trí ưu tiên khi có nhiều dạng cạnh tranh.

Kiểm tra nhạy cảm: khoảng hai phía 90% cho 4/4≈0,59652 và 8/10≈0,54079; 95% cho 0,51011 và 0,49016; 99% cho 0,37612 và 0,40082, khi đó hai dạng đổi thứ tự. Khóa phương pháp/mức/version theo quyết định 90% hiện tại. Sau triển khai kiểm tra gợi ý mẫu ít có được người chơi chấp nhận và vấn đề có tái xuất hiện; nếu đổi mức cần lý do/phiên bản, không chỉnh theo từng tài khoản để ép kết quả.

**Giới hạn:** mô hình tỷ lệ cần các phép thử đủ tương đương với xác suất tương đối ổn định; câu mới tự làm là điều kiện chất lượng vận hành, không tự chứng minh độc lập thống kê. Các câu cùng ván có thể liên quan, miền đề và khả năng người chơi có thể thay đổi. Vì vậy áp dụng ở đây là điểm xếp hạng dựa trên một phương pháp thống kê, chưa phải bảo đảm mức bao phủ 90% cho năng lực cá nhân trong game. Giữ contract nội dung, loại đề trùng/trợ giúp và mốc sau luyện; kiểm tra tác dụng thực sau triển khai. Không dựng rào số ván để thay cho kiểm tra này.

1/1 không tự đứng đầu với tỷ lệ thô 100%, nhưng vẫn có thể trước 3/30 hoặc là gợi ý đầu nếu không có ứng viên điểm cao hơn. Không hứa mọi mẫu một câu luôn nằm sau mọi mẫu lớn. Với 1/1 phải ghi “vừa vướng, mới có một quan sát”.

Nguồn phương pháp, đọc ngày 23/10/2026: [NIST — Confidence intervals for a binomial proportion](https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm); [OHID — Proportions and odds, Wilson Score](https://fingertips.phe.org.uk/static-reports/public-health-technical-guidance/Basic_statistics/Proportions.html); [NIST — Binomial distribution và giả định p cố định](https://www.itl.nist.gov/div898/handbook/eda/section3/eda366i.htm). Các bảng trên là tính toán giả định theo công thức, không phải dữ liệu người chơi mới.

Sau khi sắp F, lấy tối đa hai dạng đầu. Có hai F thì có thể lấy cả hai; có một F thì giữ nó ở vị trí đầu, vị trí còn lại mới xét S theo điều kiện riêng và loại trùng dạng. Không F thì xét S; thiếu ứng viên thì trả ít hơn hai. Dạng có cả F/S chỉ nằm trong F một lần, số ván chậm không cộng vào V.

Câu chữ dựa trên cả L/N và V: một câu lỗi thì “vừa vướng”; nhiều câu lỗi trong một ván nêu đúng số câu, không làm nhẹ bằng nhãn một ván; V≥2 có thể nói “gặp sai/bỏ ở V lượt”, nhưng không biến tỷ lệ nhỏ thành “cứ gặp là sai”. Việc gợi ý vẫn tự nguyện. Rule này không thay bộ pass tốc độ hay mốc đánh giá sau luyện đạt.

### 7.5. Tổng hợp rule đã chốt và ví dụ đầy đủ

**Trình tự chính:** lấy tối đa năm ván gần nhất dùng được → bỏ bằng chứng trước mốc luyện đạt của từng dạng → phân loại câu → tạo F/S riêng → tính Wilson 90% cho F → lấy tối đa hai F → nếu còn chỗ mới xét S khác dạng → gắn điểm vào path và đích tốc độ → hiển thị lý do và giới hạn. Cửa sổ bảy ngày, nhánh H và thứ tự nhiều ứng viên S vẫn được đánh dấu Draft ở các mục riêng; không coi chúng đã chốt theo việc duyệt Wilson.

Với F, mẫu số N gồm cả câu đúng nhanh, câu đúng chậm và câu đúng có timing unknown, miễn kết quả toán/độc lập hợp lệ. L chỉ gồm sai/bỏ; câu chưa trả lời khi hết ván, câu trợ giúp, bản ghi trùng và kết quả chưa xác định không tạo lỗi giả hoặc làm phình số cơ hội. Chỉ có số tổng hợp không xác định được play/đề độc lập thì không tự dựng V hoặc độ chắc chắn.

**Ví dụ A — năm ván có nhiều dạng sai/bỏ.** Dữ liệu giả định để kiểm bộ chọn, không phải thống kê người chơi hoặc cam kết generator sẽ sinh đúng chuỗi này. Chưa có mốc luyện đạt loại bớt dữ liệu; các quan sát đều mới, không trợ giúp và được xác minh. Mỗi ô là **số sai/bỏ / số câu có kết quả**; dấu — nghĩa là không gặp dạng. Ván 1 tới 5 theo thứ tự thời gian từ cũ tới mới.

| Dạng | Ván 1 | Ván 2 | Ván 3 | Ván 4 | Ván 5 | Tổng L/N | Ván có lỗi V |
|---|---|---|---|---|---|---|---:|
| Cộng có nhớ C8 | — | — | — | — | 4/4 | 4/4 | 1 |
| Nhân 11 M4 | 3/3 | 2/3 | 2/2 | 1/2 | — | 8/10 | 4 |
| Chia bảng 6–9 D2 | — | 1/1 | — | 1/1 | — | 2/2 | 2 |
| Phần trăm P2 | — | — | 1/1 | — | — | 1/1 | 1 |
| Cộng có nhớ C6 | 1/6 | 0/6 | 1/6 | 0/6 | 1/6 | 3/30 | 3 |

Sau khi tính và xếp:

| Thứ tự | Dạng | L/N | V | Wilson 90% |
|---:|---|---|---:|---:|
| 1 | C8 | 4/4 | 1 | 0,59652 |
| 2 | M4 | 8/10 | 4 | 0,54079 |
| 3 | D2 | 2/2 | 2 | 0,42503 |
| 4 | P2 | 1/1 | 1 | 0,26987 |
| 5 | C6 | 3/30 | 3 | 0,04068 |

**Chọn C8 rồi M4.** C8 có bốn lần gặp mới đều sai/bỏ trong một ván, nên không cần đợi thêm ván. M4 có nhiều quan sát, tỷ lệ sai/bỏ cao. C6 có ba ván lỗi nhưng 27 câu đúng, không được đẩy lên trước chỉ vì số ván. D2 vẫn có vấn đề, chỉ chưa nằm trong hai vị trí ưu tiên lần này.

Ví dụ copy: “Cộng có nhớ — Bạn vừa sai hoặc bỏ qua cả 4 câu đã gặp trong một lượt. Luyện cách làm đúng, rồi luyện tốc độ.” M4: “Nhân 11 — Bạn sai hoặc bỏ qua 8 trong 10 câu, ở 4 lượt. Bắt đầu từ các kiểu còn vướng.” Không hiển thị điểm 0,59652 thành 59,652% chắc chắn người chơi yếu hoặc cần học lại toàn bộ nền.

**Ví dụ B — mới chỉ có một ván.** Có ba câu nhân 11 đều sai, và một câu chia bảng 6–9 bị bỏ. M4: L/N=3/3, V=1, điểm≈0,52580; D2: 1/1, V=1, điểm≈0,26987. Chọn cả hai, M4 trước. Không bắt chơi thêm để đủ năm ván hoặc qua hai ván. M4 được mô tả “vừa vướng ở cả ba câu”, D2 “vừa bỏ qua một câu”; độ chắc chắn không ngang nhau. Nếu chỉ có D2 1/1 thì trả một gợi ý sớm, không dựng thẻ thứ hai.

**Ví dụ C — một dạng vừa sai vừa chậm, còn một dạng chỉ chậm.** Trong R, C8 có bốn câu mới: hai sai/bỏ, hai đúng, trong đó một câu đúng nhưng hết thanh (2/4, V=1, Wilson≈0,18240). M4 có ba câu đúng, trong đó hai câu ở hai ván mất 8 và 9 giây với budget 6.500 ms và timing valid, không có lỗi M4.

- C8 là F, chỉ một thẻ; câu C8 đúng chậm đã nằm trong N=4, không cộng vào L hoặc V sai. C8 đứng trước dù M4 chậm ở nhiều ván hơn.
- M4 là S và là dạng khác; vì chỉ còn một ứng viên S trong ví dụ nên lấy vị trí thứ hai, không cần quyết định thứ tự cạnh tranh của nhiều S.
- C8 làm đúng các kiểu còn thiếu trước rồi tốc độ; M4 vào tốc độ trực tiếp nếu đủ bằng chứng độ đúng của phạm vi cần luyện, còn thiếu kiểu thì theo path chung để xác minh kiểu đó.
- Mốc luyện tốc độ M4 là **dưới 3.900 ms**, lấy 60% của budget 6.500 ms. Đúng ở 5.000 ms không tạo S vì chưa hết thanh, nhưng chưa đạt đích luyện; đúng tại 3.900 ms cũng chưa đạt mốc ×1,25 vì điều kiện `<`.

**Ví dụ D — đã luyện đạt một dạng.** Sau ví dụ A, giả sử C8 thực sự hoàn thành cả mục tiêu đúng và tốc độ bằng bộ đã cấu hình, lưu mốc 10:00. Lỗi C8 4/4 trong năm ván cũ ngừng tham gia chọn lại C8; M4/D2/P2/C6 chưa luyện đạt vẫn giữ bằng chứng của mình. Không tính lại thành “C8 0/0 đã giỏi”; ghi chưa có bằng chứng chơi sau luyện.

Tới 10:10 có một ván mới, C8 gặp hai câu mới: một đúng, một sai → N=2, L=1, V=1, Wilson≈0,12087. Dùng đúng 1/2 này, không cộng lỗi 4/4 trước luyện để thành 5/6; chưa đủ năm ván vẫn xếp được. Nếu bốn dạng khác ở ví dụ A chưa có thay đổi thì lần này M4≈0,54079 và D2≈0,42503 là hai ưu tiên; C8≈0,12087 nằm sau. Log cũ của C8 vẫn lưu để truy vết, thành tích đã đạt vẫn giữ.

**Ví dụ E — không đủ dữ liệu để gắn lỗi hoặc chậm.** Chưa có câu dùng được → không có ưu tiên tự động, được tự chọn. Có câu đúng nhưng timing unknown → giữ bằng chứng đúng/N, không tạo S. Sai/bỏ hợp lệ vẫn tạo F kể cả timing không dùng được. Đúng trước NGU ở mọi câu và không có F → không bịa gợi ý từ riêng việc chưa đạt dưới 60%. Hết 60 giây khi đang hiện câu chưa trả lời → không tính sai/bỏ/chậm. Không đọc được nguồn phải hiện dữ liệu chưa khả dụng, không dùng “không thấy vấn đề” để che lỗi đọc; trạng thái giao tiếp kỹ thuật này còn cần hoàn thiện theo §15.2.

**Ví dụ F — hòa điểm và hai quan sát giống nhau.** A và B đều 2/4 nên cùng điểm≈0,18240; A có hai ván sai/bỏ, B chỉ một ván → A trước. Không vì A có nhiều ván hơn mà vượt một C=4/4 có điểm≈0,59652. Nếu cả điểm/V/N đều hòa, dùng lỗi mới hơn; cuối cùng mã dạng để ổn định thứ tự. Không dùng điểm đã làm tròn ba chữ số: 3/4≈0,35617 và 4/6≈0,34701 không hòa.

**Ranh giới hoàn thiện:** Wilson 90% chọn ra ưu tiên luyện, không cấp thành tích hoặc xác nhận master. Đích thời gian từng câu dưới 60% thanh đã chốt, nhưng số câu/cơ cấu/ngưỡng đúng để pass tốc độ toàn dạng còn cần cấu hình. Không áp Wilson của F sang S, không tự chọn chậm theo mức thấp hơn 60%, không tự nhập dữ liệu ngoài R để tìm đủ hai thẻ.

## 8. Mục tiêu và điểm vào path

### 8.1. Chọn điểm bắt đầu của một dạng; giữ cùng đích cuối

Chỉ dùng các loại vấn đề đang có hiệu lực theo §7.1:

| Bằng chứng | Điểm bắt đầu | Đích cuối của hướng luyện |
|---|---|---|
| Chỉ F | Học/luyện làm đúng ở các kiểu còn thiếu | Sau khi đạt độ đúng, luyện và xác nhận làm trong thời gian |
| Chỉ S, có đủ bằng chứng làm đúng ở phạm vi cần luyện | Vào thẳng chặng tốc độ | Giữ độ đúng và đạt mục tiêu thời gian |
| Chỉ S, độ đúng của các kiểu đích chưa được xác minh | Xác minh/học các kiểu còn thiếu theo path chung, rồi vào tốc độ | Làm đúng và làm trong thời gian |
| F và S | Làm đúng trước, rồi luyện trong thời gian; một hướng luyện | Làm đúng và làm trong thời gian |

Nếu F chỉ là tín hiệu sớm, cách diễn đạt phải phản ánh điều đó; không gọi F là lỗi lặp lại chỉ vì S lặp lại. Tương tự cho tốc độ.

**F/S là lý do chọn dạng và chọn điểm vào, không phải hai loại đích hoàn thành khác nhau.** Một dạng được chọn chỉ vì sai vẫn phải đi qua chặng tốc độ sau khi đạt chặng đúng. Một dạng được chọn chỉ vì quá thời gian không phải học lại các mốc đã có bằng chứng đủ, nhưng các kiểu chưa xác minh vẫn phải xử lý theo path trước khi công nhận toàn dạng.

Ví dụ M4 được chọn vì người chơi sai `49 × 11`. Path hướng dẫn cách tính, yêu cầu câu mới tự làm đúng các kiểu còn thiếu; sau đó luyện nhân 11 trong thời gian và xác nhận bằng bộ đã cấu hình. Không tuyên bố xong toàn lộ trình ngay khi vừa qua các mốc đúng. Nếu M4 được chọn vì các câu đúng nhưng hết thanh và có đủ bằng chứng độ đúng, vào thẳng phần tốc độ.

Đối với nhóm 3, ghi “từng vướng, thử luyện lại”; bằng chứng mới trong lúc luyện chọn điểm vào theo rule chung. Lịch sử không có quan sát mới không đủ để khẳng định thời gian hiện tại vẫn là mức đo cũ.

### 8.2. Dùng chung thư viện và tiến độ

- Chọn path theo phép toán, miền số, biến thể và trợ giúp tương đương. Cùng mã nhưng khác contract không tự tương đương.
- Log đúng mới nhất của từng mốc được dùng theo rule khởi tạo đã chốt; không lấy đúng cũ che lỗi mới cùng mốc.
- Người đủ bằng chứng làm đúng trong phạm vi cần luyện được vào đoạn tốc độ trực tiếp, không bắt học lại nền hoặc thi đầu vào riêng.
- Bằng chứng chỉ có mã dạng đủ cho gợi ý tổng quát nhưng chưa đủ điền mốc con. Dùng cặp thử đã cấu hình cho phần chưa xác minh khi phù hợp.
- Thiếu log: hai câu thử là hai câu luyện đầu; cả hai không tự làm đúng → tuyến nền đã cấu hình; có ít nhất một đúng → tuyến toàn phần, chỉ skip phần được phép.
- Khóa cặp thử và tuyến theo quy tắc chung; không đổi sau câu sai đầu.
- Sai/bỏ/hỗ trợ trong luyện → phản hồi và câu mới cùng mốc; không nợ sửa, không tự đẩy về nền, không tăng mẫu số tiến độ.
- Mốc học đã hoàn thành giữ qua nghỉ/resume và qua lần bộ chọn tính lại.
- **Qua chặng đúng chỉ mở chặng tốc độ; hoàn thành toàn lộ trình cần xác nhận cả độ đúng và thời gian.** Trong chặng đúng, câu đúng dù chậm vẫn điền mốc; không áp đồng hồ như cổng pass của chặng học.

### 8.3. Cái bộ chọn không tự quyết định

“Đúng nhưng quá thời gian ở hai ván” đủ để chọn một hướng luyện; không đồng nghĩa đã xác nhận toàn bộ các kiểu đều đúng. Điểm vào cụ thể vẫn theo bằng chứng mốc và contract path.

Mốc hết thanh dùng để phát hiện trở ngại; mốc **dưới 60% thanh** là đích thời gian của câu luyện. Hai mốc này **chưa tự định nghĩa bộ xác nhận toàn dạng**. Chặng tốc độ là đích bắt buộc của mọi hướng Cháy Não được chọn, nhưng chỉ được công nhận khi dạng đó có bộ xác nhận được cấu hình và timing hợp lệ. Nếu chưa có cấu hình, trạng thái là `speed_confirmation_pending`; không báo “đã đạt toàn lộ trình”. Không lấy một câu vừa đạt mốc 60%, mean các câu nhanh nhất, hoặc đúng rải rác nhiều bộ để tuyên bố đạt tốc độ toàn dạng.

Với đường tốc độ có đủ cấu hình và timing tương thích, mức hiện tại lấy từ log đúng hợp lệ đã có; không bắt làm bộ đo M riêng. Tín hiệu sớm chỉ có một/vài câu không được trình bày thành ước lượng thời gian hiện tại chắc chắn. Không có số đo vững vẫn có thể hiển thị lý do cụ thể “câu vừa rồi mất 9 giây, thanh hết ở 6,5 giây”.

Không tự đặt T bằng ngưỡng NGU hoặc 60% thanh rồi dùng điều kiện mean ≤T: điều này có thể che câu chưa đạt đích từng câu, và phép so sánh `≤` khác ranh giới `<` của luật game. Cấu hình xác nhận tốc độ Cháy Não phải chốt riêng về cơ cấu bộ, số lỗi cho phép, số câu vừa đúng vừa dưới mốc 60% và cách xử lý timing từng câu.

P2 12/11 và C8 8/7 vẫn giữ cho các cấu hình đã chốt trong phạm vi nguồn tương ứng; việc mọi dạng Cháy Não đều cần chặng tốc độ không biến các ngưỡng đó thành rule chung cho Cháy Não.

### 8.4. Dạng có vấn đề nhưng chưa có path

Không thay một dạng khó bằng dạng khác có sẵn để giả vờ đã xử lý. Kết quả bộ chọn vẫn lưu dạng được ưu tiên, nhưng trạng thái `content_pending`; không hiển thị nút bắt đầu một đường chưa có nội dung.

Lựa chọn sản phẩm trước khi bật trên production: hoàn thiện cấu hình đó hoặc hiển thị trung thực rằng chưa có bài luyện cho dạng này. Không đổi thứ tự hai ưu tiên chỉ vì kho nội dung thiếu mà không có chính sách riêng.

Trong đối chiếu 22/10, D3 tìm số dư đã xuất hiện trong Cháy Não nhưng chưa có trong thư viện 29 dạng. Ví dụ “Dư của 53 ÷ 6” cần phân biệt thương 8 và dư 5, không thay bằng chia hết D1/D2.

## 9. Ví dụ đầy đủ

Các ví dụ dưới đây là fixture minh họa rule, không phải số liệu người chơi thực. Mọi câu quá thời gian trong ví dụ đều có timing valid và budget đúng version, trừ khi nói khác.

### 9.1. Một ván duy nhất

R có một ván: sai nhân 11; đúng phần trăm nhưng hết thanh. Hai dạng đều thuộc nhóm 2, mỗi dạng một ván có vấn đề. Nhân 11 đứng trước vì có sai/bỏ. Có thể hiện hai gợi ý nhưng đều ghi “vừa vướng”, không gọi là pattern lặp lại.

### 9.2. Hai lỗi trong cùng ván

R có một ván với ba câu M4 sai mới. F có một ván, nhưng L=3 là ba quan sát lỗi thực sự; nếu N=3 thì Wilson 90% cho điểm khoảng 0,52580. Không gọi thành ba ván; cũng không ép nằm sau mọi dạng nhiều ván. Số câu sai tham gia điểm tại §7.4.

### 9.3. Hai ván đúng nhưng hết thanh, chỉ có hai câu đúng

R có hai ván, mỗi ván một câu nhân 11 đúng sau 8 và 9 giây, budget 6,5 giây. S có hai ván → nhóm 1. Không đợi đủ năm câu đúng, không tạo bài thi đo lại trước khi gợi ý.

### 9.4. Một sai, một chậm không phải cùng vấn đề lặp lại

Trong hai ván, M4 sai ở ván đầu, đúng quá lâu ở ván sau. F có một ván, S có một ván → nhóm 2, có cả hai tín hiệu; hướng luyện làm đúng trước. Nếu R đã đủ năm ván và mọi dạng khác cũng chưa lặp lại, trường hợp này vẫn cho phép mở H.

### 9.5. Có một hướng rõ, không đào lịch sử cho đủ hai

R có năm ván: M4 sai ở hai ván, không có vấn đề nào khác. Trả một hướng nhóm 1. Không mở H chỉ để tìm hướng thứ hai.

### 9.6. Mở rộng để làm rõ lỗi đang xuất hiện

R có năm ván: M4 sai ở một ván; P1 đúng quá lâu ở một ván; không dạng nào lặp lại. Mở H. H có thêm hai ván M4 sai.

- M4: F ở ba ván trong R∪H, có trong R → nhóm 1.
- P1: S mới ở một ván trong R → nhóm 2.
- Chọn M4 trước, P1 sau.

### 9.7. Lịch sử chưa được kiểm tra lại

R có năm ván, không có vấn đề nhưng cũng không gặp M2. Mở H, thấy M2 sai ở ba ván. M2 nhóm 3: “Bạn từng vướng ở bảng nhân. Thử luyện lại.” Không nói “ba ván gần nhất bạn đều sai”.

### 9.8. Đã gặp và làm tốt gần đây

R có các câu M2 đúng trong thời gian, không có F/S của M2. H có ba ván M2 sai. Không đưa M2 vào nhóm 3 và không ép nó thành ưu tiên hiện tại. Giữ lịch sử; không gắn huy hiệu đã thuộc toàn bộ bảng.

### 9.9. Đúng gần đây nhưng chưa rõ thời gian

R có M4 đúng nhưng timing unknown; không có F/S. H có hai ván M4 quá lâu. Không dùng các câu đúng unknown làm bằng chứng “đã hết chậm”; cũng chưa tự gợi ý M4 từ lịch sử vì đã có quan sát hiện tại nhưng thiếu xác minh. Trạng thái: chưa đánh giá được thời gian, cho tự chọn luyện.

### 9.10. Draft nhóm bằng chứng trong S

Nếu nhánh mở rộng được chốt theo draft: M4 có S nhóm 1 ở hai ván; P1 có S nhóm 2 ở một ván hiện tại; M2 có S nhóm 3 ở bốn ván lịch sử, không có F nào. Theo thứ tự Draft của S, chọn M4 rồi P1. Không áp ví dụ nhóm 1 trước nhóm 2 này sang F trong R; F dùng §7.4.

### 9.11. Sai/bỏ trước dù ít ván hơn

R có năm ván: P1 đúng tới NGU ở bốn ván; M4 sai ở ba ván. M4 đứng trước vì F ưu tiên hơn S. Kể cả M4 mới sai ở một ván, M4 vẫn đứng trước nhưng phải ghi “vừa vướng”, không gọi là hay sai.

### 9.12. Có cả hai loại, không đếm đôi

M4 sai ở R1, R3; đúng quá lâu ở R1, R4. Xếp M4 vào loại F với hai ván sai {R1,R3}. Tổng mô tả có ba ván có vấn đề {R1,R3,R4}, không phải bốn; tổng này không phải khóa xếp hạng F. Một hướng luyện M4: làm đúng trước rồi luyện trong thời gian.

### 9.13. Thời gian trung bình không che câu chậm

Các câu M4 đúng mất 2, 2, 2, 10 giây, budget 6,5 giây. Mean bốn giây không xóa câu 10 giây. Nếu chỉ một ván có câu quá lâu → tín hiệu sớm; nếu có câu quá lâu ở ván khác → lặp lại.

### 9.14. Gián đoạn không phải chậm

M4 đúng sau 23 giây, biết có 20 giây ẩn ứng dụng. Độ đúng được giữ, không thêm S. Không tự sửa thành ba giây. Nếu có một câu M4 sai khác thì chỉ câu sai đó tạo F.

### 9.15. Mười ván không thấy vấn đề

R đủ năm ván, không có F/S → mở H. H cũng không có F/S. Trả danh sách ưu tiên rỗng, hiển thị luyện tự chọn. “Không thấy vấn đề” chỉ áp dụng phần đã quan sát, không chứng minh mọi dạng trong kho đều đã biết.

### 9.16. Hết cửa sổ và thiếu dữ liệu

Có năm ván trong bảy ngày; các ván thứ sáu trở đi đều cũ hơn. Khi cần mở H, H rỗng; không kéo dài cửa sổ. Vẫn dùng tín hiệu sớm trong R nếu có; không bắt người chơi chơi thêm mới được tự chọn luyện.

### 9.17. Edge case sau khi đổi sang ưu tiên sai/bỏ

| Tình huống | Cách xử lý / trạng thái quyết định |
|---|---|
| Chưa có câu hợp lệ | Không có ưu tiên tự động; cho chọn dạng tự luyện, không kết luận người chơi đã tốt |
| Chỉ có 1–4 ván, một câu sai hoặc chủ động bỏ | Có thể gợi ý ngay loại F, ghi “vừa vướng”; không chờ đủ năm ván |
| Một ván có nhiều câu sai mới | Đếm một ván F, giữ đủ L/N để tính điểm; có thể ưu tiên cao mà không đợi ván thứ hai |
| Chỉ có một câu đúng tới NGU, timing valid | Có thể gợi ý sớm S nếu còn vị trí sau các dạng F; không đòi năm câu đúng |
| Có hai dạng F, một dạng S | Có thể chọn cả hai F; không dành sẵn một chỗ cho S |
| Một dạng vừa F vừa S | Một thẻ thuộc loại F; xếp theo điểm F và phá hòa tại §7.4, học đúng trước rồi tốc độ; giữ S riêng |
| Đúng nhưng timing unknown/invalid | Không tạo S; sai/bỏ hợp lệ vẫn tạo F dù timing không dùng được |
| Đúng từ 60% tới trước 100% thanh | Không tạo S theo phạm vi phát hiện hiện tại; cũng không coi đã đạt đích tốc độ dưới 60% |
| Hết 60 giây khi câu chưa trả lời | Không tự biến thành sai, bỏ hay S; chưa có kết quả câu |
| Năm ván không có vấn đề, H có dữ liệu phù hợp | Xem H theo điều kiện Draft, giữ riêng vấn đề lịch sử; nếu cả hai tập đều không có thì không ép đủ hai thẻ |
| F mới một ván, S đã lặp lại hai ván | F trước; điều kiện mở H hiện tại dừng ở R. Đề xuất mở H theo loại ưu tiên tại §5.2 chưa được chốt |
| F chỉ trong H, S hiện tại trong R | Nếu áp loại trước tuyệt đối thì F lịch sử trước. Đề xuất tách lịch sử thành ôn lại sau vấn đề hiện tại tại §7.2 chưa được chốt |
| Vừa hoàn thành toàn mục tiêu luyện, lỗi cũ vẫn còn trong R | Đã chốt: không dùng quan sát trước lần luyện đạt để chọn lại dạng đó; theo dõi từ ván mới theo §11.1. Qua chặng đúng chưa miễn chặng tốc độ |
| Không đọc được nguồn hoặc nguồn chưa cập nhật | Phần còn thiếu: cần trạng thái dữ liệu không khả dụng/cũ và mốc dữ liệu thực tế; không hiển thị thành “không thấy vấn đề” |

Trạng thái nguồn lỗi/cũ và ngoại lệ lịch sử/mở H vẫn cần hoàn thiện. Wilson 90%/khóa phá hòa trong F của R và mốc đánh giá lại sau luyện đạt đã chốt. Ưu tiên sai/bỏ không tự chứng minh nguyên nhân lỗi; nếu lỗi nhập/test đã được xác minh thì loại đúng quan sát theo hợp đồng nguồn, không tự đoán mọi lỗi đơn lẻ là bấm nhầm.

## 10. UI và cách giải thích

### 10.1. Nội dung thẻ

Mỗi thẻ trả lời được: luyện gì, vì sao gợi ý, luyện để làm gì, bắt đầu ở đâu. Không đưa F/S/R/H, mã nhóm hoặc công thức vào UI người chơi.

| Trạng thái | Ví dụ câu chữ |
|---|---|
| Sai lặp lại hiện tại | “Nhân 11 — Bạn gặp câu sai hoặc bỏ qua ở 2 lượt gần đây. Bắt đầu bằng cách tính đúng, rồi luyện trong thời gian.” |
| Quá lâu lặp lại | “Phần trăm — Ở 2 lượt gần đây, bạn làm đúng nhưng đã hết thanh thời gian. Luyện trôi chảy hơn.” |
| Tín hiệu sớm | “Bạn vừa vướng ở nhân 11. Thử luyện dạng này.” |
| Cả hai | “Bạn có câu sai và có câu làm đúng nhưng hết thanh. Bắt đầu bằng cách tính đúng, rồi luyện trong thời gian.” |
| Bổ sung lịch sử | “Lỗi nhân 11 xuất hiện ở lượt gần đây và 2 lượt trước đó.” |
| Chỉ lịch sử | “Bạn từng vướng ở bảng nhân. Thử luyện lại.” |

Không viết “2/5 lượt sai” như thể tất cả câu trong hai ván đều sai. Nếu cần nêu mẫu số, giữ cả số lượt có gặp dạng để tránh hiểu rằng năm ván đều đã kiểm tra dạng đó.

Tên “NGU” chỉ dùng để đối chiếu nhãn luật hiện tại khi cần giải thích. Nội dung gợi ý mặc định dùng “hết thanh thời gian” hoặc “quá thời gian”; không gắn nhãn đó lên con người.

### 10.2. Chưa có ưu tiên

Phân biệt ba trạng thái:

1. **Chưa có quan sát dùng được:** “Chọn một dạng để bắt đầu luyện. Khi có dữ liệu chơi, mình sẽ gợi ý phù hợp hơn.”
2. **Có quan sát nhưng chỉ làm đúng, thời gian chưa xác minh:** “Chưa đủ thông tin để gợi ý dạng cần luyện. Bạn vẫn có thể chọn dạng muốn luyện.”
3. **Có dữ liệu đúng và timing hợp lệ, chưa thấy vấn đề:** “Những câu gần đây bạn đang làm tốt. Chọn một dạng để luyện thêm.”

Không dùng trạng thái 3 khi thật ra mọi timing đều unknown. Không nói đã giỏi mọi dạng khi chỉ mới gặp một phần.

Lựa chọn luyện thêm có nhãn tự chọn, không mang huy hiệu ưu tiên/điểm yếu; không tự thay bằng nội dung khó hơn chưa được yêu cầu.

### 10.3. Giữ quyền điều khiển

- Người chơi được chọn dạng khác ngoài đề xuất.
- Gợi ý là đề xuất, không phải bài bắt buộc phải hoàn thành trước khi chơi.
- Khi bắt đầu, khóa mục tiêu/path/version của lượt luyện; không đổi đích theo mỗi đáp án game hoặc mỗi lần selector chạy lại.
- Trước chặng tốc độ, giải thích mục tiêu là làm đúng **trước mốc 60% thời lượng thanh của từng câu**; có thể hiển thị số giây tương ứng với dạng/câu đã biết, nhưng dùng budget gốc đã khóa để chấm. Chưa có bộ xác nhận toàn dạng thì chưa hứa có thể đạt huy hiệu hoàn thành.
- Qua chặng đúng có thể báo “Đã làm đúng các kiểu cần luyện; tiếp theo là làm trong thời gian”. Chỉ sau xác nhận tốc độ mới báo “Đã đạt mục tiêu luyện nhân 11”; không hứa chắc phá kỷ lục.

## 11. Cập nhật và vòng đời

Tính lại danh sách khi có dữ liệu mới đủ sử dụng hoặc người chơi mở màn chọn luyện; snapshot kết quả gắn `evaluatedAt` để giải thích được.

- Dữ liệu gửi trễ có thể thay đề xuất ở lần tính sau, không thay kết quả checkpoint đã công nhận.
- Hết bảy ngày có thể làm một tín hiệu không còn trong danh sách; không xóa tiến độ path.
- Người chơi làm tốt hơn có thể khiến hướng không còn ưu tiên trong vòng sau. Không gọi đó là xóa lịch sử hoặc bằng chứng thuộc toàn dạng.
- Đang luyện một hướng mà thẻ gợi ý đổi: tiếp tục được hướng đã khởi tạo, giữ mốc và đích đã công bố.
- Khi luật/budget thay đổi: giữ đường cũ theo version đã khóa hoặc có chính sách migration công khai riêng; không âm thầm đổi thời hạn/pass.

### 11.1. Bắt đầu theo dõi mới sau khi luyện đạt

Khi người chơi hoàn thành toàn mục tiêu đã cấu hình cho một dạng/phạm vi Cháy Não, lưu mốc hoàn thành được xác nhận. Từ đó chỉ dùng câu thuộc **ván mới bắt đầu sau mốc này** để đánh giá lại dạng/phạm vi tương thích. Không dùng thời điểm server nhận trễ để đưa lỗi từ ván cũ trở lại. Khi chưa xác minh được ván bắt đầu trước/sau mốc, không tự coi là bằng chứng sau luyện.

- Áp cho cả số cơ hội gặp, số đúng/sai/bỏ và số đúng quá lâu, để không trộn mẫu trước/sau luyện.
- Có một hoặc hai ván mới thì dùng số đó với nhãn tín hiệu sớm, không chờ đủ năm; chưa có ván mới hoặc chưa gặp lại dạng thì ghi chưa có bằng chứng chơi sau luyện.
- Mốc chỉ áp riêng cho dạng và phạm vi đã đạt, không đặt lại các dạng khác. Ví dụ hoàn thành nhân 11 không làm mất bằng chứng phần trăm.
- Giữ log lịch sử, tiến độ và thành tích; chỉ loại bằng chứng trước mốc khỏi bộ chọn cho dạng đã đạt. Không lấy H trước mốc để bù dữ liệu thiếu.
- Mở bài, luyện dở hoặc chỉ hoàn thành chặng đúng chưa đặt lại mốc toàn mục tiêu. Chỉ ghi hoàn thành khi bộ xác nhận phù hợp thực sự đạt; thiếu bộ pass tốc độ không tạo mốc giả.

Hợp đồng lưu đề xuất: `practiceCompletedAt`, `completionRef`, `skillScope`, `pathVersion`, `speedGoalVersion` và bằng chứng tương thích với luật/nội dung. Nhiều lần luyện đạt thì dùng mốc hoàn thành tương thích mới nhất. Các tên trường là đề xuất schema, chưa có implementation.

## 12. Hợp đồng dữ liệu để triển khai

Các tên sau là schema đề xuất, chưa tuyên bố hiện đã có đầy đủ trong backend.

### 12.1. Mỗi quan sát

| Trường | Yêu cầu |
|---|---|
| `ownerRef`, `identityLinkVersion` | Danh tính được xác minh, có nguồn liên kết |
| `playId`, `questionNo` | Định danh lượt và câu để khử trùng |
| `playStartedAt`, `observedAt`, `receivedAt` | Tách thời điểm chơi, trả lời và server nhận; biết trạng thái thiếu timestamp |
| `mode`, `rulesVersion`, `contentVersion` | Kiểm tra tương thích |
| `skillId`, `questionRef/features` | Xếp dạng; chỉ điền mốc khi đủ metadata |
| `outcome`, `outcomeTrust/source` | Đúng/sai/bỏ/chưa biết; nguồn chấm |
| `independent`, `assisted`, `repeatRef` | Tách tự làm mới, hỗ trợ và lặp đề |
| `answerMs`, `budgetMs`, `budgetSource/version` | Số đo và benchmark câu |
| `timingStatus`, `timingReason`, `timingMeasureVersion` | valid/interrupted_or_invalid/unknown và lý do |
| `testExclusion` | Cờ/quyết định loại test có nguồn |

Thiếu `observedAt` chính xác không tự làm mất độ đúng hoặc số ván khi play/order vẫn chắc chắn. Phá hòa độ mới bằng mốc câu đáng tin; nếu thiếu dùng mốc bắt đầu ván và đánh dấu độ chính xác, không dùng thời điểm nhận trễ như thể đó là lúc người chơi mắc lỗi.

Không cần thu thêm chuỗi phím hoặc dữ liệu cá nhân để thực hiện rule này. Đặc trưng câu đã đủ cho việc điền mốc nếu được thiết kế đúng.

### 12.2. Mỗi snapshot bộ chọn

- Selector version; evaluatedAt; identity scope; rules/content compatibility key.
- Với rule F đã chốt: rankingMethod=wilson_lower, intervalSidedness=two_sided, confidenceLevel=0,90 và z/phiên bản công thức; lưu điểm chưa làm tròn. Tên trường/schema là đề xuất, không tuyên bố backend đã có.
- ID các ván R/H thực sự dùng; lý do loại; lý do mở/không mở H.
- Với mỗi dạng: số câu đã gặp/sai/bỏ, số ván gặp/có vấn đề, mẫu số timing hợp lệ; F/S theo từng tập, timing unknown/invalid; mốc luyện đạt và các quan sát trước mốc bị loại khỏi đánh giá mới.
- Loại xếp hạng F/S, mức bằng chứng riêng của mỗi loại và tuple xếp hạng; lý do loại hoặc không ưu tiên.
- 0–2 kết quả có reason code, mục tiêu, copy key, path/content readiness.
- Liên kết bằng chứng đủ audit trong kho riêng; UI chỉ hiện lượng thông tin cần thiết.

### 12.3. Các reason code tối thiểu

`recent_repeated_incorrect`, `recent_repeated_over_budget`, `recent_early_incorrect`, `recent_early_over_budget`, `historical_recheck_incorrect`, `historical_recheck_over_budget`, `no_usable_observation`, `timing_unverified`, `no_problem_observed`, `content_pending`.

Một hướng có thể có hai reason code cho hai mục tiêu, nhưng chỉ một nhóm/tuple xếp hạng và một vị trí.

## 13. Trình tự xử lý xác định

1. Chốt evaluatedAt, selector version, identity và luật/nội dung tương thích.
2. Chuẩn hóa nguồn, nối đúng ván, khử trùng; áp dụng loại test và điều kiện độc lập.
3. Xác minh kết quả toán; kiểm tra timing và benchmark riêng.
4. Gắn kết quả câu theo §3; áp mốc luyện đạt riêng từng dạng theo §11.1; giữ trạng thái thiếu dữ liệu thay vì suy là không vấn đề.
5. Chọn R bằng thứ tự ván đã định.
6. Tính F/S/E trong R. Xác định có mở H theo §5.2.
7. Nếu mở: lấy H một lần, tính thêm F/S/E, không thay R.
8. Tạo ứng viên và nhóm theo §6.
9. Xác định các loại vấn đề có hiệu lực theo §7.1; tạo tuple xếp hạng.
10. Sắp và lấy tối đa hai dạng, không nhân bản dạng có hai mục tiêu.
11. Gắn mục tiêu và khả năng vào path; chưa có nội dung thì ghi content_pending.
12. Tạo câu giải thích đúng độ chắc chắn hoặc trạng thái chưa có ưu tiên.
13. Lưu snapshot giải thích được. Việc tạo/bắt đầu path là hành động kế tiếp riêng; không sửa tiến độ cũ ở bước chọn.

## 14. Tiêu chí nghiệm thu

Đây là tình huống cần kiểm khi triển khai sau, không phải yêu cầu viết code/test trong đợt soạn spec này.

| ID | Đầu vào | Kết quả bắt buộc |
|---|---|---|
| A01 | Chưa có ván | 0 ưu tiên, được luyện tự chọn |
| A02 | Một ván có một lỗi | Được gợi ý sớm, không đợi đủ năm ván |
| A03 | Ba lỗi mới cùng dạng trong một ván | Một ván có vấn đề, chưa lặp lại qua ván |
| A04 | Hai câu đúng quá thanh ở hai ván | Đủ lặp lại, không yêu cầu năm câu đúng |
| A05 | Sai sau thanh | Chỉ F, không thêm S |
| A06 | Đúng tại budget | S nếu timing valid |
| A07 | Đúng trước budget 1 ms | Trong thời gian nếu timing valid |
| A08 | Đúng sau thanh, timing unknown | Đúng chưa đánh giá thời gian; không S |
| A09 | Đúng sau gián đoạn ẩn ứng dụng | Không kết luận chậm, không tự trừ khoảng ẩn |
| A10 | Suy nghĩ lâu trên màn hình liên tục, timing valid | Vẫn phân loại quá thời gian nếu vượt thanh |
| A11 | Hết 60 giây khi câu chưa trả lời | Không thêm sai/bỏ/chậm |
| A12 | R đủ năm, có một dạng F lặp lại | Không mở H để điền thẻ thứ hai |
| A13 | R đủ năm, chỉ tín hiệu sớm | Mở H nếu có, tối đa thêm năm |
| A14 | Một F và một S ở hai ván | Không biến thành cùng vấn đề lặp lại |
| A15 | F mới và F cũ trong H | Có thể lên nhóm 1 nếu tổng ≥2 ván |
| A16 | S mới, chỉ F lặp lại trong H | Không gọi lỗi F là lặp lại hiện tại; nhóm theo S hiện tại |
| A17 | Không gặp g trong R, H có F lặp lại | Nhóm 3, copy kiểm tra lại lịch sử |
| A18 | Gặp g trong R, đều đúng trong thời gian; H từng sai | Không tự ưu tiên chỉ từ H, không tuyên bố thuộc toàn dạng |
| A19 | Gặp g trong R, chỉ timing unknown; H từng chậm | Giữ chưa xác minh, không giả đã tốt hoặc chắc đang chậm |
| A20 | Trong Draft của S: nhóm 2 một ván và nhóm 3 bốn ván | Nhóm 2 đứng trước; không dùng ca này làm rào theo ván cho F |
| A21 | Cùng mức bằng chứng: S bốn ván và F ba ván | F đứng trước theo quyết định ưu tiên sai/bỏ |
| A22 | Cùng nhóm, cùng số ván: F và S | F đứng trước |
| A23 | Cùng dạng có F/S trong một ván | Một thẻ xếp loại F; đếm F một ván, không cộng S để tăng số ván sai |
| A24 | Chỉ có một ứng viên | Trả một, không bịa thẻ hai |
| A25 | R/H không thấy vấn đề | Trả rỗng, phân biệt đã tốt và timing chưa rõ |
| A26 | Cùng câu từ telemetry và kết quả server | Một quan sát, không tăng mẫu |
| A27 | Hai lượt client chung ticket, chỉ một kết quả server | Không gán hoàn thành/kết quả cho lượt còn lại |
| A28 | Cùng mã, thiếu đề/feature | Có thể gợi ý dạng nếu contract chắc; không tự điền mốc con |
| A29 | Câu có trợ giúp hoặc replay cùng đề | Không coi là câu mới tự làm độc lập |
| A30 | Có vấn đề ở D3 nhưng chưa có path | content_pending, không tráo sang chia hết |
| A31 | Cửa sổ hết bảy ngày | Đề xuất có thể đổi, tiến độ đã công bố không mất |
| A32 | Có dữ liệu mới lúc đang luyện | Không đổi mục tiêu/path sau mỗi câu |
| A33 | Budget/version không xác minh được | Không suy từ nhãn NGU gửi rời hoặc dùng budget hiện tại chấm lịch sử |
| A34 | Năm ván chính không có vấn đề, chỉ còn ván cũ hơn bảy ngày | H rỗng, không tự nới cửa sổ |
| A35 | Chọn M4 chỉ vì sai, hoàn thành các mốc đúng | Mở chặng tốc độ; chưa báo hoàn thành toàn lộ trình |
| A36 | Chọn M4 chỉ vì làm đúng quá lâu; bằng chứng phủ kiểu đích | Vào chặng tốc độ trực tiếp, không bắt học lại nền |
| A37 | Chọn M4 vì quá lâu nhưng còn kiểu chưa xác minh | Xử lý kiểu thiếu theo path chung trước khi công nhận toàn dạng |
| A38 | Qua chặng đúng bằng câu đúng nhưng chậm | Vẫn công nhận mốc đúng; tiếp tục sang chặng tốc độ |
| A39 | Chưa có bộ xác nhận tốc độ cho dạng được chọn | Giữ tiến độ đúng, đánh dấu speed_confirmation_pending; không báo đạt toàn lộ trình |
| A40 | M4 đúng ở 3.899 ms với budget 6.500 ms, timing hợp lệ | Câu đạt đích thời gian luyện dưới 60% thanh |
| A41 | M4 đúng ở đúng 3.900 ms với budget 6.500 ms | Câu chưa đạt đích tốc độ vì ranh giới là `< 0,6` |
| A42 | M4 đúng ở 6.499 ms với budget 6.500 ms | Không tạo tín hiệu hết thanh cho bộ chọn; câu vẫn chưa đạt đích tốc độ luyện |
| A43 | Một câu đạt mốc 60%, nhưng chưa có bộ xác nhận toàn dạng | Không báo master/toàn lộ trình đã hoàn thành |
| A44 | F ở một ván, S ở bốn ván thuộc hai dạng khác nhau | Dạng F trước; ghi tín hiệu sớm thay vì lỗi lặp lại |
| A45 | A có F=1/1 ở một ván và S ở bốn ván; B có F=2/2 ở hai ván | B trước A vì Wilson 90% ≈0,42503 > 0,26987; S không cộng vào L/V của F |
| A46 | Có hai dạng F và một dạng S | Có thể chọn cả hai F; không ép một thẻ chậm |
| A47 | F chỉ trong H, S đang có ở R, cả hai đủ tư cách | Hệ quả Draft loại trước: F trước; ngoại lệ lịch sử tại §7.2 còn chờ review |
| A48 | Một câu sai trong một lần gặp | Ghi 1/1 với mẫu một câu; chưa gọi hay sai hoặc gán % tin cậy |
| A49 | Bốn câu sai mới trong một ván | Giữ số câu 4/4 và một ván F; không giả thành bốn ván lặp lại |
| A50 | Luyện đạt M4, cả năm ván trong R đều trước mốc | Không gợi ý lại M4 chỉ từ lỗi cũ; các dạng khác vẫn được đánh giá |
| A51 | Sau luyện đạt M4 chỉ có một ván mới, xuất hiện lỗi M4 | Được gợi ý sớm từ lỗi mới; không bù mẫu bằng lỗi trước luyện hoặc chờ đủ năm |
| A52 | Log ván cũ được server nhận sau khi luyện đạt | Không trở thành quan sát sau luyện; dùng thời điểm bắt đầu ván đã xác minh |
| A53 | Chỉ qua chặng đúng, chưa đạt tốc độ của toàn mục tiêu | Giữ mục tiêu tốc độ/tiến độ; không tạo mốc hoàn thành toàn dạng giả |
| A54 | F của A=2/2 qua hai ván, B=3/30 qua ba ván | Theo Wilson 90% đã chốt: A trước B, ≈0,42503 > 0,04068 |
| A55 | Thêm F=1/1 trong một ván vào ca A54 | Thứ tự: 2/2 → 1/1 → 3/30; điểm 1/1≈0,26987, mô tả mẫu một câu và không đặt tầng hai ván |
| A56 | Thêm F=8/10 qua bốn ván vào ca A54 | Theo Wilson 90% đã chốt: chọn 8/10 (≈0,54079) rồi 2/2 |
| A57 | 4/4 câu sai mới trong một ván so với 3/30 qua ba ván | Theo yêu cầu Huy: 4/4 trước; Wilson 90%≈0,59652 > 0,04068, không đợi ván thứ hai |
| A58 | 4/4 ở một ván và 8/10 ở bốn ván | Wilson 90%: 4/4 trước (≈0,59652 > 0,54079); không hòa hoặc dùng số ván đẩy 8/10 lên |
| A59 | Có 4/4 một ván, 8/10 bốn ván, 2/2 hai ván, 1/1 và 3/30 | Wilson 90%: chọn 4/4 rồi 8/10; giữ số đếm thật trong giải thích |
| A60 | Điểm F của A/B đều là 2/4; V(A)=2, V(B)=1 | A trước B do phá hòa V; không làm V thành khóa trước điểm |
| A61 | Sau luyện đạt C8 chỉ có một ván mới, C8 sai/bỏ 1 trong 2 câu | Chỉ tính N=2/L=1/V=1, điểm≈0,12087; không cộng lại 4/4 trước luyện |

## 15. Phần đã đặc tả và phần chưa hoàn tất

### 15.1. Được đặc tả trong bản này

- Mục tiêu bộ chọn, tập dữ liệu, 5→10 ván trong bảy ngày.
- Tín hiệu sớm, lặp lại, ba nhóm ưu tiên và phá hòa xác định.
- Phân biệt sai/bỏ với đúng quá thời gian; benchmark hết thanh để chọn hướng và đích dưới 60% thanh cho từng câu luyện tốc độ.
- Hợp đồng timing, gián đoạn, missing và cách sử dụng bằng chứng đúng.
- 0–2 hướng; trường hợp không thấy vấn đề; câu chữ và vòng đời.
- Đầu vào cho thư viện path, đích cuối đúng + trong thời gian cho mọi hướng Cháy Não, dữ liệu cần lưu và tình huống nghiệm thu.

### 15.2. Còn cần hoàn thiện trước khi gọi là cơ chế luyện Cháy Não đầy đủ

1. Cấu hình bộ xác nhận tốc độ **dưới 60% thanh từng câu** cho từng dạng được gợi ý, kể cả dạng ban đầu chỉ có lỗi sai: cơ cấu, số câu, bao nhiêu câu vừa đúng vừa đạt mốc, số lỗi cho phép, timing hợp lệ thế nào. Không tự mượn ngưỡng Nước Rút.
2. Cách chia chặng tốc độ khi cần, với mục tiêu cuối dưới 60% thanh và các mốc trung gian nếu có; không chỉ thay B bằng NGU hoặc 60% thanh trong công thức cũ.
3. Bổ sung path còn thiếu như D3 và kiểm tra độ phủ các dạng thực sự xuất hiện khi tiếp tục leo; không mặc định toàn bộ kho Cháy Não chỉ gồm mẫu đã quan sát.
4. Đường đo và lưu đủ để xác minh timing từng câu; mapping các nguồn cũ sang unknown thay vì giả định valid.
5. Nối selector → path → lưu/resume → UI → quay lại chơi, và kiểm tra chuyển giao thực tế.
6. Theo dõi sau thử nghiệm: tỷ lệ gợi ý sớm không lặp lại, tác động của cách đếm số ván, mức gợi ý lịch sử, missing timing. Nếu đổi rule phải version hóa, không âm thầm đổi giữa phiên.
7. Review các edge case còn Draft tại §9.17: mở H theo loại ưu tiên, ứng viên chỉ có trong lịch sử, thứ tự riêng cho nhiều S và trạng thái nguồn không khả dụng/cũ. Wilson 90% trong F của R tại §7.4 và mốc theo dõi mới sau luyện đạt tại §11.1 đã chốt; code/schema chưa triển khai.

Không có công việc code hoặc deploy production nào được thực hiện để hoàn thành tài liệu này. Bản phân tích dữ liệu 22/10 là bối cảnh khảo sát; spec này không đưa lại snapshot đó thành dữ liệu mới ngày 23/10.

## 16. Nguồn đối chiếu

Các đường dẫn repo dưới đây là nguồn được đọc, không phải tuyên bố đã triển khai phần luyện:

- [Tên chế độ, duration, rules, phạt và điểm](../../game/src/engine/modes.ts).
- [Thanh thời gian theo d](../../game/src/engine/speed.ts).
- [Tăng/hạ độ khó và ba câu hồi phục](../../game/src/engine/progression.ts).
- [Sinh/chọn kỹ năng](../../game/src/engine/skills.ts).
- [Luồng câu và chống lặp](../../game/src/engine/questions.ts).
- [Áp dụng đáp án và bỏ qua](../../game/src/engine/run.ts).
- [Đo câu, kết thúc ván và log client](../../game/src/engine/useGame.ts).
- [Schema telemetry câu](../../game/src/engine/engagement.ts).
- [Đồng hồ visible/input của ván](../../game/src/engine/playClock.ts).
- [Tracking và gửi batch](../../game/src/account/track.ts).
- [Server chấm lại kết quả](../../game/server/verifyRun.ts).
- [Lưu kết quả server](../../game/server/runStorage.ts).
- [Phạm vi dữ liệu và lưu ý phân tích](../../game/docs/ANALYTICS_ACCESS.md).
- [Quyết định đích tốc độ dưới 60% thanh](../decisions/2026-10-23-blitz-speed-target-60-percent.md).
- [Quyết định ưu tiên sai/bỏ trước đúng tới NGU](../decisions/2026-10-23-blitz-incorrect-before-slow.md).
- [Quyết định số cơ hội và đánh giá từ ván mới sau luyện đạt](../decisions/2026-10-23-blitz-evidence-after-training.md).
- [Quyết định chốt Wilson 90% để xếp nhóm sai/bỏ](../decisions/2026-10-23-blitz-wilson-90-ranking.md).

Quyết định và phần sửa mới nhất trong cuộc trao đổi này là nguồn của các rule Cháy Não; các spec Nước Rút chỉ cung cấp kiến trúc/path dùng chung, không tự quyết định ngưỡng chọn ưu tiên Cháy Não.
