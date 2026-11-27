# D6 mobile web: sơ đồ hình thành qua từng câu trả lời

Ngày 25/10/2026. Trạng thái: code prototype local, chưa visual/mobile QA do browser bị Work settings chặn.

[Mở lại bản mobile mới](http://127.0.0.1:65436/three-part.html?course=D6&session=try&model=bar). Tải lại trang để state khởi tạo bật growingDiagram. Chọn “Bắt đầu cùng ví dụ” cho432÷18 hoặc “Vào phần tập làm” cho468÷18.

## Cập nhật: dạy tìm mốc trước khi yêu cầu tìm360

Huy thấy câu đầu tự tìm360khó hiểu, đã đồng ý thử chuỗi nhân10/20/30và chọn mốc, yêu cầu giữ concept mobile vừa dựng. Lượt mới trên cùng link bật trialScaffold; tải lại trang rồi bắt đầu một phần.

Đầu ví dụ432÷18: tính18×10=180→18×20=360→18×30=540. Các tích vừa tính ở vùng nhớ ngắn; tổng vẫn là một thanh, chưa ghi360hoặc540vào phần được lấy. Mỗi lần đúng có phản hồi chưa vượt/đã vượt tổng. Sau đó chọn số nhóm nhiều nhất chưa vượt tổng trong ba mốc đã tính. Chọn20→360mới được ghi vào phần đầu, rồi trừ phần còn lại và chia tiếp.

Chọn20đã xác định20nhóm nên lưu luônbase20, không hỏi lại360÷18ở bước sau.20chỉ hiện dưới phần của nó khi đi đến lớp số nhóm.30bị hướng dẫn vì vượt tổng;10được giải thích là vẫn lấy được nhưng chưa đáp ứng yêu cầu **nhiều nhất** của câu chọn này, không bị mô tả là một cách chia sai. Các luồng tự chọn mốc nhỏ cũ không đổi.

Giữ một câu hỏi chính, cùng thanh hình thành dần và keypad dưới. Riêng câu chọn dùng ba nút mốc; keypad/nút kiểm tra giữ chỗ nhưng tạm khóa để chọn trực tiếp. Chống nhấp lặp chọn mốc trả lời nhầm bước trừ kế tiếp. Giữ20câu không giờ và hỗ trợ đầy đủ; chưa thử rút hướng dẫn.

Phạm vi ba mốc10/20/30chỉ áp pilot có thương21–28và ví dụ24; test kiểm tra toàn bank đúng phạm vi này. Không suy rộng thành generator/toán/chính sách toàn thư viện. Phiên cũ không cótrialScaffoldgiữ thứ tự cũ khi khôi phục; lượt mới qua route tạo cấu trúc mới, không xóa dấu hoàn thành.

49logic (9mới)+4packaging,677SSR guided mới+445/290/586hồi quy/build/HTTP200qua. CUA vẫn disabled, chưa visual/mobileQA.

## Thiết kế đang thử theo phản hồi Huy

- Một vùng làm việc chung cho sơ đồ và câu hỏi. Mobile web ưu tiên: max-width440px khi mở trên desktop; chiều cao viewport động100dvh, vùng số/bàn phím ở dưới, vùng bài có thể cuộn riêng trên màn thấp. Đây là CSS đã implement, chưa có xác nhận bằng browser.
- Ban đầu một thanh tổng. Nhập đúng phần đầu (360) mới tách thanh; phần đầu giữ360, phần còn lại là câu hỏi hiện tại. Tính108 xong mới xuất hiện lớp số nhóm.360÷18→20 nằm dưới360;108÷18→6 nằm dưới108; cuối mới cộng20+6.
- Chỉ phần đang tính nổi bật; các số đúng trước đó ở lại cùng vị trí, không biến mất rồi dựng lại ở màn khác. Câu hỏi/phép tính và ô đáp án nằm sát sơ đồ, nhập bằng keypad789. Không nhập trên hình, số đang gõ/sai không trở thành kết quả trên hình.
- Các lớp chưa đến chưa xuất hiện, thay vì một loạt ô trống/nhãn/phép tính tương lai. Animation nhẹ chỉ khi thêm lớp, tôn trọng prefers-reduced-motion. Không dùng animation làm điều kiện đi tiếp.
- Đúng tự chuyển bước. Sai giữ hình đúng trước đó và gợi ý tại chỗ. Nút Gợi ý sau sai phải hiện nội dung hỗ trợ thay cho việc chỉ lặp lại thông báo lỗi.
- Bỏ breadcrumb ba phần, header tiến độ bước và bộ chọn4mức khỏi màn học/tập. Còn câu đích/câu số, một câu hỏi, vùng hình và keypad. Khu vực nút trợ giúp vẫn giữ chiều cao khi hoàn thành để keypad không đổi vị trí theo số nút.

**Bản thử này giữ đầy đủ hỗ trợ qua20câu**. Tạm không áp tham số3câu liên tiếp để giảm cấu trúc, theo hướng đã đề xuất và Huy yêu cầu prototype. Đây không phải rule mới cho toàn thư viện. Kiểm tra20/18và timing cũ vẫn nguyên; C3 và các prototype không dùng growingDiagram giữ nguyên. Không sửa game/83mục/selector/DB/native hoặc deploy.

## Source và kiểm tra

Nguồn: GrowingDivisionModel.jsx, growing-scene.js, route App.jsx, cờ growingDiagram trong division-model.js, scoped CSS trong src/threepart của project cũ. Không tạo app/framework mới hoặc đổi hosting runtime.

40logic (5mới) +4packagingqua;445trạng thái SSR bản mobile mới (đủ20câu, sai/gợi ý/xem cách làm và hoàn thành) +290SSR sơ đồ cũ +586SSR hồi quy qua; build và HTTP200qua. Bundle bốn dạng cũ main-DIzMGYmG.js giữ nguyên.

Bản mobile thật, scroll/keypad dưới thanh browser, safe-area, bàn phím/animation/focus và console chưa thử vì CUA getTab trả Local browser use is disabled in Work settings. Không gọi screenshot/visualQApassed; xem [design QA](design-qa.md). Huy đã cho nhận draft ở các lượt trước.

Hub main HEAD962ba19 chứa thay đổi các chat khác, không commit gom; game checkout không sửa. Điểm tiếp: Huy thử nhịp hình thành sơ đồ trên mobile; có browser thì capture390×844và360×740/viewport thấp, so cùng trạng thái và sửa layout trước khi thử rút hỗ trợ.
