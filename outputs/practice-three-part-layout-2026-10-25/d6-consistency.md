# D6: giữ một cách chọn mốc từ hiểu sang tập

Ngày 25/10/2026. Trạng thái: code prototype local, chưa nghiệm thu hình ảnh. Nguồn: phản hồi trực tiếp Huy về việc ví dụ thử ×10/×20/×30 nhưng phần tập lại hỏi bất đẳng thức.

[Mở D6](http://127.0.0.1:65436/three-part.html?course=D6&session=try), chọn **Vào phần tập làm** để bắt đầu lượt với chuỗi mới.

## Cách chơi sau sửa

Ví dụ `432 ÷ 18`: tự tính `18 × 10 = 180`, `18 × 20 = 360`, `18 × 30 = 540`. Mỗi lần đúng đều nói rõ vượt/chưa vượt tổng 432. Sau đó hỏi “Lấy trước □ nhóm 18”, kèm yêu cầu chọn số nhóm tròn chục chưa vượt tổng. Chọn 20 → `432 − 360 = 72` → `18 × □ = 72` → `20 + 4 = 24`.

Câu luyện đầu `468 ÷ 18` có cùng bảy dòng; sau ba tích, chọn 20 → `468 − 360 = 108` → `18 × □ = 108` → `20 + 6 = 26`. Không cần tính lại tích 18 × 20 vừa tìm được. Không đưa sẵn các đáp án trong bảng tham khảo. Các dòng tương lai chỉ hiện dữ liệu đã biết.

Câu 1–6 giữ đủ bước thử mốc. Câu 7–20 không còn bảng thử nhưng giữ nguyên cách hỏi chọn nhóm; tự tính tích ứng với mốc chọn trước khi trừ. Đoạn hướng dẫn nói rõ vẫn cùng cách tính, thử mốc trong đầu và mở gợi ý nếu cần. Chưa triển khai cơ chế rút hỗ trợ theo năng lực thực tế; đây là cấu hình mẫu đã có.

Chọn 10 nhóm vẫn đúng, không ép duy nhất 20: lời giải tiếp tục theo số đã chọn. Sai giữ các dòng đã tính; gõ lại thay giá trị sai tại dòng đang làm. Dữ liệu phiên cũ không bị diễn giải lại theo chỉ số bước mới; lượt mới dùng scaffold v2 và giữ dấu hoàn thành cũ.

## Kiểm tra và phạm vi

- 23 kiểm tra logic/contract: cả hành trình 20 câu, chuỗi học = chuỗi tập đầu, 3 mốc với phản hồi vượt/chưa vượt, rút bảng ở câu 7 và 15, sửa sai tại chỗ, mốc nhỏ hợp lệ, khôi phục phiên cũ/mới, C3 không đổi.
- 4 kiểm tra đóng gói và `npm run build` qua; bundle prototype cũ `main-DIzMGYmG.js` giữ nguyên.
- 586 trạng thái SSR qua. SSR kiểm tra markup và nội dung, không thay thế browser QA.
- HTTP route local trả 200. CUA bind tab đang mở vẫn báo “Local browser use is disabled in Work settings”; chưa có screenshot hay tương tác browser mới. Tiếp tục bàn giao draft theo phép đã có của Huy.

Nguồn sửa: `engine.js`, `worksheet.js`, `GuidedWorksheet.jsx` và hai test tương ứng trong `outputs/practice-four-prototype-2026-10-24`. Hub có thay đổi của nhiều công việc nên không tạo commit gom. Checkout staging `codex/tower-practice-staging` vẫn sạch ở `c34b286`; không deploy hoặc sửa game, selector, dữ liệu và review 83 mục.
