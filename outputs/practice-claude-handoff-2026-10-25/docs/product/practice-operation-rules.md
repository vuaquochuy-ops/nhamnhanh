# Luyện theo thao tác — rule chung v1

**Ngoại lệ đã chốt24/10:** [Tách kỹ năng và cho phép bài ngắn ở miền hữu hạn](../decisions/2026-10-24-practice-small-domain-exceptions.md). Ba dạng lũy thừa tách riêng; căn/bình phương từ mốc học tăng dần; không phải đủ20câu mới pass ở các trường hợp này. Chưa triển khai, số câu/ngưỡng cụ thể chưa chốt. Hợp đồng20/18 phía dưới vẫn áp dụng cho các trường hợp thông thường, không dùng nó để ép gộp lại những ngoại lệ đã nêu.

Cập nhật24/10: rule luyện lại ở mục4.1 đã có runtime local cho lượt mới, cùng thiết kế luồng đã chọn; commit45981ff. Phiên đã lưu trước đó giữ contract cũ. [Phạm vi/kiểm thử/QA hình ảnh còn chặn](../../outputs/practice-design-2026-10-24/README.md); chưa push/deploy hoặc nghiệm thu visual.

Ngày23/10/2026. Policy thiết kế `practice-operation-v1`. Huy chốt mở rộng hướng từ mẫu Nhân11 thành rule chung để sinh câu và benchmark. Huy giữ vai trò thiết kế/build; Codex hệ thống hóa quy tắc. **Đã có runtime local theo yêu cầu triển khai tiếp nối của Huy; chưa push/deploy.** [Báo cáo contentv2](../../outputs/practice-operation-pool-fix-2026-10-23/README.md):65 dạng nguồn →60 mục/74 phương pháp/226 bước; đủ một đường trên owner sạch. [Rule xử lý kho/gộp](practice-operation-pool-rules.md) là bổ sung hiện hành theo yêu cầu Huy, thay việc giữ mọi phép con thành bài riêng. Không coi cấp đủ câu là nghiệm thu sư phạm. Không sửa luật mode thật, selector hoặc phiên cũ8/7 bằng việc cập nhật tài liệu.

## 1. Phạm vi và trạng thái

Các nguyên tắc đã chốt theo trao đổi: lấy dạng toán làm trung tâm; phân rã thao tác rồi làm thẳng; giữ trải nghiệm bảng tính/keypad/feedback/thanh của game;20 câu mỗi bước và pass18/20 đúng độc lập đồng thời đủ nhanh; neo thời gian vào mốc60% hiện tại của câu đích; cho phép giả định khởi tạo rồi hiệu chỉnh. Mẫu Nhân11 dùng ba bước và mốc2,1/3,3/3,9s làm cấu hình tham chiếu củav1 theo lời chấp thuận tiếp nối của Huy.

Các quy ước số để khép công thức cho dạng khác ở bản này do Codex định nghĩa: H=min(1.500ms,Tđích/2), thang trọng số thao tác1/2/3, cơ chế chia quota khi chưa có tỷ lệ phù hợp và kiểm tra sàn thanh. Chúng là mặc định thiết kế khởi tạo, không phải số đo hoặc các quyết định Huy đã phát biểu riêng từng hệ số. Khi nghiệm thu thư viện, ghi mọi override theo dạng/phạm vi; không gọi số liệu mô hình là benchmark thực nghiệm.

Gợi ý từ mode đưa ra dạng và lý do; một dạng dùng một đường luyện chung. Luyện tự do vẫn tự chọn, không dùng log cá nhân/M/probe chọn đường. Điểm vào guided và việc tái sử dụng bằng chứng cần ánh xạ tương thích; không tự mở lại selector đã chốt hoặc coi selector Leo Tháp đã implement.

## 2. Đơn vị cấu hình: dạng + miền + phương pháp

Trước khi sinh câu cần một blueprint có đủ:

| Trường | Nội dung bắt buộc |
| --- | --- |
| Đích và miền | skillId, source d/version, toán tử, khoảng số, ràng buộc kết quả, các biến thể được phép. |
| Phương pháp | Một phương pháp nhẩm tham chiếu; danh sách thao tác, phụ thuộc, số lần thực hiện. |
| Bước luyện | Nhiệm vụ phải tự làm, trung gian được cho sẵn, biểu thức/đáp án, thao tác được thực hiện, biến thể phải phủ. |
| Sinh câu | Generator đích được tái sử dụng, cách chiếu thành câu bước, pool/canonical key/exposure key, quota20 và seed. |
| Thời gian | d đích, B/T đích, H, trọng số, T/B thực thi từng bước, ghi chú giả định/override. |
| Chấm và lưu | total20/minQualified18, policyVersion, contentVersion, benchmarkVersion và phạm vi tiến độ. |

Không có blueprint thì chưa đánh dấu dạng đã hỗ trợ. Cùng mã nhưng có nhiều nhiệm vụ như×25/×5 hoặc10%/50%: dùng cấu hình phương pháp riêng cho từng nhiệm vụ, rồi trộn theo cơ cấu đúng phạm vi; không cộng các phương pháp thay thế thành một chuỗi bắt buộc.

## 3. Chia bước

1. Từ câu đích, viết phương pháp thành các thao tác có đầu vào/đầu ra và phụ thuộc rõ ràng.
2. Mỗi bước riêng tập một thao tác người chơi thực sự phải làm. Các đầu vào từ thao tác trước được cho sẵn; không bắt tính lại qua một yêu cầu ẩn.
3. Thêm bước ghép một phần chỉ khi việc giữ/chuyển trung gian tạo yêu cầu phối hợp cần luyện riêng.
4. Bước cuối đưa đề đích, bỏ hỗ trợ trung gian. Không cộng bước cuối như một thao tác mới vào chi phí.
5. Dạng chỉ cần nhận biết/nhớ một kết quả hoặc một thao tác thì có thể chỉ có một bước làm thẳng; không nhân đôi bài luyện giống nhau cho đủ ba bước.
6. Chỉ tăng bước khi tăng yêu cầu tư duy: nhớ/mượn, giữ trung gian, phối hợp hoặc tự chọn cách. Không tạo một bước mới chỉ vì số lớn hơn.
7. Nếu thao tác lặp nhiều lần trong câu đích, tính đủ số lần trong ngân sách; không mặc nhiên tạo một bài20 câu giống nhau cho từng lần lặp. Các nhánh lựa chọn chỉ tính nhánh đang được thực hiện.
8. Khi tự làm câu hoàn chỉnh, chấp nhận mọi cách giải đúng; phương pháp tham chiếu phục vụ biên soạn và hướng dẫn.

## 4. Sinh bộ câu hỏi

**Sinh câu đích hợp lệ trước, tính toàn bộ trung gian bằng cùng bộ giải, rồi chiếu thành câu của bước cần luyện.** Không sinh phép con ngẫu nhiên ngoài miền nguồn. Contentv2 có nhóm nguồn được định nghĩa trước theo rule gộp; không mở miền tùy lúc thiếu câu. Ví dụ với n=34, câu đích34×11 có trung gian340; bước1 hỏi34×10, bước2 hỏi340+34, bước cuối hỏi34×11.

Mỗi bước có20 câu chính, khóa danh sách/cơ cấu và cấu hình chấm khi bắt đầu. Câu hướng dẫn và các ô nhập trung gian trong lời giải không tự trở thành câu chính hoặc credit độc lập.

Quy tắc quota:

- Chỉ chia nhóm theo biến thể quan trọng của nhiệm vụ đang tập: không nhớ/có nhớ, nhớ lan, nhóm phép hoặc phương pháp trong miền. Không lấy nguyên mọi nhãn của bước cuối áp cho bước con nếu chúng không đổi thao tác của bước đó.
- Giữ tỷ lệ nội dung đã được duyệt khi còn phù hợp miền mới. Nếu chưa có tỷ lệ: phủ mỗi nhóm quan trọng ít nhất một câu, chia phần còn lại cân bằng trong giới hạn kho; phần dư xử lý theo thứ tự nhóm cố định. Đây là mặc định biên soạn mới, không sửa blueprint cũ đang chạy.
- Quota là số nguyên tổng20, không vượt số đề khả dụng; nhóm trống/không đủ coverage phải báo thiếu và đề xuất biên soạn lại, không tự thu hẹp miền đã duyệt để đủ bộ. Nếu hơn20 nhóm bắt buộc, đề xuất tách scope/bước hợp lý thay vì tuyên bố một bộ20 phủ được tất cả.
- Kiểm tra khả năng cấp đề cho cả đường và các bước tiếp theo, tránh bước đầu dùng hết kho cần cho bước cuối. Quota chưa khả thi không được tự lặp để lấp.

Trong bộ, ưu tiên các cấu trúc đơn giản trước rồi đưa đầy đủ biến thể đã khóa, xáo trộn có seed trong nhóm; không đổi cơ cấu để cứu điểm khi người chơi sai. Bộ trộn/làm thẳng không lộ trước thứ tự để người chơi dựa vào mẫu đáp án.

Chống lộ: cùng đề đổi thứ tự toán hạng hoặc cách viết không tự là fact mới. Giữ key liên hệ giữa câu đích và câu chiếu để tránh lộ đáp án ngay trước câu được chấm. Việc đã gặp câu ở lượt trước không còn tự loại câu khỏi lượt luyện lại theo quyết định ở mục 4.1; không sửa điểm của câu đã được trợ giúp trong lượt hiện tại.

**Miền nhỏ/thiếu kho:** giữ 20 fact khác nhau trong một bài và cơ cấu nhóm đã duyệt. Nếu bản thân miền không đủ 20 fact hoặc không phủ được nhóm bắt buộc, vẫn cần biên soạn/gộp theo [rule gộp](practice-operation-pool-rules.md); không tự rút bộ hay lặp fact để lấp. Lịch sử gặp câu ở lượt trước không phải lý do chặn luyện lại theo rule mới dưới đây. Runtime 306ffed chưa áp dụng thay đổi này.

### 4.1. Luyện lại ngay — đã chốt, chưa implement

Huy xác nhận “ok chốt như thế” sau đề xuất bỏ chặn 24 giờ đối với luyện lại. [Nguồn/lý do và phạm vi](../decisions/2026-10-23-practice-immediate-retry.md).

1. Mỗi lượt vẫn 20 fact khác nhau; 7 × 8 và 8 × 7 không được tính thành hai câu riêng trong cùng lượt.
2. Giữa các lượt được dùng lại câu đã gặp. Ưu tiên câu chưa gặp hoặc lâu chưa gặp; khi thiếu, lấy lại câu cũ trong đúng miền, không bắt chờ 24 giờ.
3. Xáo thứ tự giữa các lượt, đổi chiều toán hạng cộng/nhân khi vẫn đúng nhiệm vụ. Không biến phép chia/trừ thành phép đảo hoặc câu tìm ẩn để lấp kho; không bắt căn/lũy thừa có biến thể đảo giả.
4. Giữ miền, tỷ lệ biến thể, phủ thành viên nhóm và benchmark nguồn của từng câu. Không tự tăng độ khó hoặc nới mốc để sinh đủ đề.
5. Pass vẫn 18/20 đúng lần gửi đầu, timing hợp lệ và t < T của câu. “Tự làm” được xét trong lượt hiện tại; không đồng nghĩa chưa từng gặp câu trong 24 giờ. Câu sai/đã xem lời giải ở lượt trước có thể được tính đạt khi tự làm đúng, đủ nhanh ở lượt sau; điểm lượt trước giữ nguyên.

Rule này chốt khả năng luyện lại, chưa phải nghiệm thu toàn bộ UI/UX hoặc migration phiên cũ. Không tự đổi luật game/legacy. Khi triển khai, việc giữ trước câu cho bước sau/bài lưu không được tiếp tục tạo chặn 24 giờ trá hình đối với lượt luyện lại; vẫn bảo vệ câu đang chấm khỏi trợ giúp ngay tại câu đó.

## 5. Benchmark: từ câu đích xuống các bước

Tính theo từng cấu hình đích/phạm vi; nếu một bộ chứa nhiều d nguồn, mỗi câu lấy đúng profile nguồn, không lấy một d chung bằng mean hoặc d lớn nhất để nới cả bộ.

### 5.1. Neo mốc câu đích

`Bđích_ms=max(3000,round(2600×dđích))`

`Tđích_ms=0,6×Bđích_ms`

T là mốc đạt, B là toàn thanh. Không lấy tiếp60% củaT, không dùng ngân sách Tower hoặc benchmark mean Nước Rút thay cho công thức đã chọn. Không sửa d của game thật khi biên soạn phần luyện mới.

### 5.2. Tách phần đọc/nhập

Mặc định khởi tạo chung:

`H=min(1500ms,Tđích/2)`

`R=Tđích−H`

Dành H cho một lần đọc/nhận dạng và nhập/gửi, phần R cho toàn bộ tính/phối hợp. Mốc1.500ms kế thừa mẫu Nhân11; chặn tại một nửa T giúp ngân sách ngắn vẫn còn phần tính. Đây là quy ước mới của Codex để khởi tạo, không phải phép đo và không phải d thô. Một miền có biểu diễn dài hoặc yêu cầu nhập khác cần override H có lý do và version, không tự cộng phí0,3s/chữ số từ nhánh legacy.

### 5.3. Chia ngân sách tính bằng trọng số

| Trọng số mặc định | Thao tác |
| ---: | --- |
| 1 | Chuyển hàng thập phân, thêm/bớt0 theo cấu trúc hoặc chép/nhận dạng một thành phần. |
| 2 | Một phép cơ bản không nhớ/mượn; tra bảng nhân/chia hoặc kết quả quen thuộc trong miền đã định. |
| 3 | Một phép có nhớ/mượn/nhớ lan, hoặc cần giữ và cập nhật trung gian trong khi thực hiện phép đó. |

Mỗi thao tác chỉ nhận một mức; không cộng cả2 và3 cho cùng một phép. Không gộp nhiều phép tính độc lập thành một thao tác trọng số3; tách chúng trước. Nếu một bước bao nhiều biến thể dùng chung mốc, chọn mức cao nhất cần cho scope đó và ghi rõ; không tự tăng thêm mỗi khi xuất hiện một chữ số. Phân loại theo cấu trúc, không theo thứ tự bước trong bài.

Gọi các lần thao tác trong đúng phương pháp là1…k, trọng số w_i. Khi có lặp, tổng trọng số tính đủ số lần thực hiện. Với W=Σw_i:

`C_i=R×w_i/W`

Do đó `ΣC_i+H=Tđích`. Phần phối hợp ởv1 nằm trong ngân sách tính/phân loại trên, chưa có khoảnG cộng thêm ngoài tổng. Mọi override trọng số phải có phương pháp, lý do và version; không trình bày các trọng số này như giá thành đã đo được.

### 5.4. Mốc của từng bước

Bước chỉ yêu cầu tập các thao tác thuộc tập S thì có mốc thô:

`T_bước_thô=H+Σ(C_i với i thuộc S)`

Một thao tác: H+C_i. Ghép một phần: H+tổng phần phải tự làm. Làm thẳng: Tđích. Phần được cho sẵn không bị cộng vào thời gian tính của bước, chỉ có H một lần cho toàn câu.

Đổi sang thanh thực thi:

`B_bước=max(3000,round(T_bước_thô/0,6))`

`T_bước=0,6×B_bước`

Sàn3.000ms khiến một số bước dễ có mốc đạt tối thiểu1.800ms. Đây là nới do engine, phải lưu cả mốc thô và mốc thực thi; không âm thầm làm thanh và gate khác nhau. Không cộng các T_bước đã nới sàn để sửa Tđích. Nếu cần d cho bước con, d_bước=B_bước/2600, giữ đủ chính xác; không làm tròn d trước rồi sinh ra mốc khác.

Bước con được neo theo đích của blueprint, không mặc nhiên trở thành benchmark toàn cục của thao tác đó ở mọi dạng khác. Tái sử dụng tiến độ xuyên blueprint cần tương thích nội dung và mốc, không tự cấp completion vì cùng tên thao tác.

## 6. Pass và trải nghiệm

Mỗi bước20 câu chính; pass khi ít nhất18 câu đồng thời đúng độc lập lần gửi đầu, không xem trợ giúp/đáp án chính câu, timing hợp lệ và t<T_bước của chính câu. Không lấy mean, không lấy câu nhanh bù câu chậm. Không kéo dài bài đến khi gom đủ20 câu đúng; không thêm bài thi riêng để kiểm tra lại cùng gate.

Đúng chậm vẫn là đúng toán nhưng chưa đạt tốc độ. Sai được phản hồi/hướng dẫn đúng thao tác rồi có câu mới để tự làm; câu đã sai/đã lộ không được sửa thành credit. Không thêm câu trả nợ hoặc mất bước đã đạt. Timing bị gián đoạn phải có trạng thái riêng và cơ chế xử lý được khóa trước khi triển khai, không bịa thời gian hoặc gọi là sai toán.

Đạt bước → bước sau trong cùng đường; chưa đạt → luyện lại bước đó; nghỉ/resume giữ câu, vị trí, tiến độ và cấu hình đã khóa. Đạt bước cuối xác nhận đạt dạng/phạm vi của bản luyện, không tự ghi thành tích qua bàn của mode thật. Dùng lại QuestionBoard/NumPad/thanh/feedback; luật mất tim/điểm/hết thanh cần cấu hình riêng, không được suy từ mốc60%.

## 7. Nhân11 — ví dụ kiểm tra công thức

M4 d2,5 → B6.500ms/T3.900ms. H=min(1.500,1.950)=1.500ms; R2.400ms. Nhân10 trọng số1, cộng thêm trong scope có nhớ trọng số3 → C1=600ms/C2=1.800ms.

| Bước | Câu minh họa | T đạt | B toàn thanh |
| --- | --- | ---: | ---: |
| Nhân10 | 23×10=? | 2.100ms | 3.500ms |
| Cộng thêm | 340+34=? | 3.300ms | 5.500ms |
| Làm thẳng | 46×11=? | 3.900ms | 6.500ms |

Mỗi bước20 câu/pass18 đúng độc lập đủ nhanh. Miền giữ n12–97, loại bội11. Không dùng lại cùng n sau khi lời giải hoặc bước cộng đã lộ đáp án câu đích để công nhận làm thẳng độc lập. [Cấu hình mẫu](practice-m4-pilot.md).

## 8. Bàn giao và điều kiện áp dụng

Mỗi blueprint phải qua: phép chiếu/đáp án đúng; thao tác và trung gian được cho đúng bước; quota/pool khả thi; không lộ đáp án; tổng ngân sách giữ mốc đích; thanh/gate nhất quán sau làm tròn và sàn;20/18 đúng theo từng câu; version/resume không đổi phiên cũ. Kiểm thử chức năng khác với nghiệm thu giao diện hoặc hiệu quả học.

Nội dung65 dạng/119 chặng cũ là nguồn để biên soạn, chưa tự trở thành blueprint mới. Bản tích hợp local hiện biên soạn lại ma trận trong trainingOperationsContent.ts và flow/chấm/lưu theo policy riêng. Bàn giao hai chat là mốc điều phối trước yêu cầu triển khai tại chat này; không sửa global8/7 hoặc reset tiến độ để đồng bộ.

Spec này chốt framework chung và mặc định khởi tạo để dùng nhất quán. Đã có mapping65 dạng và runtime local kèm kiểm thử; còn thiếu kho ở một số đường và chưa deploy. [Báo cáo triển khai](../../outputs/practice-operation-implementation-2026-10-23/README.md) ghi phạm vi đã kiểm tra, không coi mapping là nghiệm thu sư phạm. Nguồn lịch sử và quyết định: [decision](../decisions/2026-10-23-practice-operation-path.md), [nhật ký Draft](practice-operation-path-draft.md), [bàn giao hai chat](../engineering/practice-operation-alignment.md). Các phương án dđích3,2 và mượn P1/C2/C3 đã được thay trong hướng hiện tại; không dùng lại làm policy.
