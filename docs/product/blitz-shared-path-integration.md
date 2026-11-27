# Cháy Não: độ phủ thư viện, điểm vào dùng chung và đích theo chế độ

**Cập nhật sau yêu cầu xử lý toàn bộ khoảng thiếu:** đã bổ sung local đủ65 path/119 chặng/270 kiểu và mốc Cháy Não; xem [spec nội dung65 dạng](blitz-library-content.md), [báo cáo kiểm thử](../../outputs/blitz-complete-library-2026-10-23/README.md). Phần kiểm kê29/65 và S2 chặn bên dưới giữ để truy vết mốc trước triển khai; chưa deploy/visual QA bản mới.

Ngày23/10/2026. Chủ sở hữu chi tiết nối Cháy Não vào thư viện chung. **Cập nhật sau xác nhận hai màn hình: Huy đã yêu cầu triển khai; phần nối đã có code local cho28 dạng có speed goal, chưa push/deploy/visual QA.** [Trạng thái triển khai và kiểm thử](../../outputs/blitz-speed-goals-2026-10-23/README.md), [ủy quyền mới](../decisions/2026-10-23-blitz-speed-goals-implementation.md). Các đoạn “chưa code” bên dưới mô tả mốc đối chiếu trước yêu cầu mới; audit36 mã thiếu vẫn đúng. Huy yêu cầu kiểm tra đầy đủ thư viện, nêu hướng lấy điểm vào cao nhất giữa các chế độ, đồng thời đặt vấn đề mục tiêu tốc độ phải có ý nghĩa với người chỉ muốn cải thiện Cháy Não.

Không mở lại bộ chọn đã trao đổi trong [cơ chế nhu cầu](blitz-balanced-selection-proposal.md). Không đổi benchmark/pass Nước Rút hoặc luyện tự do. Những phần đề xuất dưới đây không tự trở thành policy production.

## 1. Kết quả kiểm tra thư viện

Đối chiếu game/main a681f7c và staging a0d2db2, đọc nguồn cố định bằng git show; không đọc thay đổi UI đang làm dở của chat khác. [Báo cáo có thể chạy lại](../../outputs/blitz-library-audit-2026-10-23/README.md), [script](../../outputs/blitz-library-audit-2026-10-23/audit.cjs), [kết quả từng dạng](../../outputs/blitz-library-audit-2026-10-23/audit.json).

- Danh mục SKILLS mà bộ sinh Cháy Não sử dụng có65 mã. Đây là nội dung tiềm năng của engine, không phải65 dạng đều xuất hiện trong một ván60 giây hoặc tỷ lệ người chơi gặp chúng.
- Thư viện luyện có29/65 mã,49 chặng học/trộn,146 kiểu. Cả29 có blueprint8 câu;27 có78 cấu hình tốc độ **Nước Rút**, chưa có cấu hình tốc độ Cháy Não.
- Kiểm tra20.000 câu sinh với seed cố định cho từng mã đã có, tổng580.000 câu: không phát hiện câu ngoài miền luyện sau chuẩn hóa các biểu diễn tương đương. Mọi kiểu nội dung đều được gắn chặng; blueprint không tham chiếu kiểu không tồn tại. Đây là kiểm tra sinh mẫu cộng đối chiếu điều kiện miền, không phải chứng minh vét cạn mọi chuỗi ngẫu nhiên hoặc hiệu quả học.
-36 mã chưa có path/nội dung luyện đích tương ứng. Không thay chúng bằng dạng dễ hơn rồi gọi là đã phủ.

| Nhóm | Mã game | Có trong thư viện | Mã chưa có path |
| --- | ---: | ---: | --- |
| Cộng/trừ |17|11|C9a, C10, C11, C12, C13, C14|
| Nhân |13|7|M7, M8, M9, M10, M11, M12|
| Chia/số dư |8|2|D3, D4, D4a, D5, D6, D7|
| Phần trăm/phân số |7|3|P4, P5, P6, P7|
| Lũy thừa/căn |9|2|S3, S4, S5, S6, S7, S8, S9|
| Biểu thức/tìm ẩn |10|4|X4, X5a, X6, X7, X8, X9|
| Câu ghép hai tầng |1|0|T1|

Ví dụ khoảng thiếu: `Dư của47÷6` cần trả lời5 (D3), khác chia hết trong bảng D1/D2; `?×7=126` cần tìm18 (X4), khác tìm số hạng của X1/X3; `15% của240` (P4) không thuộc miền25/75/20% của P2. Có thể dùng lại phương pháp/nền đã có, nhưng vẫn cần biên soạn bước đích, kiểu, sinh câu và blueprint tương ứng.36 mã không đồng nghĩa36 engine hay36 giao diện mới.

### Ngoại lệ căn bậc hai cần xử lý khi nối

S2 trong game chỉ có√36…√144, bảy đề. Miền luyện đã được Huy mở thêm√169 để có bộ8 đề mới khác nhau. Trong game hiện tại,√169 thuộc **S6**, có d=5, khác S2 d=2,5. Do đó thư viện bao phủ các câu S2, nhưng bộ8 căn hiện có chưa phải bộ cùng phạm vi S2 của Cháy Não. Không lấy d của S2 để gán timing cho√169 rồi chứng nhận toàn bộ là S2 Cháy Não. Khi nối phải chốt một contract nội dung/version phù hợp; chưa tự lặp đề, giảm bộ8 hoặc mở miền gameplay. X1 thiếu benchmark Nước Rút không đồng nghĩa thiếu ngân sách Cháy Não: ngân sách b8 có thể tính từ đúng d; vẫn cần cấu hình xác nhận riêng.

## 2. Điểm vào: một năng lực được ghi nhận xuyên chế độ

**Hướng Huy nêu trong lượt này:** cùng dạng có Nước Rút đề nghị từ bước3, Cháy Não đề nghị từ bước2 thì lấy bước3. Ý định: không bắt học lại năng lực đã chứng minh ở chế độ khác. [Ghi nhận nguyên tắc và phần chưa chốt](../decisions/2026-10-23-practice-cross-mode-entry.md).

**Đề xuất cách diễn giải để triển khai:** dùng chung bằng chứng làm đúng theo `pathVersion + phạm vi nội dung + nhánh + kiểu`, rồi chọn điểm vào xa nhất được bằng chứng đó hỗ trợ. Với cùng đường học tuyến tính, đây là lấy điểm vào cao nhất mà Huy mô tả; không dùng tên chế độ để làm người chơi học lại phần đã đạt. Mỗi mode vẫn có bộ chọn mục tiêu riêng.

Ví dụ cùng path đã chứng minh bước1–2 trong Nước Rút, log Cháy Não ít nên chỉ xác định được bước1: khi luyện Cháy Não vẫn bắt đầu bước3. Nếu bước3 chỉ từng được người chơi tự chọn trong tự luyện nhưng chưa đạt, không có tín chỉ bước1–2 từ lựa chọn đó.

Các trường hợp cần phân biệt, không lấy max của số thứ tự bất kỳ:

1. Cùng mã nhưng nội dung khác độ lớn/kiểu/luật: chỉ chuyển bằng chứng đúng phần giao đã xác minh, không chứng nhận phần ngoài phạm vi.
2. Nhiều nhánh: P2 có25%,75%,20%; tới bước75% không tự chứng minh đã biết20%. Ghép tín chỉ từng kiểu/nhánh, không xóa khoảng thiếu bằng một số bước lớn.
3. Tốc độ: đạt mốc Cháy Não không tự đạt mốc Nước Rút; lưu thành tích theo đích cụ thể. Nếu dùng kết quả luyện khác mode để xác nhận, phải tương thích nội dung, bộ, timing và điều kiện chấm; không chỉ so con số giây.
4. Bằng chứng cũ đối nghịch lỗi mới: đề xuất dùng rule bằng chứng mới nhất theo kiểu đã có để nhận diện phần vướng; không biến “đã từng đến bước cao” thành năng lực vĩnh viễn. Chính sách hồi quy xuyên mode chưa được Huy chốt ở lượt này.
5. Path đang làm: giữ entry/tiến độ/đích đã khóa; không đổi giữa lượt khi xuất hiện dữ liệu mới. Luyện tự do tiếp tục tự chọn bước, không dùng max/log/probe để điều phối người chơi.

Đây chưa là tính năng có trong staging: bộ gợi ý hiện lấy Nước Rút làm nguồn chính, có bổ sung Cháy Não/Zen trong một số ca; chưa có hồ sơ năng lực chung và bộ chọn Cháy Não vận hành theo nguyên tắc mới này.

## 3. Đúng và nhanh là hai loại thành tích khác nhau

Phần học dùng chung path và bằng chứng đúng tương thích. Phần tốc độ khóa theo **mục tiêu người chơi đang luyện**. Người bấm thẻ Cháy Não theo hướng đề xuất sẽ đi tới đích Cháy Não; không tự bị nối thêm mốc Nước Rút khó hơn sau khi đã đạt mục tiêu đã công bố. Không cần thêm màn chọn mục đích vào guided flow đã chốt; nguồn thẻ xác định mục tiêu.

| | Nước Rút | Cháy Não |
| --- | --- | --- |
| Mong muốn |Giảm thời gian hoàn thành/vượt bậc chơi thật|Tăng điểm trong60 giây|
| Thời gian luyện |Benchmark tương thích bậc/nội dung; mean bộ theo rule đã có|Đã chốt từng câu đúng dưới60% thời lượng thanh b8|
| Ý nghĩa |Đạt mốc luyện tham chiếu cho mục tiêu Nước Rút|Tập làm đúng trong vùng thưởng tốc độ từ×1,25|
| Tự mở bậc/xác nhận điểm game thật |Không|Không|

Theo code b8, toàn thanh=`max(3000,round(2600*d))`ms. Dưới60% nhận×1,25, dưới35% nhận×1,5; từ60% trở lên hệ số tốc độ×1. Vì vậy đích60% có lý do trong game nhưng **không phải mức tốc độ cao nhất hoặc chuẩn thành thạo toán phổ quát**. Mốc này là quyết định sản phẩm theo luật hiện hành, không là kết quả hiệu chỉnh thực nghiệm năng lực.

Ví dụ C8 (cộng ba chữ số với hai chữ số có nhớ): d=4, toàn thanh10,4s, đích Cháy Não **dưới6,24s**. Bộ8 câu đúng độc lập, mỗi câu5s, đáp ứng đích thời gian từng câu Cháy Não; cùng bộ có mean5s sẽ chưa đạt mốc tham chiếu Nước Rút bậc4 là3,67s. Ví dụ này minh họa so đích, không tự xác nhận bộ Cháy Não đã được implement.

Cùng một câu C8 và cùng combo5, code tính đáp án đúng7s được104 điểm; đúng5s được131 điểm. Hệ số tốc độ từ×1 lên×1,25; điểm nguyên làm tròn nên không diễn đạt mọi câu luôn tăng đúng25% số điểm hiển thị. Làm nhanh hơn còn để lại thời gian cho câu tiếp theo. Không suy thành tổng điểm cả ván chắc chắn tăng25%, hoặc hứa hoàn thành path bảo đảm phá kỷ lục: chuỗi đề, sai/bỏ, combo và độ khó còn tác động.

### Điều kiện xác nhận tốc độ Cháy Não còn phải cụ thể hóa

Giữ quy ước chung8 câu; mốc từng câu<60% đã chốt. Chưa thể dùng rule mean Nước Rút thay cho mốc từng câu. **Đề xuất mới để Huy xem:** đạt khi ít nhất7/8 câu vừa tự làm đúng vừa có timing hợp lệ dưới mốc của chính câu; không cho câu cực nhanh bù một câu quá chậm. Sai/bỏ hoặc đúng quá mốc đều không tính là câu đạt; một bộ hoàn chỉnh vẫn cần tuân thủ blueprint và quy tắc câu mới. Bộ có timing không hợp lệ cần cách retry/bù đo rõ ràng, không tự gọi là sai toán hoặc cấp chứng nhận từ mẫu còn thiếu. Đây là đề xuất điều kiện bộ, chưa chốt/triển khai; không sửa rule mean Nước Rút.

Các mốc trung gian có thể dùng cùng UI/engine khi đã có cấu hình phù hợp; đích cuối phải khóa theo Cháy Não. Không tự coi các mốc M→T Nước Rút hiện có là các mốc Cháy Não đã sẵn sàng.

## 4. Đề xuất diễn đạt từ phía người chơi

Vấn đề người chơi: muốn nhiều điểm hơn, nhưng một số câu làm sai khiến trừ điểm/mất combo hoặc làm quá lâu tiêu hao60 giây. Chỉ ghi “master C8” hoặc “đạt60%” chưa nói rõ lợi ích.

Ví dụ copy dành cho thẻ/bước C8, **chỉ minh họa sản phẩm, chưa thay UI**:

> **Cộng có nhớ nhanh hơn để tăng điểm Cháy Não.**
>
> Mục tiêu: trả lời đúng trước6,24 giây để vào vùng thưởng tốc độ từ×1,25.
>
> Bạn đã biết cách làm. Bài này tập vào tốc độ.

Dòng cuối chỉ dùng khi đủ bằng chứng đúng; nếu còn phần sai thì ghi rõ học phần còn vướng trước. Nếu nguyên nhân là sai/bỏ, lý do gợi ý ưu tiên số lần sai/bỏ và tác động trừ điểm/reset combo, không gán tốc độ chậm cho câu sai.

Nếu dùng đề xuất bộ7/8 thì hiển thị “7/8 câu đúng trong thời gian mục tiêu”; khi hoàn thành: “Đạt mục tiêu Cháy Não — Cộng có nhớ”, có hành động trở lại Cháy Não. Không gọi thành thạo toàn bộ chế độ từ việc đạt một dạng; không ép người chơi tiếp tục luyện Nước Rút. Mốc×1,5 là hướng tùy chọn sau này, chưa tự thêm vào tuyến bắt buộc.

Sau luyện, đánh giá chuyển giao bằng các ván mới: đúng/bỏ, thời gian từng dạng và điểm cả ván là các số đo khác nhau. Chỉ hoàn thành đúng mục tiêu/phạm vi mới áp cutoff tương ứng; không reset việc theo dõi Nước Rút chỉ vì đạt một mục tiêu tốc độ Cháy Não dễ hơn.

## 5. Thứ tự tiếp tục

1. Đã hoàn thành kiểm kê mã/miền hiện có; giữ danh sách36 mã thiếu công khai, không báo thư viện đã đầy đủ Cháy Não.
2. Gắn bằng chứng/điểm vào dùng chung cho29 dạng đúng phạm vi; xử lý riêng nhiều nhánh và căn bậc hai. Chi tiết mới vẫn Draft.
3. Hoàn thiện hợp đồng bộ tốc độ Cháy Não và cách trình bày lợi ích; giữ benchmark Nước Rút theo mục tiêu riêng.
4. Biên soạn bổ sung các mã thiếu bằng cùng cấu trúc nội dung/engine; không lấy thiếu path làm lý do đổi nhu cầu thành dạng khác. Ưu tiên sản xuất theo nội dung thực sự gặp cần phân tích snapshot mới ở nhiệm vụ dữ liệu riêng; lượt này không suy tần suất từ danh mục65 mã.
5. Sau khi spec được chốt mới đến triển khai/QA đúng môi trường; chưa được hiểu yêu cầu đối chiếu này là lệnh deploy.
