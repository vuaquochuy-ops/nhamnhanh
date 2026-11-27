# Đấu hạng: phạm vi chặn tên Máy và luật không gặp lại · 26/11/2026

Nguồn: chat phân tích số liệu 26/11. Claude tìm ra lỗi kẹt hàng chờ từ 21/11 và đề xuất sửa gốc ([ROOT-CAUSE-RANKED.md](../../outputs/ranked-stuck-hoc-time-2026-11-26/ROOT-CAUSE-RANKED.md)). Huy chọn **"BXH + đối thủ"**.

## Đã chốt

- Tên Máy **trùng hẳn** tên thật bất kỳ thì vẫn loại (spec §7.4).
- Tên Máy **gần trùng** chỉ bị loại khi gần với: bảng xếp hạng Đấu hạng đang hiển thị (top 50), đối thủ người thật người chơi đã gặp, hoặc tên chính người chơi. Phần này **thay luật 16/11** "loại nếu gần trùng bất kỳ tên thật nào": luật cũ làm số Máy dùng được giảm còn khoảng 12/12.000 khi số người chơi tăng.
- Luật "không gặp lại cùng Máy trong 7 ngày" đổi thành **ưu tiên**. Hết Máy mới thì gặp lại Máy đã gặp lâu nhất. Người chơi không bao giờ bị treo khi tìm trận.

## Trạng thái

PROMPT Codex sẵn: [PROMPT-RANKED.md](../../outputs/ranked-stuck-hoc-time-2026-11-26/PROMPT-RANKED.md). Chưa code, chưa staging, chưa production. Huy định gom đẩy production tối 26/11.

Cập nhật 26/11 16:14 VN: Claude đã code và đưa lên staging `5591b2b` (nhánh production `claude/ranked-hoc-fix-20261126` `94b633c`, chưa main/production). Kèm sửa: tên Máy trong `safety_subjects` không tính là tên thật. [Bàn giao](../../outputs/ranked-stuck-hoc-time-2026-11-26/STAGING-20261126.md).

Cập nhật 26/11 17:16 VN: **đã lên production/main `94b633c`** (push 17:06:07, server lên lại 17:16:27).
