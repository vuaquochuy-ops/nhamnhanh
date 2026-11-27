# Design QA — D6 dùng lượng và giữ cấu trúc

- Source truth: source-feedback.png (ảnh Huy đã mở bằngview_image), cùng yêu cầu bỏ số nhóm/nhận240/giữ phép tính và đổi sang giải thẳng do người dùng chọn.
- Implementation: http://127.0.0.1:65436/three-part.html?course=D6&session=try&model=bar
- Target: mobile390×844và360×740; chưa đo CSS/pixel/density render.
- State:648÷24chọn240hoặc480, trừ phần còn lại, chia từng phần;8câu, đề nghị giải thẳng/hiện lại sơ đồ vàsummary.
- Implementation screenshot: unavailable.
- Full-view and focused comparison: blocked; không có capture mới để ghép với ảnh nguồn.

## Findings và giới hạn

Ảnh nguồn cho thấy nghĩa câu hỏi bị ẩn sau “nhóm”; code/markup mới đã kiểm tra không còn từ này trong học/tập/cách giải của nhánh amountPractice. Các phép chia hiển thị tường minh, chưa có bằng chứng hình ảnh sau sửa. Không gọi đã audit ảnh mới hoặc visualpass.

CUAgetTabtrả Local browser use is disabled in Work settings. Typography, spacing/layout rhythm, colors/tokens, image fidelity và copy/wrapping chưa so trực quan. Chưa kiểm tra keypad/safe-area/scroll/focus hoặc console thực tế.

## Kiểm tra đã làm

73logic+4package/366SSR mới+2441hồi quy/build/HTTP200qua. SSRbao gồm0từ“nhóm”trong màn học/tập mới, không compactcardẩn lượng, không tự chuyển direct, câu hỏi648−240/240÷24/408÷24/168÷24tường minh, restoreinputmới, migrationphiên nhóm cũ về lộ trình. Đây là logic/markup, không thay thế QA browser.

Huy đã cho nhận draft nên bàn giao với giới hạn này. Khi browser hoạt động, capture đúng trạng thái ở cùng viewport, ghép với nguồn để kiểm tra và sửa trước visualpass.

final result: blocked
