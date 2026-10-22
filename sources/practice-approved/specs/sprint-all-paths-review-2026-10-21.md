# Review toàn bộ path luyện Nước Rút — bản 2, đã review nội dung

> **Cấu hình câu đã hoàn thiện:** [spec chọn/sinh câu cho 29 dạng](sprint-practice-question-generation-spec-2026-10-21.md) quy định từng kiểu, điều kiện sinh, pool, cặp thử, câu thay thế và ghi tiến độ. Dùng bản này cho nội dung từng đoạn; giữ rule điều phối chung, benchmark và P2 v4.0 đã chốt. F của 28 mã ngoài P2 là hướng dẫn tại A, không thêm quota nền trùng A.

> **Đính chính phạm vi:** benchmark và điều kiện pass đã chốt tiếp tục có hiệu lực. Phần review trước đã nhầm khi coi các ngưỡng đó là quyết định phải mở lại. Giữ nguyên một đúng độc lập/mốc, đủ mốc thì qua bước, hai câu thử và tuyến đã chốt; với P2 giữ bộ 12 ≥11/12, tốc độ xét cùng bộ theo T và điều kiện timing trong v4.0. P2 giữ cấu hình đã chốt; bản 2 chỉ sửa lỗ hổng gán mốc nội dung và bổ sung hướng dẫn như ghi ở phần 1A.

Ngày 21/10/2026. Phạm vi: Nước Rút `s7` / `sprint-mastery-v3` trong checkout đã đọc. Đây là **nội dung đã được tự review và sửa ở mức thiết kế**, chưa phải cấu hình được triển khai hay được kiểm chứng bằng hiệu quả học thực tế. Không sửa code game, không truy vấn production, không tính lại benchmark người chơi.

## 1. Kết luận và phạm vi

Review đủ **29 mã trong phạm vi bao phủ bảo thủ của Nước Rút hiện tại**: 18 mã đề nền và 11 mã thêm theo bậc. Bộ thử 10 dạng trước chỉ có 9 mã trong phạm vi này; D4 là dạng tham khảo ngoài phạm vi Nước Rút đang xét. Bổ sung 20 mã còn thiếu. Không mở sang các chế độ khác.

Miền đề nền được chặn trên bằng độ khó mục tiêu tối đa trước câu đúng thứ 20: khoảng 2,9092. Sau sai/bỏ, độ khó giảm và có giai đoạn hồi phục, không làm trần này cao hơn. Lấy tất cả mã đã mở có d không vượt trần để tránh bỏ sót đường hồi phục/kho câu hết. Đây là **phạm vi cần bao phủ**, không khẳng định mọi mã có tần suất thực tế như nhau hoặc chắc chắn xuất hiện trong ván đi thẳng.

Đối chiếu nguồn `skills.ts`, `sprintMastery.ts`, `modes.ts`, `progression.ts`, `questions.ts`, `run.ts`. Chạy cục bộ 1.000 seed × 5 bậc, luôn trả lời đúng: thấy 27/29 mã; S1 và X1 chưa xuất hiện trong lượt đối chiếu đó, được giữ trong phần dự phòng của miền đề nền, chưa gọi là dạng phổ biến thực tế. Không lấy 5.000 ván giả lập làm dữ liệu học hay phân bố người chơi.

Lưu ý kỹ thuật khi đọc phạm vi: bộ chống trùng giữ pacing theo skill nền được chọn, không theo d của câu mastery thay thế. Vì vậy không tự mở rộng đề nền tới d của các câu bậc cao và đưa nhầm D4/S4/P4 vào phạm vi.

| Mã | Nguồn phạm vi | Số cách viết trong pool |
|---|---|---:|
| C1 | Đề nền | 49 |
| C2 | Đề nền | 252 |
| C3 | Đề nền | 387 |
| C4 | Đề nền | 396 |
| C5 | Đề nền | 1,296 |
| C5a | Đề nền | 1,540 |
| C5b | Đề nền | 540 |
| C6 | Thêm theo bậc | 3,645 |
| C7 | Thêm theo bậc | 1,620 |
| C8 | Thêm theo bậc | 32,400 |
| C9 | Thêm theo bậc | 32,400 |
| M1 | Đề nền | 48 |
| M2 | Đề nền | 40 |
| M3 | Đề nền | 29 |
| M4 | Đề nền | 79 |
| M4a | Đề nền | 39 |
| M5 | Thêm theo bậc | 471 |
| M6 | Thêm theo bậc | 477 |
| D1 | Đề nền | 28 |
| D2 | Đề nền | 28 |
| P1 | Đề nền | 338 |
| P2 | Thêm theo bậc | 269 |
| P3 | Thêm theo bậc | 245 |
| S1 | Dự phòng miền nền; chưa thấy trong replay đi thẳng | 10 |
| S2 | Đề nền | 7 |
| X1 | Dự phòng miền nền; chưa thấy trong replay đi thẳng | 112 |
| X2 | Thêm theo bậc | 3,724 |
| X3 | Thêm theo bậc | 4,761 |
| X5 | Thêm theo bậc | 17,969 |

Số đề ở bảng là số cách viết có thứ tự của bộ sinh đã liệt kê hết; không phải số bằng chứng độc lập. Đổi chỗ hai số cộng/nhân không biến thành một bài mới để chứng minh học. Các phân bố sinh có thể không đều; đếm pool không cho biết tần suất game.

## 1A. Kết quả review nội dung từng dạng

Đã tự review đủ ba tiêu chí: có cách dạy trọn bài, thứ tự thao tác hợp lý và câu đại diện phủ đúng miền. “Giữ” nghĩa là cấu trúc đủ hợp lý ở mức thiết kế; vẫn có thể bổ sung lời giải để tài liệu dùng được. Các sửa đổi bên dưới đã được áp vào nội dung tài liệu, không cần người dùng review lại từ đầu.

| Dạng | Kết luận và xử lý |
|---|---|
| C1 | Sửa nền: có cả cộng dưới 10 và bù qua 10; không chỉ dạy cặp đủ 10. |
| C2 | Giữ cấu trúc; bổ sung giải thích giữ hàng chục. |
| C3 | Giữ cấu trúc; giải thích chuyển sang 100 ngay tại đoạn cần dùng. |
| C4 | Gộp số đầu tròn chục vào A; cùng thao tác, không thêm cấp B. |
| C5 | Giữ; dạy ghép chục và đơn vị qua một kết quả trung gian. |
| C5a | Giữ; giải thích trừ hai phần và trường hợp đơn vị bằng 0. |
| C5b | Giữ; phạm vi nhỏ dùng chung cách dạy C6, không thêm qua 100. |
| C6 | Giữ; phần qua trăm có hướng dẫn cụ thể, không học lại nền. |
| C7 | Giữ; cặp thử khác đáp án, bổ sung cách giải hai số sát nhau. |
| C8 | Giữ tuyến đã sửa; không để nhớ nối tiếp ở nền trước bài chỉ nhớ đơn vị. |
| C9 | Giữ; hướng dẫn riêng tình huống mượn sang trăm và đi qua chữ số 0. |
| M1 | Bổ sung cách tạo tích ×3 còn thiếu; một tích không đại diện cả bảng. |
| M2 | Bổ sung đủ cách hỗ trợ ×6/7/8/9; cặp thử dùng thừa số nhỏ hơn. |
| M3 | Giữ; giải thích giá trị hàng khi ghép hai tích. |
| M4 | Giữ; giải thích vì sao nhớ sang trăm, không chỉ dạy ghép chữ số. |
| M4a | Giữ; tích đơn vị có hai chữ số phải cộng vào tích chục. |
| M5 | Giữ hai nhánh; có lời giải đủ chia rồi nhân, không chỉ hỏi phép chia nền. |
| M6 | Giữ; độ phủ bảng nhân nằm trong A, không xếp bậc theo độ dài đáp án. |
| D1 | Giữ; minh họa quan hệ nhân/chia rồi bỏ gợi ý khi tự làm. |
| D2 | Sửa nền và cặp thử cho nhẹ hơn; không thêm chuẩn pass mới. |
| P1 | Giữ hai nhánh; bổ sung chia đôi số không thuận. |
| P2 | Giữ S1–S8; sửa bốn câu tròn trăm không có mốc; bổ sung sáu thẻ hướng dẫn. |
| P3 | Gộp đổi tử vào A; không tạo bước B chỉ vì đổi phân số. |
| S1 | Giữ ý nghĩa bình phương; dùng cặp thử nhỏ hơn, không bắt nhớ cả tập. |
| S2 | Giữ phép đảo bình phương; chọn câu thử dễ nhận biết, ghi rõ pool chỉ bảy đề. |
| X1 | Giữ; giải thích phần thiếu và hai vị trí ẩn. |
| X2 | Giữ; hướng dẫn đủ nhánh cộng/trừ sau khi nhân trước. |
| X3 | Giữ; nối phép đảo với trừ có/không mượn. |
| X5 | Sửa thứ tự câu trong B: tăng khó trong ngoặc trước rồi đến phần nhân. |

Với P2, phần sửa được áp vào spec hiện hành là phạm vi S5.3/S5.4, lời mô tả độ phủ S6 và các thẻ hướng dẫn. Số mốc, cặp thử, điều phối, pass và benchmark được giữ nguyên. Cấu hình kiểu còn thiếu đã được hoàn thiện trong [spec chọn/sinh câu](sprint-practice-question-generation-spec-2026-10-21.md); tài liệu này giữ vai trò giải thích kết quả review, chưa phải code game.

## 2. Sáu sửa đổi chung sau review

### 2.1. Mỗi bước phải có cách dạy, không chỉ có điều kiện sinh câu

Khi cần hướng dẫn, dùng **một ví dụ được giải thích → giảm hỗ trợ nếu cần → tự làm cả câu mới**. Người đã có bằng chứng hoặc qua cặp thử vào phần luyện theo rule đã chốt, không bắt xem lại hướng dẫn đầu mỗi bước. Ví dụ xem lời giải không tăng tiến độ độc lập; nếu F có mốc phải hoàn thành thì xem thẻ chưa đủ pass, vẫn cần tự làm câu mới theo cấu hình. Các thao tác nhỏ nằm trong hướng dẫn, không mặc định thành checkpoint hoặc quota mới.

**Thứ tự sử dụng câu:** log → cặp thử nếu thiếu căn cứ → hướng dẫn khi cần → câu luyện mới. Các số trong tài liệu là ví dụ biên soạn, không phải danh sách trình chiếu bắt buộc. Một đề đã dùng ở cặp thử/hướng dẫn không được tính lại như đề mới; chọn đề khác đúng kiểu khi chuyển bước. Mốc vẫn là mốc cũ, không tăng yêu cầu đúng để bù việc đã xem ví dụ.

Mọi path bên dưới nêu một chiến thuật tham chiếu để dạy; không suy người chơi dùng chiến thuật đó từ đáp án cuối, không bắt người đã có cách khác đúng phải đổi cách. Nhãn nhớ/mượn dùng mô tả đề và chọn câu, không phải chẩn đoán chắc chắn quá trình suy nghĩ.

### 2.2. Nền chỉ chuẩn bị cho bước tiếp theo

Không dùng bài nối tiếp khó để chuẩn bị cho bài chỉ nhớ một hàng. Những thao tác cần ở đoạn khó được giải thích ngay đầu đoạn khó. Không tạo cặp thử và một vòng quay về nền mới ở mọi đoạn.

### 2.3. Tách bước học và độ phủ câu hỏi

Một bước mới cần có thao tác hoặc yêu cầu phối hợp mới. Số to hơn, kết quả nhiều chữ số hơn, thương 13 so với 21 không tự tạo bước mới. Những thuộc tính chỉ để phủ nội dung nằm trong cùng bước. Không nhân mọi thuộc tính thành mọi tổ hợp mốc.

### 2.4. Giữ rule điều phối người chơi đã chốt, thu hẹp cách diễn giải

Ưu tiên log; chưa đủ thì thử hai câu dễ toàn phần đúng phạm vi. Hai câu đều chưa tự làm đúng → tuyến nền; ít nhất một đúng → vào tuyến toàn phần. Chốt đường một lần cho mỗi nhánh có cách giải khác nhau. Sai sau đó → hướng dẫn tại chỗ, câu tương đương, giữ tiến độ; không tăng quota, không tự kéo lùi.

Đây là **chính sách chọn nơi bắt đầu học**, không phải bằng chứng người chơi thành thạo mọi phần nền. Một câu thuận tính không được tự điền những mốc khác hoặc skip bước khó sau nó. Giữ “một câu mới đúng độc lập hoàn thành một mốc hẹp” cho tiến độ học; không gọi một mốc là mastery bền vững.

Cặp thử phải khác bài, khác đáp án, không đảo số hoặc cùng một tổng/tích để tạo hai bằng chứng. Phản hồi câu đầu có thể giúp học cách làm câu sau; câu sau vẫn là tự giải đề mới nếu không cho đáp án/trung gian của chính đề ấy, nhưng không gọi hai lần thử là hai phép đo độc lập trước học. Tránh cặp như 60−24 và 63−27 cùng ra 36.

Hai fail chỉ chốt tuyến nền, không khẳng định mọi thành phần nền đều yếu. Với nhánh rất đơn giản hoặc nhóm ghi nhớ, không tạo nền giả để áp đủ khuôn. “Nền” có thể chỉ là phần minh họa cách làm rồi vào luyện cùng miền.

### 2.5. Giữ chuẩn pass đã chốt, review nội dung dưới chuẩn đó

Một câu mới đúng độc lập hoàn thành một mốc; đủ mốc thì qua bước. Với P2, S7 dùng bộ 12 câu, ít nhất 11/12 đúng; S8 xét cùng bộ đạt độ đúng đó và mean tất cả câu đúng ≤ T, với điều kiện timing tương thích đã ghi trong v4.0. Chưa đạt thì học thêm và thử bộ mới, giữ tiến độ, không vá điểm hay thêm nợ sửa. Không yêu cầu quyết định lại các ngưỡng này.

“Xác nhận cần phủ” ở các mục bên dưới là yêu cầu chọn nội dung/câu đại diện, không thêm cổng pass ẩn. Các cấu hình của mã mới cần điền nội dung và tham số còn thiếu theo rule chung; không tự áp bộ 12 của P2 cho mọi mã, cũng không hủy ngưỡng đã cấu hình chỉ vì chưa được đo là tối ưu. Đề xuất 8 câu ≥7/8 trong bản thử 10 được giữ nguyên trạng thái đề xuất, không đồng nhất với chuẩn P2 đã chốt.

### 2.6. Cách hướng dẫn nhóm ghi nhớ

Bảng nhân, bình phương và căn có ngân hàng nhỏ. Không dùng một câu đúng để suy đã nhớ cả bảng. Nội dung hướng dẫn cần tiết kiệm các câu chưa lộ đáp án; giới hạn kho nhỏ phải được ghi rõ và xử lý bằng rule ôn đã chốt, không tạo một cổng pass mới.

Phân biệt **đã được hướng dẫn/đã ôn một phép tính** và **đã tự gọi lại kết quả không trợ giúp**. Cho phép ôn lại sau các bài xen kẽ, nhưng gắn nhãn ôn cùng sự kiện học, không tạo bằng chứng độc lập giả. Lần gọi lại sau một khoảng nghỉ cung cấp thông tin về khả năng nhớ; chưa gán một số phút/giờ tùy ý làm ngưỡng chung. Pool nhỏ là vấn đề chọn câu và cách hướng dẫn cần xử lý; không tự thêm cổng nhớ sau nghỉ hoặc thay điều kiện pass đã chốt.

## 3. Cộng và trừ — 11 mã

### C1 — cộng hai số một chữ số

**Miền:** a,b từ 3 đến 9. Review: chưa có path riêng trong bộ 10. Không nên dựng nhiều bước nhập thành phần cho các phép tính ngắn.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F, nếu cần | Cộng trong 10 bằng tích lũy thêm; khi vượt 10, tách số để bù đủ 10 rồi thêm phần còn lại | 3+4=7; 8+5=13 |
| A | Tự cộng, phủ tổng dưới 10, đúng 10, trên 10 trong cùng bước | 3+4=7; 4+6=10; 8+7=15 |

**Hướng dẫn mẫu:** Với 3+4, bắt đầu từ 4 rồi thêm ba đơn vị để được 7. Với 8+5, tách 5 thành 2 và 3: 8 thêm 2 là 10, thêm 3 là 13. Phần nền giải thích cả cộng dưới 10 lẫn bù qua 10.

**Thử:** 3+5=8; 4+7=11. Đúng giúp vào A, không chứng minh nhớ cả 49 cách viết. **Xác nhận cần phủ:** nhận ra cặp bù và làm cả câu khi trộn, không ép mọi người học lại cách đếm. Đảo 3+5 thành 5+3 không tính một bằng chứng mới. Luyện gọi lại nhanh chỉ dành cho phép tính còn chậm/sai, không bắt học hết bảng.

### C2 — hai chữ số cộng một chữ số, không nhớ

**Miền:** a=10t+u, t=1–9,u=1–7; b=2…9−u. Review: path mới; không thêm bài có nhớ vào đích C2.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | Giữ hàng chục: 23+4 = 20+(3+4), hướng dẫn rồi che trung gian | 23+4=27 |
| A | Tự cộng cả câu; thay hàng chục và mức cộng đơn vị, không tạo bước theo số lớn | 31+2=33; 72+7=79 |

**Hướng dẫn mẫu:** Với 23+4, giữ 20, cộng 3+4 được 7, ghép lại 27. Câu tự làm phải giữ đúng hàng chục khi đổi số, không chỉ trả lời phép 3+4.

**Thử:** 23+4=27; 51+6=57. **Xác nhận cần phủ:** kết quả đơn vị chưa đến 9/đúng 9, hàng chục thấp/cao; đây là phủ trong A, không bốn bậc. Nếu log đã đúng nhưng chậm, đi trôi chảy, không nhập lại 3+4.

### C3 — hai chữ số cộng một chữ số, có nhớ

**Miền:** a đơn vị 2–9; b=max(2,10−u)…9. Review: giữ chiến thuật bù chục, bổ sung cầu nối; việc qua 100 là biến thể giữ hàng, chưa khẳng định khó hơn bằng dữ liệu.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | Cả phép cộng có hướng dẫn bù chục: 27+5=27+3+2 | 27+5=32 |
| A | Tự làm qua chục: vừa đủ chục và còn dư | 36+4=40; 46+7=53 |
| B | Giữ cùng cách làm khi sang 100; giải thích 100 trước câu tự làm | 97+3=100; 98+7=105 |

**Hướng dẫn mẫu:** Với 27+5, cần 3 để đến 30; số 5 còn lại 2, nên kết quả 32. Qua 100 vẫn làm như vậy: 98 thêm 2 đến 100, phần còn lại của 7 là 5, được 105.

**Thử:** 24+6=30; 37+5=42. **Xác nhận cần phủ:** đủ chục, dư, chạm/vượt 100; không lấy 50% bài vượt 100 để tự so mean với game. Một câu A đúng chỉ bỏ học F, không hoàn thành B.

### C4 — hai chữ số trừ một chữ số, có mượn

**Miền:** a=10t+u,t=1–9,u=0–7; b=u+1…9. Review: bỏ việc coi b−u=1 và ≥2 là hai cấp học khác nhau; giữ chúng làm độ phủ.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | Trừ đến chục rồi trừ phần còn lại: 52−7=52−2−5 | 52−7=45 |
| A | Tự trừ khi số đầu có đơn vị dương | 32−3=29; 64−8=56 |
| Phủ trong A | Số đầu tròn chục: cùng cách lấy bớt từ một chục; dùng 30=20+10 để giải thích nếu cần | 30−4=26; 10−7=3 |

**Hướng dẫn mẫu:** Với 52−7, bớt 2 đến 50 rồi bớt tiếp 5 được 45. Với 30−4, lấy một chục trong 30: 20+(10−4)=26. Hai tình huống cùng nằm trong bước tự trừ, không dựng thêm cấp khó vì đơn vị bằng 0.

**Thử:** 32−3=29; 54−8=46. **Xác nhận cần phủ:** cả đơn vị 0 và >0, có kết quả một/hai chữ số. Không có mượn qua 100 trong miền này. Không gọi việc tự làm đúng hai câu đơn vị >0 là đã xác nhận nhóm đơn vị 0.

### C5 — hai chữ số cộng hai chữ số, không nhớ

**Miền:** tổng hai hàng chục ≤9; tổng hai đơn vị ≤9; cả chữ số đơn vị khác 0. Review: cần dạy ghép, không chỉ hỏi 40+30 và 7+2 riêng.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | Cộng chục của số thứ hai rồi cộng đơn vị; giữ kết quả: 23+14=23+10+4 | 23+14=37 |
| A | Tự giải, trộn các hàng chục/đơn vị hợp lệ | 42+35=77; 71+18=89 |

**Hướng dẫn mẫu:** Với 23+14, tách 14 thành 10 và 4: 23+10=33, sau đó 33+4=37. Nhấn vào việc giữ 33 rồi làm tiếp; không ghép chữ số của hai kết quả thành phần.

**Thử:** 23+14=37; 42+25=67. **Xác nhận cần phủ:** tổng gần/xa biên 9, cả hai phần đều được xử lý; không phát sinh bước mới chỉ vì 89 lớn hơn 37. Tín chỉ câu cộng một chữ số không thay bằng chứng ghép cả câu.

### C5a — hai chữ số trừ hai chữ số, không mượn

**Miền:** chục a=3–9; chục b=1…t_a−1; đơn vị a=2–9, b=1…u_a. Review: path mới; tránh thêm mượn ngoài đích.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | Trừ chục rồi trừ đơn vị, che kết quả trung gian | 67−24=43 |
| A | Tự làm, giữ phần đơn vị hoặc về đúng 0 ở đơn vị | 78−35=43; 54−24=30 |

**Hướng dẫn mẫu:** Với 67−24, tách 24 thành 20 và 4: 67−20=47, sau đó 47−4=43. Với 54−24, giữ số 34 sau khi trừ 20 rồi trừ tiếp 4 được 30.

**Thử:** 67−24=43; 85−32=53. **Xác nhận cần phủ:** đơn vị kết quả 0/>0, chênh chục nhỏ/lớn trong miền. Không dùng đúng một phép trừ thành phần để kết luận biết ghép.

### C5b — hai chữ số nhỏ cộng hai chữ số, có nhớ

**Miền:** a hàng chục 1–4, b hàng chục 1–3; đơn vị khác 0 và tổng ≥10. Kết quả tối đa 88. Review: nên dùng cùng cấu trúc nội dung C6, thu hẹp miền; không sao chép thành cách dạy khác.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | Ghép chục rồi qua chục ở đơn vị: 27+15=27+10+5 | 27+15=42 |
| A | Tự làm một lần nhớ; phủ tổng đơn vị đúng 10 và >10 | 24+16=40; 48+27=75 |

**Hướng dẫn mẫu:** Với 27+15: cộng 10 được 37; cộng 5 bằng cộng 3 tới 40 rồi thêm 2 được 42. Sau hướng dẫn, câu tự làm phải tự chọn cả phần chục lẫn phần đơn vị.

**Thử:** 23+17=40; 36+18=54. **Xác nhận cần phủ:** hai kiểu nhớ này khi trộn. Không thêm đoạn qua 100 vì không sinh được. Bằng chứng C6 chỉ nhập khi chính câu nằm trong miền C5b; không sao chép toàn bộ trạng thái đã hoàn thành từ mã khác.

### C6 — hai chữ số cộng hai chữ số, có nhớ

**Miền:** chục hai số 1–9; đơn vị 1–9 và tổng ≥10. Review: giữ hai đoạn toàn phần, sửa nền thành có hướng dẫn ghép cả bài.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | 27+15=27+10+5; hướng dẫn cách giữ số trung gian, không chỉ cộng 7+5 riêng | 27+15=42 |
| A | Tự làm khi kết quả dưới 100 | 23+17=40; 46+27=73 |
| B | Giữ cách ghép khi có hàng trăm; giải thích phần nhớ ở hàng chục | 47+53=100; 68+57=125 |

**Hướng dẫn mẫu:** Với 68+57: cộng 50 được 118; cộng 7 bằng thêm 2 đến 120 rồi thêm 5 được 125. Đoạn B thêm cách giữ hàng trăm, không yêu cầu học lại đoạn A.

**Thử:** 24+16=40; 37+25=62. **Xác nhận cần phủ:** tổng đơn vị đúng/vượt 10, kết quả dưới/đạt/vượt 100. Những độ phủ này không nhất thiết là năm mốc riêng. Không chia bước chỉ theo đáp án kết thúc bằng 0. A không tự skip B.

### C7 — hai chữ số trừ hai chữ số, có mượn

**Miền:** chục a>chục b, đơn vị a<đơn vị b. Review: sửa cặp thử cùng đáp án; thêm cách nối trừ chục và trừ phần đơn vị.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | 63−27=63−20−7; giải thích qua chục ở bước cuối, rồi bỏ gợi ý | 63−27=36 |
| A | Tự làm cả câu; số đầu có đơn vị dương hoặc 0 | 74−28=46; 80−36=44 |
| Phủ trong A | Hai số gần nhau, kết quả một chữ số; giới thiệu cách trừ phần còn lại nếu cần | 31−29=2 |

**Hướng dẫn mẫu:** Với 63−27: trừ 20 được 43; trừ 7 bằng bớt 3 đến 40 rồi bớt 4 được 36. Với 31−29, có thể trừ 20 rồi trừ 9, hoặc đếm chênh lệch từ 29 đến 31.

**Thử:** 63−27=36; 74−28=46. **Xác nhận cần phủ:** đơn vị a=0/>0 và chênh chục=1/≥2. Chênh chục nhỏ là biến thể, chưa đủ lý do thành một cấp khó bắt buộc. Không có mượn nhiều hàng trong C7.

### C8 — ba chữ số cộng hai chữ số, có nhớ

**Miền:** a=10k+u,k=10–89; b hàng chục 1–9; cả hai đơn vị 1–9 và tổng ≥10; đáp án ≤998. Review: **phải sửa** nền cũ chứa 398+7 trước các bài dễ và phần minh họa chung ngoài miền.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | Giữ ba chữ số, cộng chục rồi đơn vị trong bài chỉ nhớ một hàng: 124+18=124+10+8 | 124+18=142 |
| A | Tự làm khi tổng hai chữ số chục ≤8, chỉ nhớ đơn vị | 124+16=140; 243+28=271 |
| B | Thêm chuyển sang trăm: minh họa ngay tại B; phủ tổng chục=9 và ≥10 | 268+37=305; 268+57=325 |

**Hướng dẫn mẫu:** Bài chỉ nhớ một hàng: 124+18 → 134+8 → 142. Bài chuyển sang trăm: 268+37 → 298+7 → 305. Giải thích 298+2 tới 300 rồi thêm 5 ngay trong đoạn B; không đưa thao tác đó lên làm nền bắt buộc trước A.

**Thử:** 124+16=140; 243+28=271. **Xác nhận cần phủ:** một lần nhớ, phát sinh qua trăm do đơn vị, qua trăm từ phần chục; giữ miền ≤998. 398+7 có thể giải thích bên trong B, không còn là cổng nền trước A. Không gọi câu chỉ nhớ hàng chục là câu đích C8.

### C9 — ba chữ số trừ hai chữ số, có mượn

**Miền:** a=10k+u,k=10–89; b hàng chục 1–9, đơn vị a<b. Review: thiếu trong bộ 10 dù có ở bậc 5; cần tách đúng tình huống mượn sang trăm.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | 374−28=374−20−8; giữ số trung gian và trừ qua chục | 374−28=346 |
| A | Tự làm chỉ mượn tại đơn vị; chữ số chục a>chữ số chục b | 374−28=346; 560−24=536 |
| B | Cần lấy thêm một trăm; bao gồm chữ số chục 0 | 324−58=266; 304−18=286 |

**Hướng dẫn mẫu:** Với 324−58: trừ 50 được 274, rồi trừ 8 được 266. Với 304−18: trừ 10 được 294, trừ tiếp 8 được 286. Khi qua hàng trăm, giữ số trung gian đúng trước khi làm phần còn lại.

**Thử:** 374−28=346; 560−24=536. **Xác nhận cần phủ:** chục a>b và a≤b, có số đầu chục=0, kết quả hai/ba chữ số nếu chọn được theo blueprint. Không đưa 1.004−… vào path này. Không suy sai câu B thành chưa biết trừ một chữ số.

## 4. Nhân — 7 mã, M5 có hai nhánh

### M1 — bảng nhân 2–5

**Miền:** một thừa số 2–5, thừa số kia 2–9; có đổi thứ tự. Review: **nhóm ghi nhớ**, không áp một đúng/mốc rộng để gọi nhớ cả bảng.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | Nhóm bằng nhau: ×2 gấp đôi; ×3 bằng gấp đôi rồi thêm một nhóm; ×4 gấp đôi hai lần; ×5 lấy nửa ×10 | 3×7=21; 4×7=28 |
| A | Tự gọi lại các phép tính cần luyện; câu chưa biết được hướng dẫn rồi xen câu khác trước khi gọi lại | 2×8=16; 3×7=21; 5×9=45 |

**Hướng dẫn mẫu:** Ví dụ ×3: 3×7 là hai nhóm 7 cộng một nhóm 7, tức 14+7=21. ×4: gấp đôi 7 được 14 rồi gấp đôi thành 28. Chỉ mở cách tính cần cho phép đang vướng, không bắt học cả bốn mẹo trong một lượt.

**Thử:** 3×4=12; 5×7=35 chỉ chọn cách bắt đầu; không skip các tích chưa có bằng chứng. **Xác nhận cần phủ:** các phép tính thực sự yếu và khả năng nhớ khi không gợi cách; không buộc kiểm cả 48 cách viết. ×3 cần cách tạo kết quả, không giải thích bằng mẹo ×4 rồi coi đã đủ. Hai chiều 3×7/7×3 là một quan hệ nhân.

### M2 — bảng nhân 6–9

**Miền:** a=6–9,b=3–9, có đổi thứ tự. Review: dùng cùng hệ bằng chứng từng tích như M1; không tách thành bước “nhân ra hai chữ số”.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | Dùng tích quen: ×6=×5+×1; ×7=×5+×2; ×8 gấp đôi ba lần; ×9=×10−×1. Chỉ hướng dẫn phép đang vướng | 6×4=24; 7×8=56; 9×6=54 |
| A | Gọi lại các tích còn yếu khi trộn; giảm dần gợi ý chiến thuật | 6×7=42; 8×9=72 |

**Hướng dẫn mẫu:** Ví dụ 7×8: năm nhóm 8 là 40, hai nhóm 8 là 16, cộng thành 56. Ví dụ 9×6: mười nhóm 6 là 60, bỏ một nhóm 6 còn 54. Nếu người chơi biết ngay tích thì tiếp tục tự làm, không buộc nhẩm qua mẹo.

**Thử:** 6×3=18; 9×4=36. **Xác nhận cần phủ:** các quan hệ chưa chắc, không lấy một câu ×6 để suy biết ×7/×8/×9. Chấp nhận biết ngay đáp án, không bắt dùng mẹo. Khoảng nghỉ và gọi lại là gợi ý cách ôn, không thêm điều kiện pass sau khi người chơi đã đạt chuẩn đã công bố.

### M3 — hai chữ số nhân một chữ số, không nhớ

**Miền:** b=2–4; mỗi chữ số của a từ 1 đến floor(9/b). Pool chỉ 29 cách viết. Review: cần dạy phân phối và ghép hàng; không tạo nhiều mốc nhỏ đến hết đề mới.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | 23×3=(20×3)+(3×3); minh họa 60+9, rồi tự ghép | 23×3=69 |
| A | Tự làm, phủ các thừa số 2/3/4 trong miền, không có nhớ | 34×2=68; 22×4=88 |

**Hướng dẫn mẫu:** Với 23×3: phần 20 nhân 3 là 60, phần 3 nhân 3 là 9, cộng lại 69. Cả hai tích phần phải giữ giá trị hàng, không ghép nối “60” với “9”.

**Thử:** 12×3=36; 21×4=84. **Xác nhận cần phủ:** cả phần chục và đơn vị, thay multiplier; không thêm ×5/×9 hoặc chữ số làm phát sinh nhớ. Kết quả 12×4 không chứng minh đã nhớ toàn bộ bảng nhân 4.

### M4 — nhân 11 hai chữ số

**Miền:** N=12–97, loại bội 11. Review: **phải sửa** nền chỉ hỏi tổng hai chữ số; thay cặp thử có 20×11 quá đặc biệt bằng hai câu không tận cùng 0.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | 23×11=230+23; từ đó chỉ ra vai trò hàng trăm/chục/đơn vị, không dạy mẹo ghép vô cớ | 23×11=253 |
| A | Tự ghép khi tổng hai chữ số <10; số tận cùng 0 chỉ là độ phủ | 34×11=374; 20×11=220 |
| B | Giải thích mang phần chục của tổng sang hàng trăm rồi tự làm | 46×11=506; 78×11=858 |

**Hướng dẫn mẫu:** Với 23×11: 230+23=253, từ đó thấy chữ số giữa bằng 2+3. Với 46×11: 460+46=506; tổng 4+6=10 đóng góp 100, nên hàng trăm tăng một và hàng chục bằng 0. Cách cộng N×10+N luôn được chấp nhận.

**Thử:** 23×11=253; 34×11=374. **Xác nhận cần phủ:** tổng chữ số <10,=10,>10 và một số tận cùng 0; không biến mỗi điều kiện thành một bước. Đúng 20×11 đơn lẻ chỉ ghi kiểu thuận tính, không chứng minh ghép hai chữ số không bằng 0. Không đưa 22×11 làm câu đích của contract này.

### M4a — hai chữ số nhỏ nhân 3 hoặc 4, có nhớ

**Miền:** chục a=1–3, đơn vị u=ceil(10/b)…9,b=3/4. Review: dùng cùng cách dạy M6 nhưng miền nhỏ; kết quả hai/ba chữ số không phải bậc học mới.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | Tách chục/đơn vị và ghép phần nhớ: 17×3=30+21 | 17×3=51 |
| A | Tự làm với ×3/×4, phần ghép tổng cuối có thể qua 100 | 16×4=64; 37×4=148 |

**Hướng dẫn mẫu:** Với 17×3: 10×3=30 và 7×3=21; cộng 30+21=51. Phần 21 gồm hai chục và một đơn vị, không thể ghép thành 321.

**Thử:** 14×3=42; 16×4=64. **Xác nhận cần phủ:** ×3/×4; nhớ từ đơn vị; phần tích chục cộng phần nhớ. Không thêm đoạn bảng nhân 8–9. Từ M6 chỉ nhập bằng chứng câu đúng miền, không coi mã khó hơn tự hoàn thành mọi kiểu nhỏ.

### M5 — nhánh nhân 25

**Miền nhánh:** N=12–96, chia hết 4; 22 đề, không phải toàn bộ số hai chữ số. Review: hai bước biến đổi phải có cầu nối rõ, nền chia 4 không đủ một mình.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | Vì 4×25=100, lấy số nhóm 4 rồi nhân 100; hướng dẫn toàn bài trên số thuận | 80×25=2000 |
| A | Tự làm phép biến đổi trọn vẹn trên N chia hết 20, phần tư tròn chục hoặc tận cùng 5 | 40×25=1000; 60×25=1500 |
| B | Cùng biến đổi trên các N còn lại; hướng dẫn giữ phần dư khi chia đôi nếu cần | 32×25=800; 76×25=1900 |

**Hướng dẫn mẫu:** Với 80×25, cứ bốn số 25 thành 100. 80÷4=20 nhóm, nên kết quả 20×100=2000. Với 76×25, chia đôi 76 được 38 rồi chia đôi 19, sau đó nhân 100 được 1900.

**Thử:** 40×25=1000; 60×25=1500. **Xác nhận cần phủ:** tự chọn biến đổi và hoàn tất; có N÷4 một/hai chữ số và mức xử lý chia khác nhau. A/B là phân chia nội dung thuận để hướng dẫn, chưa chứng minh mọi câu A dễ hơn mọi câu B; ví dụ có người đã nhớ ngay 28÷4. Với chiến thuật chia 4 trực tiếp, không gán “có phần dư chia đôi” là lỗi của người chơi; chỉ là cấu trúc chọn câu.

### M5 — nhánh nhân 5

**Miền nhánh:** N chẵn 102–998; 449 đề. Review: **phải bỏ** tận cùng 0/khác 0 làm đại diện “chia đôi thuận/không thuận”; ví dụ 190÷2 vẫn có chuyển phần dư nội bộ.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | 5 là một nửa 10: lấy một nửa N rồi nhân 10; dạy toàn phép, giữ giá trị hàng | 240×5=1200 |
| A | Tự làm khi chia đôi không phải chuyển phần dư giữa chữ số | 248×5=1240; 420×5=2100 |
| B | Xử lý chia đôi có chuyển phần dư; hướng dẫn ngay đầu B | 378×5=1890; 190×5=950 |

**Hướng dẫn mẫu:** Với 240×5, lấy một nửa 240 được 120 rồi nhân 10 thành 1200. Với 378, có thể chia 360 và 18 thành 180 và 9, được 189; nhân 10 thành 1890. Giải thích giá trị của phép biến đổi trước khi rèn nhanh.

**Thử:** 248×5=1240; 426×5=2130. **Xác nhận cần phủ:** chia đôi không/có chuyển dư; kết quả ba/bốn chữ số là phủ thêm, không bốn bước. Chuyển dư ở đây được xác định theo phép chia từ trái, không suy người chơi dùng phép chia đó. Đạt nhánh ×25 không tự skip ×5. Bộ đo timing M5 phải giữ đúng cơ cấu nhánh hoặc hiệu chỉnh riêng, không mặc nhiên lấy bộ cân bằng 50/50 so với game sinh 60/40.

### M6 — hai chữ số nhân một chữ số, có nhớ

**Miền:** b=max(3,ceil(10/u))…9,u=2–9,chục a=1–9. Review: **phải sửa** thứ tự theo kết quả hai/ba chữ số; thay bằng hiểu tích phần và ghép, b=3–9 dùng để phủ bảng nhân.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | Làm toàn bài có hướng dẫn: 16×3=30+18; chỉ ra vì sao 18 không phải chữ số để ghép nối | 16×3=48 |
| A | Tự phối hợp hai tích phần; bắt đầu các tích quen như ×3/×4, rồi trộn | 27×4=108; 47×6=282 |
| Phủ trong A | Tích bảng nhân khác nhau và phần nhớ 1 hoặc lớn hơn; không có hai mức nhớ máy móc | 98×9=882 |

**Hướng dẫn mẫu:** Với 47×6, phần chục là 40×6=240, phần đơn vị là 7×6=42; cộng 240+42=282. Giữ nguyên hai tích rồi ghép; chọn multiplier quen trước khi trộn các bảng nhân còn lại.

**Thử:** 14×3=42; 16×4=64. **Xác nhận cần phủ:** multiplier thấp/cao, phần nhớ nhỏ/lớn, cả phép ghép. Không mặc định ×9 khó hơn ×4 hoặc kết quả ba chữ số khó hơn hai. Nếu bảng nhân là chỗ vướng, hướng dẫn tại bài hiện tại; không mở vòng tự chẩn đoán quay về M2. Từ đáp án cuối chưa thể khẳng định sai ở bảng nhân hay ghép.

## 5. Chia — 2 mã

### D1 — chia hết theo bảng 2–5

**Miền:** số chia 2–5, thương 3–9. Review: cần nối phép nhân và phép chia, rồi luyện gọi lại; không chia theo số bị chia một/hai chữ số thành hai kỹ năng.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | 4×7=28 nên 28÷4=7; nếu chưa nhớ tích thì minh họa nhóm bằng nhau | 28÷4=7 |
| A | Tự tìm thương trong bảng, trộn số chia và bỏ gợi ý nhân | 18÷3=6; 45÷5=9 |

**Hướng dẫn mẫu:** Với 28÷4, tìm số nhóm 4 tạo ra 28. Vì 4×7=28 nên có 7 nhóm. Sau đó hỏi câu chia mới không hiển thị phép nhân gợi ý.

**Thử:** 12÷3=4; 35÷5=7. **Xác nhận cần phủ:** những quan hệ chia còn thiếu; đúng một ÷3 không suy biết cả ÷2–5. Kết quả nhân có thể hỗ trợ chọn điểm vào nhưng chưa tự điền bằng chứng gọi lại phép chia trong ngữ cảnh chia. Không bắt trả lời tất cả 28 câu nếu log đã chỉ rõ một vài phép còn yếu.

### D2 — chia hết theo bảng 6–9

**Miền:** số chia 6–9, thương 3–9. Review: như D1, nhưng các tích tham chiếu lớn hơn; không dùng bài ghép thương hai chữ số D4 làm nền.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | Tìm số nhóm bằng nhau; bắt đầu tích nhỏ: 6×4=24 nên 24÷6=4, rồi mở rộng theo số chia đang luyện | 24÷6=4 |
| A | Tự gọi thương khi trộn, gợi ý giảm dần ở các quan hệ chưa biết | 42÷6=7; 72÷9=8 |

**Hướng dẫn mẫu:** Với 24÷6, bốn nhóm 6 tạo ra 24 nên thương là 4. Khi đã hiểu phép đảo, chuyển sang các quan hệ khác như 56÷7; không mặc định từ một thương đúng là biết mọi số chia.

**Thử:** 18÷6=3; 36÷9=4. **Xác nhận cần phủ:** số chia/nghịch đảo còn yếu, tránh hai câu thử cùng đáp án. Dùng cách hướng dẫn quan hệ nhân/chia như M1/M2; không tạo ngưỡng pass riêng hoặc kết luận chắc cả bảng từ 1–2 câu.

## 6. Phần trăm và phân số — 3 mã, nhiều nhánh

### P1 — 10% và 50%

**Miền:** 10% của N=30–990, N chia hết 10; 50% của N chẵn 20–500. Review: tên “số tròn” không được dùng để suy 50% luôn dễ chia đôi.

| Nhánh | Đường đề xuất và cách dạy | Câu đại diện |
|---|---|---|
| 10% | F: một phần mười → A: tự lấy N÷10; độ dài hai/ba chữ số là độ phủ | 10% của 80=8; 10% của 470=47 |
| 50% | F: một nửa → A: chia đôi thuận → B: chia đôi có chuyển phần dư nếu cần | 50% của 248=124; 50% của 378=189 |

**Hướng dẫn mẫu:** 10% của 470 là một phần mười, bằng 47. 50% của 378 là một nửa: có thể lấy nửa 360 là 180 và nửa 18 là 9, cộng được 189. Hai nhánh có thao tác khác nhau nên cần bằng chứng riêng.

**Thử nhánh 10%:** 10% của 80=8; 10% của 240=24. **Thử nhánh 50%:** 50% của 48=24; 50% của 64=32. Chọn nhánh còn thiếu theo bằng chứng, không mặc định làm cả hai cặp nếu log đã rõ. **Xác nhận cần phủ:** nhận diện tỷ lệ và thao tác phù hợp khi trộn; không đúng 10% rồi bỏ 50%.

### P2 — nhánh 25%

**Miền:** N=20–400, chia hết 4. **Kết luận review:** giữ S1→S2 và 4+4 mốc đã chốt; bổ sung cách dạy đủ hai lần chia. H chỉ mô tả đề theo chiến thuật chia đôi, không kết luận người chơi bắt buộc dùng chiến thuật đó.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| S1 | Hiểu 25%=1/4, tự chia đôi hai lần trên các số chia hết 20; giữ bốn mốc thuận tính hiện có | 25% của 80=20; 25% của 180=45 |
| S2 | Giữ kết quả sau lần chia đầu để chia tiếp; các kiểu H=0/1/2/≥3 là mốc trong cùng bước | 25% của 48=12; 25% của 28=7; 25% của 132=33; 25% của 236=59 |

**Hướng dẫn mẫu:** 25% của 200: chia đôi được 100, chia đôi lần nữa được 50. 25% của 132: chia đôi 66 rồi 33. Ví dụ hướng dẫn không được dùng lại để điền mốc độc lập; ưu tiên dành các đề thuộc mốc chỉ có hai câu cho tự làm.

**Thử:** giữ 25% của 48=12; 25% của 28=7. Hai fail bắt đầu S1, có đúng bắt đầu S2 theo rule. **Xác nhận cần phủ:** nội dung bốn mốc hiện tại, đủ số hai/ba chữ số, tự làm trọn câu. Không thêm bước F/A/B ngoài S1/S2.

### P2 — nhánh 75%

**Miền:** N=20–400, chia hết 4. **Kết luận review:** giữ S3→S4 và 4+6 mốc; thêm cách nối một phần tư với ba phần tư, hướng dẫn giữ trung gian khi cần.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| S3 | 75%=3/4. Tính một phần tư trên số thuận rồi nhân ba; câu tự làm không cho sẵn kết quả chia | 75% của 80=60; 75% của 240=180 |
| S4 | Tự phối hợp chia/nhân qua các mốc H/M đã có; giải thích phần khó tại mốc hiện tại | 75% của 48=36; 75% của 28=21; 75% của 64=48; 75% của 236=177 |

**Hướng dẫn mẫu:** 75% của 240: một phần tư là 60, ba phần là 180. Khi cần phối hợp hơn, 75% của 256: chia đôi 128, chia đôi 64, rồi nhân 3 thành 192. Cách 256−64 cũng cho 192 và được chấp nhận.

**Thử:** giữ 75% của 48=36; 75% của 28=21. Hai fail bắt đầu S3, có đúng bắt đầu S4. **Xác nhận cần phủ:** toàn bộ sáu mốc S4 đã chốt. Cho phép N−N/4; đúng 25% hỗ trợ thao tác chia nhưng không tự điền bằng chứng cả câu 75%. S4.4 chỉ có hai đề, nên giữ đề hiếm cho tự làm, dùng thẻ hướng dẫn ở vùng có pool lớn hơn.

### P2 — nhánh 20%

**Miền:** N=20–400, chia hết 5. **Kết luận review:** giữ S5→S6 và 6+6 mốc. Sửa lỗi bỏ sót số tròn trăm trong S5.3/S5.4; bổ sung cách biến đổi cho số tận cùng 5 để tránh phải giữ số thập phân.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| S5 | 20%=2×10%: N tận cùng 0 thì chia 10 rồi gấp đôi; phủ cả số tròn trăm trong mốc hiện có | 20% của 80=16; 20% của 100=20; 20% của 240=48; 20% của 400=80 |
| S6 | N tận cùng 5: gấp đôi trước rồi chia 10, hoặc chia 5; giữ các vùng hai/ba chữ số hiện có | 20% của 35=7; 20% của 175=35; 20% của 275=55 |

**Hướng dẫn mẫu:** 20% của 120: lấy 12 rồi gấp đôi thành 24. Với 135, gấp đôi trước thành 270 rồi chia 10 được 27; thứ tự này giúp không phải giữ 13,5. Cả hai đều tính hai phần mười.

**Thử tại S6:** giữ 20% của 35=7; 20% của 75=15. Hai fail bắt đầu S5, có đúng bắt đầu S6. **Xác nhận cần phủ:** sáu mốc của từng bước; câu 100 vào S5.3, câu 200/300/400 vào S5.4. Không thêm mốc, câu thử hoặc ngưỡng đúng.

**Kết luận P2 chung:** dùng đúng cấu trúc S1–S8 trong spec P2, không có path F/A/B song song. Tổng mốc vẫn 30 trước tín chỉ/skip, bộ xác nhận vẫn 12 câu ≥11/12, tốc độ vẫn xét theo T đã chốt. Các ví dụ hướng dẫn chi tiết đã được bổ sung vào phần 4.7 của spec P2. Chỉ sửa phạm vi nội dung để bốn câu hợp lệ có nơi gán mốc.

### P3 — phân số của một số

**Miền:** phân số 2/3,3/4,2/5,3/5,4/5; N=mẫu×k,k=12–60. Review: thiếu ở bộ 10 dù xuất hiện bậc 5; phải dạy ý nghĩa chia mẫu rồi nhân tử và chọn đúng hai số.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | Một phần bằng N÷mẫu; lấy số phần bằng tử, minh họa cả câu | 2/3 của 36=24 |
| A | Tự thực hiện đầy đủ, phủ mẫu 3/4/5 | 3/4 của 64=48; 2/5 của 100=40 |
| Phủ trong A | Đổi tử với cùng mẫu và giữ kết quả trung gian khó hơn; vẫn là cùng quy trình chia mẫu rồi nhân tử | 3/5 của 135=81; 4/5 của 145=116 |

**Hướng dẫn mẫu:** 2/3 của 36: chia 36 thành ba phần, mỗi phần 12; lấy hai phần được 24. Đổi sang 4/5 của 145: mỗi phần 29, lấy bốn phần được 116. Tử và mẫu có vai trò khác nhau, không đảo thành chia tử rồi nhân mẫu.

**Thử:** 2/3 của 36=24; 3/4 của 80=60. **Xác nhận cần phủ:** cả ba mẫu, tử khác nhau ở mẫu 5 và 3/4; không phải cứ một phân số là một path nền riêng. Không thêm bước B chỉ vì đổi tử; sắp câu thuận trước trong A rồi mở rộng thao tác thành phần. 75%=3/4 có thể chuyển bằng chứng phần tính khi đề tương đương; vẫn cần xác nhận đọc ký hiệu phân số nếu chưa có.

## 7. Bình phương và căn — 2 mã trong miền bao phủ

### S1 — bình phương 3–12

**Miền:** 10 phép tính. Trạng thái phạm vi: dự phòng, chưa thấy trong 5.000 ván đi thẳng đã đối chiếu. Review: không tạo các bước giả “số nhỏ→số lớn” hoặc dùng một câu đúng để biết hết tập.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | n²=n×n, phân biệt với 2n | 7²=49 |
| A | Luyện các giá trị chưa nhớ, xen kẽ và tự gọi lại | 9²=81; 12²=144 |

**Hướng dẫn mẫu:** 7² nghĩa là 7×7, được 49; 2×7 là phép khác, được 14. Người biết phép nhân có thể tự suy bình phương, sau đó luyện gọi lại nếu cần tốc độ; không buộc thuộc lòng trước khi được trả lời.

**Thử:** 3²=9; 4²=16 chỉ để vào cách học/gọi lại. **Xác nhận cần phủ:** những giá trị đang luyện, gọi lại không trợ giúp; không cần biến mười giá trị thành mười bài dài. 9² và 9×9 không là hai sự kiện kiến thức độc lập. Ngân hàng nhỏ cần chọn ví dụ tiết kiệm và áp rule ôn đã có; không thêm điều kiện hoàn thành mới.

### S2 — căn số chính phương

**Miền thực:** √36,√49,√64,√81,√100,√121,√144, tức căn 6–12; không phải mọi căn ≤144. Review: pool chỉ 7 đề; cần dành câu chưa lộ cho phần tự làm, không thiết kế bộ gồm tám đề mới khác nhau. Giới hạn hết đề được ghi rõ, không tự sửa rule câu lặp.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | √81 hỏi số nào bình phương ra 81; nối với 9×9 | √81=9 |
| A | Tự gọi căn khi trộn các giá trị còn thiếu | √49=7; √121=11 |

**Hướng dẫn mẫu:** √81 hỏi số không âm nào nhân với chính nó được 81. Vì 9×9=81 nên trả lời 9; không hiểu dấu căn là chia đôi 81. Giữ các giá trị chưa lộ để người chơi tự giải.

**Thử:** √36=6; √100=10. **Xác nhận cần phủ:** giá trị chưa chắc và ý nghĩa phép căn; đúng hai câu không suy biết hết bảy. Có thể ôn lại giá trị sau xen kẽ nhưng không ghi thành “đề mới”. Hoàn thành cả tập bằng log hợp lệ thì không hỏi đủ thêm một bộ 8 câu không tồn tại.

## 8. Tìm ẩn và biểu thức — 4 mã

### X1 — tìm ẩn cộng một chữ số

**Miền:** x=2–9,a=3–9; ?+a hoặc a+?; tổng 5–18. Trạng thái phạm vi: dự phòng, chưa thấy trong lượt đối chiếu đi thẳng. Review: cần đọc vị trí ẩn và phép đảo; cộng đúng không tự chứng minh tìm ẩn đúng.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | Tổng gồm phần đã biết và phần thiếu; lấy tổng trừ phần đã biết, thử cộng lại | ?+5=12 → ?=7 |
| A | Tự tìm ẩn ở hai vị trí, trộn tổng dưới/trên 10 | 4+?=13 → ?=9 |

**Hướng dẫn mẫu:** ?+5=12: tổng là 12, phần đã biết 5, phần thiếu là 12−5=7. Thử lại 7+5=12 để giải thích, không bắt người đã hiểu nhập thêm phép thử lại ở mỗi câu.

**Thử:** ?+3=8 → ?=5; 4+?=11 → ?=7. **Xác nhận cần phủ:** hai vị trí ẩn, tự chọn phép đảo; không thêm x nhiều chữ số ngoài miền. Bằng chứng cộng giúp nền, không tự điền mốc đọc ẩn.

### X2 — thứ tự phép tính

**Miền:** a+b×c,a=5–40; hoặc a−b×c,a=b×c+1…b×c+40; b,c=3–9. Review: thiếu trong bộ 10; lỗi quy tắc thứ tự và lỗi tính tích không được gộp thành một chẩn đoán.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | Chỉ ra khối nhân phải làm trước; giữ tích rồi cộng/trừ, làm cả biểu thức có hướng dẫn | 8+3×4=20 |
| A | Tự làm nhánh cộng, giảm dần tô sáng/nhãn | 15+6×7=57 |
| B | Tự làm nhánh trừ, rồi trộn hai nhánh không mách phép đầu | 60−7×8=4 |

**Hướng dẫn mẫu:** 8+3×4: làm 3×4=12 trước, rồi 8+12=20. Với 60−7×8: giữ tích 56 rồi trừ khỏi 60 được 4. Khi trộn, bỏ tô sáng phép nhân để người chơi tự nhận thứ tự.

**Thử:** 8+3×4=20; 7+4×5=27. **Xác nhận cần phủ:** cộng/trừ và ví dụ mà làm trái sang phải cho đáp án khác. Không dùng câu bù may mắn để chứng minh hiểu quy tắc. Nếu chỉ sai tích thì hướng dẫn tích tại chỗ, không tuyên bố sai thứ tự từ đáp án cuối.

### X3 — tìm ẩn cộng hai chữ số

**Miền:** a,x=11–79, tổng 22–158, chỉ a+?=tổng. Review: thiếu dù là một trong hai dạng mới đầu tiên ở bậc 2; trừ không mượn/có mượn là khác biệt thật của phép đảo, không phải chỉ số to hơn.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | Tìm phần thiếu bằng tổng−a, thử cộng ngược để hiểu ý nghĩa | 23+?=57 → ?=34 |
| A | Tự tìm ẩn khi phép trừ đảo không mượn | 32+?=75 → ?=43 |
| B | Phép trừ đảo có mượn, tổng có thể qua 100 | 27+?=65 → ?=38; 68+?=125 → ?=57 |

**Hướng dẫn mẫu:** 27+?=65: phần thiếu là 65−27; trừ 20 được 45, trừ tiếp 7 được 38. Với 68+?=125, lấy 125−68=57. Không lấy việc biết trừ làm bằng chứng đã tự chọn phép đảo nếu câu còn gợi sẵn.

**Thử:** 23+?=57 → ?=34; 32+?=75 → ?=43. **Xác nhận cần phủ:** trừ đảo có/không mượn và tổng hai/ba chữ số. Không tạo thêm vị trí ?+a ở đích nếu generator hiện chỉ a+?. Trừ đúng riêng hỗ trợ nền, không tự xác nhận chọn phép đảo.

### X5 — biểu thức có ngoặc

**Miền:** (a+b)×c,a,b=5–40; hoặc (a−b)×c,a=20–60,b=5…a−5;c=3–9. Review: thiếu ở bộ 10; phải dạy ưu tiên ngoặc và giữ kết quả rồi nhân. Hai nhánh dùng chung quy tắc, không cần hai bộ nền dài.

| Đoạn | Học gì và cách dạy | Câu đại diện |
|---|---|---|
| F | Tính ngoặc trước, giữ một số trung gian, sau đó nhân; phân biệt với 8+7×3=29 | (8+7)×3=45 |
| A | Tự làm với ngoặc cộng và trừ trên kết quả trung gian quen | (12+15)×3=81; (35−17)×4=72 |
| B | Tăng từng phần: trước hết ngoặc có nhớ với multiplier quen, sau đó tăng khó phần nhân rồi trộn nhánh | (18+17)×3=105; (38+27)×7=455; (52−28)×6=144 |

**Hướng dẫn mẫu:** (8+7)×3: làm ngoặc được 15, rồi 15×3=45. Khi tăng khó, thử ngoặc có nhớ với multiplier quen trước, như (18+17)×3=105, rồi mới trộn cả ngoặc và nhân phức tạp. Quy tắc trong ngoặc trước không thay đổi.

**Thử:** (8+7)×3=45; (28−6)×3=66. **Xác nhận cần phủ:** cả hai loại ngoặc, kết quả trung gian phải tính rồi nhân, có thao tác nhớ. Không tự thêm ngoặc lồng hoặc nhiều phép khác ngoài miền. Không đánh giá “đã biết ngoặc” chỉ từ phép nhân cuối đúng.

## 9. Đối chiếu giữa các path

| Nội dung dùng lại | Cách dùng hợp lệ | Điều không được suy |
|---|---|---|
| C5b/C6, M4a/M6 | Dùng cùng cách dạy; nhập quan sát ở phần miền giao nhau | Hoàn thành mã khó hơn tự hoàn thành mọi mốc mã nhỏ |
| C3/C4 và C6/C7/C8/C9 | Bằng chứng phép thành phần giúp bỏ phần minh họa tương ứng | Thành phần đúng chứng minh ghép cả bài đúng |
| M1/M2 với M3/M6 | Biết bảng nhân giảm phần hướng dẫn tích | Biết tích đơn tự chứng minh phân phối/giữ nhớ |
| M5 ×25 và P2 25% | Dùng phần chia 4 khi thao tác tương đương | Nhân thêm 100 đồng nghĩa hiểu 25% |
| P1 50% và P2 25% | Bằng chứng chia đôi giúp nền; cần hai lần chia cho 1/4 | Chia đôi một lần đủ chứng minh chia 4 cả bài |
| P2 75% và P3 3/4 | Chuyển phần tính trên cùng N, giữ nguồn | Đọc được ký hiệu % tự chứng minh đọc phân số |
| S1 và S2 | Bình phương hỗ trợ cách suy căn | Tự nhớ bình phương tự xác nhận gọi căn nhanh |
| Cộng/trừ và X1/X3 | Phần tính hỗ trợ, vẫn cần chọn phép đảo | Cộng giỏi nghĩa là tìm ẩn đã được xác nhận |

Một quan sát có thể hỗ trợ nhiều năng lực thành phần thật sự chứa trong bài, nhưng vẫn là một sự kiện, không nhân thành nhiều lần thành công độc lập. Log thiếu đề cụ thể chỉ giúp mô tả mã dạng, chưa điền được cấu trúc hoặc suy thành phần sai.

## 10. Review tiến độ và số câu

Không coi số hàng trong bảng trên là số câu cố định. Mỗi bước có thể chứa vài kiểu đại diện; các bảng đã xác định thao tác và phạm vi, **chưa phát hành blueprint mốc mới** thay toàn bộ bản cũ. Số kiểu, điều kiện phân loại, pool và chọn câu đã được điền trong [spec chọn/sinh câu](sprint-practice-question-generation-spec-2026-10-21.md). Các bộ xác nhận chỉ dùng khi có cấu hình/ngưỡng đã chốt; không tự áp bộ 8 của draft cũ cho các mã mới.

Công thức kiểm độ dài phải đếm mọi câu thực sự yêu cầu trả lời:

**Câu phải làm = câu chọn điểm vào chưa được log thay + câu luyện còn thiếu sau khi trừ tín chỉ/câu thử đúng + câu xác nhận còn cần + câu phát sinh vì sai/hỗ trợ/ôn.**

Ví dụ điều kiện: một nhánh có 2 mốc nền và 3 mốc toàn phần, không có log. Nếu hai câu thử đúng đúng hai mốc khác nhau, chỉ còn 1 câu học độc lập tối thiểu ở đoạn toàn phần; không bắt thêm 3 câu nữa. Nếu hai câu thử sai, tối thiểu 2 câu thử + 2 mốc nền + 3 mốc toàn phần, chưa tính xác nhận. Không lấy một hàng nền ở tài liệu này để tự gán thành hai mốc trong sản phẩm.

Các ca review bắt buộc trước khi duyệt blueprint:

1. Đã làm đúng toàn miền nhưng chậm: không học nền lại; chỉ còn tốc độ với B/T phù hợp.
2. Biết thành phần nhưng chưa ghép: F phải thực sự dạy ghép, không chỉ hỏi lại bảng nhân.
3. Chưa biết: hai fail vào tuyến ngắn, bài nền không khó hơn bài sau.
4. Chỉ vướng biến thể khó: giữ tín chỉ dễ, học phần khó tại chỗ.
5. Cặp thử có một đúng: được vào toàn phần, không mất tiến độ vì câu kia sai; vẫn thiếu nội dung chưa chứng minh.
6. Thiếu đề mới: không giả tạo đề bằng đảo số, không tự sinh sai miền; nhóm ghi nhớ cho ôn có nhãn, không khóa học chỉ vì kho nhỏ.
7. Sai liên tiếp: hướng dẫn có ví dụ thật và cho phép xem kỹ hơn/tạm nghỉ; không phát câu vô tận mà không thay nội dung hỗ trợ, không tự đổi đường.
8. Đã xong bài học nhưng trượt xác nhận: giữ bài học, nói rõ phần cần củng cố; không đổi mẫu số sau khi đã công bố.

## 11. Benchmark đã chốt và phần nội dung còn cần cụ thể hóa

**Giữ nguyên** cơ chế chọn tối đa hai ưu tiên và cách tính B/T của [spec chọn hướng Nước Rút](sprint-practice-direction-spec-2026-10-21.md). Không lấy d hoặc 0,9×d làm chuẩn mới. B từ log người qua cùng bậc, T được khóa theo mục tiêu và chất lượng mẫu đã quy định. Không ép nhanh hơn benchmark để bù phần thiếu của cả ván.

Giữ nguyên ngưỡng pass, cách thử lại và điều kiện tương thích timing đã có trong [P2 v4.0](percentage-practice-path-spec-2026-10-21.md). Dữ liệu chưa chứng minh tối ưu không phải lý do yêu cầu người dùng quyết định lại. Hạn chế về mẫu và cơ cấu đã nằm trong spec, không tạo thêm một vòng duyệt benchmark.

Phần review bước học, hướng dẫn và câu đại diện cho 29 mã đã hoàn tất ở bản 2. Phần cấu hình kiểu/sinh câu đã hoàn thiện tại [spec chọn/sinh câu](sprint-practice-question-generation-spec-2026-10-21.md), gồm 146 kiểu trên 29 mã. Đây là tham chiếu nội dung cụ thể để triển khai; các điều kiện tốc độ chưa có checkpoint riêng không được tự suy từ pool câu. P2 giữ nguyên số bước/số mốc hiện hành. Không tạo thêm quyết định về điều kiện hoàn thành, ngưỡng ghi nhớ hoặc ngưỡng thời gian khi chỉ đang review nội dung.

## 12. Kiểm chứng đã làm và phiên bản tài liệu

Đã liệt kê toàn miền có thể sinh cho 29 mã và kiểm tra đáp án nguyên không âm; kiểm tra các câu mẫu/cặp thử theo miền, tính khả thi các vùng nội dung; đối chiếu phạm vi với 5.000 ván giả lập cục bộ. Kiểm chứng này xác nhận toán và ràng buộc nội dung, không chứng minh hiệu quả dạy, số câu tối ưu, xác suất qua bậc hoặc tần suất production.

Nguồn game chỉ đọc. Dấu vân tay nguồn, pool liệt kê và kịch bản đối chiếu giữ trong work để có thể tái lập. Các sửa đổi nội dung đã được ghi vào tài liệu thiết kế; chưa áp vào game hoặc tiến độ người chơi. [Bộ 10 dạng cũ](path-construction-10-skills-review-2026-10-21.md), [spec chung v1.1](sprint-practice-learning-path-proposal-2026-10-21.md) và [P2 v4.0](percentage-practice-path-spec-2026-10-21.md) được giữ để truy vết; khi có mâu thuẫn, chuẩn pass/benchmark đã chốt trong các spec đó được giữ; bản review 2 là tham chiếu nội dung mới, không phủ định các quyết định pass/benchmark trước.
