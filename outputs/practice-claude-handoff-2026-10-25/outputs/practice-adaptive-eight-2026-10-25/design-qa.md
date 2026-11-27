# Design QA — D6 mobile8câu và giảm hỗ trợ

- Source truth: cùng sơ đồ mobile đã được Huy xác nhận concept và yêu cầu bổ sung8câu/2câu độc lập/rút4lớp. Ảnh nguồn lịch sử ở outputs/practice-division-model-2026-10-25/source-division-diagram.png.
- Implementation: http://127.0.0.1:65436/three-part.html?course=D6&session=try&model=bar
- Target viewports:390×844và360×740; chưa đo CSS/pixel/density thật.
- Implementation screenshot: unavailable.
- State:4mức học/tập, notice chuyển mức, sai/hint/expand giữ số, tổng kết8câu và tiếp tục mức.
- Full-view comparison: blocked; thiếu capture mới để ghép nguồn.
- Focused comparison: blocked cùng nguyên nhân.

## Giới hạn

CUAgetTabđúng tab đang mở vẫn trả Local browser use is disabled in Work settings. Chưa kiểm tra trực quan typography, spacing/layout rhythm, colors/tokens, asset fidelity hoặc copy/wrapping. Chưa xác minh compact/direct/mobile safe-area/keypad/focus/scroll/console. Không dùng SSR hoặc ảnh cũ làm bằng chứng visual.

## Kiểm tra được

62logic+4package/443SSR mới+1998SSR hồi quy/build/HTTP200qua. NewSSRbao gồm4mức thực sự khác nhau, không hiện lượng trung gian ở mức3, không sơ đồ ở mức4, expand giữ kết quả,8counter/summary/prep, bootstrap phục hồi nhập dở, kiểu timed20câu không đổi. Đây là logic/markup, không thay thế browserQA.

## Tiếp tục

Capture đủ4mức vàsummary cùng viewport, kiểm tra dòng dài, notice/feedback, khóa/safe-area/keypad và focus; ghép với nguồn/đối chiếu concept trước khi visualpass. Huy đã cho nhận draft nên không hỏi lại cùng phép.

final result: blocked
