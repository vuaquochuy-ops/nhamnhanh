# Luyện lại ngay, cho phép gặp lại câu giữa các lượt

Cập nhật24/10: đã implement local45981ff cho session mới với flag repeatAllowed; bài cũ không đổi contract.226entry×3attempts qua không chờ24h, mỗi bài20fact, pass18; HTTP review/retry qua. [Báo cáo](../../outputs/practice-design-2026-10-24/README.md). Chưa push/deploy; visualQAblocked. Các trạng thái chưa runtime dưới đây là lịch sử trước lượt24/10.

Trạng thái: Huy đã chốt trong chat thiết kế luyện tập bằng “ok chốt như thế”, sau đề xuất bỏ chặn 24 giờ đối với luyện lại. Chưa sửa runtime; lượt hiện tại chỉ chốt rule/user flow.

Phạm vi: đường luyện theo thao tác 20 câu/pass 18. Thay yêu cầu mọi lượt luyện lại phải có 20 câu chưa gặp trong 24 giờ; không tự thay policy legacy hoặc luật các mode chơi.

Quyết định chi tiết thuộc [rule chung, mục 4.1](../product/practice-operation-rules.md#41-luyện-lại-ngay--đã-chốt-chưa-implement): mỗi bài có 20 fact khác nhau; giữa các lượt được gặp lại, ưu tiên chưa gặp/lâu chưa gặp, xáo thứ tự và đảo toán hạng cộng/nhân khi phù hợp. Giữ miền, cơ cấu, benchmark và pass 18/20 đúng lần gửi đầu, đủ nhanh, tự làm trong lượt hiện tại. Câu sai ở lượt trước được tính đạt nếu tự làm đúng và đủ nhanh ở lượt sau; không sửa điểm lượt đã kết thúc.

Lý do: luyện để cải thiện, trong đó nhớ kết quả là mục tiêu hợp lệ của bảng nhân/căn/lũy thừa. Chặn 24 giờ cản luyện lại ở miền hữu hạn và bước nền dù bài đích có nhiều biến thể. Audit mô phỏng một lượt rồi retry ở từng điểm vào có 39/226 bước bị chặn, thuộc 23/60 mục; không phải tỷ lệ người chơi. [Bằng chứng](../../outputs/practice-retry-audit-2026-10-23/audit.json).

Ảnh hưởng user flow: kết quả chưa đạt có nút Luyện lại; không yêu cầu chờ 24 giờ vì đã gặp câu. Thiếu 20 fact trong chính miền hoặc thiếu nội dung nhóm vẫn là vấn đề biên soạn cần xử lý, không lặp một fact nhiều lần trong bài để đủ 20.

Điểm tiếp tục: đưa rule vào thiết kế UI/UX; khi triển khai cần cập nhật bộ cấp đề và version/phiên đã lưu, kiểm tra chống trùng trong bài và phủ nhóm. Không coi xác nhận riêng này là nghiệm thu toàn bộ user flow hoặc cho phép deploy. Runtime local 306ffed vẫn có chặn 24 giờ.
