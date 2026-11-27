# Mẫu luyện Nhân 11 — ngân sách từ mốc đích

Cập nhật23/10/2026. Huy chấp thuận mẫu rồi yêu cầu chốt rule chung cho các dạng khác. Cấu hình tham chiếuv1: ba bước,20 câu mỗi bước/pass18 đúng độc lập đủ nhanh; H1,5s/nhân10=0,6s/cộng=1,8s; mốc2,1/3,3/3,9s. Các khoản phân bổ là giả định thiết kế khởi tạo, không phải số đo thực nghiệm. [Rule chungv1](practice-operation-rules.md) sở hữu công thức và các mặc định áp sang dạng khác.


Đã tích hợp local tại `work/practice-operation-v1` cho cả hai mode theo yêu cầu triển khai tiếp nối của Huy. M4 có đủ ba bộ20 câu trên owner sạch, journey18/20 và help/pause/resume đã kiểm thử. Xem [báo cáo](../../outputs/practice-operation-implementation-2026-10-23/README.md); chưa push/deploy hoặc đo hiệu quả học.

## 1. Mốc giữ cố định

M4 hiện có d=2,5. Theo thanh kỹ năng: B=max(3000,round(2600×2,5))=6.500ms; mốc60% T=3.900ms. Đây là ngân sách câu làm thẳng, không lấy tiếp60% của3.900ms. Không tăng d đích lên3,2, không dùng ánh xạ P1/C2/C3 làm phương án hiện tại.

## 2. Phân bổ khởi tạo v1

Các khoản dưới là **giây trong ngân sách đạt3,9s**, không phải d thô hoặc thời gian tính thuần đã được đo:

| Khoản | Thời gian đề xuất | Quy ước khởi tạo |
| --- | ---: | --- |
| Đọc/nhận dạng và bấm/gửi đáp án H | 1,5s/câu | Dùng chung cho ba bước trong miền này, gồm đáp án3–4 chữ số. Giả định thiết kế. |
| Tính nhân10 C1 | 0,6s | Lấy1/4 phần tính còn lại2,4s. |
| Tính cộng thêm C2 | 1,8s | Lấy3/4 phần tính còn lại2,4s, gồm xử lý nhớ phù hợp miền. |
| Tổng câu ghép | **3,9s** | **0,6+1,8+1,5=3,9**, đúng mốc hiện tại. |

Tỷ lệ tính1:3 và H=1,5s là các lựa chọn ban đầu để thử theo ủy quyền của Huy, không được suy ra duy nhất từd=2,5. Trong bản đơn giản này chưa tách g riêng; khoản tính2,4s của câu ghép bao gồm phối hợp cần thiết. Không cộng thêm phí ghép bên ngoài làm vượt3,9s.

## 3. Benchmark ba bước v1

| Bước | Nhiệm vụ | Ngân sách đạt T | Thanh B=T/0,6 |
| --- | --- | ---: | ---: |
| 1. Nhân10 | n×10=? | C1+H=**2.100ms** | **3.500ms** |
| 2. Cộng thêm | Cho sẵn10n và n, hỏi10n+n | C2+H=**3.300ms** | **5.500ms** |
| 3. Làm thẳng | n×11=?, không cho trung gian | C1+C2+H=**3.900ms** | **6.500ms** |

Câu đạt cần t<T, không dùng≤. Toàn thanh vẫn có các mốc và feedback như game. Không lấy tiếp60% của cột T. Không dùng cùng thanh6.500ms cho cả ba bước vì như vậy vạch60% sẽ không khớp gate của bước1/2.

Nếu engine yêu cầu d cho hai bước con, d1=3500/2600=35/26, d2=5500/2600=55/26; đây là giá trị quy đổi từ ngân sách đề xuất, không phải d nguyên tử mới đo được. Dùng B/T nguyên ms để khóa cấu hình hoặc giữ đủ độ chính xác, không làm tròn d thành1,3/2,1 rồi tính ra mốc khác. Cả hai thanh đều trên sàn3.000ms.

Trong bộ số này T3=T1+T2−H:2,1+3,3−1,5=3,9s. Hai bước riêng có hai lần đọc/nhập; câu ghép có một lần. Không cộng bước tích hợp như một thao tác tính thứ ba. Công thức ở lớp mốc đạt này dùng được trong mẫu vì không vướng sàn thanh; không tự suy là công thức chung cho mọi nhiệm vụ.

## 4. Miền và pass đã chốt

Giữ miền M4: n nguyên12–97, không chia hết11. Bước cộng có cả không nhớ/có nhớ/nhớ lan; bản khởi tạo đề xuất dùng chung3.300ms cho bước2, không dùng thêm mốcC2/C3. Cơ cấu20 câu đại diện cần được biên soạn và khóa; không dùng20 câu dễ đầu tiên hoặc tự thêm gate nhóm chưa được Huy chốt.

Mỗi bước kết thúc sau20 câu chính; ít nhất18 câu đồng thời đúng độc lập ngay lần gửi đầu, không xem trợ giúp/đáp án chính câu, timing hợp lệ và t<T. Không dùng mean để bù câu chậm.20 đúng nhưng chỉ17 đúng đủ nhanh thì chưa pass. Đi đủ ba bước ngay lượt đầu là60 câu chính, chưa tính hướng dẫn/lượt luyện lại.

Sai/hướng dẫn không được sửa thành credit độc lập của chính câu. Sau hướng dẫn cần câu mới để tự làm. Đo từ khi câu sẵn sàng tương tác đến submit, không gồm feedback/hướng dẫn. Retry giữ các bước đã đạt; resume giữ cấu hình khóa của phiên. Không đổi policy8/7 hay tiến độ phiên cũ.

## 5. Hiệu chỉnh và bàn giao

Giữ mốc đích3.900ms trong lần thử đầu. Sau khi thử, đánh giá xem cần đổi khoản đọc/nhập H hay tỷ lệ phân bổ phần tính; mỗi lần thay giữ tổng và ghi phiên bản/giả định. Không âm thầm đổi mốc phiên đang làm. Không coi hoàn thành luyện là thành tích mode thật.

Cần hoàn thiện riêng: cơ cấu câu, chống lộ/lặp/retry theo miền, timing gián đoạn và hành vi hết thanh. Không tự bỏ luật24h để đủ bộ20.

Chỉ cập nhật tài liệu; chưa gửi lệnh sang hai chat, sửa ứng dụng hoặc deploy. Hai chat tiêu thụ chung T/B/version theo rulev1, không tự tính lại từ các phương án lịch sử. Việc chốt spec không phải lệnh triển khai hoặc deploy trong lượt này.

Nguồn: [quy tắc chung](practice-operation-rules.md), [cách ghép hai chat](../engineering/practice-operation-alignment.md), [decision và lịch sử](../decisions/2026-10-23-practice-operation-path.md). Bộ c/h/g0,5/1,5/1,0/0,2 và dđích3,2 trước đây vẫn đã rút. [Ánh xạ P1/C2/C3](practice-m4-d-mapping-proposal.md) được giữ để tham khảo lịch sử, không còn là hướng đang chọn.
