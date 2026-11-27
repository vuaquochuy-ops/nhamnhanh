# P2/C8 làm mẫu cho cơ chế luyện chung

Ngày: 23/10/2026. Trạng thái: **Huy xác nhận lại phạm vi đã chốt**. Phạm vi: luyện Nước Rút và luyện tự do trên toàn bộ các dạng.

Cập nhật tiếp theo cùng ngày: Huy đã yêu cầu mọi bộ trộn/tốc độ dùng8 câu; runtime8/7 thay ngoại lệ P2 12/11 và phần “số câu/ngưỡng riêng theo dạng” bên dưới. Xem [quyết định mới](2026-10-23-practice-eight-question-batches.md). Nội dung, cơ cấu đề và đích giây vẫn theo dạng.

P2 và C8 là hai dạng mẫu để cụ thể hóa cơ chế, sau đó áp dụng bộ điều phối và cách chấm chung cho các dạng còn lại. Không thu hẹp phạm vi thành chỉ hai dạng có luyện nhanh, không thiết kế lại rule điều phối cho từng dạng. Nội dung, blueprint, số câu, ngưỡng đúng và benchmark là tham số theo dạng; cơ chế chung không có nghĩa sao chép nguyên 12/11, 8/7 hoặc đích giây của hai mẫu.

Rule Nước Rút đã được chốt. Cháy Não đang được xây ở luồng riêng; phần Draft của Cháy Não không phải lý do yêu cầu chốt lại Nước Rút. Việc dùng log câu tương đương từ chế độ khác để bổ sung bằng chứng Nước Rút không đồng nghĩa nhập policy chọn mục tiêu của chế độ đó.

Nguồn: lời Huy trong chat staging ngày23/10: “tôi triển khai với P2,C8 là để làm mẫu cơ chế để triển khai trên các dạng khác”; đối chiếu chat *Thiết kế lại cơ chế luyện tập Nhẩm Nhanh*, hai lượt22/10 `01a16284-711f-76e1-a0d8-bf02bb60fb88` và `01a16286-8320-7963-85db-9c3a77da933b`, trong đó Huy đã hỏi phạm vi toàn bộ dạng và Codex đã xác nhận bộ điều phối dùng chung. Spec điều phối chung §2/§9 và bộ quyết định22/10 cũng phân biệt rule chung/cấu hình riêng.

Đối chiếu staging9042d9b: engine chung và catalog29 dạng đã có; benchmark/bộ nhanh mới có P2/C8, 27 dạng còn null. Đây là khoảng thiếu triển khai, chưa có thêm benchmark được phê duyệt hoặc deploy trong lượt đính chính. Trạng thái thiếu cấu hình không tự trở thành quyết định sản phẩm giới hạn hai dạng. Chi tiết rule do [practice.md](../product/practice.md) và các spec được dẫn sở hữu.
