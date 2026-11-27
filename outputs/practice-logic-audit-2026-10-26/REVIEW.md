# Audit logic toàn bộ 83 mục luyện tập

Ngày 26/10/2026, giờ Việt Nam. Yêu cầu của Huy: rà toàn bộ logic các dạng từ bốn ảnh staging, báo trước khi sửa. **Chỉ audit; không sửa ứng dụng, commit, push hoặc deploy.**

## Phạm vi và phiên bản

- Checkout đọc: `work/practice-claude-staging-fix`, nhánh `claude/practice-staging-desktop`, HEAD `9ff8133de607ef1a35ad715da06b2813ef1b36fc`, working tree sạch trước/sau kiểm tra.
- HTTPS đọc mới 18:05:08 VN: staging trả bundle `index-3c5073956ba347819142d787026f1568.js`, khớp bằng chứng release 9ff8133; không chỉ suy từ ref local. `live-index.html` giữ HTML công khai làm bằng chứng.
- Rà toàn bộ 83 mục, 2.932 fact, solver hiện hành, dependency, rút hỗ trợ, chọn bội, đáp án nhập, trợ giúp và contract thi. Không phân tích dữ liệu người chơi.
- Kiểm tra độc lập 2.932 đáp án từ chính đề; 13.324 đường giải mô phỏng, 34.266 lượt trạng thái, 128.860 phép kiểm tra node; thử đáp án sai ở 29.118 lượt để kiểm tra không mất phần đã đúng. Chọn cả hai thứ tự cụm độc lập, bội nhỏ và bội sát tổng.
- 2.932 câu qua kiểm tra miền được khai báo và các điều kiện thuộc tên dạng được mã hóa trong `edge-cases.mjs`. Không suy ra đã đánh giá tối ưu sư phạm cho mọi phương pháp.
- Suite server có sẵn `npm run test:training-library-v2`: PASS 18 nhóm, gồm đồng bộ client/server, 18/20, 17/20, timing biên, giúp/tạm dừng, restore, owner isolation, mapping và 12 miền pending.
- Chi tiết từng mục: [matrix.md](matrix.md). Kết quả máy đọc: [results.json](results.json), [edge-cases.json](edge-cases.json).
- Browser staging, guest riêng mới (master 0/71, không đăng nhập): đi trọn câu 703÷19 theo bội 570 rồi đến 630÷21; nhập đúng ba tích 210/420/630; bấm 630 hai lần đều không chuyển bước, lần hai chụp được phản hồi “630 không nhỏ hơn 630…” ([ảnh](staging-630-rejected.png)). Chỉ ghi một phần phiên Tập của guest kiểm tra, không mở/đổi tài khoản hoặc hồ sơ fixture của Huy; không chạy assessment hay cấp master.

## F1 — Chặn bội bằng tổng dù đã giải được phép chia (ưu tiên cao)

**Xác nhận:** `630÷21`, chọn `21×30=630` bị tính một lần sai. Cả 210 lẫn 420 đều được nhận; hệ thống không chỉ chấp nhận riêng 420. Vấn đề là chặn 630.

`division-choices.js:15` và `engine.js:112` yêu cầu `0 < chunk < a`. `CHOOSE_MULTIPLE` báo “630 không nhỏ hơn 630. Hãy chọn một phần nhỏ hơn tổng.” Cùng điều kiện làm nhập 960 ở bước tìm bội của `960÷20` bị bác.

Phạm vi code: D4/D4a/D5/D6/D7 (210 câu). Trong kho có **6 câu** mà một trong ba nút thử chính là toàn bộ tổng: 640÷8, 630÷21, 570÷19, 420÷21, 1040÷26, 1700÷34. Khi ấy app vừa đưa quan hệ đủ giải bài lên màn hình vừa cấm dùng nó.

Đây là bất hợp lý của quy tắc cũ, không phải parser hoặc tính nhân bị sai. Quyết định 25/10 về ba lựa chọn đã ghi “Bội bằng/vượt tổng không đi tiếp”; phản hồi hiện tại của Huy yêu cầu xem lại phần **bằng**. Phần **vượt** vẫn không thể lấy làm phần của tổng.

**Đề xuất, chưa triển khai:** nhận bội bằng tổng và kết thúc với thương tương ứng. Không chỉ đổi `<` thành `<=` rồi bắt làm tiếp `0÷b` và `k+0`. Giữ những bội nhỏ hơn tổng hợp lệ; đường sau phải theo đúng bội đã chọn. Cần sửa đồng thời client/server, trợ giúp, câu chữ và hình khi phần dư bằng 0.

## F2 — Ô nhập bội luôn chừa thêm một chữ số (ưu tiên cao)

`App.jsx:200`: `Math.min(6, Math.max(2, s.input.length + 1))` cho tác vụ có nhiều đáp án. Gõ `150` hiện 4 ô, gõ thêm một số lại thêm một ô nữa. Đây là nguyên nhân đúng với ảnh tìm bội của 15 nhỏ hơn 240. Cùng component ảnh hưởng cả năm bài chia từng phần.

**Đề xuất theo phản hồi Huy:** dùng miền bài để xác định số ô ổn định. Với 240, tối đa 239 có 3 chữ số, nên hiện 3 ô. Giữ nút Kiểm tra vì 15, 30, 150, 225… có độ dài khác nhau và đều có thể hợp lệ. Không ép mọi bội thành đúng 3 chữ số, không thêm số 0 đầu, không tự chọn một bội chuẩn rồi bác bội hợp lệ khác. Các tác vụ chỉ có một đáp án hiện đã dùng đúng số chữ số của đáp án.

## F3 — Câu đã nhẩm được vẫn bị kéo qua quy trình tách (điểm thiết kế cần chốt)

**Xác nhận với ảnh 960÷20:** nhập 940 được nhận; suy ra hệ số 47; `(960−940)÷20=1`, rồi `47+1=48`. Phép toán và quan hệ hình này đúng. Không được gọi 940 là bội sai chỉ vì không tròn chục ở hệ số.

Điểm cần xem là trải nghiệm: khi người học đã biết ngay 48, có nên bắt chọn/nhập phần bội và làm các bước còn lại? Nút “Tôi thử tính thẳng câu này” hiện chỉ mở đầu câu 7–8/10 và chỉ trước khi có số/bước đã nhập (`offerDirect`, `engine.js:53`; `App.jsx:272`). Câu 1–6 không có lối này, câu 7 sau khi chọn bội cũng không còn nút. Hai câu cuối mặc định direct.

**Đề xuất, chưa phải rule mới:** cho một lối chủ động tính cả câu phù hợp ở phần Tập, đồng thời giữ ví dụ Hiểu cách làm có hướng dẫn. Cách này rộng hơn F1: F1 có thể sửa bằng nhánh chọn đúng toàn bộ; F3 thay quyền bỏ các bước trên nhiều dạng nên cần Huy xem trước. Không tự cấm bội nhỏ hoặc buộc bội lớn nhất cho mọi bài chia.

## F4 — Luyện lại giữ nguyên bộ đề/thứ tự; 724 fact không bao giờ được chọn (ưu tiên cao)

`question()` (`engine.js:11`) đọc trực tiếp `learnIndex`, `practiceIndices`, `examIndices`. `START` chỉ đưa index về 0, không bốc lại câu, không xáo, không dùng lịch sử đã gặp. Server dùng nguyên reducer và JSON đó.

**Toàn bộ 83 mục** lặp lại cùng thứ tự ở mỗi phần. Union ba danh sách chỉ gọi được 2.208/2.932 fact; **724 fact ở 71 mục** không có đường được chọn qua UI hiện hành. Ví dụ các mục 42 fact thường chỉ dùng index 0..30; 31..41 không đến lượt.

9 mục có assessment được tính master còn dùng lại 8 hoặc 10 câu từ phần học/tập trong bộ kiểm tra; kho nhỏ làm trùng là bình thường và đã được cho phép, nhưng việc mọi lần lặp nguyên cả đề làm kết quả dễ phản ánh nhớ bộ đề. Mỗi bài thi hiện vẫn có 20 fact khác nhau, chưa thấy lặp một fact hai lần trong cùng bài.

**Đề xuất:** chọn bộ mới lúc START, ưu tiên chưa gặp/lâu chưa gặp trong đúng miền, xáo thứ tự, khóa danh sách đã chọn vào phiên để resume không đổi đề. Giữ số câu, d, target, scope và pass. Chưa tự thêm câu hoặc nới miền nhỏ. Quyết định luyện lại ngay/spec đã yêu cầu ưu tiên và xáo; giữ snapshot bất biến khi tích hợp là bằng chứng bảo toàn gói trả về, chưa bảo đảm bộ chọn câu đã đầy đủ.

## F5 — Mức báo bớt hỗ trợ nhưng tác vụ không thay đổi ở 54 mục (ưu tiên vừa)

Đối chiếu **cùng một fact** ở mức 0 và mức 1 để loại khác biệt đề: 54/74 mục ngoài nhóm Nhớ có toàn bộ chuỗi tác vụ giống nhau trên mọi fact trong mục. Danh sách đầy đủ nằm trong matrix và `supportComparison` của results.

Ví dụ Nhân hai số hai chữ số (M10): mức đầy đủ lẫn “Tự làm thêm một phần” đều bắt nhập hai tích và một tổng. Cộng hai số ba chữ số (C10) vẫn ba lần cộng theo hàng. Ở những mục này, đến mức 2 mới rút rõ thành trả lời cả câu. Rút mức phần lớn theo index; sai/giúp không tự giữ hoặc lùi lịch của câu kế, nhưng người chơi có thể mở lại từng bước.

Nguyên nhân: mức 1 chủ yếu bỏ node `trivial`, trong khi nhiều recipe hiện hành không còn node trivial sau các lần refine. Vì vậy nhãn/lịch chung không còn bảo đảm đúng ý nghĩa ở từng bài.

**Đề xuất:** rà cấu hình rút hỗ trợ theo họ. Dạng đủ ba chặng có thể giảm một chặng có ý nghĩa; dạng một phép không cần bịa thêm mức. Hoặc đổi nhãn nếu chỉ muốn giữ thêm một cặp ôn đủ bước. Không tự giảm bước đã được Huy chốt như hai dải diện tích riêng trong bài bình phương, không tự áp một lịch mới cho nhóm Nhớ.

## Những phần chưa thấy lỗi logic trong phạm vi kiểm tra

- Cộng/trừ: kết quả, trung gian, nhớ/mượn, làm đầy/lùi về chục và chuỗi cộng rồi trừ khớp. Những phần được tự suy ra ở C3/C4 vẫn nhất quán.
- Nhân: tách phần chục/đơn vị/trăm, nhân 11, nhân 5/25, bù gần 100 và ghép tích khớp. Miền chia trước cho 2/4 không phát sinh trung gian thập phân không nhập được.
- Chia cơ bản và dư: D1/D2 chia đều đúng; D3 đòi bội lớn nhất không vượt tổng và tính dư đúng. Không thấy D3 nhận một bội nhỏ hơn bội lớn nhất.
- Chia từng phần: ngoài F1–F3, thử bội nhỏ và bội sát tổng đều cập nhật phép trừ, phần thương còn lại và tổng thương đúng; không hardcode đường 420.
- Phân số/phần trăm: xác định số gốc, 5/10/15/20/25/50/75%, tỷ lệ tổng quát, tăng/giảm và khôi phục số gốc khớp trên kho hiện hành.
- Bình phương/căn/lập phương/lũy thừa: giá trị và các mảnh ghép đúng; mỗi phần diện tích được cộng đủ. Các miền nhỏ giữ pending; 12 mục đó không tự được master.
- Tìm số thiếu/biểu thức/phối hợp: phép đảo, quan hệ ngoặc và ưu tiên tính đúng; các thứ tự cụm độc lập được mô phỏng đều hoàn tất và khớp kết quả.
- Không thấy đáp án âm/thập phân/ngoài 9 chữ số mà keypad hiện hành không nhập được trong 2.932 fact và đường bội đã kiểm.
- Bài tự làm: 18/20 mới đạt, 17/20 trượt; phải làm đủ bộ. Đúng tại đúng mốc thời gian là chậm theo contract; trợ giúp/gián đoạn không tính độc lập. Trượt lượt sau không mất thành tích đã đạt.

## Giới hạn

Đây là audit số học, trạng thái và logic học/tập/thi trên đúng phiên bản nêu trên; không tuyên bố mọi cách nhẩm khác đã được liệt kê hoặc mọi recipe là tối ưu. Mô phỏng kiểm tra cả kho, còn browser chỉ thử mẫu. Không QA toàn bộ 83 UI trên Safari/iPhone thật, âm thanh, bàn phím vật lý, mạng chậm hay mọi tình huống cuộc đua timeout/submit. 18 nhóm server qua không thay thế các giới hạn này.

## Chạy lại

Từ thư mục hub:

```sh
node outputs/practice-logic-audit-2026-10-26/audit.mjs work/practice-claude-staging-fix
node outputs/practice-logic-audit-2026-10-26/edge-cases.mjs work/practice-claude-staging-fix
```

Từ `work/practice-claude-staging-fix/server`: `npm run test:training-library-v2`.

Điểm tiếp tục: Huy xem F1–F5; chưa có ủy quyền sửa/deploy trong lượt audit này. Nếu sửa, cần giữ cả client/server solver đồng bộ và kiểm tra lại ca 630, 960, 240 cùng các recipe/cách chọn bội khác.
