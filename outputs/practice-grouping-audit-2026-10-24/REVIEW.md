# Audit rule gộp dạng và bỏ bước để đủ 20 câu

Ngày24/10/2026, giờ Việt Nam. **Trạng thái: audit và đề xuất Draft. Chưa thay rule, code game hoặc prototype.** Huy yêu cầu mở lại rule gộp cũ, không mặc định các phương án thay thế đã được duyệt.

## Kết luận

Có **3 nhóm được tạo trong lần xử lý kho nhỏ, liên quan8mã nguồn**. Nhóm lũy thừa trộn ba kỹ năng khác nhau; nhóm căn và bình phương từ mốc gom các mức độ khó vào một kết quả chung. Cả ba có tình trạng điểm mạnh bù điểm yếu khi chấm18/20.

Ngoài ra, **13mục hiện tại có tổng25bài phép con không còn trong đường luyện**. Trong đó10mục có17bài con mà kho đại diện dưới20;8bài con còn lại có ít nhất20 nhưng bị gộp/bỏ vì trùng kết quả cuối hoặc ảnh hưởng khả năng cấp cả đường. Không phải mọi bước bị bỏ đều nên khôi phục thành bài bắt buộc.

**13mục khác có nhiều nhánh phương pháp nhưng mỗi nhánh đang có bài và kết quả riêng**. Đây không phải13nhóm trộn cùng một bài do thiếu kho; cần giữ sự khác biệt này khi sửa.

Nguyên tắc đề xuất: cấu trúc học đi theo kỹ năng/phương pháp; số câu là thuộc tính của một lượt luyện, không quyết định kỹ năng nào phải bị gộp hoặc biến mất.

## Phạm vi, phương pháp, giới hạn

- Đọc rule gộp và biên soạn, compiler, mapper, completion và bộ lọc bằng chứng ở checkout `work/practice-operation-v1`, HEAD **b67b2feccbe2b014b4cdeeb438518750054e5fdd**, sạch lúc đầu/cuối.
- Rà đủ65mã nguồn →60mục hiện tại →74phương pháp và các phép con bị giữ/bỏ. Có bảng toàn bộ60mục bên dưới.
- Đối chiếu checkout phát hành `work/tower-practice-staging`, HEAD **c34b286c26a17ad3df11def0d56fa72333647849**, sạch. Blueprint/content/goals/generator giống bản b67; runtime có phần nối Leo Tháp riêng. Chạy lại cùng6kịch bản Nước Rút/Cháy Não ở cả hai checkout, tổng12kịch bản giả lập qua.
- Chỉ dùng owner và đồng hồ giả lập trong bộ nhớ, không đọc hoặc sửa hồ sơ người chơi, không ghi DB, không gửi API lên staging, không phân tích dữ liệu người chơi thật.
- Số kho ở bảng phép con là số prompt canonical khác nhau trong kho compile hiện tại, không phải chứng minh hết miền toán học của mọi generator lớn. Với8nguồn S1–S8, kích thước miền hữu hạn đối chiếu được trực tiếp từ khoảng số trong generator.
- Đây là audit cấu trúc nội dung/chấm điểm. Không kiểm tra UI/browser/máy thật trong lượt này, không suy ra tỷ lệ người dùng gặp vấn đề hay hiệu quả học tập.
- Dữ liệu tái lập: [inventory local](inventory.json), [inventory checkout staging](inventory-staging.json), [script](inspect.mjs). Chạy từ thư mục `server` của checkout tương ứng bằng `node --import tsx ../../../outputs/practice-grouping-audit-2026-10-24/inspect.mjs`, thêm đối số `staging` cho checkout staging.

## 1. Ba nhóm được tạo khi xử lý thiếu kho

| Nhóm hiện tại | Thành viên / số kết quả | Đánh giá | Đề xuất |
| --- | --- | --- | --- |
| Nhớ lũy thừa cơ bản | Bình phương3–12:10; lũy thừa2⁷–2¹¹:5; lập phương3–10:8. Tổng23. | Khác ý nghĩa số mũ và cách học. “Cùng nhớ fact” quá rộng để coi là một kỹ năng đạt chung. | Tách thành3dạng riêng: Bình phương; Lũy thừa của2; Lập phương. Có thể chung danh mục, không chung pass. |
| Nhận căn chính phương6–50 | Căn6–12:7;13–25:13;26–50:25. Tổng45. | Cùng phép căn nhưng gộp ba dải khó, benchmark riêng từng nguồn. Người học miền nhỏ bị đưa sang miền lớn, điểm khá có thể che miền yếu. | Giữ một họ “Căn chính phương”, tách mức và tiến độ theo miền/phương pháp đã dạy. Ôn trộn là lựa chọn riêng sau các mức. |
| Bình phương từ mốc13–50 | Bình phương13–25:13;26–50:25. Tổng38. | Cùng công thức nhưng dùng mốc10/25; một pass chung không chỉ ra người học làm được mức nào. | Giữ họ “Bình phương”; tách mức hoặc phương pháp dùng mốc, giới thiệu rõ từng mốc. Trộn chỉ để ôn tổng hợp. |

Sáu miền thiếu làm thẳng ban đầu làS1,S2,S3,S4,S5,S6. **S7 vàS8 vốn có25kết quả, không thiếu20**, nhưng được kéo vào nhóm để làm miền liền kề. Vì thế ảnh hưởng thực tế của lần gộp là8mã nguồn, không chỉ6.

S2 generator gốc có7căn6–12. Compiler có thêm√169 nhưng gắn nguồn/timingS6 và khử trùng vớiS6. Không dùng√169 để tuyên bốS2 có8kiến thức riêng.

## 2. Hệ quả chấm đạt đã tái hiện

Cùng kết quả ở cả Nước Rút và Cháy Não, trên cả hai checkout:

| Nhóm | Phần bị cố tình làm sai | Kết quả phần đó | Kết quả cả bài |
| --- | --- | --- | --- |
| Lũy thừa | Hai câu lũy thừa của2 |3/5=60% |18/20, vẫn đạt |
| Căn6–50 | Hai câu căn6–12 |5/7≈71,4% |18/20, vẫn đạt |
| Bình phương13–50 | Hai câu thuộc miền13–25 |8/10=80% |18/20, vẫn đạt |

Runtime **không cấp badge từng mã thành viên**; chỉ cấp kết quả nhóm, đúng policy cũ. Tuy nhiên pass làm thẳng ghi cutoff của nhóm. Khi xét gợi ý Nước Rút/Cháy Não, bằng chứng trước cutoff của **mọi thành viên** bị loại. Kịch bản cho thấy ngay cả nguồn đang yếu cũng bị loại bằng chứng cũ, đến khi có bằng chứng chơi mới sau cutoff.

Đây là hệ quả của phạm vi nhóm đang dùng, không phải tự khẳng định selector vĩnh viễn không gợi ý lại hoặc dữ liệu cũ bị xoá. Trường hợp Leo Tháp có cutoff riêng không được chạy trong12kịch bản này; không suy rộng kết quả bộ lọc sang mode đó.

## 3. Kho nhỏ còn làm mất bước học ở đâu?

10mục có phép con dưới20trong kho compile hiện tại:

| Mục | Các phép con dưới20 đã bỏ bài riêng | Hướng xử lý đề xuất |
| --- | --- | --- |
| Cộng2chữ số+1chữ số không nhớ — C2 | Cộng đơn vị:19 | Dạy và cho nhập thử phần đơn vị rồi ghép lại; không chỉ chuyển sang bài làm thẳng. |
| Nhân2chữ số×1chữ số không nhớ — M3 | Tích phần chục:9; đơn vị:4 | Giữ các nấc tư duy và lượt học, không bỏ vì chưa đủ20phép con khác nhau. |
| Nhân số nhỏ có nhớ — M4a | Phần chục:6; đơn vị:12 | Dạy hai tích và cộng có nhớ; nếu có bài luyện riêng, dùng hợp đồng kho nhỏ đã chốt mới. |
| Nhân12–19 — M7 | Tích phần chục:8 | Phần chục vẫn cần được giới thiệu trước khi ghép toàn phép. |
| Nhân gần100 — M8 | Nhân100:18 | Có thể là thao tác đơn giản không cần một gate; vẫn phải dạy, không coi “không có bài” là “không có hướng dẫn”. |
| Chia từng phần — D4 | Nhân lại mốc thương:12; ghép thương:14 | Hiển thị và cho thử trọn chuỗi; không nhất thiết thêm hai gate khi thao tác đã đủ rõ. |
| Hiệu hai bình phương — X7 | Bình phương mốc:8; bình phương lệch:9 | Phải dạy tìm mốc, phần lệch và tính hai bình phương; không chỉ cho sẵn400và81. |
| Hỗn hợp lũy thừa/căn — X8 | Nhánh thứ nhất: bình phương7/căn11; nhánh thứ hai:căn11/bình phương10 | Đây là bài tổng hợp có chủ đích. Chỉ cho vào sau khi đã giới thiệu kỹ năng nền; không thay dạy căn/bình phương bằng luyện cộng trừ số được cho sẵn. |
| Biểu thức nhiều tầng — X9 | Căn:15 | Dạy/ôn căn đúng miền trước khi giảm gợi ý và làm cả biểu thức. |
| Chuỗi hai tầng — T1 | Tích×25:19 | Khôi phục dạy×25 ở nhánh đó; không lược kỹ năng chỉ vì thiếu một phép để đạt20. |

Bảng này là các điểm cần biên soạn lại, **không phải yêu cầu thêm một bài20câu cho từng phép con**. Tách “phần phải học” và “bài phải đạt” giải quyết được nhiều trường hợp mà không làm đường dài thêm.

Ba mục còn lại có gộp/bỏ bước nhưng không cùng bản chất thiếu miền:

- **Nhân25 — M5:** bài×100bị gộp vào làm thẳng; chia4đã gộp hai lần chia đôi trong recipe. Có thể giữ đường gọn nếu hướng dẫn vẫn đủ hai lần chia đôi và×100.
- **5%/15% — P4:** bước5%của nhánh5% hoặc bước cộng cuối15% có24prompt nhưng cho chính kết quả đích. Bỏ gate trùng có thể hợp lý; vẫn phải dạy phép chuyển đổi.
- **Nhóm bình phương từ mốc:** bước cộng cuối có38prompt nhưng trùng kết quả làm thẳng. Có thể gộp gate, không tự bỏ cách giải hoặc nhập hai miền thành một pass chung.

C2/M3/M4a/M7 còn một số bài ghép có đủ20prompt nhưng bị bỏ cùng đường. Tổng cộng25role bị bỏ ở13mục:17role dưới20và8role từ20trở lên. Không gán tất cả cho một nguyên nhân duy nhất.

## 4. Các mục nhiều nhánh khác có bị trộn thành một bài không?

**Không.13mục sau đã tách method/bài/completion trong code hiện tại.** Vấn đề chính ở đây là tên và cách trình bày, không phải đang lấy điểm nhánh này bù nhánh khác.

| Mục | Các nhánh hiện tại | Đề xuất |
| --- | --- | --- |
| C12 | Cộng số lớn / chuỗi cộng trừ | Cho chọn hai nhiệm vụ rõ ràng, không dùng một mô tả chung mơ hồ. |
| M5 |×5 /×25 | Hai phương pháp và trạng thái đạt riêng; giữ tách. |
| P1 |10% /50% | Hai thao tác chuyển đổi; nhãn riêng, không chấm gộp. |
| P2 |25% /75% /20% | Liên hệ phần tư/ba phần tư/phần năm nhưng vẫn bài riêng. |
| P4 |5% /15% | Dạy quan hệ phụ thuộc, trạng thái riêng. |
| P6 | Tăng /giảm phần trăm | Chung phần tính thay đổi, thao tác cuối khác dấu; giữ nhánh. |
| S9 | Bình phương51–99 /căn51–99 | Hai kỹ năng khác nhau; nên hiện thành hai lựa chọn rõ, dù cùng nhóm số lớn. |
| X2 | Cộng/trừ sau nhân | Biến thể cùng quy tắc thứ tự; không nhất thiết tạo thêm dạng độc lập. |
| X5 | Cộng/trừ trong ngoặc rồi nhân | Giữ biến thể, dạy phép nền khi cần. |
| X5a | Ngoặc→nhân→cộng hoặc trừ | Giữ biến thể, không gộp pass qua nhánh khác. |
| X6 | Nhân/chia rồi cộng hoặc trừ | Bài phối hợp có chủ đích; không phải mẹo lấp kho. |
| X8 | Hai cấu trúc lũy thừa/căn | Bài tổng hợp sau kiến thức nền; giữ rõ hai cấu trúc. |
| T1 | Bình phương−tích /×25+căn | Hai bài tổng hợp dùng phương pháp nền khác; cần nhãn mô tả riêng. |

Bảng nhân2–5/6–9, chia theo bảng, phân số của một số và phần trăm tổng quát có nhiều giá trị tham số nhưng vẫn cùng nhiệm vụ/phương pháp. Không nên tách mỗi con số thành một dạng. Điều cần sửa là gộp khác kỹ năng hoặc khác mức vào một kết quả đạt chung chỉ vì kho nhỏ.

## 5. Rule thay thế đề xuất — chưa áp dụng

### Chia nội dung trước, chọn độ dài bài sau

1. **Danh mục** gom cho dễ tìm: Lũy thừa, Căn, Nhân… Danh mục không có pass chung thay cho bài con.
2. **Kỹ năng** theo mục tiêu và cách làm: bình phương, lũy thừa của2, lập phương là ba kỹ năng. Không dùng “cùng nhớ kết quả” làm tiêu chí đủ để gộp.
3. **Mức/phương pháp** thể hiện miền số, mốc hoặc thao tác mới: căn6–12/13–25/26–50/51–99; bình phương cơ bản/từ mốc… Có nội dung và ghi nhận riêng khi phương pháp/độ khó thay đổi.
4. **Bước học** giữ theo nấc tư duy kể cả kho nhỏ. Chỉ tạo gate riêng nếu có ích; phần minh hoạ và thử có hỗ trợ không bị buộc20câu.
5. **Ôn tổng hợp** được trộn các kỹ năng đã giới thiệu, có tên rõ và do người dùng chọn; không thay trạng thái đạt từng bài con.

### Khi kho bài chính nhỏ hơn20

**Phương án ưu tiên nếu vẫn giữ20câu/pass18:**20lượt trả lời, cho lặp có kiểm soát trong đúng kỹ năng/mức đó. Phủ hết miền, phân phối cân bằng, không lặp sát nhau, không thay số mũ/miền đích để giả tạo câu mới.

| Miền hữu hạn | Phân phối mẫu cho20lượt |
| --- | --- |
| Bình phương3–12:10kết quả | Mỗi kết quả2lần |
| Lũy thừa2⁷–2¹¹:5kết quả | Mỗi kết quả4lần |
| Lập phương3–10:8kết quả | Mỗi kết quả2lần,4kết quả thêm lần thứ3; xoay phần được thêm giữa các lượt |
| Căn6–12:7kết quả | Mỗi kết quả2lần,6kết quả thêm lần thứ3; xoay phần được thêm |
| Căn13–25 hoặc bình phương13–25:13kết quả | Mỗi kết quả1lần,7kết quả thêm lần thứ2; xoay phần được thêm |

Đây là **thay đổi hợp đồng từ20factkhác nhau thành20lượt nhớ lại**, chưa được Huy duyệt. Mỗi lần vẫn lấy đáp án đầu, dưới benchmark nguồn; câu đang xem trợ giúp không đủ điều kiện. Phải định nghĩa rõ khoảng tách sau trợ giúp trước khi một lần nhớ lại được tính, không âm thầm dùng các lượt đọc/chép ngay đáp án làm bằng chứng tự làm.

Pass18/20lúc này phản ánh kết quả của lượt luyện trong kỹ năng đó, **không chứng minh20kiến thức mới, cũng không bảo đảm từng fact đều đạt90%**. Không quảng bá quá ý nghĩa kết quả. Nếu muốn xác nhận đủ từng kiến thức, cần tiêu chí phủ từng fact riêng, phải được chốt thêm thay vì tự bổ sung gate.

**Phương án khác:** bài ngắn theo miền, N=min(20,số fact), ngưỡng ceil(0,9N). Ví dụ5/5,7/7,8/8,9/10,12/13. Cách này giữ câu khác nhau nhưng đổi cả độ dài/ngưỡng; chưa áp dụng. Không lấy việc từng đề xuất20/18 làm lý do ép gộp nội dung.

### Hoàn thành và gợi ý

- Ghi đạt theo đúng kỹ năng+mức+phương pháp+mode+content version. Không dùng pass bài trộn hoặc pass mức khác đóng nhu cầu đang yếu.
- Giữ kết quả nhóm cũ trong lịch sử. Không tự biến badge nhóm thành đạt ba kỹ năng mới; cũng không xóa thành tích cũ.
- Chỉ khôi phục tín chỉ từ câu lịch sử nếu đủ dữ kiện và thỏa hợp đồng mới. Thiếu dữ kiện thì ghi chưa xác nhận cho bài mới, không đoán đạt.
- Cutoff cũ cấp nhóm không tự dùng cho từng bài con sau tách. Selector chỉ thay ánh xạ sang phạm vi mới; không tự thay công thức xếp hạng hoặc dùng log cá nhân để chọn đường luyện tự do.
- Benchmark từng câu giữ nguồn hiện tại. Không lấy d trung bình nhóm hoặc tự đặt mốc cho các bước được khôi phục; thời gian phần học có hỗ trợ không phải benchmark pass.

## 6. Thứ tự xử lý đề xuất

1. Chốt rule kho nhỏ: giữ20lượt có lặp hay bài ngắn theo miền. Chưa sửa runtime trước khi rõ hợp đồng.
2. Tách lũy thừa thành ba kỹ năng; căn và bình phương thành mức/phương pháp rõ; sửa mapping/completion/cutoff cùng lúc.
3. Rà lại10mục mất thao tác nền, khôi phục nội dung học trước; không máy móc thêm17gate20câu.
4. Làm rõ13mục nhiều nhánh, đặc biệtS9/M5/C12/T1; giữ những nhánh đang độc lập.
5. Dùng nhóm cũ→bài con→retry→gợi ý mới để kiểm tra migration, rồi mới mở rộng prototype/game. Chưa có lệnh deploy hoặc áp dụng thay đổi này trong lượt audit.

## Phụ lục A — tất cả phép con bị bỏ trong kho hiện tại

| Mục | Nhánh | Phép con | Prompt ví dụ | Kho đại diện | Đánh giá |
| --- | --- | --- | --- | ---: | --- |
| C2 | main | Tính ở hàng đơn vị | 2 + 5 | 19 | Dưới20 |
| C2 | main | Ghép lại với phần chục | 50 + 7 | 63 | Không thiếu20 ở riêng phép con |
| M3 | main | Nhân phần chục | 3 × 20 | 9 | Dưới20 |
| M3 | main | Nhân phần đơn vị | 3 × 3 | 4 | Dưới20 |
| M3 | main | Cộng các tích thành phần | 60 + 9 | 24 | Không thiếu20 ở riêng phép con |
| M4a | main | Nhân phần chục | 4 × 20 | 6 | Dưới20 |
| M4a | main | Nhân phần đơn vị | 4 × 4 | 12 | Dưới20 |
| M4a | main | Cộng các tích thành phần | 80 + 16 | 39 | Không thiếu20 ở riêng phép con |
| M5 | times25 | Nhân với số tròn | 20 × 100 | 22 | Không thiếu20 ở riêng phép con |
| M7 | main | Nhân phần chục | 18 × 10 | 8 | Dưới20 |
| M7 | main | Cộng các tích thành phần | 180 + 126 | 36 | Không thiếu20 ở riêng phép con |
| M8 | main | Nhân với 100 | 105 × 100 | 18 | Dưới20 |
| D4 | main | Nhân lại phần thương đã tìm | 8 × 20 | 12 | Dưới20 |
| D4 | main | Ghép thương | 20 + 3 | 14 | Dưới20 |
| P4 | percent-15 | Cộng 10% và 5% | 30 + 15 | 24 | Không thiếu20 ở riêng phép con |
| P4 | percent-5 | Chia đôi để tìm 5% | 48 ÷ 2 | 24 | Không thiếu20 ở riêng phép con |
| G_SQUARE_METHOD | square | Cộng phần bình phương còn lại | 360 + 169 | 38 | Không thiếu20 ở riêng phép con |
| X7 | main | Bình phương mốc giữa | 70² | 8 | Dưới20 |
| X7 | main | Bình phương phần chênh | 3² | 9 | Dưới20 |
| X8 | −(power(n),root(n)) | Tính phần lũy thừa | 9² | 7 | Dưới20 |
| X8 | −(power(n),root(n)) | Tính phần căn | √64 | 11 | Dưới20 |
| X8 | −(+(root(n),power(n)),n) | Tính phần căn | √64 | 11 | Dưới20 |
| X8 | −(+(root(n),power(n)),n) | Tính phần lũy thừa | 8² | 10 | Dưới20 |
| X9 | ×(+(root(n),n),n) | Tính phần căn | √169 | 15 | Dưới20 |
| T1 | +(×(n,n),root(n)) | Tính tích thành phần | 76 × 25 | 19 | Dưới20 |

## Phụ lục B — kiểm kê toàn bộ60mục

Ba nhóm explicit được đánh dấu riêng. Những mục nhiều nhánh không bị kết luận là một bài trộn; số nhánh tương ứng method runtime. “Bỏ bước” chỉ là cờ cần đọc cùng phân tích bên trên.

| Mục | Mã nguồn | Nhánh | Role bỏ | Loại cấu trúc |
| --- | --- | ---: | ---: | --- |
| C1 — 1 chữ số + 1 chữ số | C1 | 1 | 0 | Một phương pháp / miền tham số |
| C2 — 2 chữ số + 1 chữ số, không nhớ | C2 | 1 | 2 | Một phương pháp / miền tham số |
| C3 — 2 chữ số + 1 chữ số, có nhớ | C3 | 1 | 0 | Một phương pháp / miền tham số |
| C4 — 2 chữ số − 1 chữ số, có mượn | C4 | 1 | 0 | Một phương pháp / miền tham số |
| C5 — 2 chữ số + 2 chữ số, không nhớ | C5 | 1 | 0 | Một phương pháp / miền tham số |
| C5a — 2 chữ số − 2 chữ số, không mượn | C5a | 1 | 0 | Một phương pháp / miền tham số |
| C5b — 2 chữ số nhỏ + 2 chữ số, có nhớ | C5b | 1 | 0 | Một phương pháp / miền tham số |
| C6 — 2 chữ số + 2 chữ số, có nhớ | C6 | 1 | 0 | Một phương pháp / miền tham số |
| C7 — 2 chữ số − 2 chữ số, có mượn | C7 | 1 | 0 | Một phương pháp / miền tham số |
| C8 — 3 chữ số + 2 chữ số, có nhớ | C8 | 1 | 0 | Một phương pháp / miền tham số |
| C9 — 3 chữ số − 2 chữ số, có mượn | C9 | 1 | 0 | Một phương pháp / miền tham số |
| C9a — 3 chữ số + 2 chữ số, nhớ hai hàng | C9a | 1 | 0 | Một phương pháp / miền tham số |
| C10 — 3 chữ số + 3 chữ số, có nhớ | C10 | 1 | 0 | Một phương pháp / miền tham số |
| C11 — 3 chữ số − 3 chữ số, có mượn | C11 | 1 | 0 | Một phương pháp / miền tham số |
| C12 — 4 chữ số + 3 chữ số, hoặc chuỗi 3 số | C12 | 2 | 0 | Nhiều nhánh độc lập |
| C13 — 4 chữ số + 4 chữ số, có nhớ | C13 | 1 | 0 | Một phương pháp / miền tham số |
| C14 — 4 chữ số − 4 chữ số, có mượn | C14 | 1 | 0 | Một phương pháp / miền tham số |
| M1 — Bảng nhân 2–5 | M1 | 1 | 0 | Một phương pháp / miền tham số |
| M2 — Bảng nhân 6–9 | M2 | 1 | 0 | Một phương pháp / miền tham số |
| M3 — 2 chữ số × 1 chữ số, không nhớ | M3 | 1 | 3 | Một phương pháp / miền tham số |
| M4 — Nhân 11 | M4 | 1 | 0 | Một phương pháp / miền tham số |
| M4a — 2 chữ số nhỏ × 3 hoặc 4, có nhớ | M4a | 1 | 3 | Một phương pháp / miền tham số |
| M5 — ×25 hai chữ số / ×5 ba chữ số | M5 | 2 | 1 | Nhiều nhánh độc lập |
| M6 — 2 chữ số × 1 chữ số, có nhớ | M6 | 1 | 0 | Một phương pháp / miền tham số |
| M7 — 12–19 × 12–19 | M7 | 1 | 2 | Một phương pháp / miền tham số |
| M8 — Số gần 100 | M8 | 1 | 1 | Một phương pháp / miền tham số |
| M9 — 3 chữ số × 1 chữ số | M9 | 1 | 0 | Một phương pháp / miền tham số |
| M10 — 2 chữ số × 2 chữ số tổng quát | M10 | 1 | 0 | Một phương pháp / miền tham số |
| M11 — 2 chữ số lớn × 2 chữ số lớn | M11 | 1 | 0 | Một phương pháp / miền tham số |
| M12 — 3 chữ số × 2 chữ số | M12 | 1 | 0 | Một phương pháp / miền tham số |
| D1 — Chia hết cho 2–5 | D1 | 1 | 0 | Một phương pháp / miền tham số |
| D2 — Chia hết bảng 6–9 | D2 | 1 | 0 | Một phương pháp / miền tham số |
| D3 — Số dư (2 chữ số ÷ 1 chữ số) | D3 | 1 | 0 | Một phương pháp / miền tham số |
| D4 — 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số | D4 | 1 | 2 | Một phương pháp / miền tham số |
| D4a — 3 chữ số ÷ 1 chữ số, thương 31–79 | D4a | 1 | 0 | Một phương pháp / miền tham số |
| D5 — 3 chữ số ÷ 1 chữ số | D5 | 1 | 0 | Một phương pháp / miền tham số |
| D6 — 3 chữ số ÷ 2 chữ số | D6 | 1 | 0 | Một phương pháp / miền tham số |
| D7 — 4 chữ số ÷ 2 chữ số | D7 | 1 | 0 | Một phương pháp / miền tham số |
| P1 — 10%, 50% của số tròn | P1 | 2 | 0 | Nhiều nhánh độc lập |
| P2 — 25%, 75%, 20% | P2 | 3 | 0 | Nhiều nhánh độc lập |
| P3 — Phân số của một số | P3 | 1 | 0 | Một phương pháp / miền tham số |
| P4 — 5%, 15% | P4 | 2 | 2 | Nhiều nhánh độc lập |
| P5 — x% tuỳ ý | P5 | 1 | 0 | Một phương pháp / miền tham số |
| P6 — Tăng/giảm x% | P6 | 2 | 0 | Nhiều nhánh độc lập |
| P7 — Tìm số gốc | P7 | 1 | 0 | Một phương pháp / miền tham số |
| G_POWER_RECALL — Nhớ lũy thừa cơ bản | S1, S3, S5 | 1 | 0 | Nhóm explicit |
| G_ROOT_RECALL — Nhận căn chính phương · 6–50 | S2, S6, S8 | 1 | 0 | Nhóm explicit |
| G_SQUARE_METHOD — Bình phương từ mốc · 13–50 | S4, S7 | 1 | 1 | Nhóm explicit |
| S9 — n² (51–99) và √ 4 chữ số | S9 | 2 | 0 | Nhiều nhánh độc lập |
| X1 — Tìm ẩn cộng 1 chữ số | X1 | 1 | 0 | Một phương pháp / miền tham số |
| X2 — Thứ tự phép tính | X2 | 2 | 0 | Nhiều nhánh độc lập |
| X3 — Tìm ẩn cộng 2 chữ số | X3 | 1 | 0 | Một phương pháp / miền tham số |
| X4 — Tìm ẩn nhân | X4 | 1 | 0 | Một phương pháp / miền tham số |
| X5 — Có ngoặc | X5 | 2 | 0 | Nhiều nhánh độc lập |
| X5a — Có ngoặc rồi cộng/trừ thêm | X5a | 2 | 0 | Nhiều nhánh độc lập |
| X6 — Ba phép tính | X6 | 2 | 0 | Nhiều nhánh độc lập |
| X7 — Hiệu hai bình phương | X7 | 1 | 2 | Một phương pháp / miền tham số |
| X8 — Hỗn hợp luỹ thừa/căn | X8 | 2 | 4 | Nhiều nhánh độc lập |
| X9 — Nhiều tầng | X9 | 1 | 1 | Một phương pháp / miền tham số |
| T1 — Chuỗi hai tầng | T1 | 2 | 1 | Nhiều nhánh độc lập |


## Nguồn code và rule

- [Rule gộp và13đường cũ](../../docs/product/practice-operation-pool-rules.md): nguồn lý do gộp/bỏ, không phải đề xuất mới.
- [Blueprint nhóm và cấu hình bỏ bước](../../work/practice-operation-v1/server/trainingOperationBlueprints.ts).
- [Compiler/source profile/recipe](../../work/practice-operation-v1/server/trainingOperationsContent.ts): không đồng nhất kho compile với toàn bộ miền generator lớn.
- [Generator miền số](../../work/practice-operation-v1/src/engine/skills.ts).
- [Runtime pass và completion](../../work/practice-operation-v1/server/trainingOperations.ts).
- [Mapper/bộ lọc cutoff](../../work/practice-operation-v1/server/trainingOperationGoals.ts).

Không có thay đổi game, prototype, rule chấm, hồ sơ người chơi hoặc release trong lượt này. Các giải pháp trong§5–6 là Draft để Huy lựa chọn.
