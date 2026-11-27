# Mọi bộ trộn và bộ xác nhận tốc độ dùng tám câu

Ngày: 23/10/2026. Trạng thái: **Đã chốt theo yêu cầu hiện tại của Huy**. Phạm vi: bộ luyện trộn và bộ luyện/xác nhận tốc độ trong engine luyện chung, gồm Nước Rút được gợi ý và luyện tự do. Không thay rule chọn mục tiêu Cháy Não đang xây riêng.

Nguồn trực tiếp: sau review lịch sử rút ngắn bộ câu, Huy yêu cầu “Không đổi hết về benchmark 8 câu thôi.” Codex xác nhận triển khai tất cả bộ trộn và bộ tốc độ về8 câu, dùng điều kiện8/≥7 đúng đang áp dụng ở mẫu C8. P2 không còn ngoại lệ12/11. Yêu cầu mới ưu tiên hơn bản bàn giao22/10 và các đoạn số câu/ngưỡng cũ trong tài liệu mẫu.

Luyện tốc độ vẫn cần đủ7 câu tự làm đúng trong **một bộ8 hoàn chỉnh**, mean tất cả câu đúng đạt đích đã khóa và timing hợp lệ. Bài trộn chỉ xét độ đúng, không thêm gate tốc độ. Không đổi điều kiện chặng học theo kiểu: mỗi kiểu cần một câu mới đúng độc lập, đủ kiểu mới qua; số kiểu không bị ép thành8.

Đích giây và provenance benchmark không đổi vì rút độ dài bộ. P2 T=3,34s, C8 T=3,67s vẫn là tham chiếu tạm theo nguồn cũ; không biến8 câu thành8 giây hoặc áp một đích giây chung mọi dạng. Chưa tạo benchmark cho27 dạng còn thiếu.

Triển khai staging3032d65: policy chung8/7 có version được khóa vào session. P2 giữ cả25/75/20%, phân bổ3/3/2 vì8 không chia đều cho3; mỗi tỷ lệ có nhóm thuận tính và nâng cao. Đây là lựa chọn biên soạn triển khai, không phải tỷ trọng benchmark mới do Huy chốt. C8 giữ1–2–1–4. Session đã bắt đầu trước cập nhật giữ điều kiện bộ đã công bố và tiến độ trên volume, không cắt bỏ câu để tự pass; lượt mới theo8/7.

Phát hành/kiểm thử thực tế xem [release](../../outputs/staging-eight-question-2026-10-23/release.md). Không sửa snapshot sources/ hoặc dữ liệu hồ sơ test.
