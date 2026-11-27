# Bình phương: hai dải chữ nhật riêng, kết quả điền vào hình

25/10/2026, giờ Việt Nam. **Đã code prototype local, chờ Huy review**. Hub `main` tại `962ba190134c01d267e9232a84b1211482688934`; chưa commit/push/deploy, không sửa game/staging/native hoặc DB.

Nguồn: yêu cầu Huy cùng ảnh 23:15:52 trong chat **Tiếp tục UX luyện tập** (`01a173be-7733-7002-b577-0e8c77c29b4a`), tiếp tục theo yêu cầu chat hiện tại. Huy muốn tách hai lần 10×7 và kết quả đi vào đúng phần diện tích, áp dụng tương tự 20–29/30–39/40–50/51–99. Lượt nguồn bị dừng sau khi đọc code, chưa implement phần này.

## Hành vi mới

- Năm miền `SQ13-19`, `SQ20-29`, `SQ30-39`, `SQ40-50`, `S9-square` dùng adapter `src/library/square-program.js`. Giữ snapshot `public/learning-library.json` và script compile cũ nguyên vẹn.
- 17²: tìm phần hơn 7 → ô vuông 10×10=100 → dải phải 10×7=70 → dải dưới 10×7=70 → góc 7×7=49 → 100+70=170 → 170+70=240 → 240+49=289. Hai dải là hai lượt riêng, không còn gộp thành 20×7. Mỗi miền dùng đúng mốc chục của câu, gồm 51–99.
- Hình `SquareArea` đánh dấu mảnh đang hỏi; chỉ nhận kết quả đúng. Gõ/sai không điền số vào hình. Hai số 70 có hai vị trí riêng; các phép ghép đã đúng hiện bên dưới. Prep dùng cùng hình với đầy đủ bốn kết quả; chi tiết toàn phép tính vẫn có trong accordion.
- Câu chục tròn 20²/30²/40²/50² giữ một phép bình phương, không sinh dải/góc bằng 0. Tổng cuối giữ ID gốc để tương thích kiểm tra, tiến độ và kết quả.
- Phiên đã có node gốc n1… giữ chương trình cũ nốt câu; không xóa/đổi accepted values, completion hoặc ghi chú. Câu mới/ví dụ mới dùng hai dải. Không suy kết quả của mảnh chưa làm từ mảnh đã làm.
- Giữ lịch rút hỗ trợ đang có: mức đầy đủ làm từng phần, mức nhẩm/direct giữ hành vi cũ; mở hỗ trợ trở lại được. Không bổ sung gate adaptive mới, không đổi d/benchmark/pass/N nhỏ pending.
- Chỉ năm mục đổi reviewVersion thành `visual-square-four-parts-v3`; ghi chú/approval cũ vẫn lưu, cần review lại mô hình mới. T1-square-product/những bình phương trong biểu thức không đổi theo phạm vi này.
- Màn thấp dùng hình gọn để bốn mảnh còn đọc được; hàng/cột tối thiểu ưu tiên nhãn rõ, không coi đây là hình đo diện tích đúng tỷ lệ. Khi ghép nhiều dòng, vùng bài cuộn; câu hỏi và ô nhập giữ trên keypad.

## Kiểm chứng

[137 kiểm tra](test-results.txt) và [build/package](build-results.txt) qua. Bộ mới kiểm toàn 80 fact của năm miền, mọi bước đúng toán, kết quả chỉ hiện sau đúng, gõ/sai/restore không thêm đáp án; 360 snapshot legacy tiếp tục đúng. Hồi quy [2.932 câu / 13.951 trạng thái / 166 route](regression-checks.json) qua, exam/direct và ghi chú giữ contract.

Hash kho giữ nguyên `fcfefb55a3b442381e51ee24ae94de69bdcc75a97c7433e92cffedba90b18f32`. Phân bố 7/10/10/11/42 fact. Không bổ sung câu, đổi timing hoặc lấy N nhỏ làm pass mới.

Browser CUA dùng fixture có sẵn `tests/qa/division-anchor.html`, `persist=false`, không đọc/ghi phiên/notes Huy:

- 390×844: 17² tại dải thứ hai, nhập9 sai →70 đúng; hai số70 giữ trên hai dải, bước tiếp hỏi7×7. Nhập49→170→240→289 hoàn thành. [Ảnh](screenshots/SQ17-both-strips-390.png).
- Prep cả năm miền 390px có đủ bốn mảnh và kết quả đúng: 17²/23²/34²/43²/63². [DOM/width](browser-prep-checks.json). Console lần tải cuối không warn/error.
- Runtime cả năm miền 320×568 ở dải thứ hai: 17²/23²/34²/43²/69², input bottom278,58 < dock285, documentWidth320. [Bốn miền đầu](browser-320-checks.json); ảnh [miền51–99](screenshots/S9-square-runtime-320.png). Kích thước92px giữ cả bốn mảnh đọc được; số đo cạnh ở trên có thể cần cuộn khi vùng bài thấp. Chưa máy thật, không nghiệm thu toàn83mục.

Server65436 tiếp tục chạy. Huy tải lại `library.html#SQ13-19` hoặc bốn miền còn lại để xem; phiên cũ đang dở giữ nốt câu theo chương trình cũ. Không reset tiến độ. Điểm tiếp: review độ rõ của hai lượt tính bằng nhau và nhịp ghép diện tích.
