# Tách kỹ năng và cho phép bài ngắn ở miền hữu hạn

**Cập nhật26/10:** 12 miền nhỏ có N/min/coverage/exposure và rule giữ phiên cũ đã được Huy duyệt tiếp; [quyết định mới](2026-10-26-practice-policy-v1.md). Code local83bdd5e, chưa push/deploy. Phần dưới giữ lịch sử/phạm vi tại thời điểm quyết định cũ.

- Ngày:24/10/2026, giờ Việt Nam.
- Trạng thái: Huy đã chốt nguyên tắc; chưa triển khai prototype hoặc game.
- Nguồn: Huy trong chat `01a1683d-4f58-7393-8250-dfbe7c86e95f`, sau audit rule gộp.

## Nguyên tắc đã chốt

1. Bỏ việc gom bình phương cơ bản, lũy thừa của2 và lập phương thành một bài “Nhớ lũy thừa cơ bản”. Hiển thị ba dạng luyện riêng; không cần một mục cha bắt buộc mang tên nhóm cũ.
2. Căn chính phương cần được chia để người dùng học từ từ, có nội dung hướng dẫn và ghi nhận mức đã đạt phù hợp. Không gom cả miền6–50 vào một kết quả đạt chung chỉ để đủ kho.
3. Bình phương từ mốc13–50 cũng cần đường học tăng dần theo miền/phương pháp, không trộn để lấp số câu.
4. Các trường hợp đặc biệt này được dùng bài ít hơn20câu và vẫn có thể hoàn thành. Số lượng câu không còn là điều kiện bắt buộc để tạo hoặc giữ một dạng/bước của các trường hợp này.
5. Không cần lặp câu cho đủ20 chỉ để giữ độ dài cũ. Đây là lựa chọn khác với đề xuất20lượt có lặp ở audit trước.

## Phạm vi

Ba nhóm hiện tại `G_POWER_RECALL`, `G_ROOT_RECALL`, `G_SQUARE_METHOD` là phạm vi trực tiếp. Không tự mở ngoại lệ số câu cho toàn bộ thư viện, mọi mode hoặc10mục có bước nền bị bỏ. Các dạng thường vẫn theo hợp đồng20/18 hiện tại đến khi có quyết định khác.

Không tự đổi generator của game, miền số nguồn, d/benchmark, cách xếp gợi ý hoặc dùng log cá nhân để chọn đường luyện tự do. Đạt của từng kỹ năng/mức không được thay bằng đạt một nhóm khác; thành tích nhóm cũ cần được giữ lịch sử khi triển khai, không tự cấp lại cho các bài con.

## Chưa chốt

- Miền số và các nấc tư duy cụ thể của từng bài căn/bình phương từ mốc.
- Số câu mỗi bước học hoặc bài đo; mức ngưỡng đạt khiNkhác20.
- Tiêu chí phủ kiến thức và cách xử lý câu đã xem hướng dẫn trong kho hữu hạn.
- Cách chuyển trạng thái đạt/cutoff của nhóm cũ sang phạm vi mới.

Đề xuất trong chat: bài nhớ có thể dùng10câu bình phương,5câu lũy thừa của2,8câu lập phương; nếu giữ ý nghĩa90%thì ngưỡng tương ứng9/10,5/5,8/8. Đây là đề xuất cụ thể của Codex, không được ghi là Huy đã duyệt.

## Trạng thái thực tế

Lượt này cập nhật quyết định và tài liệu, chưa thay code hoặc preview65436, chưa push/deploy. Runtime cũ và prototype hiện vẫn có nhóm/bài20câu. Audit và bằng chứng ở `outputs/practice-grouping-audit-2026-10-24/REVIEW.md`; không sửa báo cáo audit lịch sử thành trạng thái đã implement.
