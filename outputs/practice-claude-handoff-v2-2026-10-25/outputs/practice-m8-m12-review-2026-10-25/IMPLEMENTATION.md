# M8–M12 — bản thử local

25/10/2026, theo yêu cầu Huy “thử update lên prototype đi”. Hub `main`, HEAD `962ba19`; prototype untracked ở `outputs/practice-four-prototype-2026-10-24`. Chưa commit/push/deploy; không sửa game/staging/selector/DB. Các thay đổi/untracked của luồng khác giữ nguyên, snapshot gói Claude không viết lại.

## Những gì đã đổi

- **M8:** cách tách theo mốc100 được cho sẵn; không bắt nhập riêng độ chênh. Hai thẻ tích nhận kết quả đúng rồi bớt/thêm. Lời dẫn theo đúng phía dưới/trên100; giữ thanh mốc100 gắn phép bù cụ thể.
- **M9:** các tích theo hàng nằm trên từng thẻ, một phép cộng cuối. Không lặp chip/danh sách tích; câu có chữ số0 giữ số phần thực có trong kho, không thêm bước0.
- **M10–M12:** phiên mới dùng hai tích theo hàng rồi ghép, không tự mở các phép cửu chương. Câu M12 có thừa số tròn chục chỉ hỏi một tích, không giả thêm phép ghép hoặc phần0.
- Prep hiện đủ ví dụ; runtime chỉ nhận kết quả đã đúng, tô thẻ đang làm và mở phép ghép khi đủ phần. Nhẩm cả câu không tự dựng kết quả từng phần. Màn320px giữ vùng bài cuộn và input trên keypad; không ép toàn sơ đồ nằm cùng lúc trong viewport thấp.
- Trợ giúp “Cách tính phép này” mở cách tính của phép đang hỏi, vẫn nằm dưới câu hỏi như component hiện có. Không tự điền vào thẻ/đánh dấu hoàn thành. ×30 có thể giải thành ×3 rồi ×10; không bắt một chuỗi nhập cửu chương.
- Giữ `learning-library.json` nguyên byte, d/benchmark/pass/bài kiểm tra và lịch giảm hỗ trợ. Chỉ năm mục dùng `visual-meaningful-products-v3`, ghi chú/approval lịch sử giữ và cần review lại model mới.

## Phiên cũ

Không đổi namespace/version lưu và không xóa localStorage. Phiên M10–M12 có kết quả node con `__` giữ nguyên chương trình cho nốt câu đang làm; sau Next/Start mới dùng ba bước. Phiên chỉ có node cha đã đúng tiếp tục từ phần chưa làm theo chương trình mới. M9 giữ các giá trị tổng trung gian cũ trong lưu, không hỏi lại tổng đó; cuối cùng ghép các tích đã đúng. M8 giữ phần đã nhập và không hỏi lại độ chênh đã cho. Không suy kết quả tương lai từ đáp án nguồn.

## Kiểm thử thực tế

- Build cuối qua. **255 kiểm tra tự động qua**, gồm toàn bộ `.test.mjs`, năm mục mới, hồi quy M3/M4a/M6/M7, feedback, model toàn thư viện và batch2. [Log](test-results.txt).
- Riêng năm mục: **210 câu nguồn, 654 lượt nhập**, giữ mô hình khi gõ/sai/reload, tính đúng, không lộ kết quả tương lai, compact/direct/exam/help; **40 snapshot** có bước cửu chương đang dở giữ đúng câu hỏi tiếp theo rồi sang chương trình mới.
- Hồi quy toàn thư viện: **2.932 câu / 13.856 trạng thái / 166 route boot**, 83 mục. [Kết quả](all-library-regression.json). Batch2:400câu/1.576render/20route. [Kết quả](batch2-regression.json). Kho giữ SHA-256 `fcfefb55a3b442381e51ee24ae94de69bdcc75a97c7433e92cffedba90b18f32`.
- Browser CUA đã hoạt động trong lượt này. Đã xem năm prep ở **390×844**. M10 nhập sai9 → sửa5220 → mở trợ giúp cho87×3 → nhập261 → ghép5481, kết quả hiện đúng thẻ, không cảnh báo/lỗi console. Thực hiện trong route QA có `persist=false`, không ghi lên bài/notes Huy.
- Cả năm runtime ở **320×568**, fixture sau hai lượt nhập: documentWidth=320, các phép không tràn ngang; input nằm trên dock (promptBottom≈279, dockTop285). Vùng bài cuộn để ưu tiên ô nhập. Đây là browser emulation, chưa máy thật, chưa test accessibility đầy đủ/toàn hành trình thực tế mọi câu.

## Ảnh mới

Ảnh cùng component thực qua fixture QA, không chứa giá trị/notes của Huy.

![M10: kết quả thứ nhất giữ tại chỗ, thẻ thứ hai đang làm](screenshots/new-M10-step2-390.png)

![M8: mốc100 và phần cần bù](screenshots/new-M8-prep-390.png)

![M9: ba phần theo hàng, một tổng](screenshots/new-M9-prep-390.png)

![M10: ví dụ gọn](screenshots/new-M10-prep-390.png)

![M11: hai phần rồi ghép](screenshots/new-M11-prep-390.png)

![M12: hai phần rồi ghép](screenshots/new-M12-prep-390.png)

Tiếp tục: Huy xem M8–M12 trên `http://127.0.0.1:65436/library.html`; bản thử chưa được coi là thiết kế đã nghiệm thu. Nếu đang resume câu có bước con cũ, hoàn thành nốt câu đó hoặc chọn bắt đầu lượt mới để xem chương trình gọn.
