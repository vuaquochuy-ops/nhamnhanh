# Bản đồ luyện tập theo lớp + mốc Tốc độ theo số liệu thật · 15/11/2026 (Draft)

> **Cập nhật 15/11 lần 8:** Huy chốt **mỗi chặng tối đa 15 màn** → tối đa 6 nấc/chặng. Để giữ đủ 145 nấc, bản đồ thành **25 chặng**: lớp 1–12, đại học năm 1–4, thạc sĩ năm 1–2, nghiên cứu sinh năm 1–3, tiến sĩ, phó giáo sư, giáo sư, thiên tài (Claude đề xuất cách chia thêm năm và học hàm). 12–15 màn/chặng, tổng 346 màn. Bảo vệ luận văn thạc sĩ sau thạc sĩ năm 2; bảo vệ luận án tiến sĩ gồm nghiên cứu sinh + tiến sĩ; phó giáo sư, giáo sư, thiên tài chỉ có kiểm tra.

> **Cập nhật 15/11 lần 7:** Thêm **Nghiên cứu sinh** và **Thiên tài**: bản đồ thành **20 chặng** (lớp 1–12, đại học năm 1–4, thạc sĩ, nghiên cứu sinh, tiến sĩ, thiên tài), mỗi chặng 7–8 nấc (~16–17 màn), tổng 336 màn. Bảo vệ luận án tiến sĩ gồm nội dung nghiên cứu sinh + tiến sĩ; chặng Thiên tài chỉ có kiểm tra giữa/cuối kỳ, không có bài thi riêng.

> **Cập nhật 15/11 lần 6:** Huy chốt chia ngắn cho đỡ nản: **18 chặng** gồm lớp 1–12, đại học năm 1–4, thạc sĩ, tiến sĩ; mỗi chặng 8–9 nấc (~18 màn). Thi chuyển cấp sau lớp 5, 9; thi tốt nghiệp THPT sau lớp 12, tốt nghiệp đại học sau năm 4; bảo vệ luận văn thạc sĩ và luận án tiến sĩ. Tổng 332 màn.

> **Cập nhật 15/11 lần 5 · thêm dạng mới cho bậc mượt hơn.** Huy chọn thêm 12 dạng mới ngày 15/11: nhóm A (tròn chục/trăm, số bù 10/100/1000, ×÷10/100/1000, nhân đôi/chia đôi, nhân 9/99, bình phương tận cùng 5, cộng nhiều số), nhóm B (đổi đơn vị, khoảng thời gian), nhóm C (tìm x, số dư khi chia 3/9, trung bình cộng). Bản đồ thành 145 nấc, 317 màn; bước tăng độ khó giữa hai nấc liền nhau tối đa ~15%. Trong `build_nac.py`: `NEW` (dạng/nấc mới, độ khó dự kiến, nấc cần học trước), `EXTRA` (nấc cũ phải học nấc mới trước, ví dụ trừ có mượn sau bù 10, 10% sau chia 10, nhân 25 sau ×100). Nền cam trong sheet Nấc là nấc mới.

> **Cập nhật 15/11 lần 4 · Huy chốt mốc Tốc độ = khoảng 60% qua trong MỘT lượt.** Sau khi so với cách các game khác đo (King đo số lượt để qua; Playrix đo tỷ lệ thua trên mỗi lượt, màn mẫu thua ~80%; nghiên cứu học tập: làm đúng ~85% là tối ưu), mốc "80% có đủ sức" bị đánh giá quá dễ: ước 81% qua ngay lượt đầu. Mốc mới: trong số người đã làm đúng ≥80%, ~60% qua màn Tốc độ (20 câu, cần 16 vừa đúng vừa kịp) ngay trong một lượt. Trung vị bằng ×1,03 mốc thiết kế cũ nhưng đều giữa các dạng (ví dụ nhân 25: 4,7s → 6,8s; bảng nhân 6–9: 2,5s → 2,7s; căn ≤144 siết lại). Dạng thiếu dữ liệu: mốc thiết kế × 1,03. Mã: `attempt_rate.py` → `attempt_rate.json`. Huy chốt thêm: kiểm tra ~50%/lượt, thi ~40%/lượt (cột O, P sheet Nấc; `attempt_rate.py` có mục tiêu 40/50/60/70%).

> **Cập nhật 15/11 lần 3 (thay phần mốc 40% và 12 lớp × 65 dạng bên dưới):** Huy thấy mốc 40% quá khắt và lên dạng quá nhanh.
> - **Mốc Tốc độ mới:** chỉ xét người đã làm đúng ≥ 80% (đủ sức qua Thành thạo); mốc đặt sao cho khoảng **80% trong nhóm này kịp mốc ngay với tốc độ hiện có trong game**, chưa cần luyện thêm. Trung vị rộng hơn mốc thiết kế ×1,29; dạng thiếu dữ liệu dùng mốc thiết kế × 1,29.
> - **Chia nấc:** 65 dạng → **106 nấc**, mỗi nấc chỉ thêm một khó khăn (khoảng số, nhớ/mượn, số chữ số, biến thể). 12 lớp × 8–10 nấc, **239 màn**. Mốc nấc = mốc dạng mẹ × hệ số nấc (ước, cần đo lại).
> - **Kéo dãn dạng khó:** số 3 chữ số mở dần (trăm tròn lớp 4 → có nhớ lớp 6 → hai số 3 chữ số lớp 8), lập phương lùi về lớp 9. Dạng khó (d ≥ 3,5) lấy số lớn hơn giữa đo thật và thiết kế, vì chỉ người giỏi mới gặp chúng trong game.
> - Mã: `build_nac.py` (sheet Nấc / Danh sách màn / Dạng gốc). `difficulty.py` thêm `calibratedAmongAccurate`.

**Nguồn số liệu:** `skill_stats`, bản xuất **13/11/2026 14:40:51 giờ VN** (dữ liệu từ 01/10 22:50 đến 13/11 14:40). Lần kéo mới ngày 15/11 bị máy chủ báo "chưa xuất được", nên dùng bản cũ. Đã loại 189 định danh thử nội bộ. Đơn vị: thiết bị (visitor). Chỉ số tổng hợp, không có ID.

## Huy chốt trong lượt này
- Chia bản đồ theo **12 lớp** (Tiểu học lớp 1–5, THCS 6–9, THPT 10–12), **bỏ Đại trùm**.
- Mốc tốc độ của bản đồ luyện tập **chỉnh theo số liệu thật**; Nước Rút, Cháy Não, Leo Tháp, 1v1, Đua nhóm **giữ nguyên** độ khó hiện tại.

## Cách tính
- **Độ khó thật** một dạng = thời gian trung vị của câu đúng ÷ tỷ lệ đúng (giống báo cáo độ khó 02/11).
- **Mốc Tốc độ mới** (26 dạng đủ dữ liệu: ≥300 người gặp và ≥100 người có ≥10 câu đúng có giờ): mốc nhỏ nhất, bước 0,1 giây, sao cho **ước 40% người chơi đã gặp dạng đó đạt màn Tốc độ** (đúng và kịp mốc ≥ 80% số câu, tức 16/20). Như vậy màn Tốc độ khó ngang nhau giữa các dạng.
- **39 dạng chưa đủ dữ liệu** (phần lớn từ lớp 5 trở đi): giữ mốc thiết kế cũ (60% thanh). Trên 26 dạng đủ dữ liệu, mốc mới trung bình xấp xỉ mốc cũ (trung vị tỷ lệ 0,91), nên đây là ước tốt nhất hiện có.
- **Thứ tự học:** xếp theo độ khó thật (dạng thiếu dữ liệu quy từ d × 1,11), nhưng luôn đặt dạng cần học trước lên trước (ví dụ nhân 6–9 trước chia 6–9, bình phương trước căn). Danh sách "học trước" nằm trong `build_xlsx.py`.

## Mốc cũ lệch nhiều so với thực tế

| Dạng | Người gặp | Tỷ lệ đúng | Trung vị câu đúng | Mốc cũ | Mốc mới | Ước đạt với mốc cũ |
|---|---|---|---|---|---|---|
| √ số chính phương ≤ 144 | 7198 | 96% | 1,0s | 3,9s | 1,4s | 96% |
| Chia hết cho 2–5 | 8927 | 93% | 1,1s | 2,3s | 1,5s | 74% |
| Chia hết bảng 6–9 | 8310 | 92% | 1,5s | 3,1s | 2,1s | 75% |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số | 1110 | 100% | 2,9s | 5,5s | 4,2s | 82% |
| 3 chữ số + 2 chữ số, có nhớ | 390 | 94% | 3,6s | 6,2s | 4,8s | 77% |
| 2 chữ số × 1 chữ số, không nhớ | 9029 | 94% | 1,7s | 3,4s | 2,7s | 75% |
| 2 chữ số nhỏ + 2 chữ số, có nhớ | 3468 | 94% | 2,4s | 4,4s | 3,5s | 72% |
| 2 chữ số − 2 chữ số, có mượn | 724 | 95% | 2,9s | 5,0s | 4,1s | 65% |
| 2 chữ số − 2 chữ số, không mượn | 7163 | 93% | 2,3s | 3,9s | 3,4s | 62% |
| 2 chữ số + 2 chữ số, có nhớ | 2085 | 94% | 3,1s | 4,7s | 4,2s | 55% |
| 1 chữ số + 1 chữ số | 10710 | 89% | 1,1s | 1,9s | 1,7s | 51% |
| Bảng nhân 2–5 | 10686 | 89% | 1,1s | 1,9s | 1,7s | 52% |
| 2 chữ số + 1 chữ số, không nhớ | 8939 | 94% | 1,6s | 2,3s | 2,1s | 53% |
| n², n từ 3 đến 12 | 4386 | 82% | 1,7s | 2,3s | 2,1s | 48% |
| Thứ tự phép tính | 621 | 85% | 2,8s | 4,7s | 4,5s | 43% |
| 2 chữ số + 2 chữ số, không nhớ | 9060 | 93% | 2,4s | 3,4s | 3,3s | 52% |
| Bảng nhân 6–9 | 10506 | 88% | 1,6s | 2,5s | 2,6s | 39% |
| 2 chữ số nhỏ × 3 hoặc 4, có nhớ | 3753 | 91% | 3,0s | 4,4s | 4,8s | 31% |
| 2 chữ số × 1 chữ số, có nhớ | 417 | 89% | 3,6s | 5,0s | 5,5s | 33% |
| 2 chữ số + 1 chữ số, có nhớ | 10135 | 91% | 2,1s | 2,8s | 3,1s | 30% |
| Tìm ẩn cộng 2 chữ số | 987 | 82% | 3,1s | 4,7s | 5,3s | 29% |
| 2 chữ số − 1 chữ số, có mượn | 8288 | 88% | 2,6s | 3,1s | 3,9s | 19% |
| 10%, 50% của số tròn | 8089 | 83% | 2,1s | 3,1s | 3,9s | 23% |
| ×11 (hai chữ số) | 7651 | 83% | 2,9s | 3,9s | 5,1s | 19% |
| 25%, 75%, 20% | 896 | 80% | 3,7s | 4,7s | 6,6s | 8% |
| ×25 hai chữ số / ×5 ba chữ số | 451 | 69% | 3,5s | 4,7s | 7,8s | 16% |

Đọc: với mốc cũ, màn Tốc độ của căn ≤144 gần như ai cũng qua (96%), còn 25%/75%/20% chỉ 8% qua. Mốc mới đưa mọi dạng đủ dữ liệu về cùng mức ~40%.

## Thay đổi thứ tự so với bản trước (theo dữ liệu)
- Lên sớm hơn: căn ≤144, chia bảng, chia ra thương 2 chữ số, cộng 3+2 chữ số.
- Xuống muộn hơn: ×11 (lớp 4), 25%/75%/20% (lớp 6), ×25 (lớp 7).

## Giới hạn
- Người gặp dạng khó trong game là người đã chơi giỏi hơn, nên tỷ lệ ước đạt ở dạng khó có thể cao hơn với người mới.
- Thời gian đo trong game (câu trộn, có áp lực) có thể khác khi luyện một dạng liên tục.
- Mục tiêu 40% là đề xuất, đổi được bằng cách chạy lại `difficulty.py` (có sẵn 30%/40%/50%).

## File
- `ban-do-luyen-tap.xlsx`: 3 sheet Tổng quan / Danh sách màn (157 màn) / Dạng toán (65 dạng, số liệu thật, mốc cũ và mới).
- `difficulty.py` → `difficulty.json`: số tổng hợp từng dạng. Chạy: `python3 -I difficulty.py work/analytics/latest.sqlite game/src/engine/skills.ts work/analytics/qa-test-identities.txt difficulty.json`.
- `build_map.py`, `build_xlsx.py`: dựng danh sách màn và file Excel (`DIFFJSON=... OUTPATH=... python3 build_xlsx.py`).
