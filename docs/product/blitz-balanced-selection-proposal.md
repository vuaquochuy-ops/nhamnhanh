# Chọn mục tiêu Cháy Não theo mức đáng luyện — policy V1 đã chốt

Ngày23/10/2026. **Cập nhật trạng thái 26/10:** Huy đã chọn ngưỡng nhu cầu0,05, gợi ý sớm và cách diễn giải mẫu ít. Chỉ số tốc độ T và phép so A–T đã có code trong staging `3f68a6e` đã audit. Huy đã duyệt tiếp ngày26/10 dùng đúng công thức T/max(A,T) này làm policy V1 qua yêu cầu triển khai phương án cuối; xem [quyết định](../decisions/2026-10-26-practice-policy-v1.md). Các đoạn Draft/chưa chốt bên dưới là lý do và lịch sử trước quyết định này, không còn là việc chờ duyệt lại. Code local83bdd5e đặt version blitz-balanced-selection-v1; chưa push/deploy. Không tiếp tục hiểu các ghi chú “chưa code/deploy” lịch sử là thiếu implementation hiện tại. Áp dụng chọn gợi ý luyện từ Cháy Não, không đổi luật tính điểm/thanh trong trận hoặc selector Nước Rút. [Hai policy đã chốt](practice-production-policy-draft.md).

**Quyết định mới nhất:** Huy đồng ý lựa chọn0,05 sau bảng so sánh hành vi với0,10. Điểm≥0,05 đủ tư cách cạnh tranh tối đa hai dạng; dưới ngưỡng chỉ theo dõi. Mẫu1/1 có thể được gợi ý như tín hiệu sớm, không gọi hay sai. Đây là xác nhận ngưỡng/lựa chọn sản phẩm, không tự duyệt mọi công thức tốc độ hoặc pass toàn dạng. Xem [record đã chốt](../decisions/2026-10-23-blitz-minimum-need-005.md).

**Lịch sử audit14:43 VN23/10, Draft0.2:** công thức tốc độ dạng tích của bản đầu có lỗi bước nhảy gần60%, đã thay tại §4. Đã rút đề nghị0,125 làm mặc định; tại thời điểm auditτ chưa chốt, sau đó Huy đã chọn0,05 như cập nhật trên. [Audit số học và138 tài khoản](../../outputs/blitz-balanced-audit-2026-10-23/README.md) là bằng chứng kiểm tra độ nhạy, không phải xác nhận nhu cầu/hiệu quả của gợi ý.

## 1. Điều Huy yêu cầu thay

Huy không đồng ý “chỉ một sai/bỏ là có ứng viên ưu tiên” hoặc “một câu đúng tới NGU là có ứng viên ưu tiên” bất kể nhiều câu làm tốt còn lại. Huy cũng phản biện việc chia ba tầng tuyệt đối, chỉ cho tối ưu khi không còn bất kỳ lỗi/NGU nào.

Do đó [draft ba tầng](blitz-three-tier-selection-proposal.md) không được coi là hướng đã duyệt. Nguyên tắc sai/bỏ luôn đứng trước mọi tín hiệu tốc độ đã được mở lại; không dùng quyết định lịch sử để khóa thảo luận. Cửa sổ năm ván, phương pháp Wilson90% đã chốt cho tỷ lệ lỗi, mốc NGU100%, đích60%, loại trừ gián đoạn và mốc sau luyện giữ phạm vi cũ. Ngưỡng đáng luyện đã chọn0,05; cách so chéo hai năng lực dưới đây vẫn là đề xuất kỹ thuật.

## 2. Mô hình: hai năng lực, ba cách diễn đạt mục tiêu

- Năng lực A: làm đúng.
- Năng lực T: làm trong thời gian, cùng đích dưới60% thanh.
- Trong T: tới NGU là mức chậm nghiêm trọng; đúng trước NGU nhưng chưa đều dưới60% là tăng tốc thêm. Hai mức cùng được xét, không tạo cổng loại nhau.

Một dạng có thể có bằng chứng cho cả A/T. Tính riêng hai nhu cầu rồi chọn tối đa hai **dạng**, mỗi dạng một thẻ. Hướng chính theo nhu cầu có điểm cao hơn; nếu thật sự hòa điểm thì ưu tiên làm đúng. Không dành sẵn một suất cho mỗi nhóm. Một lỗi hiếm không tự đổi toàn bộ mục tiêu của dạng thành học lại cách làm.

## 3. Dữ liệu và điểm độ đúng

Dùng tối đa năm ván Cháy Não hợp lệ mới nhất theo cùng tập R và scope, giữ ownership, loại trùng/test/trợ giúp, gián đoạn có phạm vi và cutoff sau luyện như spec nền. Không tự mở lịch sử H. Không coi timing thiếu là nhanh, không suy nguyên nhân từ một lỗi.

Với từng dạng:

- N_A: tất cả câu có kết quả đúng/sai/bỏ hợp lệ; đúng thiếu timing vẫn tính trong N_A.
- L: sai + chủ động bỏ, mỗi câu một lần.
- `A = W90(L,N_A)`, nếu L=0 thì nhu cầu A bằng0.

W90 là cận dưới Wilson hai phía90% theo phương pháp đã chốt cho F. Điểm A không tự đủ để chiếm thẻ: còn qua ngưỡng đáng luyện chung ở §5. Đây là thay đổi điều kiện gợi ý, không phải ngầm thay công thức Wilson.

## 4. Điểm tốc độ không có bước nhảy ở NGU

Chỉ dùng câu đúng có ms/budget/link đúng câu, timing không thuộc phần bị loại. N_T là số câu đúng có timing sử dụng được; không dùng câu sai/bỏ làm bằng chứng nhanh/chậm, không điền timing thiếu thành0.

Từng câu tính `r=answerMs/budgetMs`, budget của chính câu b8 theo version. Đặt mức dư thời gian:

`d = clamp((r−0,6)/0,4, 0, 1)`

| Thời lượng đã dùng | d | Diễn giải |
|---|---:|---|
| Dưới/đúng60% | 0 | Chưa có phần thời gian dư đáng ưu tiên; đúng60% vẫn chưa pass đích strict<60% |
| 61% | 0,025 | Chỉ hơi vượt đích |
| 80% | 0,5 | Nằm giữa đích60% và hết thanh100% |
| 99% | 0,975 | Gần hết thanh |
| Từ100% trở lên | 1 | Đã hết thanh; giới hạn độ nghiêm trọng để một câu cực lâu không chi phối vô hạn |

Gọi K_T là số câu đúng có r>0,6. K_T bao gồm cả câu tới NGU; không tách chúng ra khỏi nhu cầu tốc độ. **Không dùng lại công thức cũ W90(K_T,N_T)×mean(d của K_T câu)**: khi một câu vừa vượt60%, số câu lấy trung bình thay đổi và có thể làm điểm nhảy dù thay đổi thời gian không đáng kể.

Đề xuất sửa: với mỗi mức thiếu hụt u từ0 đến1, đếm `K(u)=số câu có d>u`, rồi lấy:

`T = integral[u=0..1] W90(K(u),N_T) du`

Không cần xấp xỉ bằng các bucket tùy chọn: sắp các giá trị d khác nhau cùng0 theo thứ tự `v0=0<v1<...<vm`. Tính chính xác tổng `(vj−vj−1)×W90(số câu d≥vj,N_T)` qua mọi đoạn; sau vm phần đóng góp bằng0. Nếu mọi câu chưa đạt có cùng độ thiếu hụt d*, công thức trở về d*×W90(K_T,N_T), nên các ví dụ đồng mức ở §7 giữ nguyên.

Nếu K_T=0 hoặc không có timing dùng được thì không tạo điểm T. r=0,6 chưa đạt đích nhưng d=0, không dùng chỉ ranh giới này để dựng nhu cầu tăng tốc. Điểm thay đổi liên tục khi r đi qua60% hoặc100%, tăng theo mức chậm, không tạo bước nhảy chỉ vì câu chuyển nhóm. Ví dụ hai trong mười câu tới NGU choT≈0,068558; tám câu còn lại chỉ nhích từ60% lên60,004% làmT≈0,068630, trong khi công thức cũ nhảy lên≈0,157475.

Đây là **chỉ số ưu tiên do Codex đề xuất**, không phải cận tin cậy90% của thời gian, một khoảng tin cậy đồng thời trên mọi mức u hoặc dự báo số giây/điểm có thể thu hồi. W90 chỉ điều chỉnh tỷ lệ/cỡ mẫu tại từng mức; phép cộng diện tích và quy ước d là lựa chọn sản phẩm mới, chưa kiểm chứng. Đặt sai/bỏ và một nhu cầu thời gian nghiêm trọng vào cùng thang ưu tiên cũng là lựa chọn sản phẩm, không do thống kê chứng minh tương đương.

## 5. Khi nào đáng chiếm một thẻ?

Không có ngưỡng hiệu ứng tối thiểu thì một điểm dương rất nhỏ vẫn được đưa lên khi ít đối thủ, lặp lại vấn đề Huy vừa phản biện. Do đó cần công khai một tham số sản phẩm, không nói Wilson tự quyết định điều gì meaningful.

**Đã chốtτ=0,05 theo xác nhận mới nhất của Huy.** Điểm≥0,05 đủ tư cách cạnh tranh; điểm dưới0,05 giữ theo dõi. Không phải lỗi từ5% là luyện. Bản đầu đề nghị0,125 từ1/8 rồi rút sau audit: số câu của bài không tự xác định một vấn đề đáng luyện. Không suy từ pass7/8 ra tỷ lệ lỗi được chấp nhận trong game, không áp benchmark P2/C8 sang Cháy Não.

Trước quyết định mới, đã thửτ=0,05;0,10;0,125;0,15 trên cùng138 tài khoản với nguồn timing nghiên cứu có giới hạn. Số tài khoản không có thẻ lần lượt3;17;33;37. Đổi0,10 sang0,125 làm danh sách/nhãn33 tài khoản thay đổi. Coverage không phải độ chính xác; chưa có nhãn nhu cầu thật hoặc hiệu quả sau luyện để chứng minh một ngưỡng tối ưu thực nghiệm. Sau so sánh hành vi, Huy đã chọn0,05 như quyết định sản phẩm. Không chọn lại theo từng tài khoản hoặc chỉ để một ví dụ được gợi ý.

Ngưỡng đã chọn áp vào điểm nhu cầu của cơ chế đang hoàn thiện. Toàn selector vẫn chưa thể gọi hoàn tất khi chỉ số T/so A–T và các hợp đồng khác còn Draft; không biến xác nhận ngưỡng thành xác nhận mọi kỹ thuật. Đọc [phạm vi và kết quả audit](../../outputs/blitz-balanced-audit-2026-10-23/README.md) trước khi dùng kết quả thử lịch sử; không dùng trạng tháiτ chưa chốt của audit để mở lại quyết định mới.

Một1/1 có thể qua ngưỡng vì tỷ lệ quan sát cao dù mẫu ít, còn1/100 không qua. Điểm không có nghĩa1/1 đã chắc thường sai: phải ghi “tín hiệu sớm”. Không chặn mọi mẫu ít bằng một điều kiện số ván. Nếu muốn cấm tự động mọi1/1 thì đó là một lựa chọn khác cần nói rõ, không thể khẳng định Wilson đã tự làm điều đó.

## 6. Chọn dạng và đặt tên hướng

1. Với mọi dạng, tính A/T; giữ chất lượng/mẫu số nguồn riêng, không giả hai mẫu có độ phủ hoàn toàn giống nhau khi timing thiếu.
2. Đề xuất kỹ thuật: mỗi dạng lấy `P=max(A,T)` từ những nhu cầu có dữ liệu dùng được. Áp ngưỡng đã chọnτ=0,05: P<0,05 chỉ theo dõi, P≥0,05 đủ tư cách. Phép max/so A–T còn Draft; ngưỡng không còn cần chọn lại. Không cộng A/T để số ván hoặc quan sát bị tính hai lần; mục tiêu chính theo nhu cầu lớn nhất.
3. Xếp mọi dạng đủ ngưỡng chung theo P giảm dần. Hòa P: A trước T → số ván có loại nhu cầu được dùng → số cơ hội của loại đó → độ mới → mã dạng.
4. Chọn tối đa hai dạng, không quota theo loại. Hai dạng tốc độ có thể thắng một lỗi hiếm; hai dạng độ đúng rõ cũng có thể chiếm cả hai vị trí.
5. Nếu A thắng: mục tiêu chính làm đúng, rồi tiếp tục tốc độ theo path. Nếu T thắng: mục tiêu chính tăng tốc; giữ bằng chứng độ đúng để xác định các kiểu cần bổ sung, không bắt học lại cả dạng chỉ vì một lỗi rời rạc.
6. Để phân biệt nhãn tốc độ, tính riêng `S=W90(số câu đúng r≥1,N_T)`. Nếu S≥τ thì hiển thị số câu/lượt tới NGU làm lý do chính; với mẫu một câu phải nói tín hiệu sớm. Không tự dùng chữ thường xuyên chỉ từ việc qua ngưỡng; cần nêu cả tử/mẫu. Nếu S dưới ngưỡng nhưng T đủ ngưỡng thì nhãn chính “làm đều trước mốc60%”; một lần NGU hiếm chỉ là chi tiết lịch sử. Nhãn không tự nâng P hoặc chiếm thêm thẻ.
7. Resolve path/content/điểm vào tương thích; chưa đủ nội dung thì content_pending. Không công nhận thành thạo chỉ từ bộ chọn. Không có P đủ ngưỡng thì cho tự chọn; không lấp hai thẻ bằng tín hiệu nhỏ.

## 7. Ví dụ giả định trên cùng bảng cạnh tranh

Giả định mỗi hàng là một dạng khác nhau, log timing dùng được và chưa có cutoff loại trừ. Bảng dùngτ=0,125 **chỉ để minh họa một cấu hình thử**, không còn là đề nghị ngưỡng mặc định sau audit:

| Dạng | Quan sát | Điểm chính | Qua ngưỡng thử? |
|---|---|---:|---|
| A | Sai1/100; các câu còn lại đúng dưới60% | A≈0,00223 | Không, theo dõi |
| B | Hai câu đúng, cả hai tới NGU | T≈0,42503 | Có |
| C | Ba câu đúng đều dùng80% thanh | T≈0,26290 | Có |
| D | Chín trên mười câu đúng dùng61% thanh; câu còn lại dưới60% | T≈0,01631 | Không, chênh lệch quá nhỏ |
| E | Một trên100 câu đúng tới NGU; còn lại dưới60% | T≈0,00223 | Không, theo dõi |

Chọn **B rồi C**: một hướng xử lý hết thanh và một hướng tối ưu. Không để lỗi của A hoặc một NGU hiếm ở E chặn C. Nếu thêm dạng F sai4/4 thì F cóA≈0,59652, chọn F rồi B. Nếu thêm dạng sai8/10 thìA≈0,54079: vẫn giữ thứ tự4/4 trước8/10 trong ví dụ Wilson đã chốt. Mọi lỗi đều trong một ván vẫn tính, không rào hai ván.

Các ví dụ này minh họa hành vi mong muốn, không xác nhận ngưỡng0,125 hoặc chỉ số T tối ưu. Cần kiểm tra tiếp các dạng có cả lỗi/chậm, nguồn thiếu timing, một tín hiệu rất mới sau nhiều câu tốt và các trường hợp mức sát ngưỡng.

## 8. Luồng điều phối bài luyện — ngưỡng đã chọn, chi tiết còn Draft

Huy tiếp tục hỏi cơ chế quyết định đưa bài sau phần giải thích đơn giản. Phải tách **chọn dạng đáng luyện** khỏi **chọn chặng bắt đầu**; việc một dạng có một lỗi không tự buộc học lại cả dạng.

### 8.1. Ngưỡng0,05 đã được Huy chọn

Huy đã đồng ýτ=0,05 sau khi so cột0,05/0,10 bằng các trường hợp cụ thể.0,10 chỉ còn là cấu hình đối chiếu, không phải lựa chọn đang chờ Huy quyết. Lý do lựa chọn: gợi ý là tự nguyện, muốn giữ nhu cầu tăng tốc có bằng chứng nhưng chưa nặng, đồng thời lỗi hiếm1/100≈0,00223 hoặc1/10≈0,02263 vẫn dưới ngưỡng. Đây là lựa chọn sản phẩm, không có nghĩa chấp nhận tỷ lệ lỗi5%, không chứng minh0,05 tối ưu từ coverage hoặc một tài khoản cụ thể. Chưa tự triển khai người chơi thật.

Với cùng cấu hình: sai2/10 cóA≈0,06856 được cân nhắc; sai3/30 cóA≈0,04068 chỉ theo dõi; sai1/1 cóA≈0,26987 vẫn được cân nhắc như tín hiệu sớm. Cần hiển thị số đếm và cỡ mẫu, không khẳng định hay sai. Ngưỡng này không phải một tỷ lệ lỗi thô: không được biến các ví dụ thành rule “sai từX% là luyện”.

### 8.2. Sáu quyết định nối tiếp

1. **Đọc bằng chứng:** tối đa năm ván b8 mới nhất phù hợp; áp cutoff sau luyện riêng theo dạng, loại trùng/test/trợ giúp và timing gián đoạn có phạm vi. Chưa đủ năm vẫn dùng, thiếu nguồn phải ghi rõ.
2. **Đánh giá mỗi dạng:** tính nhu cầu làm đúng A và tốc độ T theo §3–4. NGU là mức nghiêm trọng trong T, không phải cổng chặn tối ưu. Tính cả nhu cầu và chất lượng bằng chứng, không gọi1/1 là thường xuyên.
3. **Lọc và chọn:** theo cấu hình đang thử, P=max(A,T); dướiτ giữ theo dõi, trên hoặc bằngτ xếp chung và lấy tối đa hai dạng theo §6. Một dạng một thẻ, không quota và không bắt đủ hai. Chọn nhu cầu thực trước khi kiểm tra có path triển khai chưa; nếu thiếu nội dung thì báo thiếu, không thay bằng dạng khác rồi giả đó là nhu cầu tương đương.
4. **Chọn điểm bắt đầu:** nếu nhu cầu chính là làm đúng, bắt đầu tại các kiểu còn vướng/chưa có bằng chứng đúng, giữ kiểu đã đạt; sau đó luyện tốc độ. Nếu nhu cầu chính là tốc độ và bằng chứng đúng đã phủ đủ phạm vi, vào thẳng tốc độ. Nếu còn kiểu chưa xác minh, điều phối theo path chung để bổ sung đúng phần thiếu; không bắt học lại toàn dạng chỉ vì một lỗi hiếm. Không dùng mã dạng đơn thuần thay bằng chứng phủ kiểu.
5. **Người chơi chọn bài:** thẻ nêu dạng, số quan sát, lý do và đích; người chơi bắt đầu một trong tối đa hai bài hoặc chọn dạng khác. Tối đa hai là số hướng gợi ý, không phải giao bắt buộc hai lượt. Khóa scope/path/đích theo lượt; không đổi bài giữa chừng khi selector nhận thêm log. Cả nhánh đúng và tốc độ đều hướng tới đúng dưới60% thanh tương ứng; hợp đồng pass bộ/toàn dạng phải đủ cấu hình riêng, không tự cấp thành thạo từ bộ chọn.
6. **Lưu và đánh giá lại:** dừng giữa chừng giữ tiến độ; qua chặng đúng chưa là hoàn thành toàn mục tiêu. Chỉ sau khi đạt toàn mục tiêu mới đặt cutoff cho dạng/phạm vi đó, rồi theo dõi từ ván mới. Không dùng lỗi cũ để lập tức gợi ý lại, không xóa log hoặc thành tích. Có nhu cầu mới thì tính lại danh sách; path đang làm vẫn tiếp tục được.

### 8.3. Ví dụ điều phối giả định cho một người

| Dạng | Quan sát | Quyết định trong cấu hình thử |
|---|---|---|
| Nhân11 | Sai4/4, một ván | Được chọn, ưu tiên cao; bắt đầu ở kiểu cần làm đúng rồi tốc độ |
| Cộng có nhớ | Đúng3/3, cả ba dùng80% thanh | Được chọn cùng nhân11; nếu đủ phạm vi độ đúng thì vào tốc độ |
| Phần trăm | Sai1/100, các câu đúng có timing đều dưới60% | Theo dõi; không chiếm thẻ hoặc khóa hướng cộng có nhớ |
| Chia hết | Đúng10/10, chín câu dùng61%, một câu nhanh | Chênh lệch nhỏ, chưa qua ngưỡng thử; không dựng mục tiêu vì thiếu thẻ |

Nếu nhân11 đã được luyện đạt, không tự lấy lỗi4/4 cũ để giữ thẻ. Nếu người chơi chưa có log, cho tự chọn luyện theo policy tự do đã chốt; không giả sinh điểm A/T hoặc bài kiểm tra bắt buộc.

Đây là mô tả vận hành để review, chưa có game code/deploy hoặc snapshot mới trong lượt bổ sung. Sau các lượt “tiếp tục”, Huy đã xác nhận lựa chọn0,05 riêng; không suy việc đó tự duyệt thang A/T hoặc pass toàn dạng.

## 9. Phần còn phải review

-τ=0,05 và cách diễn giải gợi ý sớm/mẫu một câu đã chốt, không yêu cầu Huy chọn lại. Sau này đo mức chấp nhận/hiệu quả thực để review phiên bản nếu cần; không tự đổi về0,10/0,125/0,15 hoặc theo từng tài khoản.
- Review chỉ số tốc độ liên tục d/T đã sửa, giới hạn d=1 tại NGU và phép so A/T cùng thang sản phẩm. Kiểm tra số học không thay kiểm chứng sản phẩm.
- Phần mới không tự áp vào Nước Rút. Cửa sổ/mốc luyện/nguồn nền giữ phạm vi cũ; H và blueprint xác nhận toàn dạng vẫn tách riêng.

Nguồn: phản hồi Huy ngày23/10/2026 trong chat cơ chế hiện tại: một lỗi trên nhiều câu đúng không meaningful; ba tầng quá cứng/extreme; cần chọn hợp lý giữa các hướng. Bản đầu dùng ví dụ giả định; lượt tiếp tục đã kéo snapshot14:43:04 VN và ghi audit riêng. Mọi kết quả vẫn là phân tích chỉ đọc, không thay gợi ý tài khoản thật.
