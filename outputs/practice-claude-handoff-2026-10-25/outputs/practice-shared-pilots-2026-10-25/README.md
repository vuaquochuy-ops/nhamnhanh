# Prototype cùng cơ chế: Nhân 11 và X2

Trạng thái 25/10/2026: đã triển khai local, bản nháp được Huy cho phép nhận dù browser bị chặn. Chưa nghiệm thu hình ảnh, chưa áp dụng vào game/staging/selector.

## Mở thử

- [Nhân 11](http://127.0.0.1:65436/three-part.html?course=M4&session=try&model=bar&review=ladder)
- [Nhân trước, cộng sau](http://127.0.0.1:65436/three-part.html?course=X2-add&session=try&model=bar&review=ladder)
- [Nhân trước, trừ sau](http://127.0.0.1:65436/three-part.html?course=X2-sub&session=try&model=bar&review=ladder)
- [D6 để đối chiếu](http://127.0.0.1:65436/three-part.html?course=D6&session=try&model=bar&review=ladder)

## Cơ chế thử

Cả ba bài mới có ví dụ tự điền → tập 10 câu → kiểm tra 20 câu. Cách làm hiện sẵn trên màn chuẩn bị. Câu đích ở trên, chỉ một việc cần làm ở giữa, kết quả đúng giữ tại chỗ, keypad ở dưới; sai sửa bước hiện tại. Lưu bài dở bằng namespace riêng từng bài, không thay dữ liệu D6.

Nhân 11: câu 1–2 điền nhân 10, nhân 1, cộng; câu 3–4 không hỏi lại nhân 1; câu 5–6 nhẩm nhân 10 trong cấu trúc; câu 7–8 có thể chọn tính thẳng; câu 9–10 mặc định tính thẳng. Có thể hiện lại từng bước.

X2: câu 1–2 chỉ sẵn cụm nhân rồi điền tích và kết quả; câu 3–4 tự chọn cụm được ưu tiên, điền tích, rồi tính nốt; câu 5–6 chọn cụm rồi nhẩm cả câu; câu 7–8 được chọn tính thẳng; câu 9–10 mặc định tính thẳng. Chọn nhầm cộng/trừ được giải thích tại chỗ. Vị trí hai lựa chọn thay đổi. Tích đã tìm thay cụm nhân tại đúng vị trí, giữ dấu cộng/trừ. Hai nhánh vẫn là hai bài riêng.

Đây là lịch review để Huy so trải nghiệm, chưa phải policy giảm hỗ trợ áp dụng mọi người chơi. Hoàn thành tập không cấp đạt kiểm tra. Trợ giúp/gián đoạn không tính đạt độc lập; sửa sau kiểm tra không đổi điểm lần đầu.

## Nguồn câu và mốc

Trích 31 fact khác nhau mỗi bài từ `practice-curriculum-review-2026-10-24/source-bank.json`: 1 ví dụ +10 tập +20 kiểm tra; không lặp fact giữa ba phần trong bộ này. Bộ cố định phục vụ review, chưa có thuật toán xoay kho sản xuất. Dữ liệu trích và provenance ở `src/threepart/pilots/bank.json`.

M4 d=2,5 → 3,9 giây; X2 d=3 → 4,68 giây. Budget=max(3000,round(2600*d)); mốc đạt=60% budget. Chỉ kiểm tra dùng giờ; cần 18/20 đúng độc lập và dưới mốc. Không áp mốc hai bài sang D6/C3/toàn thư viện.

## Bằng chứng và giới hạn

- 14 kiểm thử mới: học → tập10 → kiểm tra20, sai/sửa/hint, trợ giúp, timeout/pause, pass18, không đổi kết quả lần đầu, restore và cách ly dữ liệu.
- 437 trạng thái React SSR cho ba bài; 338 trạng thái SSR D6 hồi quy. Đây là kiểm tra ngữ nghĩa/logic, không phải browser/mobile test.
- Tổng 105 kiểm thử logic/package qua; sau chỉnh vị trí lựa chọn và thêm navigation, chạy lại 32 kiểm thử liên quan đều qua.
- Build Vite và packaging qua. HTTP route local 200. Bundle ba phần `threePart-CsENTGMJ.js`; bundle bốn mẫu gốc `main-DIzMGYmG.js` giữ nguyên.
- CUA mở tab trả `Local browser use is disabled in Work settings`. Chưa có screenshot, kiểm tra wrapping/scroll/keypad/safe-area hoặc console trên browser. `design-qa.md` giữ blocked.

Hub main `962ba19`, working tree có việc của chat khác; không commit gom/push/deploy. Chỉ sửa prototype và tài liệu phạm vi này. Tiếp: Huy thử từng mức, đặc biệt X2 câu3/câu5 và Nhân11 câu5; khi browser dùng được, kiểm tra hình ảnh cùng viewport.
