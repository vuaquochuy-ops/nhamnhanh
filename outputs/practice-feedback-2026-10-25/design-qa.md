# Design QA — sửa theo 58 góp ý

Trạng thái: kiểm tra render/state và build qua; kiểm tra trực quan bị chặn.

Nguồn hình/bố cục: mẫu thẻ phân tầng, phép tính liền kết quả và keypad của prototype đã được Huy chấp nhận; góp ý từng dạng trong feedback-export.json. Các hình mới là biểu diễn số học theo dữ liệu câu đang làm (hàng/nhóm, diện tích, tầng, cạnh), không phải ảnh chứa sẵn đáp án.

Đã kiểm tra source snapshot, phạm vi 58 thay đổi/23 approval giữ nguyên, toán và trạng thái qua 257 kiểm tra. Có kiểm tra control xuất hiện trong render và hành động khám phá không ghi đáp án, nhưng chưa thử thao tác UI thật ở bản này.

Thử mở tab QA M11 bằng công cụ browser trả Local browser use is disabled in Work settings. Không có screenshot mới. Chưa nghiệm thu màn320×568/390×844, máy thật hoặc chất lượng hình mới bằng mắt. Cần ưu tiên xem M11/M12 (nhiều dòng), SQ/S9 (mảnh nhỏ), ROOT (thanh trượt), M1/D1 (đổi hàng/đánh dấu nhóm) và biểu thức phối hợp. Không gọi bản này visual passed.
