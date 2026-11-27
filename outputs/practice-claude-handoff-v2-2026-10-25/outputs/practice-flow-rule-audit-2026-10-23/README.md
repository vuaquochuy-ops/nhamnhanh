# Đối chiếu bốn ảnh staging với rule, spec và code

Ngày 23/10/2026. Phạm vi: code `bc4405d` trong gói review đã đóng băng, bốn ảnh Huy gửi16:15–16:33 và các nguồn chuyên đề. Chỉ đối chiếu; không sửa ứng dụng, đổi số câu/chuẩn pass, reset dữ liệu hoặc deploy.

## 1. Kết luận chính

**Có lỗi triển khai UI xác định được:** component path gộp các chặng cùng nhánh thành một dòng. Nhân 11 có A→B trong spec và backend nhưng chỉ hiện một dòng. Lỗi này được thêm ở commit UI `bc4405d`. Phần trăm cũng bị gộp6 chặng học thành 3 nhánh trên timeline; không phải phần trăm đang được render đầy đủ mọi chặng còn các dạng khác thiếu toàn bộ path.

**Số câu1–2–3 có nguồn trong spec nội dung21/10:** một câu mới tự làm đúng cho mỗi kiểu; nhiều chặng chỉ có 2–3 kiểu. Vì thế chặng có thể kết thúc sau 2–3 đáp án đúng, hoặc chỉ còn 1–2 kiểu cần làm nếu guided đã có tín chỉ. Đây không phải rule mới do UI tự đặt hoặc do kho câu chỉ còn vài câu. Nhưng đúng cấu hình mốc đại diện không chứng minh trải nghiệm luyện đã đủ sâu hoặc người chơi thành thạo toàn dạng.

**Có vấn đề userflow riêng:** tuyến học bị che, màn cách nhẩm lặp lại ở điểm chuyển, primary CTA vào hướng dẫn dù có thể chỉ thiếu một kiểu, kết thúc worksheet chưa thực hiện đúng lời hứa “câu mới”, và dòng tốc độ trên timeline chưa được nối thành bước tự động sau guided accuracy. Những điều này làm đường học thiếu rõ ràng và nhịp trải nghiệm bị ngắt.

Không có căn cứ từ các spec này để diễn giải thành “mọi dạng ngoài phần trăm chỉ nên có một bước”. Spec có dạng một chặng, dạng A→B và dạng nhiều nhánh; cấu trúc tùy năng lực/phạm vi. Cũng không được tự đổi tất cả chặng học sang8 câu: quyết định 8/7 áp cho bộ trộn/tốc độ, không thay số kiểu học.

## 2. Ba khái niệm bị lẫn khi đưa lên UI

| Khái niệm | Ví dụ Nhân 11 | Cách code đang dùng |
| --- | --- | --- |
| Nhánh | `main` chứa toàn dạng | Dùng để chọn điểm vào/probe và thứ tự tuyến |
| Chặng học | A không nhớ → B có nhớ | Mỗi chặng có nội dung và số kiểu riêng |
| Mốc/kiểu | A1,A2/B1,B2 | Một đúng độc lập mới hoàn thành một kiểu |

Sai ở renderer: lấy nhánh làm đơn vị hàng hiển thị, rồi dùng ví dụ của một chặng làm nhãn cho toàn hàng. Tên năng lực “không nhớ/có nhớ” cũng biến mất khỏi timeline. Backend vẫn trả các chặng, nhưng người chơi không nhìn thấy bước sắp tới.

Nguồn khái niệm: [spec path chung§2A.4](../../sources/practice-approved/specs/sprint-practice-learning-path-proposal-2026-10-21.md). Nguồn lỗi: [PracticePath có số dòng](../practice-flow-review-2026-10-23/code/src/training/PracticePath.tsx.html#L10); dòng10–12 gom `groups` theo `branch`, khi không có `onSelect` thì chọn duy nhất một `stage` đại diện mỗi group. Picker tự do có `onSelect` vẫn render toàn bộ `stages`, còn timeline chuẩn bị/path modal không có `onSelect` nên bị gộp.

`view()` trong [engine](../practice-flow-review-2026-10-23/code/server/trainingEngine.ts.html#L983) trả đầy đủ từng stage, gắn branch metadata dòng988. Diff commit `bc4405d` đổi từ `stages.map` ở bản trước thành `[...groups.values()].map`; đây là vị trí phát sinh lỗi hiển thị, không phải một quyết định sản phẩm rút mọi path còn 1 bước.

## 3. Đối chiếu từng ảnh

### Ảnh 1 — Nhân 11: đang thiếu bước trên timeline

![Ảnh Nhân 11 do Huy cung cấp](images/01-nhan-11.png)

| Lớp | Nội dung |
| --- | --- |
| Spec sinh câu§3.15 | **A→B**. A: nhân 11 không nhớ,2 kiểu. B: nhân 11 có nhớ,2 kiểu |
| Ví dụ | 23×11=253 ở A; 46×11=506 ở B, tổng chữ số cần nhớ sang trăm |
| Backend/catalog | Có cả A và B,4 kiểu; cùng nhánh `main` |
| UI trong ảnh | Chỉ một dòng23×11 và dòng tốc độ; không thấy bước có nhớ |
| Kết luận | Lỗi gộp timeline. Không có bằng chứng từ ảnh rằng engine đã xóa chặng B |

Nguồn: [spec sinh câu§3.15](../../sources/practice-approved/specs/sprint-practice-question-generation-spec-2026-10-21.md), dòng420–441; [catalog Nhân 11](../practice-flow-review-2026-10-23/catalog.html#dang-m4). Nếu tự do chọn A, làm đúng hết thì cần 2 kiểuA rồi 2 kiểuB. Nếu chọn B, chỉ học2 kiểuB và không tự hoàn thànhA. Guided có thể được điền trước kiểu hợp lệ từ log/probe; hai câu thử23×11 và34×11 đều thuộcA1, không được cộng thành hai kiểu.

### Ảnh 2 — Cộng không nhớ:3 kiểu là cấu hình có nguồn

![Ảnh Cộng không nhớ do Huy cung cấp](images/02-cong-khong-nho.png)

Spec §3.5 viết **Đường học:A** và **Hoàn thành A:3/3 kiểu**:

1. Tổng phần chục≤8 và tổng đơn vị≤8.
2. Tổng phần chục=9.
3. Tổng phần chục≤8 và tổng đơn vị=9.

Nền F là phần hướng dẫn tách chục rồi cộng đơn vị, không phải hai quota/chặng bắt buộc “chỉ cộng chục” và “chỉ cộng đơn vị”. Spec quy định điều này ở§2.2. Code có đủ3 kiểu như nguồn. Kho kiểu tương ứng400/144/112 đề, tổng 656 đề canonical — việc kết thúc ngắn không phải hết kho.

Ảnh đang2/3 kiểu, câu31+21 thuộckiểu A1 chưa đạt. Ảnh không cho biết hai kiểu kia đến từ log, câu thử, lượt vừa làm hay resume; không được suy chắc chắn chỉ từ hai dấu tick. Khi bắt đầu free mới chưa có tiến độ, ba câu mới đúng thuộc ba kiểu là đủ theo cấu hình; sai/trợ giúp sẽ cần thêm lần thử.

Nguồn: [spec sinh câu§3.5](../../sources/practice-approved/specs/sprint-practice-question-generation-spec-2026-10-21.md), dòng191–211; [catalog Cộng không nhớ](../practice-flow-review-2026-10-23/catalog.html#dang-c5).

### Ảnh 3 — Thứ tự phép tính:2 kiểu là của chặng cộng, không phải toàn dạng

![Ảnh thứ tự phép tính do Huy cung cấp](images/03-thu-tu-phep-tinh.png)

Spec §3.27 ghi **A→B**:

- A: nhân rồi cộng,2 kiểu; phép cộng cuối không nhớ/có nhớ đơn vị.
- B: nhân rồi trừ,2 kiểu; phép trừ cuối không mượn/có mượn đơn vị.

Ảnh đang“A — Phép nhân rồi phép cộng”,1/2 kiểu;5+3×3 là kiểu có nhớ ở phép cộng cuối. Số2 đúng cấu hình chặng A; toàn dạng có 4 kiểu. Timeline gộp nhánh `main` có thể cheB giốngNhân 11.

Cặp thử guided của dạng này thuộcA2 vàA1. Nếu tự làm đúng cả hai, chúng có thể hoàn thànhA ngay trước các câu luyện bổ sung; engine đi B còn 2 kiểu. Đây là một lý do luồng guided rất ngắn sau cặp thử, đúng rule tính tín chỉ câu thử. Luyện tự do không dùng cặp thử/log để tự điền.

Nguồn: [spec sinh câu§3.27](../../sources/practice-approved/specs/sprint-practice-question-generation-spec-2026-10-21.md), dòng786–807; [catalog dạng biểu thức](../practice-flow-review-2026-10-23/catalog.html#dang-x2).

### Ảnh 4 — Phần trăm cũng bị gộp, và dòng tốc độ chưa bảo đảm đường đi

![Ảnh phần trăm do Huy cung cấp](images/04-phan-tram.png)

Spec có 6 chặng học:25% thuận→25% còn lại;75% thuận→75% còn lại;20% tận0→20% tận5. Mỗi nhánh được gộp còn 1 hàng nên ảnh chỉ thấy 3 hàng tỷ lệ. P2 có 3 branch trong khiNhân 11/X2 có 1 branch, vì vậy cảm giác“P2có nhiều bước còn dạngkhácchỉ1” phần lớn phát sinh từ cách nhóm renderer.

P2 có chặng trộn thật trong backend, nên dòng Kiểm tra có đường vào. Dòng Luyện tốc độ lại chỉ được thêm từ `speedTarget` của catalog; renderer không xác nhận có chuyển bước guided accuracy→speed. Backend release này kết thúc guided accuracy ở checkpoint/kết quả, không tự vào speed; free có nút sang speed sau kết quả nếu có benchmark. Như vậy hình vẽ đường đi đang hứa nhiều hơn các chuyển bước được nối.

Nguồn: [PracticePath dòng21](../practice-flow-review-2026-10-23/code/src/training/PracticePath.tsx.html#L21), [guidedNext](../practice-flow-review-2026-10-23/code/server/trainingEngine.ts.html#L1043), [nextPracticeStep](../practice-flow-review-2026-10-23/code/src/training/pathFlow.ts.html).

## 4. “Ở đâu quyết định chỉ cần 1–2–3 câu?”

Cần tách **rule chung** và **bảng nội dung do tác giả biên soạn**:

1. Rule chung: một câu mới đúng độc lập hoàn thành một mốc hẹp; đủ mốc thì xong chặng. Có ở spec path/review21/10; bộ quyết định vàfree22/10 giữ lại. Trong chat *Thiết kế lại cơ chế luyện tập Nhẩm Nhanh*, turn`01a162f8-cbe7-7b41-be2d-778a60006768`, Huy hỏi tự chọn vẫn cần kiểm tra qua bài; lời giải thích của Codex là một đúng/kiểu ngay trong luyện, không thêm một bài thi nữa. Đây không phải câu Huy chỉ định mọi dạng có 2–3 câu.
2. Bảng nội dung: spec sinh câu21/10§3.5 đặtC5=3 kiểu;§3.15 đặtM4=2+2;§3.27 đặtX2=2+2. Những con số này được compiler chuyển vàocatalog, engine tự tính tổng từ`types.length`.
3. Spec §2.2 đã chủ động gộp F vào hướng dẫn A cho 28 mã ngoài P2;§2.7 không tự bật bộ xác nhận độ đúng mới cho tất cả. Vì vậy nhiều dạng trong bản viết đã là một chặng A, không phải engine âm thầm xóa một path 5 bước bắt buộc.
4. Quyết định 23/10 đổi các bộ trộn/tốc độ về 8/7 không sửa các chặng distinct_types thành 8 câu. Không được lấy quyết định này để tăng quota học trái nguồn.

Nguồn chính xác: [spec sinh câu](../../sources/practice-approved/specs/sprint-practice-question-generation-spec-2026-10-21.md),§2.2/§2.4/§2.7; [quyết định mới nhất§1/§6](../../sources/practice-approved/01-LATEST-DECISIONS.md); [luyện tự do§3](../../sources/practice-approved/02-FREE-PRACTICE.md); [quyết định 8 câu](../../docs/decisions/2026-10-23-practice-eight-question-batches.md).

Các mức3/3 hoặc2/2 là độ phủ đại diện đã biên soạn, **không có bằng chứng hiệu quả học tối ưu**, không được đổi nhãn thành “đã thành thạo mọi câu/toàn dạng”. Spec sinh câu§2.5 cũng cảnh báo một đúng đại diện nhóm không có nghĩa thuộc cả bảng. Nếu Huy đánh giá nội dung như vậy còn quá mỏng, đó là chất lượng cấu hình học cần chỉnh có version, không chỉ sửa bộ đếm UI; không nên phủ nhận phản hồi bằng câu “đúng spec rồi”.

## 5. Những lỗi userflow xác định được

| Phát hiện | Nguồn bằng chứng | Hệ quả |
| --- | --- | --- |
| P1 — Path che bước thật | Ảnh 1/4 + renderer gom branch | Không biết bước có nhớ/bước sau còn phải học; tên năng lực bị thay bằng một ví dụ |
| P1 — Dòng tốc độ chưa đi liền tuyến | Ảnh 1/4 + engine kết thúc accuracy | Người chơi nhìn đường cuối nhưng không đi tới qua luồng guided đó |
| P1 — Kết thúc worksheet hứa câu mới nhưng quay lại câu assisted | GuidedPracticeLesson→close_help→ready | Lặp đáp án đã thấy rồi mới có câu mới; có thao tác không tạo tiến độ |
| P2 — Điểm chuyển ưu tiên hướng dẫn cho tất cả | stage_ready luôn render CÁCH NHẨM, primary “Làm thử…” | Với người đã có tín chỉ/cặp thử, nhịp học ngắn lại xen nhiều chuẩn bị; spec nói không bắt xem lại đầu mỗi bước |
| P2 — Kết quả chủ yếu bước cuối | UI result đọc session.result; flow.results không có tổng kết riêng | Không thấy rõ vừa hoàn thành tuyến nào, còn bước nào ngoài điểm vào |
| P2 — Công bố đường chưa đủ | Timeline giấu chặng, thiếu trạng thái tín chỉ/thiếu rõ | “Còn1 câu” có thể đúng engine nhưng người chơi không hiểu vì sao đã có 2 tick |

Nguồn: [review nội dung§2.1](../../sources/practice-approved/specs/sprint-all-paths-review-2026-10-21.md) yêu cầu người đã có bằng chứng/cặp thử không bắt xem lại hướng dẫn đầu mỗi bước; [worksheet](../practice-flow-review-2026-10-23/code/src/training/GuidedPracticeLesson.tsx.html); [close_help](../practice-flow-review-2026-10-23/code/server/trainingEngine.ts.html#L881); [stage_ready](../practice-flow-review-2026-10-23/code/src/training/TrainingScreen.tsx.html#L652).

Phần bố cục có điểm tốt nhìn từ ảnh: phép tính nổi bật, tiến độ có số+tick nên không chỉ dựa màu. Hai ảnh làm bài chỉ thấy một phần nút ở mép; ảnh có thể là crop, nên chưa kết luận overflow của viewport. Chưa test focus/đọc màn hình/contrast bằng công cụ hoặc các bước tương tác live trong lượt này. Không coi đây là audit toàn bộ journey/máy thật đã pass.

## 6. Trách nhiệm và hướng xử lý phân biệt rõ

- **Lỗi triển khai cần sửa theo rule đã có:** ngừng che A/B; hiển thị đúng trạng thái/điểm vào; nối hoặc biểu diễn trung thực đường tốc độ; không hứa câu mới rồi quay câu cũ; giữ đúng quyền bỏ hướng dẫn.
- **Giới hạn nội dung trong spec:** số kiểu/mức phủ ít ở một số dạng; chưa chứng minh đủ sâu cho trải nghiệm Huy muốn. Muốn thay phải chỉnh đúng bảng năng lực/kiểu và version, không rải số câu hoặc nhân bước cho đủ hình thức.
- **Sai sót khi báo trạng thái:** đủ 29 dạng/146 kiểu và test đúng contract không có nghĩa đã hoàn thiện chất lượng userflow. Việc sửa UI vừa rồi đã thêm lỗi gom chặng; trách nhiệm này ở triển khai, không đổ cho người dùng hoặc thiếu benchmark.

Lượt này không tự thực hiện các sửa trên. [Bảng đối chiếu đủ 29 dạng](ALL-FORMS.md) chỉ ra cấu hình thật và số dòng timeline bị rút gọn; `comparison.json` lưu phép so tĩnh kiểu/chặng với spec, không chứa dữ liệu người chơi.
