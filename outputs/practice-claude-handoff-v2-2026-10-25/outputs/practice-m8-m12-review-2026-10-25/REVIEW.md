# Đề xuất làm gọn hướng dẫn M8–M12

Cập nhật: Huy đã cho **thử update prototype**; [implementation và QA](IMPLEMENTATION.md) ghi trạng thái local mới nhất, ảnh mới và cách giữ phiên cũ. Nội dung dưới đây giữ làm provenance của đề xuất trước triển khai; chưa có nghiệm thu thiết kế cuối của Huy.

25/10/2026 · **Draft để Huy review; chưa sửa giao diện/runtime.**

Tiếp tục phần dang dở trong chat `01a171ab-db3a-74c1-a520-592332eb060f`. Nguồn bằng chứng là năm ảnh do Huy cung cấp lúc 21:28–21:29, đã mở xem trong lượt này; bản lưu dưới đây khớp SHA-256 với ảnh gốc. Đây là review năm màn ví dụ, không phải audit trọn hành trình browser. Ảnh cắt không đủ chứng minh toàn màn bị mất nội dung.

Huy đã bỏ yêu cầu tách bắt buộc xuống phép nhân cửu chương. Chi tiết hình thức thay thế dưới đây còn Draft. [Quyết định và phạm vi](../../docs/decisions/2026-10-25-m8-m12-meaningful-steps.md).

## Nhận xét theo năm màn

| Màn | Mức rõ hiện tại | Vấn đề thấy trong ảnh | Hướng sửa |
| --- | --- | --- | --- |
| 1 · M8, nhân gần 100 | Có ý mốc 100, cần làm rõ | Thanh chỉ ghi “−4 phần”, phép 97×4 ở hàng riêng. Câu dẫn nói chung “bớt phần thừa/cộng phần thiếu” khiến phải suy ngược. | Gắn 97×4 vào phần bớt; dùng câu cụ thể “96 là 100 bớt 4. Tính 100 lần 97, rồi bớt 4 lần 97.” |
| 2 · M9, ba chữ số × một chữ số | Tách hàng đúng, trình bày lặp | Ba nhãn tích rồi lặp lại ba dòng kết quả; sau đó còn hai dòng cộng. | Ba thẻ 900×3, 20×3, 2×3; kết quả ngay trong từng thẻ. Một vùng ghép tổng. |
| 3 · M10, 87×63 | Khó theo dõi | 12 dòng cửu chương/đưa về hàng/cộng; hai tích 87×60 và 87×3 bị chìm. | Hai thẻ phần, rồi một phép cộng. |
| 4 · M11, 78×67 | Khó theo dõi | Cũng 12 dòng; phần cộng kết quả 546 lại bị tách thành 500/40/6. | Hai thẻ phần, rồi một phép cộng. |
| 5 · M12, 732×34 | Dày, chưa thấy trọn trong ảnh | Ảnh đã tới dòng 11 mà chưa có kết quả cuối. Dòng 3×7 xuất hiện xa phép 732×30 cần giải. | Hai thẻ phần, chi tiết của mỗi tích chỉ mở theo nhu cầu. |

Điểm giữ lại: phép gốc, tách theo hàng, kết quả ở nền xanh và mốc 100 của M8 đều có ích. Giữ nền, màu, chữ, keypad, vị trí câu đích và mẫu thẻ M3 đã được chỉnh theo phản hồi Huy; không thêm một hệ sơ đồ mới.

## Phương án đề xuất

**M8 — ba thao tác có ý nghĩa.** Dòng đầu `97×96 = 97×(100−4)` và câu dẫn cụ thể ở trên. Hai phần “Lấy 100 lần: 97×100” và “Bớt 4 lần: 97×4” nhận lần lượt `9700`, `388`; sau đó ghép `9700−388 = 9312`. `96=100−4` là cách tách được cho sẵn, không cần một lượt nhập riêng `100−96`. Thanh mốc 100 giữ vai trò giải thích, không dùng độ dài thanh để đòi người học đếm. Với số trên 100, chuyển cả dấu và lời dẫn sang thêm phần chênh; không đổi sang phương pháp nhân hai số bù 100.

**M9 — ba phần rồi ghép.** `922×3 = (900+20+2)×3`; ba thẻ `900×3=2700`, `20×3=60`, `2×3=6`. Phép ghép duy nhất `2700+60+6=2766`. Bỏ hàng chip nhãn tích và danh sách lặp ở dưới. Với ba thẻ, kiểm tra bố cục riêng trên màn hẹp; không ép chữ nhỏ để nhét một hàng.

**M10 — hai phần rồi ghép.** `87×63 = 87×(60+3)`; hai thẻ `87×60=5220`, `87×3=261`; ghép `5220+261=5481`.

**M11 — hai phần rồi ghép.** `78×67 = 78×(60+7)`; hai thẻ `78×60=4680`, `78×7=546`; ghép `4680+546=5226`.

**M12 — hai phần rồi ghép.** `732×34 = 732×(30+4)`; hai thẻ `732×30=21960`, `732×4=2928`; ghép `21960+2928=24888`.

Tất cả phép tính trên đã được kiểm tra số học độc lập. Đây là nội dung đề xuất, chưa phải ảnh giao diện mới hoặc phương án Huy đã duyệt.

## Nhịp hướng dẫn và luyện

1. **Xem cách làm:** mở sẵn toàn bộ ví dụ ngắn, gồm phép tách, hai/ba tích và phép ghép. Người học nhìn thấy cả ý tưởng ngay khi vào như rule đã chốt; không giấu cách nhẩm sau nút.
2. **Thử có hướng dẫn:** chỉ một thẻ đang hỏi được tô rõ; trả lời đúng thì số vào thẻ đó, chuyển sáng sang thẻ tiếp theo. Thẻ chưa làm chỉ có phép tính, không kết quả hoặc chữ số tương lai. Vùng ghép xuất hiện khi các phần đã có kết quả.
3. **Cần trợ giúp:** mở chi tiết ngay bên trong phần đang làm, giữ ngữ cảnh. Ví dụ thẻ `732×30` có thể mở `732×3`, rồi `2196×10`; không bắt mọi người nhập chuỗi `3×7`, `21×1000`… Một tích vẫn có thể khó dù số bước đã ít hơn, nên không bỏ đường trợ giúp. Trợ giúp không tự cấp kết quả đúng/đạt độc lập; áp contract trợ giúp hiện có.
4. **Rút hỗ trợ:** theo lịch hiện có của bài; số đúng giữ đúng vị trí. Không ép người đang nhẩm cả câu quay lại nhập đủ các phần.

## Lưu ý triển khai sau review

- `lesson-program.js` hiện vẫn có M10–M12 trong `DETAILED_IDS`; chỉ ẩn danh sách bằng CSS sẽ không loại các lượt nhập nhỏ. Cần đổi chương trình học của phiên mới đồng thời với renderer, không sửa chỉ hình minh họa.
- Giữ ID node cha và kho câu đích; xử lý phiên cũ có giá trị node con để không mất tiến độ, không hỏi lại phần cha đã đúng, không suy kết quả chưa làm từ đáp án nguồn. Đổi reviewVersion đúng năm mục khi thực sự triển khai, giữ ghi chú/approval lịch sử.
- `ProductBranches` hiện giả định hai phần và đánh số ghép là 3. M9 cần hỗ trợ ba phần và nhãn ghép tương ứng; không áp nguyên component mà bỏ mất hàng chục/đơn vị hoặc kết quả cộng đầu.
- M8 cần xử lý cả dưới/trên 100, không dùng lời hướng dẫn bớt cho trường hợp cộng. Giữ phương pháp nguồn và thứ tự phần đã duyệt.
- Kiểm tra sau triển khai: toàn kho năm dạng; đúng/sai/trợ giúp/rút hỗ trợ/nhẩm cả câu/resume; phiên cũ; không lộ đáp án tương lai; màn 320px/390px và bàn phím. Đây là checklist tiếp theo, chưa có kết quả chạy.

## Khả năng đọc và giới hạn bằng chứng

Số thứ tự trong ảnh nhỏ và nhạt; cần nhãn chữ “Nhân phần chục/đơn vị” và dấu chỉ bước hiện tại, không dựa vào màu một mình. Nhiều dòng nối dọc tăng lượng nội dung phải cuộn, nhất là khi bàn phím hiện; năm ảnh không đủ xác nhận vị trí input/keypad runtime hoặc độ tràn ngang. Chưa kiểm tra độ tương phản bằng phép đo, focus/bàn phím, screen reader, animation hoặc máy thật; không kết luận đạt chuẩn accessibility.

## Năm ảnh nguồn

### 1 · M8 — có mốc rõ, quan hệ phần bớt cần cải thiện

![M8, ảnh Huy cung cấp lúc 21:28:26](screenshots/01-M8.png)

### 2 · M9 — tách hàng rõ nhưng lặp phép tính

![M9, ảnh Huy cung cấp lúc 21:28:35](screenshots/02-M9.png)

### 3 · M10 — 12 dòng nhỏ che hai phần chính

![M10, ảnh Huy cung cấp lúc 21:28:46](screenshots/03-M10.png)

### 4 · M11 — 12 dòng nhỏ, khó theo dõi phép ghép

![M11, ảnh Huy cung cấp lúc 21:28:56](screenshots/04-M11.png)

### 5 · M12 — nội dung dài hơn phần được chụp

![M12, ảnh Huy cung cấp lúc 21:29:05](screenshots/05-M12.png)

Trạng thái: hub `main`/`962ba19`; chỉ bổ sung review/decision và liên kết trạng thái, không sửa ứng dụng, chạy test runtime, commit, push hoặc deploy. Snapshot gói Claude giữ nguyên để truy vết; proposal này mới hơn snapshot đó.
