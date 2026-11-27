# M1 — nhãn hai chiều và tự dựng hình khi luyện

25/10/2026 · [Mở M1](http://127.0.0.1:65436/library.html#M1) · Code/build local, chưa visual QA.

Nguồn: Huy gửi ảnh18:42, yêu cầu hình sinh động/rõ hàng và ô mỗi hàng; khi luyện người chơi phải tự chỉnh hình tới số đúng thay vì thấy sẵn đáp án.

Đã thêm ngoặc ngang ghi số ô mỗi hàng và ngoặc dọc ghi số hàng, màu vàng/xanh liên hệ với hàng/cột đầu tiên và nhãn điều khiển. Các ô vẫn nhỏ, tổng nằm cạnh hình.

Ví dụ chuẩn bị dùng kích thước đúng của ví dụ để giải thích. Tất cả phần làm bài còn hiện mô hình (kể cả ví dụ nhập có hướng dẫn) bắt đầu1×1. Người chơi tự dùng nút hàng/cột; tổng chỉ tính kích thước đang thử, có nhãn “Tổng hình đang thử”. Không so khớp/đánh dấu hình đúng hoặc lấy đáp án câu hỏi để điền tổng. Nút đặt lại của phần làm bài cũng về1×1, không có nút nhảy tới kích thước đáp án. Mỗi câu mới khởi tạo hình lại; tiến độ/đáp án đã trả lời vẫn theo engine cũ.

269 kiểm tra/build qua. Có kiểm tra144 tổ hợp hàng/cột, điều khiển, giới hạn1..12, nhãn ngoặc, tổng và khởi tạo1×1 cho mọi câu M1. Engine/kho/storage/notes giữ nguyên, chỉ M1 dùng visual-m1-array-v4. M2 giữ nguyên.

Browser vẫn bị tắt trong Work settings khi thử mở trang QA. Chưa ảnh mới/thao tác UI/máy thật; không coi render/build là xác nhận trực quan. Chưa deploy hoặc commit gom, hub main962ba19.
