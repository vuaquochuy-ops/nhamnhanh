# D6: phiên review 10 câu, thêm hai câu tính thẳng

Ngày25/10/2026. Trạng thái: code prototype local để Huy review nhịp giảm hỗ trợ; chưa qua visual/mobileQA.

[Mở phiên review riêng](http://127.0.0.1:65436/three-part.html?course=D6&session=try&model=bar&review=ladder). Chọn “Vào phần tập làm”. Mỗi lần bắt đầu lượt sẽ từ câu1, không lấy mức/bộ/đạt của bản cũ. Nếu tải lại khi đang làm chính phiên review này, giữ câu/ô đang nhập.

## Cập nhật mới nhất: thêm câu9–10

Huy yêu cầu giữ8câu hiện có và thêm2câu tính thẳng thành10. Câu9–10mặc định chỉ câu đích và ô đáp án, kể cả nếu đã giữ sơ đồ ở câu7–8. Vẫn có nút hiện sơ đồ để gỡ vướng; câu tiếp theo lại bắt đầu tính thẳng.

Counter, nút kết thúc, lộ trình và summaryđã đổi10. Nếu lưu bản8câu đã hoàn thành, restoretiếp tục ở câu9, giữ8câu trả lời trước và không đếm lặp lượt.14reviewtests+77logic/packaginghồi quyqua,338SSR review/build/HTTP200qua. Browser vẫnblocked.

## Lộ trình đã được Huy chốt để thử

| Câu | Người chơi làm | Sơ đồ và phần hỗ trợ |
|---|---|---|
|1–2|Tính×10/×20/×30, chọn một bội, trừ phần còn lại, chia tiếp, cộng thương.|Hướng dẫn đầy đủ. Bội540của27được ghi cùng20×27, không hỏi lại540÷27.|
|3–4|Tự nhập bội, nhập phần còn lại, tính phép chia phần còn lại, cộng.|Bỏ chuỗi thử mốc; vẫn có phép trừ và phép chia riêng.|
|5–6|Nhập bội; tính (tổng−bội)÷sốchia; cộng.|Chỉ bỏ ô nhập phép trừ. Ví dụ nhập4cho(648−540)÷27thì hình bổ sung108và4×27.|
|7–8|Người chơi chọn thử giải cả câu hoặc tiếp tục cùng cấu trúc5–6.|Giữ sơ đồ mặc định. Có nút chọn giải cả câu; có thể hiện lại một lớp hỗ trợ.|
|9–10|Chỉ tính thẳng câu đích.|Mặc định ẩn sơ đồ; vẫn mở lại được khi cần.|

Đây là trình tự cố định để review, không phải đổi policy production thành lên mức sau hai câu bất kể lỗi. Sai/gợiý không kéo dài lượt quá10; có thể mở thêm hỗ trợ trong chính câu đó. Nextbình thường không bật giải thẳng.

## Quan hệ số học và thao tác

Người chơi nhập ở câu hỏi chính, kết quả đúng nằm lại trên sơ đồ. Từ một bội đã chọn, biết luôn hệ số:540=20×27. Không hỏi lại phép chia540÷27. Số20được giữ ngay dưới540, kể cả khi chưa tính phần còn lại.

Bội không cần lớn nhất;270cũng hợp lệ. Mọi phần còn lại/phần thương đi theo bội thực sự đã chọn. Với mức5–6, lượng còn lại chưa hiện trước khi người chơi giải phép tổng hợp; trả lời14sau270thì hình mới bổ sung378và14×27. Không dùng từ“nhóm”trong các câu hỏi mới.

Bản mobile/keypad/sơ đồ hình thành dần giữ concept. Công thức tổng hợp có cỡ chữ riêng để tránh dài tràn viewport; chưa xác minh bằng browser. Màn cuối có “Thử lại từ câu1”. Bài kiểm tra tùy chọn vẫn20câu/pass18vàtiming cũ.

## Phạm vi và dữ liệu

CờscaffoldReviewchỉ có với queryreview=ladder. LocalStorage riêng có hậu tố-ladder-v1, không đọc hoặc ghi tiến độ của prototype canonical. Lượt review không tự cấppractice/exampass; trạng thái từng câu và kết quả review chỉ trong namespace này. Các prototype cũ, C3,83mục,game/selector/DB/native/deploy không đổi.

## Kiểm tra và giới hạn

85logic (12mới)+4packagingqua.314SSR mới+2807SSR hồi quy/build/HTTP200qua; bundle bốn dạng cũmain-DIzMGYmG.js giữ nguyên. Unitjourneys kiểm tra2/2/2/2, chọnbội→tự cóhệsố, không hỏi phép ngược thừa, phần còn lại chỉ hiện sau tính nhẩm, bội nhỏ hợp lệ, lỗi/hint/restore, chọn direct/giữ sơ đồ, không dùng checkpoint cũ hoặc cấp đạt. SSR kiểm tra namespace riêng/bootstrap/ô nhập dở,4mức khác thật, biểu thức tổng hợp/ảnh không lộ giá trị trước.

CUAcreateBrowserTabvẫn trả Local browser use is disabled in Work settings. Chưa có ảnh/mobile/console/visualpassmới; [design QAblocked](design-qa.md). Bàn giao draft theo phép Huy đã có.

Nguồn chính:src/threepart/review-ladder.js,LadderSummary.jsxvà nhánhscopedApp/engine/GrowingDivisionModel/growing-scene/amount-practice/adaptive-practice; tests/three-part-ladder.*. HubmainHEAD962ba19có thay đổi nhiều chat, không commitgom. Tiếp: Huy thử link review mới, đặc biệtcâu5vàlựa chọncâu7; capture390×844/360×740khi browser hoạt động.
