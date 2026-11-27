# Draft — Bộ chọn ba tầng cho luyện Cháy Não

**Đã bị Huy phản biện sau bản đề xuất:** một lỗi/NGU hiếm không tự đủ ý nghĩa; thứ tự ba tầng tuyệt đối và khóa O bởi bất kỳ F/S nào quá cứng. Tài liệu này giữ để truy vết, không dùng làm hướng đang được đồng ý. Đề xuất mới: [chọn theo mức đáng luyện](blitz-balanced-selection-proposal.md); [ghi nhận thay đổi yêu cầu](../decisions/2026-10-23-blitz-reopen-priority-gates.md).

Ngày23/10/2026. Trạng thái: **đề xuất hoàn chỉnh để Huy review, chưa được duyệt toàn bộ, chưa code/deploy**. Áp dụng cùng cơ chế cho mọi dạng Cháy Não có log và contract nội dung hợp lệ; không chuyển sang Nước Rút, Leo Tháp hoặc luyện tự do.

## 1. Phần giữ nguyên và phần đề xuất

| Thành phần | Trạng thái |
|---|---|
| Tối đa hai dạng; sai/bỏ trước đúng tới NGU | Đã chốt |
| Cửa sổ chính tối đa năm ván mới nhất; tín hiệu sớm vẫn dùng được | Đã chốt |
| F xếp theo cận dưới Wilson hai phía90%; V → N → độ mới → mã khi hòa | Đã chốt; không đổi |
| NGU của câu đúng là thời gian chạm/vượt100% thanh của câu | Đã chốt; làm rõ vận hành ở đây |
| Đích từng câu luyện tốc độ là đúng dưới60% thanh | Đã chốt; chưa tự đủ công nhận toàn dạng |
| Loại gián đoạn có phạm vi, không chặn toàn bộ log thời gian vì edge case | Huy đã yêu cầu nguyên tắc; chi tiết vận hành đề xuất |
| Dùng Wilson90% để xếp riêng S | **Đề xuất mới**, không coi xác nhận Wilson cho F đã duyệt cả S |
| Tầng O chỉ khi toàn bộ R không có F/S; ít nhất hai câu chưa đạt60%; điểm kết hợp mức lặp và dư địa | **Đề xuất mới** |

Tài liệu này sở hữu chi tiết đề xuất ba tầng. [Spec nền](blitz-practice-direction.md) tiếp tục sở hữu các quyết định đã chốt, nguồn, path và lifecycle. Các draft S cũ trong spec nền là lịch sử đề xuất; khi review cơ chế ba tầng dùng bản này, không ghép hai bộ thứ tự. Nhánh đọc thêm năm ván cũ/H chưa bật trong đề xuất bản đầu này; không tự cộng mười ván vào điểm.

## 2. Đầu vào chung

1. Lấy tối đa năm **client play** b8 tương thích mới nhất có ít nhất một quan sát dùng được. Năm ván là tập chung cho mọi dạng; ít hơn năm vẫn chạy. Không chọn năm ván có lỗi hoặc năm ván riêng cho từng dạng. Chưa thêm cửa sổ bảy ngày còn Draft.
2. Nối đúng tài khoản/guest claim xác thực; không nối tùy ý bằng thiết bị. Ván dở giữ câu đã trả lời; ticket completion không thay thế định danh client play.
3. Loại test đã xác nhận, trợ giúp, đề lặp, telemetry gửi lại và kết quả mâu thuẫn theo hợp đồng nguồn. Thiếu nguồn không điền thành0 lỗi hoặc0 câu chậm. Thiếu đề gốc để loại trùng phải ghi kết quả tạm tính, không tuyên bố đạt toàn hợp đồng.
4. Sau khi hoàn thành **toàn mục tiêu** một dạng/phạm vi, chỉ dùng ván bắt đầu sau mốc đó cho cả F/S/O của dạng. Không lấy riêng mẫu số cũ hoặc lỗi cũ để duy trì ưu tiên; không xóa log/tiến độ.
5. Chọn theo nhu cầu thực trước, sau đó resolve thư viện path. Nếu chưa có nội dung/cấu hình thì trả content_pending; không thay bằng dạng khác rồi nói đó là nhu cầu người chơi.

## 3. Timing, phân loại từng câu và loại trừ

Với câu đúng có timing sử dụng được:

`r = answerMs / budgetMs`

Trong b8: `budgetMs = max(3000, round(2600 × d))`, lấy d/contract của chính câu theo phiên bản đã khóa. Dùng ms gốc, không so giây đã làm tròn; mỗi câu có budget khác nhau vẫn quy về cùng r.

| Kết quả câu | Phân loại |
|---|---|
| Sai hoặc chủ động bỏ, bất kể nhanh/chậm | F, không cộng thêm S/O cho chính câu đó |
| Đúng, r≥1 | S: đã hết thanh/NGU |
| Đúng, 0,6≤r<1 | Chưa đạt đích tăng tốc; có thể đóng góp tầng O nếu đủ điều kiện toàn cục |
| Đúng, r<0,6 | Đạt mốc thời gian của câu, không tự chứng minh thành thạo toàn dạng |
| Đúng nhưng thiếu chính ms/budget/liên kết đúng câu hoặc timing bị loại | Giữ độ đúng; không đưa vào mẫu số tốc độ |
| Ván hết60giây khi câu chưa trả lời | Không tự tính sai/bỏ/S/O |

Quy tắc loại trừ đề xuất:

- Biết câu/khoảng nào giao với nền, ẩn, reload, khôi phục hoặc lỗi đồng hồ thì loại timing phần đó, giữ kết quả toán nếu hợp lệ. Không tự trừ thời gian nền rồi gọi phần còn lại là thời gian nhẩm.
- Chỉ biết một khoảng/ván có gián đoạn mà không tách được câu: phần timing không tách được chưa dùng. Không loại cả tài khoản, ván khác hoặc mọi dữ liệu cũ.
- Log có ms/budget/liên kết câu đúng, không có dấu hiệu gián đoạn/lỗi đo vẫn được dùng để gợi ý theo thời gian game ghi nhận, dù chưa có cờ gián đoạn từng câu. Giữ mức chất lượng nguồn; không nâng thành bằng chứng liên tục tuyệt đối hoặc đủ cấp mastery.
- Không bấm phím một lúc không phải bằng chứng gián đoạn. Chênh lệch đơn vị mili giây giữa hai phép đo không tự thành nền/ẩn; chưa có ngưỡng suy luận gián đoạn từ tổng ván được duyệt. Không bịa một ngưỡng thời gian tối đa để loại chính những câu người chơi thật sự làm lâu.

Nếu timing hỏng nhưng câu sai/bỏ hợp lệ, F vẫn dùng được. Nếu chỉ số đo thời gian mâu thuẫn còn kết quả toán thống nhất, giữ độ đúng và loại timing liên quan. Gợi ý và xác nhận hoàn thành là hai mục đích khác nhau, không nới hợp đồng cấp thành tích bằng việc cho phép gợi ý từ log cũ.

## 4. Tầng F — làm đúng trước, giữ nguyên rule đã chốt

Theo từng dạng:

- N_F: số câu có kết quả đúng/sai/bỏ hợp lệ; câu đúng thiếu timing vẫn thuộc mẫu số này.
- L: số sai + chủ động bỏ, mỗi câu một lần.
- V_F: số ván có ít nhất một sai/bỏ.

L≥1 là ứng viên, kể cả1/1 hoặc nhiều lỗi trong một ván. Xếp theo `W90(L,N_F)` giảm dần, rồi V_F, N_F, độ mới lỗi, mã dạng. Không đặt rào hai ván hoặc ngưỡng mẫu mới cho F.

## 5. Tầng S — làm đúng nhưng hết thanh, đề xuất thứ tự rõ ràng

Một câu đúng r≥1 đã đủ tạo tín hiệu S; không cần năm câu đúng, hai ván hoặc đợi thêm câu. Đúng tại budget cũng là S. Câu đúng ở0,8×budget chưa là S. Đúng sau1,4×budget là một S, không thành nhiều lỗi vì chậm hơn nhiều.

Theo từng dạng không xếp F:

- N_T: số câu **đúng có timing sử dụng được**, gồm cả nhanh và chậm.
- K_S: số câu trong N_T có r≥1.
- V_S: số ván có ít nhất một S.

Đề xuất xếp S theo `W90(K_S,N_T)` giảm dần → V_S → N_T → độ mới câu S → mã dạng. Số câu sai/bỏ không thuộc mẫu số N_T; timing bị loại không giả thành câu nhanh.

Lý do: cùng bài toán tỷ lệ câu có vấn đề và số cơ hội như F, nên đề xuất tái sử dụng phương pháp/mức90% để không thêm một hệ k hoặc hàng rào số ván. Đây vẫn là lựa chọn sản phẩm mới, chưa kiểm chứng tối ưu; điểm không phải xác suất người chơi yếu hoặc độ chính xác90% của gợi ý. Không cộng F/S để tăng mức lặp lỗi.

Ví dụ giả định: A có2/2 câu đúng tới NGU, B có3/30, C mới1/1. Điểm lần lượt0,42503;0,04068;0,26987. Nếu không có F, chọn A rồi C; C phải ghi “vừa có một câu đúng nhưng hết thanh”, không gọi hay chậm. Hai câu S trong một ván vẫn được xếp A theo cùng điểm, không đợi ván thứ hai.

## 6. Tầng O — tối ưu khi không có F/S, đề xuất mới

### 6.1. Khi mở và khi đủ tư cách

Chỉ mở nếu **không có ứng viên F nào và không có ứng viên S nào trong R**, trên phần quan sát dùng được. Không lấy O lấp vị trí trống khi đang có một F hoặc một S. Thiếu timing ở dạng khác không được giả thành nhanh; kết luận chỉ giới hạn trong dữ liệu có được.

Theo từng dạng:

- N_T như tầng S: số câu đúng có timing sử dụng được.
- K_O: số câu có0,6≤r<1.
- V_O: số ván có ít nhất một câu như vậy.

Đề xuất cần **K_O≥2**, có thể cùng một ván, để vào gợi ý O tự động. Hai là mức tối thiểu để gọi tín hiệu đã lặp theo câu; đây là điều kiện sản phẩm cho luyện nâng cao tự nguyện, không phải ngưỡng thống kê tối ưu. Không chuyển gate này sang F/S. Một câu chưa đạt giữ để theo dõi và vẫn cho người chơi tự chọn luyện; không chặn chơi hoặc bắt làm probe.

### 6.2. Xếp O bằng mức lặp có điều chỉnh × mức dư thời gian

Không xếp O chỉ bằng số câu chưa đạt:1/10 chỉ vượt rất ít không nên thành mục tiêu nổi bật. Cũng không xếp chỉ bằng trung bình: vài câu nhanh không được xóa hoàn toàn các câu chậm lặp lại.

Với các câu thuộc K_O, đặt:

`D = mean(r − 0,6)`

`score_O = W90(K_O,N_T) × D`

Điểm O là **chỉ số ưu tiên do Codex đề xuất**, không phải công thức chuẩn Wilson cho thời gian hay cận tin cậy của mức thời gian tiết kiệm. Thừa số W90 chỉ giảm sức nặng mẫu ít của tỷ lệ chưa đạt; D đo phần thời lượng vượt đích trên những câu đó. Không thêm hằng số cộng mẫu số, không đổi90% theo từng tài khoản. Chuẩn hóa từng câu trước khi lấy D nên không mặc định dạng có thanh dài phải đứng đầu.

Lấy dạng đủ tư cách có score_O>0, giảm dần → V_O → N_T → độ mới câu chưa đạt → mã dạng. Không làm tròn trước khi so. Các câu nằm đúng r=0,6 chưa đạt đích strict<60%, nhưng riêng độ dư D=0 không tạo ưu tiên tối ưu thời gian; điều này không công nhận hoàn thành. Những chênh lệch sát mốc có điểm rất nhỏ, không có thêm ngưỡng milliseconds tùy chọn. Nếu chỉ còn tín hiệu nhỏ nhưng lặp, có thể gợi ý nhẹ với số liệu thật; không gọi thành trở ngại rõ hoặc hứa tăng nhiều điểm.

Ví dụ hoàn toàn giả định, mọi dạng đều không F/S:

| Dạng | K_O/N_T | Thời gian trung bình các câu chưa đạt | D | Điểm O | Kết quả |
|---|---:|---:|---:|---:|---|
| A | 3/3 | 75% thanh | 0,15 | 0,07887 | Chọn thứ nhất |
| B | 2/5 | 95% thanh | 0,35 | 0,04995 | Chọn thứ hai |
| C | 4/8 | 70% thanh | 0,10 | 0,02486 | Sau A/B |
| D | 1/1 | 99% thanh | — | — | Tín hiệu đơn lẻ, theo dõi/tự chọn |
| E | 1/10 | 61% thanh | — | — | Chưa đủ lặp để gợi ý O tự động |

Nhờ cả hai yếu tố, B dù ít câu chưa đạt hơn C vẫn đứng trước vì phần dư thời gian lớn hơn. A đứng trước B vì cứ gặp là chưa đạt, với nhiều quan sát hơn1/1. Đề xuất không khẳng định luôn phải đặt tỷ lệ trước độ chậm trong tầng O; tích hai yếu tố là lựa chọn mới cần được review và thử nghiệm.

### 6.3. Ý nghĩa và điểm vào path

Thẻ O nói “Bạn đang làm đúng dạng này. Luyện để làm đều trước mốc…”, không gọi hay sai hoặc tới NGU. Có thể vào chặng tốc độ nếu log đã phủ đủ kiểu cần thiết; chỉ có mã dạng và vài câu đúng không tự chứng minh đủ mọi biến thể. Nếu còn thiếu kiểu, dùng điều phối chung để bổ sung đúng phần thiếu, không bắt học lại toàn bộ dạng.

## 7. Lấy tối đa hai dạng, không lấp cho đủ

| Trạng thái ứng viên trong R | Kết quả |
|---|---|
| Có ít nhất hai F | Hai F đứng đầu |
| Một F, có S khác dạng | F rồi S đứng đầu |
| Một F, không S | Một F; không thêm O |
| Không F, ít nhất hai S | Hai S đứng đầu |
| Không F, một S | Một S; không thêm O |
| Không F/S, có O đủ tư cách | Tối đa hai O đứng đầu |
| Không có F/S/O đủ tư cách | Không dựng ưu tiên; cho luyện tự chọn |

Một dạng có F và S chỉ chiếm một thẻ F, không thêm thẻ O hoặc cộng S vào L/V_F. Điểm giữa F/S/O không đem so chéo: F đứng trước S theo quyết định ưu tiên loại; O chỉ có khi cả F/S rỗng. Không dành một suất cố định cho một tầng.

## 8. Dữ liệu ít và trường hợp biên

| Tình huống | Cách xử lý |
|---|---|
| Chưa có ván/câu dùng được, nguồn lỗi | Tách “chưa có dữ liệu” hoặc “chưa đọc được”, cho tự chọn; không kết luận không vấn đề |
| Mới một ván, sai1/1 | F ngay, ghi tín hiệu sớm |
| Mới một ván, đúng một câu r=1,1 | S ngay, ghi tín hiệu sớm |
| Một ván, hai câu đúng r=0,8 và0,9, không F/S | Có thể vào O, không rào hai ván |
| Một câu đúng r=0,99, không F/S | Chưa gợi ý O tự động; lưu theo dõi, người chơi vẫn tự chọn được |
| Hai câu O cùng ván nhưng cùng một đề lặp | Sau loại trùng chỉ còn một, chưa đủ K_O |
| Năm ván không sai/bỏ/NGU, có ít nhất hai câu O ở một dạng | Xét O ngay trên R, không tự mở H trước |
| Năm ván mọi câu dùng được đều dưới60% | Không ép mục tiêu mới, không đẩy sang đề khó hơn; chỉ nói đang làm tốt phần đã gặp |
| Mọi câu đúng nhưng thiếu chính timing/budget | Chưa đánh giá S/O; không nói đã nhanh |
| Một câu đúng có gián đoạn đã biết | Loại timing câu đó, không gán NGU/O, giữ độ đúng |
| Đúng chính xác100% thanh | S |
| Đúng chính xác60% thanh | Chưa đạt đích; tính K_O nhưng độ dư bằng0; không dùng chỉ ranh giới này để dựng ưu tiên |
| Đúng60–100% nhưng dạng đó có một sai | Dạng thuộc F; không tách hai thẻ |
| Đã luyện đạt rồi có dữ liệu mới | Chỉ bằng chứng từ ván bắt đầu sau mốc, áp đồng nhất F/S/O |
| Thẻ gợi ý đổi trong khi đang luyện | Không reset/đổi đích của path đã bắt đầu |

## 9. Công thức dùng chung và dữ liệu cần trả

`W90(k,n) = (p + z²/(2n) − z × sqrt(p(1−p)/n + z²/(4n²))) / (1 + z²/n)`

Trong đó p=k/n, n>0, z=1,6448536269514722. n=0 không có điểm. Nguồn và giới hạn phương pháp ở [spec §7.4](blitz-practice-direction.md#74-đã-chốt-cận-dưới-wilson-90-cho-tỷ-lệ-saibỏ); bản đề xuất không chứng minh độc lập của các câu hoặc xác suất bao phủ năng lực cá nhân.

Mỗi kết quả có: evaluatedAt, cửa sổ/play nguồn, rule/proposal version, skill/phạm vi, tầng F/S/O, tử số/mẫu số đúng đơn vị, số ván có loại vấn đề đó, điểm chưa làm tròn, khóa phá hòa, ví dụ quan sát, số timing bị loại/không dùng được và lý do, chất lượng nguồn, mốc sau luyện, điểm vào path và trạng thái nội dung. UI không cần hiển thị công thức hoặc chữ F/S/O.

Pseudocode:

1. Lấy R, kiểm tra nguồn và áp cutoff từng dạng.
2. Gộp/loại trùng quan sát; xác minh độ đúng, timing và budget riêng.
3. Đếm F cho mọi dạng; đếm S từ tập đúng có timing dùng được.
4. Nếu F hoặc S có ứng viên: lấy tối đa hai theo F trước S; dừng, không xét O.
5. Nếu cả F/S rỗng: đếm O, yêu cầu K_O≥2 và score_O>0, xếp/lấy tối đa hai.
6. Nếu rỗng: trả đúng trạng thái dữ liệu/không có mục tiêu, vẫn cho tự chọn.
7. Resolve path, giữ điểm vào/đích và giải thích; không tự ghi progress hoặc công nhận mastery chỉ từ bộ chọn.

## 10. Giới hạn phạm vi

Cơ chế chuẩn hóa bằng budget của chính câu dùng được cho mọi dạng Cháy Não có contract, không chỉ ví dụ C6. Không đồng nghĩa thư viện nội dung, blueprint và cấu hình xác nhận tốc độ mọi dạng đã hoàn tất. Đích dưới60% từng câu đã chốt; cách chấm bộ/toàn dạng còn phải hoàn thiện riêng, không tự mượn mean T của Nước Rút hoặc bộ8/7 để khẳng định đủ mastery Cháy Não.

Nguồn: yêu cầu Huy trong chat cơ chế hiện tại ngày23/10/2026 về một cơ chế tổng quát cho sai/bỏ, tới NGU và tối ưu thời gian. Ví dụ trong bản này là giả định, không chứa ID hoặc hồ sơ người chơi. Không có phân tích snapshot mới trong lượt viết đề xuất; các kết quả dữ liệu thật trước đó có mốc nguồn riêng.
