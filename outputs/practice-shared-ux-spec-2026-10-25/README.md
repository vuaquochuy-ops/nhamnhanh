# Bộ tài liệu triển khai UX học và luyện

25/10/2026. Huy yêu cầu đóng gói phương pháp sau khi thử D6/Nhân 11/X2 và đánh giá concept phù hợp. Đây là bộ đặc tả và checklist để triển khai tiếp, chưa phải thông báo toàn thư viện đã được duyệt hoặc phát hành.

1. **[Đặc tả đầy đủ](../../docs/product/practice-learning-ux-spec.md)** — 17 mục: nguyên tắc, user flow, ba phần, bốn mẫu kỹ năng, giảm hỗ trợ, mobile UI, content, error handling, kho câu, benchmark/pass, state, dữ liệu, selector, rollout và nghiệm thu.
2. **[Ma trận 83 mục](APPLICATION-MATRIX.md)** — nguồn, kiểu tương tác, điểm cần biên soạn/review riêng từng bài, kho target snapshot, ngoại lệ N/min và trạng thái pilot.
3. **[Phiếu biên soạn từng bài](COURSE-TEMPLATE.md)** — điền đủ nhiệm vụ, từng lớp hỗ trợ, lỗi/hint, bộ câu, benchmark và checklist trước ready.
4. [Checklist dữ liệu](application-matrix.json) và [kiểm tra ma trận](matrix-checks.json) — 83 ID duy nhất, phủ 65 mã nguồn; 12 mục miền nhỏ giữ N/min chưa chốt. JSON này không phải production config.

Điểm bắt đầu triển khai: chọn một nhóm nhỏ trong ma trận → hoàn thành phiếu từng bài → review nội dung → nối recipe/engine → kiểm tra logic và mobile → nối scope selector/completion → phát hành đúng phạm vi được cho phép. Không chép 244 bước cũ thành các bài chấm rời.

Không có phiên Docs kết nối khi soạn, nên lưu Markdown trong project. Tài liệu đã đối chiếu nguồn nội bộ và kiểm tra link/file; không tạo bản Google Docs, không gửi hoặc publish ra ngoài. Không đổi prototype/game/database/selector, không push/deploy trong lượt đóng gói này.
