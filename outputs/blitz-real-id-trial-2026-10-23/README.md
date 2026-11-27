# Chạy thử rule0,05 trên ID Cháy Não thật

Ngày23/10/2026. Trạng thái: **phân tích chỉ đọc theo yêu cầu Huy, không cập nhật tài khoản/game hoặc deploy**. Ngưỡng0,05 đã chốt; chỉ số tốc độ đã sửa và phép so max(A,T) được chạy như cấu hình đề xuất để review, không tự nâng toàn selector thành policy production. Nguồn rule: [cơ chế nhu cầu](../../docs/product/blitz-balanced-selection-proposal.md), [quyết định ngưỡng](../../docs/decisions/2026-10-23-blitz-minimum-need-005.md).

## Nguồn và cách chọn mẫu

- Snapshot mới **23/10/2026 15:25:15,494 VN**; sự kiện server nhận gần nhất **15:25:15,268 VN**. analytics-v1 không thiếu bảng trong manifest; SQLite mở mode=ro. Thời điểm snapshot không thay ngày các ván lịch sử được xét.
-153 tài khoản có log b8 khả dụng. Tạm loại15 tài khoản có event complete luyện Cháy Não khỏi tập sàng lọc vì chưa xác minh được scope hoàn thành để áp cutoff policy mới; không coi thiếu complete là chứng minh chưa từng luyện. Tập còn lại138 tài khoản, không đồng nghĩa138 người.
- Chọn chủ đích **sáu tài khoản** có kết quả khác nhau để Huy review; không phải mẫu đại diện. Tối đa năm client play b8 gần nhất có start/kết quả dùng được theo mỗi tài khoản, cùng tập chung mọi dạng. Sáu ca có1–5 ván, tổng17 ván; không nhập b7, không mở H, không áp cửa sổ bảy ngày Draft.
- Ownership qua user_id xác thực/guest claim đã lưu. Đếm mỗi play/n một lần, không dùng ticket completion làm client completion. Áp cờ test hiện hành nhưng research_flags có0 hàng; không chứng minh mọi tài khoản là người chơi thật. Đây là ID/tài khoản thật trong export, không phải fixture.

## Timing và giới hạn đầu vào

Cả sáu ca được chọn có finish và play-time-v1 ở mọi ván trong cửa sổ; các mẫu ms/activeMs chênh không quá1ms. Dùng điều kiện này làm bộ lọc nghiên cứu cho ca minh họa để giảm khả năng timing chứa nền kéo dài. **Đây không phải rule production đã chốt hoặc bằng chứng tuyệt đối không gián đoạn từng câu.** Không lấy1ms làm ngưỡng tự động loại câu trong game; không giả thiếu timing thành nhanh.

Khử đề trùng xuyên ván chỉ làm được khi có log đề server đối chiếu toàn chuỗi. Đối chiếu được6/17 ván, loại tám đề trùng trong phần đủ nguồn. Các ván thiếu đề gốc vẫn là số quan sát outcome khả dụng, chưa chứng minh mọi câu độc lập hoặc đều là đề khác nhau. Không tự suy biến thể đã phủ để vào thẳng chặng tốc độ; lần chạy chọn hướng, chưa khởi tạo path/mastery.

## Kết quả tổng hợp

Sau phần khử trùng khả dụng, sáu ca có503 quan sát,19 sai/bỏ. **Bốn tài khoản nhận hai hướng, hai tài khoản nhận một hướng**, tổng10 hướng:5 luyện đúng,1 luyện tốc độ có bằng chứng tới NGU và4 tối ưu trước mốc60%.

Các hành vi được quan sát và giải thích trong báo cáo riêng:

- Nhu cầu tốc độ rõ có thể đứng trước nhu cầu làm đúng; không có ba tầng khóa nhau.
- Một tài khoản có lỗi vẫn có thể được chọn hai hướng tối ưu, nếu các lỗi còn lại dưới ngưỡng.
- Có lỗi hiếm trên nhiều quan sát nhưng không tạo gợi ý, thay vì coi bất kỳ một lỗi nào là đủ.
- Tài khoản làm đúng toàn bộ câu ghi nhận vẫn có thể có một hướng tăng tốc, không ép thẻ thứ hai.
- Một hướng đủ0,05 vẫn có thể chưa được chọn khi hai hướng khác có điểm cao hơn.
- Mẫu một câu vẫn có thể đứng đầu; phải nói tín hiệu sớm. Ca sát ngưỡng có thể được/bị loại khi thêm một quan sát đúng, đúng theo cấu hình nhưng không nên diễn giải là chênh lệch năng lực chắc chắn/lớn.

Không có ví dụ1/100 giả định nào được gán làm dữ liệu thật của một ID. Báo cáo từng tài khoản nêu số đếm thực, A/T/P và các quan sát timing, cùng lý do chọn/không chọn. ID đầy đủ và dữ liệu cá nhân giữ riêng ngoài repo theo quy định analytics; tài liệu chung chỉ ghi aggregate và phương pháp. File private tên `ket-qua-6-id-that.md`, cùng script và validation trong thư mục tạm của lượt chạy.

## Kiểm chứng

Tái đếm độc lập bằng SQL json_each theo từng cửa sổ/play/n, đối chiếu số lỗi/mẫu số và khử trùng theo questionKey khi có nguồn đề. Tái tính bằng công thức Wilson tương đương và cách cộng độ thiếu hụt theo thứ tự khác, mọi A/T/P khớp dưới1e−12. Kiểm tra ngưỡng≥0,05, tối đa hai dạng và không bỏ dạng điểm cao hơn hai dạng được chọn. Nguồn đọc để hiểu budget/log: game commit `a681f7c97c2290ed25bbb4d4088795c1c527087a`.

Aggregate: [aggregate.json](aggregate.json). Chưa đánh giá sự đồng ý thực của người chơi, nguyên nhân lỗi hoặc hiệu quả sau luyện; việc tính khớp không xác nhận selector tối ưu. Không chỉnh công thức/ngưỡng theo từng ID để ép kết quả, không sửa gameplay, không commit/push hoặc deploy.
