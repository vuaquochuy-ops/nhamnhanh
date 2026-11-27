# Design QA — D6 mobile với sơ đồ hình thành dần

- Source visual truth: outputs/practice-division-model-2026-10-25/source-division-diagram.png, kèm phản hồi Huy mới nhất chọn hình thành từng lớp và mobile web trước. Đây là thay đổi hành vi có chủ đích từ ảnh sơ đồ hoàn chỉnh.
- Implementation: http://127.0.0.1:65436/three-part.html?course=D6&session=try&model=bar
- Implementation screenshot: unavailable.
- Target viewport:390×844,360×740và viewport thấp; CSS dùng100dvh/safe-area, nhưng chưa đo rendered dimensions/density.
- Intended states: một thanh tổng→hai phần→số nhóm→kết quả; input/sai/gợi ý→đúng và chuyển bước.
- Full-view comparison: blocked, không có capture implementation để ghép với nguồn.
- Focused comparison: blocked cùng nguyên nhân. Không dùng ảnh cũ hoặc SSR làm bằng chứng ảnh bản mới.

## Lần chỉnh mới nhất: thử mốc10/20/30

Giữ concept mobile nhưng thêm ba phép nhân cụ thể, sau đó ba lựa chọn mốc đã tính. Chỉ sau khi chọn mới tách thanh; không hỏi lại số nhóm đã chọn.49logic+4package/677SSR mới+445/290/586hồi quy/build/HTTP200qua. CUAgetTabvẫn disabled trước capture, chưa có screenshot mới hoặc xác nhận bố cục lựa chọn trên mobile.

## Findings / giới hạn

CUA getTab đúng tab đang mở trả Local browser use is disabled in Work settings. Không đánh giá trực quan font/typography, spacing/layout rhythm, colors/tokens, asset fidelity hoặc copy/wrapping; không khẳng định vùng nhập/scroll/keypad đã vừa trên máy thật. Chưa đọc console browser.

Các thanh/lượng/nhóm là output toán học thay đổi theo đáp án, không phải thay ảnh minh họa bằng hình trang trí giả. Ảnh prep có sẵn giữ nguyên; không thêm asset mới.

## Kiểm tra đã làm

40logic+4packaging,445SSR mới+290SSR cũ+586SSR hồi quy,build/HTTP200qua. Các SSR assertion có: lớp chưa đến không render; một vùng nhập chính; sơ đồ không có button/textbox; sai không làm sinh lớp; hint sau sai hiện được; không có bộ chọn4mức/breadcrumb/progressheader;20câu giữ hỗ trợ. Đây là logic/markup, không thay thế browser QA.

## Tiếp tục

Capture cùng trạng thái trên390×844,360×740và viewport thấp; kiểm tra overflow, tương phản, focus, keypad/safe-area và reduced-motion; ghép với nguồn rồi mới đánh giá visual.

Huy đã chấp thuận nhận bản nháp chưa visualQA ở các lượt trước; không hỏi lại cùng phép. Chưa gọi bản này visualpassed.

final result: blocked
