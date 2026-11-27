# C3/C4 — lời giải hiện dần trong thẻ

25/10/2026 · Prototype local · Kiểm tra tự động/build qua · Chưa có ảnh kiểm tra trình duyệt mới.

[Mở C3](http://127.0.0.1:65436/library.html#C3) · [Mở C4](http://127.0.0.1:65436/library.html#C4)

## Yêu cầu và thay đổi

Huy yêu cầu “C3 có thể áp dụng tương tự, C4 nữa” sau khi xem mẫu cộng/trừ. Bản sửa chỉ nằm trong thư viện prototype; không thay route three-part C3/D6 cũ hoặc game.

- Giữ số bắt đầu và mốc chục trong một thẻ. Mốc lấy từ đề của bước tìm phần tới chục, không đọc đáp án tương lai.
- Đúng bước nào mới ghi dòng phép tính hoàn chỉnh của bước đó. Phần đang gõ hoặc nhập sai không đi vào lời giải.
- Khi đã tìm đủ hai phần, hiện phép tách của số cộng/trừ và nhấn phần cần dùng. Không bày ô kết quả tương lai.
- Giữ đúng thứ tự nguồn: C3 tìm phần tới chục → tìm phần còn lại → tới chục → cộng phần còn lại; C4 tìm phần tới chục → tới chục → tìm phần còn lại → trừ tiếp. Hai bước có biểu thức giống nhau vẫn giữ đúng mục đích tìm phần và tính kết quả, không tự đổi thuật toán hoặc lịch hỗ trợ.
- Dùng bố cục gọn và cuộn trong vùng bài như các mẫu đã chốt: câu đích gần, ô nhập được đưa phía trên bàn phím khi lời giải dài. Giữ cỡ phím.
- Nhẩm cả câu chỉ ghi đáp án cả câu và các bước thực sự đã trả lời trước đó; không giả thành đã tính hết từng phần. Tính thẳng ẩn mô hình; mở lại hỗ trợ giữ số đúng.

Chỉ C3/C4 đổi reviewVersion thành visual-bridge-sequence-v1. Ghi chú và tiến độ cũ vẫn giữ; trạng thái duyệt bản cũ cần review lại. C2, các mẫu cộng/trừ/P đã sửa trước, khóa lưu, engine, kho câu, d/pass và chế độ thi giữ nguyên.

## Xác minh

247 kiểm tra tự động đều qua, bao gồm 5 kiểm tra mới cho C3/C4: 84 câu, 336 trạng thái đã trả lời và 12 trường hợp phần tới chục bằng 0. Đã kiểm tra phép tính trong ví dụ, thứ tự C3/C4, nhập sai/đang nhập, khôi phục phiên, hỗ trợ rút gọn/mở lại/tính thẳng, một ô nhập và ghi chú cũ. Bộ hồi quy toàn thư viện vẫn qua.

Build qua, hash engine.js và learning-library.json không đổi. Máy chủ trả HTTP 200 cho library.html và BridgeSequence.jsx. Đây là xác minh mã nguồn/đường dẫn, không phải xác nhận bố cục bằng mắt.

Đã thử mở trang kiểm tra riêng bằng công cụ browser; Work settings trả “Local browser use is disabled”. Không có screenshot mới hoặc kiểm tra trực quan trên máy thật trong lượt này. Không dùng ảnh cũ để gọi bản mới đã qua visual QA.

Hub main 962ba19; không commit gom, không push/deploy, không thay checkout khác.
