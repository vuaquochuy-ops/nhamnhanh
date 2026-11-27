# Sửa theo góp ý toàn thư viện — 25/10/2026

[Mở prototype](http://127.0.0.1:65436/library.html) · [Bảng đối chiếu từng dạng](REVIEW-MATRIX.md)

Nguồn: nham-nhanh-library-review (2).json do Huy gửi, xuất lúc 17:13:25 ngày 25/10/2026 giờ Việt Nam. Bản gốc được giữ tại feedback-export.json, không sửa nội dung/trạng thái trong file hoặc trên trình duyệt.

## Phạm vi đã xử lý

82 ghi chú: 23 mục đã duyệt, 58 mục có nội dung cần sửa, một mục đang xem nhưng không có nội dung sửa (C12-add). C6 không có ghi chú trong file. Đã áp dụng code local cho đúng 58 mục cần sửa; giữ phiên bản của 23 mục đã duyệt, gồm toàn bộ nhóm P. C6/C12-add giữ nguyên.

Huy đã làm rõ trong chat: D4a/D5/D6/D7 chỉ bỏ thẻ thương lặp giống D4; các bài bị gộp cần tách theo hàng rồi từng phép cửu chương khi cần. Hai lựa chọn được lưu tại clarifications.json.

## Các thay đổi chính

- C5a/C7/C9/C11/C14 có dấu âm trong phép tách. C3/C4 không hỏi lại kết quả mốc chục đã có từ bước tìm phần, còn ba bước nhập; cả lời giải mở rộng cũng bỏ dòng lặp.
- C1 dùng khung 10 ô: làm đầy 10, tìm phần còn lại, ghép kết quả. Câu không qua 10 vẫn cộng trực tiếp.
- Phép nhân ghi đủ câu gốc trước phần tách. M6 sửa đúng toán: 68 × 7 = (60 + 8) × 7; không dùng 68 × (60 + 8).
- M9 dùng một đường tính dọc. M8 dùng thanh mốc 100/phần chênh và các phép tính liền mạch. M5-25/M5-5 sửa riêng bố cục ví dụ lệch, giữ bố cục lúc luyện.
- C12-chain/M10/M11/M12/X5a tách bước học theo hàng và phép nhân từng chữ số; giữ kết quả trung gian. S3 gấp đôi từ 2, không yêu cầu nhớ sẵn 1024. S5 có tầng hình vuông và nhân từng phần.
- M1/M2/D1/D2/S1 có ô theo hàng/nhóm và thao tác thử trên hình. Khi luyện, thao tác khám phá được tính là trợ giúp nhưng không tự mở đáp án, không tự ghi kết quả.
- D3 hỏi bằng lời nhân mấy không vượt tổng, nói rõ số nhóm lớn nhất, dùng nhóm ô và thanh phần chia hết/phần dư. D4–D7 chỉ bỏ thẻ thương bị lặp ở ví dụ; vẫn giữ bước nhập khi học.
- Bình phương dùng hình vuông chia mảnh; căn dùng cạnh/diện tích và thanh trượt thử cạnh. X1/X3/X4 giữ một phép trừ/chia, minh họa tổng và phần còn thiếu. Các biểu thức phối hợp có hình từng cụm, giữ biểu thức gốc và thay số đúng tại chỗ. X7 có mốc giữa và hình vuông lớn bớt hình vuông nhỏ.

## Dữ liệu và phiên cũ

Kho câu learning-library.json giữ nguyên SHA256 fcfefb55a3b442381e51ee24ae94de69bdcc75a97c7433e92cffedba90b18f32: không đổi câu đích, d/targetMs, số câu hoặc ngưỡng đạt. Có sửa engine.js ở phần sinh bước học, bỏ câu hỏi lặp, lời hỏi D3 và ghi nhận khám phá hình; không đổi hợp đồng chấm bài kiểm tra.

Giữ version phiên và khóa localStorage. Các node gốc giữ ID; bước nhỏ dùng hậu tố __. Nếu phiên cũ đã trả lời đúng một phép gốc, không yêu cầu làm lại các bước con mới. C3/C4 khôi phục mốc chục từ phần tìm đã trả lời đúng. Không xóa tiến độ, ghi chú, completion hoặc thành tích. 58 mục đổi reviewVersion thành visual-feedback-v2; không tự đặt trạng thái “Đồng ý”.

Các bước con có phụ thuộc vào kết quả cha trước khi dùng chữ số của kết quả đó. Biểu thức trên hình giữ graph gốc, tránh để chữ số của kết quả chưa tính xuất hiện qua cây bước nhỏ. Kết quả nhập sai/đang gõ không trở thành số trong hình.

## Xác minh và giới hạn

257 kiểm tra tự động qua; build qua. Hồi quy gồm 83 dạng/2.932 câu/15.234 trạng thái render/166 route khởi tạo. Kiểm tra mới gồm 293 câu được tách nhỏ, 2.626 phép tính con có toán tử/đáp án/phụ thuộc khớp, 20 phiên cũ, bảo toàn 23 approval và hash kho câu. Có kiểm tra nhập sai/khôi phục, không lộ toán hạng tương lai, dấu âm, ba bước C3/C4, ví dụ chia không lặp và cấu trúc control hình.

Máy chủ trả HTTP 200 cho library.html và bốn module mới/sửa. Browser vẫn bị Work settings tắt khi thử mở trang QA riêng. Chưa có ảnh mới, kiểm tra thao tác trên trình duyệt hoặc máy thật cho bản sửa này; không dùng kiểm tra render/HTTP thay visual QA. Cần review bố cục màn nhỏ, thanh trượt/tăng giảm hàng và những bài có nhiều bước khi browser dùng lại được.

Hub main 962ba19. Chưa commit gom, push, deploy, staging, sửa game/native/database hoặc nối thành tích thật. Bản sửa chỉ có trên prototype local.
