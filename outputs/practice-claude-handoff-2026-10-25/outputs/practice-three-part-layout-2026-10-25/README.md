# C3/D6: đề ở trên, lời giải ngay bên dưới

Ngày25/10/2026. Yêu cầu Huy: concept ba phần phù hợp, nhưng màn hiểu/tập gây friction; ví dụ468÷18phải nằm trên màn chính rồi các bước tính xếp ngay bên dưới. Đây là chỉnh prototype theo phản hồi, không đổi policy sản phẩm.

[Mở D6](http://127.0.0.1:65436/three-part.html?course=D6&session=try) · [Mở C3](http://127.0.0.1:65436/three-part.html?course=C3&session=try).

## Đã đổi

- Một bảng giải: phép tính đích lớn ở trên cùng, danh sách phép tính cấu thành dưới nó. Bỏ cách đặt đề/kết quả cũ ở cột riêng trong hai phần học/tập.
- Mỗi bước là một dòng có số thứ tự, tên ngắn, phép tính và ô gạch dưới tại đại lượng cần nhập. Dòng đang làm tô vàng và có chữ “Đang làm”; xong thì giữ kết quả tại chỗ và có chữ “Đã tính”. Không chỉ dựa vào màu.
- Dòng chưa làm hiện cấu trúc bằng dấu…/ô trống, không hiện đáp án hoặc mốc chưa được người chơi tìm ra. Các dòng phụ thuộc lấy chính giá trị đã nhập đúng của người chơi, kể cả mốc D6nhỏ hơn nhưng hợp lệ.
- Bàn phím giữ vị trí và vẫn hiện khi bước đúng; nút Kiểm tra chuyển thành Bước tiếp theo. Không thay thế cả màn bởi một feedback card. Sai/gợi ý nằm cạnh vùng nhập.
- Phần danh sách có thể cuộn; chỉ vùng đó tự dịch để giữ dòng đang làm trong tầm nhìn, đề đích và bàn phím ở ngoài vùng cuộn. CSS có bố cục nhỏ/thấp, nhưng chưa visualQA lần này.
- Học/tập mới dùng`GuidedWorksheet.jsx`và`worksheet.js`; engine ba phần,20câu, giảm hỗ trợ, bài kiểm tra, scoring/benchmark, localStorage và kết quả giữ nguyên.

## Kiểm tra

19logic/contracttests (13cũ+6mapping dòng giải mới),562SSRstatesbao gồm vị trí đề trước danh sách, số dòng đủ, chỉ một dòng active, không cột đề riêng;4packagingtestsvàbuildqua. Kiểm tra mới có D6không lộ360/108/6trước khi làm, mốc10→180→288→16→26; C3middle/latekhông lộ chục hoặc cách tách chưa tìm. Đây là kiểm tra logic/markup, không phải kiểm thử browser hay hiệu quả học.

## Giới hạn hình ảnh

Đã thử bind đúng tab người dùng trong lượt này để capture bố cục trước sửa. CUAtrả “Local browser use is disabled in Work settings”. Không có screenshot trước/sau mới, không tuyên bố audit hình ảnh hoặc designQApassed. Không dùng screenshot cũ làm bằng chứng nghiệm thu bản mới. Theo phép Huy đã cho, bàn giao draft để tự thử mà không hỏi lại cùng phép.

Không sửa game/DB/selector/bộreview83mục, không deploy. Chỉ prototype cục bộ; route/ghi chú cũ giữ nguyên.

Nguồn: `../practice-four-prototype-2026-10-24/src/threepart/GuidedWorksheet.jsx`, `worksheet.js`, `App.jsx`, `styles.css`; test`tests/three-part-worksheet.test.mjs`,`three-part-render.cjs`. Điểm tiếp tục: Huy thử D6phần tập đầu tiên468÷18, đánh giá nhìn đề→làm từng dòng có rõ hơn không; capture desktop/mobile khi browser hoạt động lại.
