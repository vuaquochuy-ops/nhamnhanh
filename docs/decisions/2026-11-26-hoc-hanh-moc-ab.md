# Học Hành: chỉnh giây/câu theo tỷ lệ qua thực tế, đợt 1 · 26/11/2026

Nguồn: chat phân tích số liệu 26/11. Claude đề xuất 4 nhóm (A nới đạt mục tiêu, B nới tới mức còn có ích, C giữ, D siết ≤15%). Huy chọn **"Nhóm A và B"**.

## Đã chốt

- **Ràng buộc mới (Huy 26/11):** "Việc điều chỉnh tốc độ của màn không được vượt quá thời gian của thành thạo". Mốc Tốc độ, Kiểm tra, Thi sau chỉnh không vượt mốc Thành thạo cùng nấc. Ràng buộc này **thay luật 16/11 "Thành thạo = gấp đôi Tốc độ, chỉnh Tốc độ thì Thành thạo chạy theo"**. Từ nay Tốc độ có thể được nới tới bằng Thành thạo mà không kéo Thành thạo theo.
- Áp dụng nhóm A+B: **27 màn**: 15 màn nhóm A, 12 màn nhóm B. Không áp nhóm C (25 màn, trượt do sai) và nhóm D (17 màn siết).
- Ngoại lệ luật "tối đa ±15%/lần" (16/11): nhóm A/B nhiều màn nới hơn 15% (màn 4: 1,6 → 3,1 s). Huy duyệt cả nhóm, nên coi đây là ngoại lệ được chấp nhận cho đợt này.
- **Huy 26/11 (tiếp):** màn Tốc độ đã nới sát Thành thạo thì nới Thành thạo cùng nấc lên. Áp dụng: Tốc độ > 75% Thành thạo → Thành thạo = Tốc độ / 0,7. Có 6 màn Thành thạo được nới: 15 (3,4 → 4,1 s), 33 (5,3 → 6,4), 40 (6,0 → 7,0), 58 (6,7 → 9,0), 61 (7,0 → 10,0), 97 (9,2 → 10,6). Tổng đợt này là **33 màn**. Ước tính tỷ lệ qua các màn Thành thạo này chỉ tăng 0–3 điểm %, vì người chơi trượt chủ yếu do sai, không do hết giờ.
- Mục tiêu qua/lượt giữ như cũ: Thành thạo 88%, Tốc độ 60%, Kiểm tra 50%, Thi 40%.

## Số và nguồn

- Bảng từng màn, cách tính và giới hạn: [outputs/hoc-hanh-timing-2026-11-26/README.md](../../outputs/hoc-hanh-timing-2026-11-26/README.md).
- Snapshot 12:04:23 VN 26/11; config cũ `hoc-hanh-draft-20261116g` → mới `hoc-hanh-20261126-moc-ab`.

## Trạng thái

File config mới và PROMPT Codex đã sẵn sàng. Chưa code, chưa staging, chưa production. Lần đo lại đề xuất: khoảng 2 tuần sau khi lên production, so tỷ lệ qua thật với dự kiến.

## Việc còn mở (Draft)

Nấc "Trung bình hai/ba số" (màn 83, 84, 174) và các màn trượt chủ yếu do sai (nhóm C) cần xem lại nội dung hoặc thứ tự màn. Thêm giờ không giải quyết được các màn này.

Cập nhật 26/11 16:14 VN: config đã lên staging `5591b2b` (commit production `7e7c08b` trên nhánh `claude/ranked-hoc-fix-20261126`, chưa main/production). Vé staging màn 4 = 3100 ms, màn 7 = 1800/1800/2000. [Bàn giao](../../outputs/ranked-stuck-hoc-time-2026-11-26/STAGING-20261126.md).

Cập nhật 26/11 17:16 VN: **đã lên production/main `94b633c`** (push 17:06:07, server lên lại 17:16:27).
