# Design QA — phiênreview2/2/2/2

- Source visual truth: source-feedback.png (ảnh Huy cung cấp:648÷27chọn540nhưng chưa giữ20×27), cùng đề xuất4mức8câu đã được Huy duyệt trước build.
- Implementation: http://127.0.0.1:65436/three-part.html?course=D6&session=try&model=bar&review=ladder
- Target viewports:390×844và360×740; pixel/CSS/density render chưa đo.
- States: câu1–2full;3–4tựbội;5–6compound;7–8direct opt-in hoặc giữ hình; sai/hint/khôi phục.
- Implementation screenshot: unavailable.
- Full-view and focused comparison: blocked; không có capture mới để ghép nguồn.

## Thêm câu9–10

Giữ8câu trước và thêm2câu mặc định tính thẳng.87logic+4packaging/338SSR review/build/HTTP200qua; có testkhôi phục bản8câu đã xong vào câu9. CUAgetTabvẫn disabled, chưa capture ảnh mới.

## Findings và giới hạn

CUAcreateBrowserTabtrả Local browser use is disabled in Work settings. Chưa thể kiểm tra trực quan typography/spacing/colors/assets/copywrapping hoặc keypad/safe-area/focus/scroll/console trên mobile. Biểu thức dài được CSSthu nhỏ có chủ đích nhưng chưa xác nhận hình ảnh. Không coi SSR/build/HTTP là visualpass.

## Kiểm tra có bằng chứng

85logic+4packaging/314SSR mới+2807SSR hồi quy/build/HTTP200qua. NewSSR có: cùng lượng+hệsố ngay sau chọnbội, không hỏi phép ngược, không lộ lượng còn lại ở mứccompoundtrước khi trả lời, counter8/summary/namespace riêng và restoreinput. Đánh giá logic/markup, không thay thế browserQA.

Huy đã cho nhận draft trong các lượt trước; không hỏi lại cùng phép. Khi browser dùng được, capture đủ4mức cùngviewport, ghép với nguồn và kiểm tra hình/kích thước công thức/keyboard trước visualpass.

final result: blocked
