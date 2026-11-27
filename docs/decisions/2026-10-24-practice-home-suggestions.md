# Home luyện tập ưu tiên dạng được gợi ý

Cập nhật phát hành: đã nằm trong staging1972111 ngày24/10; [release](../../outputs/practice-staging-2026-10-24/release.md). Các mốc local bên dưới là lịch sử triển khai.

Trạng thái: Đã chốt bởi Huy24/10/2026; sửa local7673b91 trong work/practice-operation-v1, chưa push/deploy/native.

Nguồn: Ảnh và yêu cầu Huy00:50 ngày24/10/2026 trong chat triển khai luyện theo thao tác: “vào màn home ... phải là các dạng suggest luyện”.

Home là danh sách dạng nên luyện từ selector hiện hành. Một dạng xuất hiện một lần, kèm tag nhỏ cho các chế độ liên quan. Tiến độ lưu không thay thế hoặc che gợi ý, không tự tạo gợi ý từ danh sách dạng phổ biến. Tất cả bài đang luyện/bài lưu nằm trong mục phụ có thể mở rộng.

Nếu selector thực sự rỗng, hiển thị rõ chưa có gợi ý lúc này và hành động tự chọn dạng theo catalog đã duyệt. Không quy kết thiếu log của hồ sơ hiện tại chỉ từ trạng thái rỗng. Vào home không tự chuyển sang màn chơi; tiến độ và timing gián đoạn vẫn được giữ đúng contract khi tiếp tục.

Lý do: fallback lấy bài lưu làm thẻ chính do Codex tự thêm sau ảnh00:26 làm sai mục đích của home. Yêu cầu00:50 bác fallback đó; không đổi policy chọn mục tiêu, benchmark, số câu hoặc ngưỡng pass.
