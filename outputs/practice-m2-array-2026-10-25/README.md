# M2 dùng cùng hình hàng/cột với M1

25/10/2026 · [Mở M2](http://127.0.0.1:65436/library.html#M2) · Prototype local.

Theo yêu cầu Huy “Áp dụng tương tự cho M2”: dùng chung MultiplicationArray với M1. Ô nhỏ, ngoặc ngang số ô mỗi hàng, ngoặc dọc số hàng, điều khiển hàng/cột độc lập và tổng ngay cạnh hình.

Prep dùng kích thước đúng của ví dụ. Runtime còn mô hình khởi tạo1×1 và reset về1×1; người chơi tự dựng, tổng chỉ thuộc hình đang thử, không có nút bật ngay hình đáp án. Mỗi câu mới reset hình; thao tác khám phá giữ ghi nhận trợ giúp đã có, không điền đáp án hoặc thay tiến độ.

Chỉ M2 chuyển renderer và reviewVersion visual-m2-array-v4, M1 giữ v4. Engine, kho câu, khóa phiên, tiến độ và ghi chú giữ nguyên.270 kiểm tra/build qua, có kiểm tra toàn bộ câu M2 preview đúng số ô/runtime1ô, nhãn, control, không có số được ghi nhận trước và restore.

Chưa kiểm tra trực quan vì công cụ browser trả Local browser use is disabled in Work settings; chưa ảnh/máy thật. Không gọi build là visual QA. Chưa commit/push/deploy, hub main962ba19.
