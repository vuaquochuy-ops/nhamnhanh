# D6 mobile: chọn phần số, giữ từng phép tính

Ngày25/10/2026. Trạng thái: prototype local theo phản hồi Huy, chưa visual/mobileQA.

[Mở bản mới](http://127.0.0.1:65436/three-part.html?course=D6&session=try&model=bar). Tải lại trang rồi vào Tập làm. Phiên mới amountPractice đang dở sẽ được khôi phục; phiên cũ dùng số nhóm được đưa về lộ trình để bắt đầu cấu trúc mới.

## Phản hồi và hành vi mới

Ảnh Huy cho thấy648÷24, giữ20“nhóm” rồi hỏi “còn?nhóm”; người chơi nhập168là phần còn lại đúng nhưng UI đang chấm168÷24=7. Huy yêu cầu làm việc với kết quả nhân như240, không nhập20“nhóm”; giảm hỗ trợ trước đó quá nhanh.

Bản mới bỏ từ“nhóm”trong màn học/tập/cách giải củaD6amountPractice. Người chơi chọn phần số muốn tách. Ví dụ648÷24 nhận240→648−240=408→240÷24=10→408÷24=17→10+17=27. Cũng nhận480→168→20→7→27. Sơ đồ giữ các lượng trên và kết quả phép chia dưới, câu hỏi luôn hiện phép tính đang làm.

Có hướng dẫn: tính×10/×20/×30rồi chọn một tích nhỏ hơn tổng. Chọn phần nhỏ hơn như180thay360vẫn hợp lệ, không ép mốc lớn nhất. Chọn lượng chưa tự điền thương; sau trừ vẫn hỏi rõ từng phép chia để không nhập nhầm phần còn lại.

## Hỗ trợ chậm hơn, giải thẳng do người chơi chọn

Mỗi lượt vẫn8câu. Sau2câu tự làm không sai/không mở trợ giúp, chỉ bỏ chuỗi thử mốc; người chơi tự nhập phần muốn tách. Giữ nguyên các bước trừ/chia/cộng và sơ đồ suốt lượt, kể cả khi tiếp tục đúng. Không còn mức hai ô thương ẩn360/168.

Sau khi tự chọn phần và giải được2câu, hiển thị lựa chọn “Thử giải thẳng câu tiếp theo”. Nút “Câu tiếp theo” bình thường luôn giữ sơ đồ; không bấm lựa chọn thì không tự đổi sang giải thẳng. Hết8câu có thể chọn thử ở lượt sau. Chỉ hai câu giải thẳng độc lập mới được ghi nhận đã tự giải cả câu; không cấp pass bài kiểm tra.

Nếu hiện lại sơ đồ trong chế độ giải thẳng, quay về các phép tính tường minh và giữ cách đó ở câu sau, không lập tức ẩn lại. Tiến bộ lưu trong checkpoint mớistudyAmounts8. Tiến bộ compact cũ được map thận trọng về tự chọn phần, không tự coi đã sẵn sàng giải thẳng; dấu học/kiểm tra cũ và checkpointstudy8giữ nguyên. Bank vẫn rotate qua các lượt.

Bài kiểm tra vẫn20/pass18vàtiming cũ; chỉ câu chữ cách làm dùng lượng/phép tính rõ ràng. C3/các phiên không cóamountPracticegiữ cơ chế trước. Chưa sửa game,83mục,selector,DB,native hoặc deploy.

## Kiểm tra

73logic (11mới) +4packagingqua.366SSR mới +2441SSR hồi quy/build/HTTP200qua. Kiểm tra mới tái hiện chính xác168trong ảnh, nhập240cho648÷24, cả hai cách tách, lỗi/sửa giữ số,8câu không tự ẩn sơ đồ, chọn giải thẳng bằng hành động rõ ràng, giữ hỗ trợ khi mở lại, restore/migration và giải thích exam đúng miền12–49.

Browser vẫn trả Local browser use is disabled in Work settings. [DesignQAblocked](design-qa.md), chưa có ảnh render mới/mobile thực tế. Huy đã cho nhận draft, không hỏi lại cùng phép. Source mobile/sơ đồ/keypad giữ concept; bundle bốn dạng main-DIzMGYmG.js không đổi.

Nguồn sửa: amount-practice.js và các nhánh scope trong adaptive-practice/engine/App/GrowingDivisionModel/growing-scene/AdaptiveSummary; tests/three-part-amount.*. Hubmain962ba19có thay đổi nhiều chat, không commitgom. Điểm tiếp: Huy tải lại và nhập phần muốn tách; capture cùng trạng thái với ảnh khi browser mở lại.
