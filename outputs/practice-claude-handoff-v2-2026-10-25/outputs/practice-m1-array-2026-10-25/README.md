# M1 — ô nhỏ, đổi hàng/cột và tổng bên cạnh

25/10/2026 · Prototype local · [Mở M1](http://127.0.0.1:65436/library.html#M1)

Nguồn: ảnh18:37 và yêu cầu Huy thu nhỏ ô, thêm lựa chọn hàng/cột, tính tổng số ô ngay cạnh.

Đã thu ô hình xuống tối đa18px, tự co khi nhiều cột. Hình và tổng được xếp cạnh nhau. Tổng cập nhật ngay với phép tính số cột × số hàng = tổng. Hai hàng điều khiển riêng có nút tăng/giảm và số hiện tại, từ1 đến12; nút có vùng bấm44px. Có “Về ví dụ ban đầu” khi đã đổi kích thước. Ví dụ4cột/6hàng là24ô; thêm hàng→28, thêm cột→30.

Chỉ sửa M1; M2 và hình của các bài khác giữ nguyên. Câu cần giải và lời giải đã làm không đổi khi thử hình. Khám phá trong học/luyện giữ cơ chế ghi nhận trợ giúp hiện có, không ghi giá trị hình thử vào đáp án hay tiến độ. Ví dụ có thể thử tự do. M1 đổi reviewVersion thành visual-m1-array-v3, không tự duyệt ghi chú.

268 kiểm tra tự động và build qua. Kiểm tra mới đếm đúng ô/tổng cho144 tổ hợp1..12, điều khiển độc lập, giới hạn và nút reset; hồi quy toàn83dạng qua. Hash engine.js và learning-library.json không đổi; giữ storage/notes/bài dở.

Browser vẫn bị Work settings tắt khi mở trang QA M1; chưa có ảnh mới hoặc kiểm tra thao tác thực trên trình duyệt/máy thật. Build không thay cho visual QA. Không thực hiện kiểm tra HTTP cần duyệt lại do bộ duyệt đã báo hết hạn mức ở lượt trước.

Hub main962ba19, chưa commit/push/deploy; bản sửa trong cùng prototype local.
