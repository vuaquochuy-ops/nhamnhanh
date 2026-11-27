# Prototype tương tác bốn dạng — 24/10/2026

**Bản nháp để Huy tự thử; chưa qua visual QA.** Dùng Product Design `prototype` template. Local preview cổng65436, không sửa game hoặc deploy. Huy đã đồng ý nhận link bản nháp dù browser kiểm tra bị Work settings chặn; [QA/giới hạn](design-qa.md).

## Có thể thử

- Nhân11: nhân10→cộng số ban đầu→làm thẳng; ví dụ có nhớ/kết quả bốn chữ số.
- Chia từng phần: tìm phần chục→tính phần còn lại→chia phần còn lại→làm thẳng. Phần học giải thích cách tìm mốc và ghép thương.
- Nhớ lũy thừa: học riêng bình phương3–12,2⁷–2¹¹,lập phương3–10; sau đó một bài20câu trộn từ23kết quả. Không tạo bài20lũy thừa2 giả.
- Hiệu hai bình phương: phần học dạy mốc giữa/khoảng lệch/lý do biến đổi; bài trừ hai bình phương rồi làm thẳng. Các thao tác học thêm không tự biến thành gate20câu.

12phần hướng dẫn,51bước minh hoạ,26lượt nhập thử. Mọi lượt thử có lời giải khi sai; không tính giờ/phần học không cấp đạt.

## Luồng để review

1. Chọn dạng, chọn bước (mặc định bước chưa đạt).
2. Học cách làm; bấm Tiếp theo để xem từng phần; nhập sai ở lượt thử để xem gợi ý và tự sửa.
3. Bắt đầu luyện: mỗi bài20câu khác nhau,pass18 đúng độc lập dưới mốc từng câu.
4. Đúng+kịp tự chuyển sau700ms. Sai/hết giờ/chậm dừng; mở cách làm và thử nhập lại hoặc tiếp tục. Kết quả lần đầu được giữ.
5. Có thể xem trợ giúp khi đang làm: dừng giờ, câu đó không tính đạt. Tạm dừng/chuyển tab làm timing câu đó không hợp lệ.
6. Kết quả tổng hợp Sai/Hết giờ/Chậm; bấm mới thấy câu, bấm câu xem lời giải. Luyện lại ngay, giữ dấu đạt cũ.
7. Vào lại dạng chọn bước chưa đạt tiếp theo; bước cũ vẫn bấm được. Dấu đã học/đã đạt lưu localStorage riêng prototype.

Mục **Thử prototype** có mô phỏng sai/hết giờ/chậm và xem nhanh kết quả17/20hoặc18/20. Lượt mô phỏng không lưu đạt bước. Xoá tiến độ có xác nhận, chỉ ảnh hưởng prototype.

Bài đang làm có thể tiếp tục trong cùng phiên trang sau khi về prep. Reload giữ dấu học/đạt, **không khôi phục bài dở**. Đây là giới hạn phạm vi prototype, chưa phải persistence đầy đủ của app.

## Nguồn / khác biệt có chủ đích

- Kho compile và mốc runtime từ game branch `codex/practice-operation-v1`, HEAD b67b2fe. `src/bank.json` gồm M4,D4,G_POWER_RECALL,X7 và allocation từng câu/bước; không tự đặt d hay mốc mới.
- Nội dung học, lượt thử và question guide mới ở `src/content.js`. State machine ở `src/engine.js`, UI ở `src/App.jsx`.
- Không kết nối log người chơi, selector,API,DB,auth hoặc game thật. Bộ20trong prototype lấy20prompt khác nhau từ kho compile, xáo lại mỗi lượt; nhóm lũy thừa phủ cả ba nguồn. Không mô phỏng đầy đủ reservation/exposure/canonical alias của server production.
- Không dùng chặn24h giữa lượt luyện lại; không thay rule game. Phần học mới sẽ cần tích hợp assistance/exposure/content version đúng khi triển khai thật.
- System SF trên macOS, tokens và treatment grid lấy nguồn product. Web responsive, không phải nativeapp/phone-shell prototype.

## Kiểm thử

- `node --test tests/practice.test.mjs`:9nhóm qua,10000câu mẫu/48296phương trình.
- `node tests/render.test.mjs`:250trạng thái React server render qua, chi tiết render-checks.json. Không tương đương browser verification.
- `npm run build`:qua. `npm run test:sites`:4qua. Không publish.
- HTTP200 local đã kiểm tra. Browser CUA bị disabled nên chưa có screenshot/console/touch/keyboard E2E hoặc visualpass.

Preview đang chạy bằng Vite session31743. Không thay cổng65335 hoặc dừng preview game của Huy. Source game vẫn sạch b67b2fe cuối lượt.

## Cập nhật sau phản hồi Huy

Cách nhẩm/ví dụ đã được đưa ra đầu màn chọn Nhân11/chia từng phần/hiệu hai bình phương, trước path và điều kiện đạt. Mỗi bước có câu giải thích tập phần nào của phương pháp. Nút cũ đổi thành “Thử có hướng dẫn”, chỉ mở lượt nhập thử; không còn là cửa để đọc cách làm. Nhóm lũy thừa giữ nguyên trong lượt này.

Kiểm tra sau sửa:10nhóm logic/10000câu mẫu/48313phương trình và250SSR, build qua. Thứ tự giải thích→path→benchmark được kiểm tra qua render. HTTP phục vụ module mới; vẫn chưa có ảnh browser sau sửa, không gọi visualpassed.

## Áp dụng phương án2 đã chọn — hình trước, bước luyện sau

Huy chọn phương án2 trong bộ3ảnh. Prototype giữcổng65436, thay overviewchữ bằng hình có ý nghĩa cho cả4mẫu:

- Nhân11:10ôvàng34+1ôxanh34=374, sửa lỗi thừaô trong mock.
- Chia: thanh112tách80và32, tương ứng20nhóm4+8nhóm4=28.
- Hiệu hai bình phương: vuông20(400)trừvuông9(81), còn319; lời dẫn nêu29=20+9,11=20−9 và lý do triệt tiêu hai tích chéo. Không gán nhầm phần chữL là hình29×11.
- Lũy thừa:3họ có hìnhriêng —3×3=9; chuỗi gấpđôi;3lớp9ô=27. Chọn họ đổi hình và linklượtthử, bàiđo vẫn20câutrộn từ23kết quả.

Chọn bước cập nhật dòng liên hệ dưới hình; dãy chọn bước nằm ngay dưới, rồi mới đến benchmark/CTA. Có phóngtoảnh, đóng bằngEscape/nútĐóng và focusgiữtrongoverlay. Nội dunggiải sâu, thửcóhỗtrợ, xửlýsai/đođiểm vàprogressgiữ. Không đưa diagrammẫu vào câu thực tế khác số để tránh nhầm.

11nhóm logic,10000câu mẫu/48336phươngtrình,253SSR và buildqua.6PNGđúngđịnhdạng/đãcopyvàobuild, HTTPpreview+ảnhchia200. CUAgetTab vẫn disabled khi thử mới. Không có browserảnh/visualpass. Nguồn/checkassetởassets-checks.json, metadataagentảnhchia/vuôngkèmtrongpublic/assets. Không đổi game/DB/deploy.


## Bản thử C3/D6 ba phần25/10

Theo yêu cầu Huy, thêm route[three-part.html](http://127.0.0.1:65436/three-part.html?course=C3&session=try), source`src/threepart/`vàhaiảnhC3/D6. Giữ route/engine bốn dạng cũ và review83mục. [Báo cáo riêng](../practice-three-part-prototype-2026-10-25/README.md), [QA](design-qa-three-part.md): blocked ở D6/mobile/capture cuối, dù C3desktop đã thử phần học/tập và lỗi kiểm tra. Không deploy/gameAPI.
