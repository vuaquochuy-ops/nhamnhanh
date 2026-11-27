# Nhân 11: ánh xạ d từ các thao tác có sẵn

**Lịch sử, không còn là hướng đang chọn:** Huy đã quay về lấy mốc60% câu đích hiện tại rồi cho phép phân bổ hợp lý ban đầu. Đọc [file mẫu hiện hành](practice-m4-pilot.md). Không đưa P1/C2/C3 dưới đây thành cấu hình triển khai.

23/10/2026. **Đề xuất quy tắc mượn d của Codex, chưa được Huy duyệt.** Huy yêu cầu dùng các d trong game, không đo mới hoặc tự đặt số giây thành phần. Đây là phép ánh xạ có giải thích, không phải phép suy ra duy nhất hay chứng minh hai nhiệm vụ có thời gian bằng nhau. Không khôi phục bộ c/h/g đã rút.

## Nguồn và phạm vi kiểm tra

Đọc bảng65 SKILLS, bộ sinh legacy và profile Tower trong `game-staging/`, nền `a0d2db2`, branch `codex/practice-staging-20261022`; checkout có sửa local nhiều luồng, không thay file ứng dụng. Chỉ dùng d của SKILLS làm nguồn cho đề xuất; legacy percent d2,8 gộp nhiều tỷ lệ và Tower seconds là ngân sách riêng, không trộn vào cùng thang.

Nguồn trực tiếp: `src/engine/skills.ts` dòng67–68 (C2/C3), dòng75–78 (C8/C9a/C10), dòng98 (M4), dòng127–134 (P1); `src/engine/speed.ts` dòng45–49 (d đã gồm nhập, thanh theo d).

Hash SHA256 source đã đọc:

- skills.ts: `8350c9e4f6fea39c2d5841ced69c4110ae93b3b124f3a8b31fbf434b938dce60`.
- speed.ts: `7cd0babf5d84a05d8b95a09fb868f714d1be715bcc47a4dd231fd25b11676cb2`.

Không truy vấn player hoặc dùng audit cũ làm phép đo thời gian mới.

## 1. Bước nhân 10

Không có skill đứng riêng n×10 trong bảng hiện hành. P1 d=2,0 có nhánh10% số tròn: `10% của 230 = 23`. Nhiệm vụ `23×10=230` đi ngược đúng quan hệ này: chuyển một hàng thập phân, không nhớ, không tổng/tích từng chữ số.

**Đề xuất mượn nguyên d P1=2,0** làm proxy cho bước nhân10. Đây là ánh xạ chuyển hàng đảo chiều, không phải phép nhân/chia tổng quát. P1 còn gộp nhánh50%; không có d riêng cho10%. Đáp án của nhân10 dài hơn đáp án10% tương ứng một chữ số. Hai khác biệt này khiến việc mượn d là giả định sản phẩm cần review; không được gọi là cấu hình đã có sẵn cho nhân10 hoặc mốc bao trên đã chứng minh.

Không lấy d M1=1,2 chỉ vì nhân10 có vẻ dễ; không chuyển một lần thêm số0 thành một số giây tự đặt.

## 2. Bước cộng 10n+n

Viết n=10t+u. Có đẳng thức:

`10n+n = 10(n+t)+u`.

Đối chiếu thao tác cộng theo hàng: hàng đơn vị0+u chỉ chép u; phần cộng có xử lý là u+t và nhớ lên hàng trước nếu cần. Lõi tương ứng với phép cộng n+t, rồi giữ thêm chữ số u ở cuối. Đây là cách phân tích tải tính, không thêm một phương pháp bắt buộc hoặc bước bài học khác cho người chơi.

| Câu cần luyện | Lõi tương ứng | Tham chiếu |
| --- | --- | --- |
| 230+23=253 | 23+2=25, giữ thêm3 | C2: hai chữ số + một chữ số, không nhớ; d=1,5 |
| 460+46=506 | 46+4=50, giữ thêm6 | C3: hai chữ số + một chữ số, có nhớ; d=1,8 |
| 970+97=1067 | 97+9=106, giữ thêm7 | C3 cũng sinh được97+9, gồm nhớ lan sang trăm; d=1,8 |

Trong miền M4 n=12…97, loại bội11:79 giá trị. Kiểm tra toàn miền bằng script độc lập:40 câu không nhớ,32 câu một lần nhớ,7 câu hai lần nhớ ra4 chữ số. Với tất cả79 câu, n+t giữ đúng số lần nhớ của10n+n; đáp án gốc dài hơn đáp án lõi đúng1 chữ số. Đây là kiểm tra cấu trúc số học, không phải kiểm chứng thời gian.

**Đề xuất mượn nguyên d C2=1,5 nếu t+u<10; C3=1,8 nếu t+u≥10.** C3 đã có cả ví dụ nhớ lan hai hàng như97+9 nên không tự cộng phí nhớ thứ hai. Các trường hợp đơn giản hơn như u=0 vẫn mượn nhóm không nhớ, không tự giảm d.

Các generator C2/C3 giới hạn chữ số cụ thể, nên không chứa mọi phép cộng lõi của79 câu (ví dụ C2 không sinh đơn vị0 hoặc số cộng1). Ánh xạ đề xuất theo cấu trúc thao tác/nhớ, có tổng quát hóa miền; không tuyên bố cùng nguyên pool. Thêm một chữ số phải giữ/nhập là khác biệt còn lại chưa được định lượng trong d.

Không chọn C8 d4 chỉ vì đề có3 chữ số +2 chữ số: C8 bắt buộc nhớ từ hàng đơn vị, trong khi 10n có đơn vị0. C9a cũng bắt đầu từ nhớ đơn vị. C8/C10 có thể dùng tham chiếu cho một chính sách ngân sách rộng theo bề ngoài, nhưng không chứng minh là thao tác tương đương hoặc thời gian trần cho người chơi. Đề xuất này ưu tiên thao tác tính thay cho nhãn số chữ số.

## 3. Quy tắc mượn d đề xuất dùng thống nhất

1. Nếu có nhiệm vụ tương đương đầy đủ về cách trình bày, miền và xử lý, dùng nguyên d đó, ghi mã nguồn.
2. Nếu chưa có, phân tích phần tính thực sự, hàng chỉ chép, số lần nhớ/mượn và lượng trung gian phải giữ. Tìm skill theo cấu trúc, không theo tên dạng hoặc số chữ số đơn thuần.
3. Với chuyển hàng thập phân thuần túy, có thể đề xuất mượn d cùng quan hệ chuyển hàng đảo chiều; không tự mở rộng nguyên tắc này sang mọi phép nghịch đảo. Với cộng, giữ riêng nhóm không nhớ/có nhớ và kiểm tra nhớ lan.
4. Mượn nguyên một d đang có; không lấy trung bình, chia d đích, tự gán h/g hoặc cộng giây không có nguồn. Không dùng d đích làm fallback cho bước con.
5. Ghi rõ khác biệt chưa được mô hình hóa: miền generator, đọc đề, số chữ số đáp án, thao tác chép/ghép. Mượn d khi còn những khác biệt đó là **proxy được đề xuất**, không phải kết luận thực nghiệm. Cần Huy chấp nhận quy ước này trước khi dùng làm gate.
6. Nếu có nhiều cấu trúc trong một bước, xét d/mốc của từng câu; không ép một d chung hoặc lấy mean để câu nhanh bù câu chậm. Bộ20 câu/pass18 vẫn dùng kết quả đúng độc lập đồng thời dưới mốc riêng.
7. Nếu phát sinh thao tác tính/giữ trung gian mới không được anchor đại diện, đánh dấu chưa ánh xạ; không lấp bằng d của dạng mẹ hoặc một hệ số tự đặt.

Điểm cần Huy review là quy ước **mượn nguyên d theo lõi tính dù phần trình bày/chép đáp án còn khác**, thay vì chế ra một số giây bù cho khác biệt đó. Catalog hiện không có hàm tách read/input ra khỏi d. Không có cơ sở chỉ từ bảng hiện tại để tuyên bố sai khác thời gian bằng0; việc chưa thêm phụ phí không đồng nghĩa đã chứng minh không có phụ phí.

## 4. Kết quả nếu Huy chọn quy tắc proxy trên

| Nhiệm vụ | Anchor | d mượn | Thanh B | Mốc strict60% |
| --- | --- | ---: | ---: | ---: |
| Nhân10 | P1 | 2,0 | 5.200ms | t<3.120ms |
| Cộng thêm không nhớ | C2 | 1,5 | 3.900ms | t<2.340ms |
| Cộng thêm có nhớ, gồm nhớ lan | C3 | 1,8 | 4.680ms | t<2.808ms |

Các d đều lấy nguyên từ game; T tính bằng0,6×max(3000,round(2600d)). Việc chọn anchor là đề xuất mới, không phải rule đã implement. P1 gộp nhiều nhiệm vụ nên mốc nhân10 có thể rộng hơn mốc cộng dù xuất hiện trước; không tự điều chỉnh số để tạo d tăng đều theo thứ tự bài học.

Nhân11 làm thẳng vẫn có dM4=2,5/mốc3.900ms trong game. Đây là tham số hiện có để đối chiếu, không phải kết quả cộng hai proxy trên. Không cộng trực tiếp các d nguyên câu đã gồm nhập để gọi đó là d tính thuần, không tự khôi phục h/g để ép khớp2,5. Muốn xây d ghép từ phần tính phải có thêm quy ước được chấp nhận; bảng d hiện tại không xác định duy nhất phép tách đó.

## Trạng thái

Chỉ nghiên cứu source, kiểm tra số học79 câu và cập nhật tài liệu. Chưa có benchmark mới được Huy duyệt; chưa sửa code, gửi lệnh hai chat hoặc deploy. Mẫu ba bước/20 câu mỗi bước/pass18 đã được Huy chốt trong [file mẫu](practice-m4-pilot.md). Bộ c/h/g0,5/1,5/1,0/0,2 trước đây vẫn đã rút, không dùng lại.
