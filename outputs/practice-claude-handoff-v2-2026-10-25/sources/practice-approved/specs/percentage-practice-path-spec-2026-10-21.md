# Spec path phần trăm P2 — v4.0 đã chốt

> **Đính chính sau review 21/10:** v4.0 vẫn là cấu hình đã chốt. Giữ nguyên một đúng độc lập/mốc, đủ mốc thì qua bước, S7 ≥11/12, S8 cùng bộ ≥11/12 và mean mọi câu đúng ≤ T, cùng điều kiện timing/benchmark đã ghi. [Review nội dung path](sprint-all-paths-review-2026-10-21.md) không thay các ngưỡng này; mọi đề xuất đổi cấu trúc/số mốc chưa được áp dụng. Không yêu cầu chốt lại chuẩn pass hay benchmark vì chưa đo được tính tối ưu.

Ngày 21/10/2026. **Chưa triển khai code game.** Đây là cấu hình phần trăm của [spec điều phối path chung](sprint-practice-learning-path-proposal-2026-10-21.md). Cách phân rã từ dạng/mục tiêu sang bước ở phần 2A–2C của spec chung; phần trăm được đối chiếu với cộng ba chữ số. Rule chung áp dụng cho mọi dạng luyện; cấu hình này áp dụng đồng nhất cho **S2/S1, S4/S3 và S6/S5**, không còn ngoại lệ riêng cho 75%.

V4.0 thay toàn bộ điều phối, chuẩn pass theo cửa sổ và sửa hai/ba đúng của các bản trước bằng: **chọn điểm vào một lần → giữ đường học → hoàn thành mốc cố định → xác nhận bằng bộ cố định**. [V3.4](percentage-practice-path-spec-v3-4-2026-10-21.md) được lưu để truy vết. Các mô phỏng huydepzai v3.x là kết quả của rule cũ, không tự áp các tổng câu đó cho v4.0. Benchmark thời gian và cơ chế chọn hai hướng luyện chưa đổi.

## 1. Mục tiêu và hợp đồng tiến độ

Người chơi tự làm đúng các biến thể P2 trong phạm vi đang luyện, sau đó tự nhận diện khi trộn tỷ lệ; nếu mục tiêu cần tốc độ thì đạt mốc thời gian riêng. Hoàn thành path không tự xác nhận đã vượt bậc trong Nước Rút hoặc master bền vững.

- Mỗi bước học có số mốc cố định được công bố trước. Mỗi mốc tương ứng một kiểu câu đại diện; tự làm đúng một đề mới đúng kiểu thì hoàn thành mốc.
- Sai/cần hướng dẫn: giữ mốc đang học, giải thích rồi thử đề mới cùng kiểu. Không tăng từ hai lên ba câu sửa, không tăng mẫu số, không trừ mốc hoặc tự đưa về bước nền.
- Đủ các mốc của bước thì qua bước ngay. Không có quota nhanh/tiêu chuẩn khác nhau hoặc điều kiện chuỗi đúng ẩn.
- Đi nhanh nhờ log/câu thử điền trước các mốc, hoặc skip phần học nền theo đúng quan hệ. Chuẩn năng lực của những mốc còn học không đổi.
- Tiến độ là **mốc đã hoàn thành / tổng mốc**, không phải tổng câu đã làm. Số lần thử thực tế có thể tăng nếu còn sai.
- Checkpoint xác nhận trộn/tốc độ dùng một bộ với kích thước và tiêu chí cố định; bộ chưa đạt không xóa mốc học đã đạt.

## 2. Phạm vi nội dung và thuộc tính đề

P2 hiện tại:

- 25% và 75%: N từ 20 đến 400, chia hết 4.
- 20%: N từ 20 đến 400, chia hết 5.
- Kết quả nguyên. 25% của 163 hay 294 không thuộc miền này; thay bằng 164 hay 296 nếu cần.

Cách làm tham chiếu: 25% chia đôi hai lần/chia 4; 75% lấy một phần tư rồi nhân ba hoặc lấy N trừ một phần tư; 20% số tận cùng 0 lấy N/10 rồi nhân hai; 20% số tận cùng 5 có thể nhân hai rồi chia 10 hoặc chia 5. Chấp nhận mọi cách đúng, không bắt nhập trung gian hoặc đổi chiến thuật.

**H(N):** tổng số vị trí chuyển phần dư 1 sang chữ số kế tiếp khi chia đôi N, rồi chia đôi N/2 theo chữ số từ trái sang phải. Không tính phần dư ở vị trí cuối. Ví dụ 48→24→12 có H=0; 28→14→7 có H=1; 132→66→33 có H=2; 236→118→59 có H=3; 396→198→99 có H=4.

**M(q), q=N/4:** có nhớ từ hàng đơn vị sang hàng chục khi nhân q với ba. M=1 khi q≥10 và chữ số đơn vị q≥4, còn lại M=0. Ví dụ 16×3 có nhớ; 43×3 không nhớ từ đơn vị dù kết quả có hàng trăm. Thuộc tính chỉ mô tả cấu trúc đề, không khẳng định người chơi dùng chiến thuật đó hoặc đã xếp hạng độ khó thực nghiệm.

## 3. Đường học và chọn điểm bắt đầu

Ba nhánh học mặc định theo thứ tự 25% → 75% → 20%, trừ khi hướng luyện đã xác định ưu tiên khác. Mỗi nhánh chọn điểm vào một lần trước lúc bắt đầu nhánh. Các nhánh chưa tới có thể ghi “điểm bắt đầu sẽ xác định khi vào phần này”; không hứa tổng số câu cố định từ trước.

| Nhánh | Bước nền | Bước nâng cao | Nếu chọn nền | Nếu chọn nâng cao |
|---|---|---|---|---|
| 25% | S1: số chia hết 20 | S2: số còn lại chia hết 4 | S1 → S2 | S2, skip học S1 |
| 75% | S3: số chia hết 20 | S4: số còn lại chia hết 4 | S3 → S4 | S4, skip học S3 |
| 20% | S5: số tận cùng 0 | S6: số tận cùng 5 | S5 → S6 | S6, skip học S5 |

Skip chỉ là bỏ phần học nền, không tạo mốc nền giả. Phần thuận tính vẫn có mặt trong S7. Không suy chéo từ 25% sang 75%/20%, hoặc từ một câu có N lớn sang mọi kỹ năng khác.

### 3.1. Ưu tiên log trước khi hỏi

Dùng nguồn và tiêu chí hợp lệ ở phần 5:

1. Điền các mốc đã có bằng chứng đúng độc lập tương ứng. Bước đủ mốc thì hoàn thành trước khi bắt đầu.
2. Nền có bằng chứng cụ thể chưa làm được, chưa có đúng mới ở đúng mốc để thay thế: chọn nền, giữ các mốc khác đã có.
3. Không có bằng chứng nền chưa làm được, có ít nhất một đúng độc lập ở bước nâng cao: chọn nâng cao và skip học nền theo đúng cặp.
4. Nếu bước nền đã đủ mốc, vào nâng cao. Nếu thiếu căn cứ chọn đường, dùng hai câu thử dưới đây.

Một lỗi nâng cao như bỏ 20% của 395 không tự khẳng định S5 yếu. Khi chưa có bằng chứng đúng nâng cao hoặc lỗi nền cụ thể, vẫn dùng cặp dễ S6, không đổi sang hỏi ngay nhóm khó chỉ để sửa lỗi cũ. Mốc của 395 còn thiếu cho tới khi được hoàn thành bằng đề mới cùng kiểu; không tạo nợ hai/ba đúng.

### 3.2. Hai câu thử dễ cố định

| Nhánh | Cặp câu thử mẫu, theo thứ tự | Mốc được điền nếu đúng |
|---|---|---|
| 25% | **25% của 48 = 12; 25% của 28 = 7** | S2.1; S2.2 |
| 75% | **75% của 48 = 36; 75% của 28 = 21** | S4.1; S4.2 |
| 20% | **20% của 35 = 7; 20% của 75 = 15** | S6.1; S6.2 |

Đây là cặp khởi đầu thuận tính theo cấu trúc, chưa phải hai đề dễ nhất đã được dữ liệu xếp hạng. Khóa cặp trước khi hỏi, lọc trùng/lộ đáp án. S2/S4 thay câu H=0 bằng đề H=0 tương đương; thay H=1 bằng H=1 tương đương. S6 thay 35 bằng số hai chữ số có đáp án một chữ số, thay 75 bằng số hai chữ số có đáp án hai chữ số. Luôn giữ thuộc tính mốc và độ phủ được công bố.

| Kết quả đủ hai câu hợp lệ | Quyết định |
|---|---|
| Cả hai không tự làm đúng | **Bắt đầu từ nền**, hoàn thành các mốc nền còn thiếu rồi lên nâng cao |
| Tự làm đúng ít nhất một | **Bắt đầu nâng cao**, skip phần học nền |

Không tự làm đúng gồm sai lần đầu, chủ động bỏ hoặc mở hỗ trợ trước trả lời. Chậm vẫn được tính đúng ở chặng độ đúng. Ngắt phiên/hết giờ chưa rõ nguyên nhân chưa là fail; tiếp tục đủ hai câu hợp lệ. Sai câu đầu thì phản hồi ngay nhưng không chen một câu nền giữa cặp hoặc tăng độ khó câu thứ hai.

Sau cặp mới công bố đường. Câu thử đúng điền mốc tương ứng, hai đúng thường là 2/4 hoặc 2/6; một đúng là 1/4 hoặc 1/6. Hai câu fail chỉ để lại mốc thiếu. Khi đã chốt đường, lỗi về sau không tự chạy lại cặp thử hoặc thay điểm vào.

## 4. Các mốc cố định S1–S6

Các bảng dưới là blueprint bắt buộc, ví dụ có đáp án dành cho review. Khi luyện thật dùng đề chưa lộ đáp án. Một quan sát chỉ điền một mốc trực tiếp; hai đề cùng mốc không được cộng thành hai mốc. Không thêm mốc sau khi đã công bố bước.

| Bước | Số mốc | Ý nghĩa |
|---|---:|---|
| S1 | **4** | Hai họ 25% thuận tính, mỗi họ có N hai và ba chữ số |
| S2 | **4** | H=0; H=1; H=2; H≥3 |
| S3 | **4** | Hai họ 75% thuận tính, mỗi họ có kết quả dưới 100 và từ 100 |
| S4 | **6** | Sáu kết hợp H/M từ thuận tới nhiều thao tác |
| S5 | **6** | Một chữ số/không nhớ/có nhớ, mỗi vùng hai biến thể |
| S6 | **6** | Hai chữ số và hai vùng ba chữ số, mỗi vùng hai biến thể |

### 4.1. S1 — 25% thuận tính

Tất cả N chia hết 20; q=N/4.

| Mốc | Điều kiện | Ví dụ |
|---|---|---|
| S1.1 | q tận cùng 0, N hai chữ số | 25% của 80 = 20 |
| S1.2 | q tận cùng 0, N ba chữ số | 25% của 160 = 40 |
| S1.3 | q tận cùng 5, N hai chữ số | 25% của 60 = 15 |
| S1.4 | q tận cùng 5, N ba chữ số | 25% của 180 = 45 |

Tự làm đúng đề mới của từng mốc thì đủ 4/4, sang S2. Sai chỉ học tiếp mốc đó.

### 4.2. S2 — 25% với các số còn lại

N chia hết 4, không chia hết 20.

| Mốc | Điều kiện | Ví dụ |
|---|---|---|
| S2.1 | H=0; N hai chữ số | 25% của 48 = 12 |
| S2.2 | H=1 | 25% của 28 = 7 |
| S2.3 | H=2 | 25% của 132 = 33 |
| S2.4 | H≥3; N ba chữ số | 25% của 236 = 59 |

Điều kiện N ở các mốc đảm bảo có cả hai/ba chữ số, không thêm một mốc “thiếu N lớn” về sau. Log 25% của 28 đúng chỉ điền S2.2, đồng thời có thể là căn cứ skip học S1; không điền thêm các mốc S1 bằng suy luận.

### 4.3. S3 — 75% thuận tính

Tất cả N chia hết 20; q=N/4. Tự làm cả câu, không cho sẵn kết quả một phần tư.

| Mốc | Điều kiện | Ví dụ |
|---|---|---|
| S3.1 | q tận cùng 0; kết quả 75% dưới 100 | 75% của 80 = 60 |
| S3.2 | q tận cùng 0; kết quả từ 100 | 75% của 240 = 180 |
| S3.3 | q tận cùng 5; kết quả dưới 100 | 75% của 100 = 75 |
| S3.4 | q tận cùng 5; kết quả từ 100 | 75% của 300 = 225 |

Cả hai câu S4 thử đều fail thì hoàn thành đủ các mốc S3 còn thiếu, không rời S3 sớm sau hai đúng ở một họ. Đủ 4/4 mới lên S4.

### 4.4. S4 — 75% với các số còn lại

N chia hết 4, không chia hết 20; M=M(N/4).

| Mốc | Điều kiện | Ví dụ |
|---|---|---|
| S4.1 | H=0, M=0; kết quả dưới 100 | 75% của 48 = 36 |
| S4.2 | H=1, M=0 | 75% của 28 = 21 |
| S4.3 | H=2, M=0 | 75% của 132 = 99 |
| S4.4 | H≥3, M=0; kết quả từ 100 | 75% của 332 = 249 |
| S4.5 | H≤1, M=1 | 75% của 64 = 48 |
| S4.6 | H≥2, M=1 | 75% của 236 = 177 |

Blueprint có kết quả hai/ba chữ số từ đầu. Nếu quay từ S3 lên S4 vẫn sai, hướng dẫn tại đúng mốc S4, thử đề mới cùng mốc; không tự quay S3 hoặc tăng thành ba đúng sửa.

### 4.5. S5 — 20% trên số tận cùng 0

Tất cả N chia hết 10; t=N/10.

| Mốc | Điều kiện | Ví dụ |
|---|---|---|
| S5.1 | N hai chữ số; kết quả một chữ số | 20% của 40 = 8 |
| S5.2 | N hai chữ số; kết quả hai chữ số | 20% của 80 = 16 |
| S5.3 | N ba chữ số hàng trăm 1; chữ số đơn vị t từ 0–4 | 20% của 120 = 24 |
| S5.4 | N ba chữ số hàng trăm 2–4; chữ số đơn vị t từ 0–4; vẫn giữ N≤400 | 20% của 240 = 48 |
| S5.5 | N ba chữ số; chữ số đơn vị t là 5 | 20% của 150 = 30 |
| S5.6 | N ba chữ số; chữ số đơn vị t từ 6–9 | 20% của 280 = 56 |

Các mốc đại diện vùng không nhớ/có nhớ; không khẳng định đã kiểm tra từng N trong miền. Cặp S6 thử đều fail thì học đủ các mốc S5 còn thiếu; đủ 6/6 mới lên S6. Log chỉ có 20% của 70 đúng điền S5.2, không đủ tự skip toàn S5.

### 4.6. S6 — 20% trên số tận cùng 5

Tất cả N tận cùng 5.

| Mốc | Điều kiện | Ví dụ |
|---|---|---|
| S6.1 | N hai chữ số; kết quả một chữ số | 20% của 35 = 7 |
| S6.2 | N hai chữ số; kết quả hai chữ số | 20% của 75 = 15 |
| S6.3 | N ba chữ số; hàng chục 0–4; hàng trăm 1 | 20% của 135 = 27 |
| S6.4 | N ba chữ số; hàng chục 0–4; hàng trăm 2–3 | 20% của 235 = 47 |
| S6.5 | N ba chữ số; hàng chục 5–9; hàng trăm 1 | 20% của 175 = 35 |
| S6.6 | N ba chữ số; hàng chục 5–9; hàng trăm 2–3 | 20% của 275 = 55 |

Toàn bộ blueprint S6 có vùng hàng trăm 1 và vùng hàng trăm 2–3; một mốc riêng không nhất thiết phủ hai hàng trăm. Không tăng thêm câu để vá độ phủ sau khi đã đủ 6/6. Log bỏ 395 để S6.6 còn thiếu; tự làm đúng 275 mới hoàn thành mốc đó mà không cần thêm một/hai câu trả nợ.

**Ví dụ điều phối S6:** 35 sai, 75 sai → chốt S5→S6. Học các mốc S5 còn thiếu, đủ 6/6 → S6. Ở S6 nếu 175 sai thì hướng dẫn và cho ví dụ mới cùng S6.5 như 155; đúng thì hoàn thành S6.5, giữ các mốc khác. Không tự quay S5.

### 4.7. Nội dung hướng dẫn đã review

Các thẻ dưới đây là cách hướng dẫn trong bước hiện có, không thêm mốc hoặc câu kiểm tra bắt buộc. Cho người đã có bằng chứng vào luyện theo rule ở phần 3; chỉ mở thẻ khi cần học nền, gặp lỗi hoặc chủ động xem cách làm. Ví dụ đã được giải thích không dùng lại làm câu đúng độc lập của chính lượt đó.

| Bước | Hướng dẫn mẫu | Điều người chơi cần tự làm trên câu mới |
|---|---|---|
| S1 | 25% là một phần tư. Với 200: chia đôi được 100, chia đôi lần nữa được 50. Cả hai lần đều chia cho 2. | Tự thực hiện đủ hai lần chia, không dừng ở kết quả một nửa. |
| S2 | Với 132: một nửa là 66, một nửa của 66 là 33. Nếu vướng 132÷2, có thể tách 120 và 12 để thấy 60+6. | Giữ kết quả lần chia đầu để chia tiếp, kể cả khi cần chuyển phần dư. |
| S3 | 75% là ba phần tư. Với 240: một phần tư là 60; ba phần như vậy là 180. | Tự tính cả một phần tư lẫn ba phần, không được cho sẵn số trung gian. |
| S4 | Với 256: chia đôi 128, chia đôi 64, rồi 64×3=192. Có thể tính 60×3+4×3=180+12 khi cần. Cách 256−64 cũng hợp lệ. | Tự phối hợp chia và ghép kết quả khi phép thành phần khó hơn; không ép dùng một chiến thuật duy nhất. |
| S5 | 20% bằng hai lần 10%. Với 120: 10% là 12, gấp đôi là 24. Với 180: lấy 18 rồi gấp đôi thành 36. | Tự lấy một phần mười và gấp đôi; gồm cả các số tròn trăm. |
| S6 | Với 135, có thể gấp đôi trước thành 270 rồi chia 10 được 27. Cách này vẫn tính hai phần mười và tránh phải giữ số thập phân 13,5. | Tự áp dụng cho số tận cùng 5, giữ đúng thứ tự các phép biến đổi đã chọn. |

**Sửa phạm vi nội dung, không sửa ngưỡng:** S5.3 bổ sung 20% của 100=20; S5.4 bổ sung 20% của 200=40, 300=60 và 400=80. Trước sửa, bốn câu này không khớp mốc nào dù nằm trong miền P2. Sau sửa, số mốc vẫn là 4/4/4/6/6/6; giữ nguyên cặp thử, S7, S8, benchmark và cách ghi tiến độ.

**Kho câu nhỏ:** S1.1 và S1.3 có hai đề mỗi mốc; S4.4 cũng chỉ có hai đề (332 và 372). Ưu tiên giữ các đề hiếm cho phần tự làm; thẻ hướng dẫn mẫu ở đây dùng các vùng có nhiều đề hơn. Nếu người chơi đã dùng hết đề hợp lệ, tiếp tục áp rule câu lặp/ôn ở phần 6, không tự tạo đề mới hoặc pass giả. Đây là giới hạn nội dung còn tồn tại, không được che bằng việc gọi hai câu cùng đề là hai bằng chứng.

## 5. Bằng chứng log, câu hợp lệ và tín chỉ

Dùng [spec chọn hai hướng luyện](sprint-practice-direction-spec-2026-10-21.md) làm đầu vào. Bản này không đổi cách chọn ưu tiên hay benchmark toàn ván.

- Bảy ngày; tối đa năm lượt Nước Rút hợp lệ gần nhất. Bổ sung tối đa năm lượt có dạng tương đương gần nhất mỗi chế độ nếu cần. Không loại hàng loạt dữ liệu chỉ vì một ván test; dùng xác nhận test/dấu hiệu dữ liệu đáng tin cậy.
- Chỉ nối danh tính đã xác minh. Khử trùng telemetry, kết quả server và tổng hợp của cùng câu.
- Phải xác định được tỷ lệ/N và miền tương đương bằng đề hoặc contract chắc chắn. Nhãn P2 chung chưa đủ điền mốc hoặc suy lỗi nền.
- Đúng độc lập = tự làm đúng ngay lần đầu, không gợi ý/đáp án/trung gian của chính đề trước trả lời. Không biết hỗ trợ hay không thì chưa tự ghi đúng độc lập.
- Lúc khởi tạo, xét quan sát hợp lệ mới nhất của từng mốc trong tập log đã lấy. Nếu mới nhất là sai/bỏ/cần gợi ý, mốc còn thiếu; không lấy đúng cũ che sai mới. Đúng mới cùng mốc hoàn thành được mốc, không đòi hai/ba lần sửa.
- Một câu chỉ điền một mốc trực tiếp. Một câu nâng cao có thể vừa điền mốc vừa mở skip nền đúng cặp, nhưng skip không tạo mốc nền giả.
- Nếu log đã đủ toàn mốc một bước thì có thể ghi hoàn thành trước khi học. Nếu log trộn hoàn chỉnh đã đủ checkpoint S7/S8 cùng luật/nội dung/timing tương thích thì dùng checkpoint đó, không bắt gom đủ nhãn S1–S6.
- Log 20% của 70 đúng không chứng minh S6; lỗi P2 không biết đề không tự biến thành lỗi S1/S3/S5.

Sau khi công bố đường, mốc/tín chỉ đã ghi được giữ qua nghỉ; không hết hạn tự động vì bảy ngày trôi qua hoặc vì game thật có lỗi mới. Quan sát mới dùng cho ôn/xác nhận/mục tiêu tiếp theo, không sửa lịch sử tiến độ. Đổi bậc/phạm vi/nội dung phải công bố path version mới.

## 6. Sai, hỗ trợ, chọn câu mới và cách đếm

Tất cả S1–S6 dùng một rule:

**Sai ở mốc nào → phản hồi/hướng dẫn tại đó → đề mới cùng mốc → tự làm đúng thì hoàn thành mốc.**

Không đổi điểm vào, không trở lại nền bắt buộc, không đặt lại mốc khác. Người chơi được chủ động mở hướng dẫn nền/nghỉ. Có thể tách thao tác để dạy; câu nhập trung gian không được tính thay bằng chứng tự làm cả câu.

Khóa đề = tỷ lệ + N + bài toán thực tế. Đổi cách viết không tạo đề mới. Không dùng câu vừa xem đáp án/sửa cùng đề làm bằng chứng mới trong lượt. Nếu không còn đề mới phù hợp, giữ mốc chưa xong và cho học/nghỉ theo spec chung; không tạo pass giả. Đề gặp lại ở lượt ôn sau ít nhất 24 giờ chỉ cập nhật bằng chứng của đề, không nhân thành nhiều ví dụ độc lập.

Mọi câu mới cần trả lời đều tính vào số câu trình bày: câu thử, sai, bỏ, câu có hỗ trợ và câu xác nhận. Lời giải không yêu cầu trả lời thêm không tự thêm câu. Sửa cùng đề là một lần thử lại, lưu riêng, không phải đề độc lập mới. Một câu có nhiều tác dụng vẫn tính một lần.

Ví dụ đi nền S3 không có tín chỉ: hai câu S4 thử fail + bốn câu S3 đúng + sáu câu S4 mới đúng = **12 câu trình bày cho nhánh 75%** nếu không thêm lỗi/hỏi phụ. Ví dụ đi nền S5 không có tín chỉ: hai câu S6 thử fail + sáu câu S5 đúng + sáu câu S6 mới đúng = **14 câu cho nhánh 20%**. Đây là ví dụ điều kiện, không quota đảm bảo hoàn thành khi còn sai.

## 7. S7 — xác nhận tự làm khi trộn tỷ lệ

### 7.1. Bộ cố định 12 câu

Sau các nhánh học còn thiếu, dùng một bộ mới trộn cả ba tỷ lệ; không nhãn chiến thuật. Không còn cơ chế “11/12 rồi sửa hai/ba câu” hoặc ghép tín chỉ rải rác để bù vị trí.

| Vị trí | Cấu trúc đại diện | Ví dụ |
|---|---|---|
| 25-1 | N chia hết 20, thuận tính | 25% của 80 = 20 |
| 25-2 | N không chia hết 20, H≤1 | 25% của 164 = 41 |
| 25-3 | N không chia hết 20, H=2 | 25% của 132 = 33 |
| 25-4 | N không chia hết 20, H≥3 | 25% của 236 = 59 |
| 75-1 | N chia hết 20, thuận tính | 75% của 180 = 135 |
| 75-2 | N không chia hết 20, H≤1, M=0 | 75% của 124 = 93 |
| 75-3 | N không chia hết 20, H≥2, M=0 | 75% của 332 = 249 |
| 75-4 | N không chia hết 20, H≥2, M=1 | 75% của 396 = 297 |
| 20-1 | N tận cùng 0, N≥100, thuận tính | 20% của 240 = 48 |
| 20-2 | N tận cùng 5, hai chữ số | 20% của 35 = 7 |
| 20-3 | N tận cùng 5, ba chữ số, hàng chục 0–4 | 20% của 135 = 27 |
| 20-4 | N tận cùng 5, ba chữ số, hàng chục 5–9 | 20% của 175 = 35 |

Chốt cả bộ trước khi bắt đầu; thay đề đã dùng/lộ bằng đề tương đương. Bốn câu mỗi tỷ lệ; không ba câu liên tiếp cùng tỷ lệ; không cho 25% của N ngay trước 75% cùng N. Số minh họa có thể đã dùng ở bài học nên khi luyện thật phải sinh đề khác đúng cấu trúc.

### 7.2. Điều kiện hoàn thành duy nhất

**Hoàn tất một bộ đúng blueprint và đạt ít nhất 11/12 tự làm đúng.**

Sai/bỏ/cần hỗ trợ trước trả lời đều là vị trí chưa tự làm đúng trong bộ. Ngắt phiên chưa rõ nguyên nhân thì tạm dừng/tiếp tục bộ, không tự ghi sai. Giữ điểm thật; không thay câu sai bằng câu sửa để báo 12/12.

- 11/12 hoặc 12/12: hoàn thành S7, có thể xem lại lỗi nhưng không bắt sửa thêm để pass.
- ≤10/12: S7 chưa hoàn thành. Giữ toàn bộ mốc S1–S6; hướng dẫn phần sai rồi khi sẵn sàng làm bộ mới 12 câu cùng blueprint/ngưỡng. Không tự lùi S1–S6, không tăng số câu bộ, không ghép câu đúng từ nhiều bộ.

11/12 cho phép một vị trí chưa đúng, kể cả vị trí nền. Đây là mức chấp nhận lỗi công khai của checkpoint, không tuyên bố mọi biến thể đều được xác nhận đúng 100%. Nếu muốn siết ngưỡng sau pilot thì đổi version cho lượt path mới; không giấu thêm điều kiện “mọi vị trí đều phải đúng” sau mốc 11/12.

Log chỉ skip S7 khi có **một bộ đầy đủ được xác định trước/ghi đủ thứ tự**, đúng blueprint/ngữ cảnh trộn, nguồn hợp lệ và đạt ngưỡng trong cửa sổ hiện tại; dùng bộ hợp lệ gần nhất, không tìm bộ cũ đẹp hơn hoặc ghép các câu rải rác. Log game ngẫu nhiên không tự coi là bộ này nếu cơ cấu không khớp. Câu bài có nhãn “luyện 25%” không thành tín chỉ trộn.

## 8. S8 — mục tiêu tốc độ nếu cần

### 8.1. Benchmark và giới hạn dữ liệu

Giữ B/T của cơ chế chọn hướng: B là trung vị giữa các hồ sơ của thời gian đúng trung bình của dạng trong mẫu người thật sự vượt cùng bậc/nội dung/luật. Cửa sổ 30 ngày; tối đa hai ván đạt dẫn tới vượt bậc/hồ sơ; loại test đã xác minh và người đang đánh giá; timing xác minh, không gián đoạn. Ngưỡng mẫu quy ước: ≥20 hồ sơ/40 câu đủ dùng, ≥5/10 tạm thời, dưới đó chưa dùng cổng giây.

[Snapshot benchmark đã lưu](percentage-practice-benchmark-check-2026-10-21.json): 21/10/2026 12:45:19 +07, sự kiện server nhận cuối 12:45:18. P2 bậc 4 có 18 ván, 9 hồ sơ, 36 câu đúng; B=3,3375 giây/câu, **tạm thời**. Tách riêng 25/75/20 chỉ một hồ sơ mỗi tỷ lệ nên chưa đủ benchmark riêng. Đây không phải truy vấn mới.

Nếu mục tiêu là về B, làm tròn lên 0,01 giây: **T=3,34 giây/câu**. Không áp cho mọi bậc hoặc S1–S6. Cơ cấu blueprint khác đề game ngẫu nhiên; benchmark chưa được hiệu chỉnh riêng cho bộ này, nên chỉ là tham chiếu luyện tạm thời khi timing tương thích, không bảo đảm đủ ngân sách qua bậc.

Định nghĩa bắt đầu/kết thúc câu, cách nhập và bối cảnh thiết bị/gián đoạn phải tương thích hoặc đã hiệu chỉnh được xác minh. Không đủ thì vẫn luyện/đo xu hướng, ghi chưa xác nhận cổng giây. Không suy giây Nước Rút từ chế độ khác chưa hiệu chỉnh.

### 8.2. Một mốc tốc độ = một bộ cố định

Dùng blueprint 12 câu S7. Đạt một mốc T_i khi:

1. Một bộ hoàn chỉnh đúng cơ cấu có ít nhất 11/12 tự làm đúng.
2. Có timing hợp lệ cho mọi vị trí và cho tất cả câu đúng, ít nhất 11 timing đúng; mean **tất cả câu đúng của chính bộ** ≤ T_i. Không loại câu đúng chậm để kéo mean.
3. Cả bộ có chất lượng timing tương thích. Bộ gián đoạn/timing thiếu chưa dùng để xác nhận tốc độ, không tự gán thành toán sai.

Giữ thời gian/phạt câu sai để quan sát chuyển giao. Mean đúng chỉ là thước đo luyện của bộ, không phải toàn bộ chi phí ván. Câu sửa/câu hỗ trợ không cộng vào mean bộ chính.

Đạt thì hoàn thành mốc; chưa đạt thì giữ checkpoint đó, phản hồi và học thêm rồi thử bộ mới khi sẵn sàng. Không tăng quota, không mở nợ sửa, không xóa mốc dễ hơn đã đạt. Bộ S7 mới vừa làm đủ timing có thể dùng xét S8 ngay, không bắt một bài đầu vào khác. Log hoàn chỉnh cùng blueprint/timing đủ điều kiện cũng có thể dùng; không ghép tám câu cũ với bốn câu mới.

### 8.3. Các mốc thời gian khóa trước khi bắt đầu

Nếu người chơi đã đạt T cuối bằng một bộ hợp lệ thì hoàn thành ngay. Nếu chưa đạt, dùng M là mean đúng của bộ tương thích gần nhất, không chọn bộ nhanh nhất; nếu thiếu M thì bộ luyện/xác nhận đầu tiên vừa cung cấp M vừa có thể hoàn thành T cuối.

Với M>T, công bố tối đa ba mốc:

**T_i = ceil đến 0,01 giây của [T + (M−T) × (1−i/3)], i=1,2,3.**

Ví dụ M=6,00; T=3,34 → 5,12 → 4,23 → 3,34. Khóa các mốc ngay sau khi có M, không tính lại sau mỗi lỗi hoặc bộ chậm hơn. Một bộ đạt mốc cao hơn trên cùng blueprint thì hoàn thành luôn các mốc dễ hơn. M≤T thì xét thẳng mốc cuối. Không có số bộ tối đa đảm bảo đạt tốc độ.

## 9. Tiến độ và trạng thái người chơi nhìn thấy

Trước cặp thử: “Thử 2 câu. Làm được ít nhất 1 câu thì bắt đầu phần nâng cao; chưa làm được cả 2 thì học từ phần nền.”

Sau khi chốt: hiển thị đường của nhánh và mốc cố định. Ví dụ:

- “25%: bỏ phần thuận tính → luyện số còn lại: 1/4 kiểu câu.”
- “20%: phần nền 0/6 → số tận cùng 5 → bài trộn.”
- “Mốc này chưa xong. Xem cách làm rồi thử câu tương tự.”
- “Bài trộn: cần ít nhất 11/12 đúng; lần này 10/12. Các bước đã hoàn thành được giữ.”

Không hiển thị một phần trăm mastery hoặc xác suất qua bậc suy từ mốc. Bài trộn là checkpoint riêng; số câu đang làm trong bộ chỉ là tiến độ làm bài, không trừ tiến độ học trước đó. Không dùng số lần thử làm mẫu số mốc. Không hứa toàn path chỉ cần 27/36 câu khi còn chưa chọn điểm vào hoặc có thể tiếp tục sai.

## 10. Hợp đồng thực thi và nghiệm thu

Mỗi nhánh: **khởi tạo bằng chứng → chọn điểm vào bằng log hoặc cặp thử → chốt đường → luyện mốc thiếu → bước tiếp theo → checkpoint trộn/tốc độ → hoàn thành**.

Sau mỗi tương tác: xác minh quan sát → ghi kết quả thật/hỗ trợ → cập nhật mốc hoặc điểm bộ → đủ thì chuyển, thiếu thì giữ mốc/checkpoint. Không tính lại điểm vào hoặc nợ sửa.

Lưu: user/nhánh/path/mục tiêu version; nguồn và loại test; tỷ lệ/N/H/M; cặp thử đã khóa; thời điểm chốt đường; mốc ban đầu/hoàn thành và bằng chứng; kết quả lần đầu/hỗ trợ/lặp đề; checkpoint bộ và blueprint/điểm/timing thật; benchmark B thô/T thực thi đã khóa; pause/resume. Sổ sự kiện giữ cả sai, không chỉnh log để làm đẹp progress. Không cần cửa sổ 24/36 làm điều kiện pass, bộ đếm sửa hai/ba hoặc vòng sửa sáu câu.

Ca nghiệm thu:

1. S2/S4/S6: hai câu thử fail → S1/S3/S5 tương ứng; một hoặc hai đúng → bước nâng cao. Câu đầu fail không chen nền.
2. Log 25% của 28 đúng đủ căn cứ vào S2/skip học S1, điền S2.2; không điền mốc nền giả. Log 20% của 70 chỉ điền S5.2.
3. Log bỏ 395 không tự chốt S5 hoặc buộc ba đúng sửa tại S6; cặp thử S6 vẫn 35/75 khi chưa đủ quyết định khác.
4. S6 thử hai đúng → vào S6 ở 2/6; thêm đúng các mốc 3–6 là hoàn thành, không bắt chín đúng.
5. S6 hai fail → hoàn thành sáu mốc S5 còn thiếu rồi lên S6. S6 lại sai không tự quay S5.
6. Mỗi mốc đúng một đề mới độc lập là xong; cùng đề/cùng mốc không đếm trùng. Sai/hỗ trợ không tăng tổng mốc, không xóa mốc khác.
7. S7 11/12 → pass ngay theo ngưỡng công khai, không bắt sửa thêm hai câu; 10/12 → chưa pass, thử bộ mới sau học, giữ S1–S6.
8. S8 chỉ đạt nếu cùng bộ đạt độ đúng và mean mọi câu đúng ≤ T; không loại câu chậm, không cộng câu sửa để kéo mean. Đạt mốc cao hơn ghi luôn mốc dễ hơn.
9. Pause/resume giữ nguyên đường/mốc; log hết bảy ngày không tự xóa progress. Đổi mục tiêu/phạm vi cần version được công bố.
10. Thiếu đề hoặc timing chưa tương thích thì giữ chưa xác nhận, không tạo pass giả. Hoàn thành path vẫn cần quan sát trong game thật.

Rule được chốt về sản phẩm để triển khai sau. Chưa có dữ liệu chứng minh một đúng/mốc, hai câu chọn điểm vào hay 11/12 là ngưỡng tối ưu. Đo số lần thử/mốc, chọn sai điểm vào, bỏ luyện, hiểu progress, xác nhận sau nghỉ và chuyển giao Nước Rút; thay đổi rule bằng version cho lượt mới.
