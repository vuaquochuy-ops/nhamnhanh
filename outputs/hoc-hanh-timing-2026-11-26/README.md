# Học Hành — đề xuất chỉnh giây/câu theo tỷ lệ qua thực tế (Draft, chờ Huy duyệt)

Nguồn: snapshot **12:04:23 VN 26/11/2026** (không kéo mới), 17/11 → 26/11, config `hoc-hanh-draft-20261116g` trên production `0152d0f`. Đã loại flags/QA. Đơn vị: lượt chơi. Mã [calibrate.py](calibrate.py) → [calibrate.json](calibrate.json), chỉ số tổng hợp.

## Ràng buộc và mục tiêu

- **Huy 26/11: mốc Tốc độ, Kiểm tra, Thi sau chỉnh không vượt mốc Thành thạo của cùng nấc.** Màn trộn nhiều nấc thì mỗi nấc chặn theo Thành thạo của nấc đó.
- Mục tiêu qua/lượt theo quyết định 15–16/11: Thành thạo 88%, Tốc độ 60%, Kiểm tra giữa/cuối kỳ 50%, Thi 40%.
- Màn dưới mục tiêu: nới tới khi đạt mục tiêu. Nếu không đạt được thì chỉ nới tới mức còn có ích (cách mức tối đa dưới 1 điểm %). Thành thạo không có trần, đề xuất tối đa ×2.
- Màn trên mục tiêu: siết tối đa 15% (luật ±15%/lần). Phần nới ở nhóm A/B **vượt ±15%** nên cần Huy đồng ý ngoại lệ.
- Chỉ xét màn có từ 30 lượt (73/346 màn). Màn còn lại giữ nguyên, chờ đủ số liệu.

## Cách tính

Lấy từng lượt thật (số câu tính, sai, hết giờ). Giả định thời gian trả lời phân bố log-chuẩn, σ = 0,46: đây là độ phân tán đo được từ `skill_stats` của các chế độ thường. Khi đổi mốc, một phần câu hết giờ được cứu, và các câu được cứu đúng theo tỷ lệ đúng của màn. Từ đó tính lại lượt đó qua hay trượt. Lượt trượt vì thoát giữa chừng giữ nguyên là trượt. Với mốc hiện tại, cách tính **khớp đúng 100%** tỷ lệ qua thực tế. Hạn chế: snapshot không có thời gian từng câu Học Hành, nên mức "cứu được" là ước lượng. Sau khi áp dụng cần đo lại, đúng nhịp 2 tuần/lần đã chốt.

## Kết quả chính

- **15 màn nới là đạt mục tiêu.** Quan trọng nhất là các màn đầu nhiều người chơi: màn 4 (Bảng nhân 2 và 3) 1,6 → 3,1 s, qua/lượt 27% → 62%; màn 3, 11, 13; Kiểm tra lớp 1–3.
- **12 màn nới tới mức còn có ích mà vẫn chưa đạt.** Trượt chủ yếu do **trả lời sai**: nội dung khó hoặc màn đặt quá sớm. Thêm giờ chỉ giúp một phần. Nấc "Trung bình hai/ba số" (83, 84, 174) gần như không ai qua dù nới tới trần (màn 84: 1% → 4%). Cần xem lại nội dung/thứ tự màn, không phải chỉ giờ.
- **25 màn giữ nguyên:** trượt do sai, thêm giờ không giúp (ví dụ Chia bảng 2–5, Tìm số còn thiếu).
- **17 màn dễ hơn mục tiêu** có thể siết 15%. Đây là phần tuỳ chọn, phần lớn là màn Bù 10, tròn chục, tròn trăm.
- Mọi mốc Tốc độ/Kiểm tra/Thi đề xuất đều ≤ mốc Thành thạo của nấc. Ở màn 2 và 30, mốc Thành thạo được nới ×1,5 nên khoảng cách với Tốc độ còn rộng hơn.

### A. Nới — đạt mục tiêu

| Màn | Loại | Nội dung | Giây/câu hiện tại → đề xuất | Hệ số | Lượt | Qua/lượt hiện tại → dự kiến | Hết giờ | Sai |
|---|---|---|---|---:|---:|---|---:|---:|
| 3 | Tốc độ | Cộng 1 chữ số, tổng không quá 10 | 1,5 → **2,0** | ×1,30 | 1499 | 51% → 62% | 8% | 8% |
| 4 | Tốc độ | Bảng nhân 2 và 3 | 1,6 → **3,1** | ×1,95 | 2553 | 27% → 62% | 19% | 12% |
| 7 | KT giữa kỳ | Kiểm tra giữa kỳ Lớp 1 (3 nấc) | 1,4–1,6 → **1,8–2,0** | ×1,25 | 1344 | 39% → 52% | 11% | 8% |
| 11 | Tốc độ | Cộng 1 chữ số qua 10 | 2,1 → **3,0** | ×1,45 | 686 | 48% → 64% | 5% | 6% |
| 13 | Tốc độ | Bảng nhân 4 và 5 | 2,0 → **2,6** | ×1,30 | 709 | 46% → 61% | 9% | 6% |
| 14 | KT cuối kỳ | Kiểm tra cuối kỳ Lớp 1 (6 nấc) | 1,4–1,9 → **2,1–2,8** | ×1,50 | 868 | 32% → 50% | 12% | 8% |
| 20 | Tốc độ | Nhân với 10, 100, 1000 | 2,1 → **2,7** | ×1,30 | 323 | 45% → 63% | 10% | 2% |
| 21 | KT giữa kỳ | Kiểm tra giữa kỳ Lớp 2 (3 nấc) | 1,6–1,9 → **2,6–3,1** | ×1,65 | 541 | 29% → 55% | 11% | 9% |
| 25 | Tốc độ | Nhân đôi số 2 chữ số, không nhớ | 2,3 → **3,1** | ×1,35 | 287 | 42% → 61% | 7% | 6% |
| 28 | KT cuối kỳ | Kiểm tra cuối kỳ Lớp 2 (6 nấc) | 1,6–2,2 → **1,8–2,5** | ×1,15 | 232 | 45% → 54% | 7% | 5% |
| 35 | KT giữa kỳ | Kiểm tra giữa kỳ Lớp 3 (3 nấc) | 2,2–2,4 → **2,5–2,8** | ×1,15 | 226 | 44% → 51% | 5% | 7% |
| 38 | Tốc độ | Cộng 2 chữ số với 1 chữ số, không nhớ | 2,4 → **3,4** | ×1,40 | 122 | 49% → 61% | 4% | 4% |
| 42 | KT cuối kỳ | Kiểm tra cuối kỳ Lớp 3 (6 nấc) | 2,2–2,7 → **3,4–4,2** | ×1,55 | 158 | 32% → 53% | 7% | 7% |
| 56 | KT cuối kỳ | Kiểm tra cuối kỳ Lớp 4 (6 nấc) | 1,8–3,2 → **2,2–4,0** | ×1,25 | 72 | 46% → 51% | 2% | 6% |
| 77 | Tốc độ | Trừ hai số 2 chữ số, không mượn | 3,7 → **5,4** | ×1,45 | 30 | 57% → 63% | 4% | 7% |

### B. Nới tới mức còn có ích — vẫn chưa đạt mục tiêu (cần xem lại nội dung/thứ tự màn)

| Màn | Loại | Nội dung | Giây/câu hiện tại → đề xuất | Hệ số | Lượt | Qua/lượt hiện tại → dự kiến | Hết giờ | Sai |
|---|---|---|---|---:|---:|---|---:|---:|
| 2 | Thành thạo | Bảng nhân 2 và 3 | 3,2 → **4,8** | ×1,50 | 1297 | 66% → 77% | 5% | 8% |
| 17 | Tốc độ | Chia bảng 2–5 | 1,7 → **2,9** | ×1,70 | 940 | 27% → 39% | 6% | 14% |
| 30 | Thành thạo | Bảng nhân 6 và 7 | 4,9 → **7,4** | ×1,50 | 172 | 61% → 67% | 1% | 6% |
| 34 | Tốc độ | Tìm số còn thiếu (1 chữ số) | 2,6 → **4,5** | ×1,75 | 514 | 17% → 28% | 4% | 15% |
| 41 | Tốc độ | Cộng ba số 1 chữ số | 3,0 → **4,9** | ×1,65 | 462 | 13% → 40% | 9% | 10% |
| 59 | Tốc độ | Cộng 2 chữ số với 1 chữ số, có nhớ | 3,4 → **4,8** | ×1,40 | 62 | 40% → 47% | 2% | 5% |
| 60 | Tốc độ | Nhân đôi số 2 chữ số, có nhớ | 3,4 → **6,3** | ×1,85 | 229 | 10% → 36% | 21% | 14% |
| 62 | Tốc độ | Chia đôi số 2 chữ số | 3,5 → **7,0** | ×2,00 | 52 | 46% → 56% | 6% | 10% |
| 63 | KT giữa kỳ | Kiểm tra giữa kỳ Lớp 5 (3 nấc) | 3,1–3,2 → **5,4–5,6** | ×1,75 | 122 | 24% → 45% | 8% | 7% |
| 83 | Thành thạo | Trung bình hai số | 6,7 → **11,4** | ×1,70 | 128 | 12% → 29% | 18% | 15% |
| 85 | KT cuối kỳ | Kiểm tra cuối kỳ Lớp 6 (6 nấc) | 2,9–3,6 → **4,5–5,6** | ×1,55 | 59 | 14% → 27% | 9% | 6% |
| 98 | Tốc độ | Nhân với số tròn chục | 4,6 → **7,4** | ×1,60 | 36 | 14% → 42% | 12% | 7% |

### D. Siết tối đa 15% — màn đang dễ hơn mục tiêu (tuỳ chọn)

| Màn | Loại | Nội dung | Giây/câu hiện tại → đề xuất | Hệ số | Lượt | Qua/lượt hiện tại → dự kiến | Hết giờ | Sai |
|---|---|---|---|---:|---:|---|---:|---:|
| 5 | Thành thạo | Bù 10 | 3,6 → **3,1** | ×0,85 | 476 | 94% → 88% | 0% | 2% |
| 6 | Tốc độ | Bù 10 | 1,8 → **1,5** | ×0,85 | 453 | 92% → 86% | 1% | 2% |
| 8 | Thành thạo | Cộng hai số tròn chục | 3,8 → **3,2** | ×0,85 | 404 | 91% → 91% | 0% | 2% |
| 10 | Tốc độ | Cộng hai số tròn chục | 1,9 → **1,6** | ×0,85 | 431 | 73% → 69% | 5% | 3% |
| 18 | Tốc độ | Trừ hai số tròn chục | 2,1 → **1,8** | ×0,85 | 262 | 69% → 67% | 4% | 3% |
| 19 | Thành thạo | Nhân với 10, 100, 1000 | 4,3 → **3,7** | ×0,85 | 172 | 91% → 91% | 0% | 1% |
| 22 | Thành thạo | Bù 100 với số tròn chục | 4,3 → **3,7** | ×0,85 | 129 | 95% → 91% | 0% | 1% |
| 24 | Tốc độ | Bù 100 với số tròn chục | 2,1 → **1,8** | ×0,85 | 122 | 91% → 86% | 1% | 1% |
| 26 | Thành thạo | Cộng, trừ số tròn trăm | 4,8 → **4,1** | ×0,85 | 112 | 94% → 94% | 0% | 1% |
| 27 | Tốc độ | Cộng, trừ số tròn trăm | 2,4 → **2,0** | ×0,85 | 136 | 81% → 81% | 2% | 1% |
| 31 | Tốc độ | Chia cho 10, 100, 1000 | 2,5 → **2,1** | ×0,85 | 116 | 73% → 72% | 3% | 3% |
| 45 | Tốc độ | Bảng nhân 8 và 9 | 3,0 → **2,5** | ×0,85 | 72 | 74% → 68% | 1% | 6% |
| 48 | Tốc độ | Bình phương 3–8 | 2,0 → **1,7** | ×0,85 | 44 | 96% → 82% | 1% | 2% |
| 51 | Thành thạo | 10% của số tròn | 8,6 → **7,3** | ×0,85 | 36 | 94% → 94% | 0% | 1% |
| 53 | Tốc độ | 10% của số tròn | 3,7 → **3,1** | ×0,85 | 40 | 90% → 90% | 0% | 1% |
| 55 | Tốc độ | Đổi km–m, kg–g, m–cm | 3,5 → **3,0** | ×0,85 | 59 | 73% → 70% | 2% | 5% |
| 71 | Thi | Thi chuyển cấp lên THCS (11 nội dung) | 1,3–2,9 → **1,1–2,5** | ×0,85 | 43 | 49% → 44% | 4% | 6% |

### C. Giữ nguyên — trượt chủ yếu do trả lời sai, thêm giờ (tới trần) cộng chưa tới 5 điểm %

| Màn | Loại | Nội dung | Giây/câu | Lượt | Qua/lượt | Hết giờ | Sai |
|---|---|---|---:|---:|---:|---:|---:|
| 1 | Thành thạo | Cộng 1 chữ số, tổng không quá 10 | 3,0 | 1202 | 78% | 2% | 5% |
| 9 | Thành thạo | Cộng 1 chữ số qua 10 | 4,2 | 445 | 80% | 1% | 4% |
| 12 | Thành thạo | Bảng nhân 4 và 5 | 4,0 | 409 | 76% | 1% | 5% |
| 15 | Thành thạo | Chia bảng 2–5 | 3,4 | 542 | 51% | 0% | 9% |
| 16 | Thành thạo | Trừ hai số tròn chục | 4,2 | 271 | 80% | 0% | 3% |
| 23 | Thành thạo | Nhân đôi số 2 chữ số, không nhớ | 4,6 | 144 | 86% | 0% | 4% |
| 29 | Thành thạo | Chia cho 10, 100, 1000 | 5,0 | 127 | 72% | 0% | 3% |
| 32 | Tốc độ | Bảng nhân 6 và 7 | 2,4 | 140 | 66% | 4% | 6% |
| 33 | Thành thạo | Tìm số còn thiếu (1 chữ số) | 5,3 | 207 | 46% | 0% | 9% |
| 36 | Thành thạo | Cộng 2 chữ số với 1 chữ số, không nhớ | 4,8 | 89 | 73% | 0% | 3% |
| 37 | Thành thạo | Nhân 2 chữ số với 1 chữ số, không nhớ | 6,0 | 116 | 53% | 0% | 5% |
| 39 | Tốc độ | Nhân 2 chữ số với 1 chữ số, không nhớ | 3,0 | 101 | 56% | 1% | 4% |
| 40 | Thành thạo | Cộng ba số 1 chữ số | 6,0 | 108 | 53% | 0% | 7% |
| 43 | Thành thạo | Bảng nhân 8 và 9 | 5,9 | 82 | 72% | 0% | 7% |
| 44 | Thành thạo | Chia bảng 6 và 7 | 4,3 | 79 | 72% | 0% | 6% |
| 46 | Tốc độ | Chia bảng 6 và 7 | 2,2 | 86 | 51% | 2% | 9% |
| 47 | Thành thạo | Bình phương 3–8 | 4,1 | 48 | 94% | 0% | 2% |
| 49 | KT giữa kỳ | Kiểm tra giữa kỳ Lớp 4 (3 nấc) | 1,8–2,6 | 77 | 51% | 4% | 7% |
| 50 | Thành thạo | Chia bảng 8 và 9 | 5,3 | 73 | 57% | 0% | 7% |
| 52 | Tốc độ | Chia bảng 8 và 9 | 2,6 | 94 | 39% | 3% | 14% |
| 54 | Thành thạo | Đổi km–m, kg–g, m–cm | 7,1 | 68 | 56% | 0% | 6% |
| 57 | Thành thạo | Cộng 2 chữ số với 1 chữ số, có nhớ | 6,8 | 53 | 64% | 0% | 5% |
| 58 | Thành thạo | Nhân đôi số 2 chữ số, có nhớ | 6,7 | 81 | 41% | 2% | 7% |
| 61 | Thành thạo | Chia đôi số 2 chữ số | 7,0 | 34 | 79% | 0% | 6% |
| 70 | KT cuối kỳ | Kiểm tra cuối kỳ Lớp 5 (6 nấc) | 1,4–3,4 | 47 | 51% | 3% | 6% |
| 72 | Thành thạo | Trừ số tròn chục cho 1 chữ số | 7,0 | 32 | 75% | 0% | 4% |
| 73 | Thành thạo | Bù 100 với số bất kỳ | 7,8 | 30 | 73% | 0% | 6% |
| 84 | Tốc độ | Trung bình hai số | 3,3 | 449 | 1% | 26% | 26% |
| 174 | Tốc độ | Trung bình ba số bất kỳ | 6,8 | 41 | 5% | 16% | 29% |

## Giới hạn

- Thời gian từng câu không có trong snapshot. Mức cứu câu hết giờ dựa trên giả định log-chuẩn, nên dự kiến có sai số. Màn có dưới 100 lượt sai số lớn hơn.
- Qua/lượt gồm cả lượt chơi lại của người đang yếu, nên thấp hơn tỷ lệ qua lần đầu. Cột "lần đầu" và "cuối cùng có qua" nằm trong `calibrate.json`.
- Chưa sửa config, chưa đụng production. Sửa giá trị `mocCau` / `mocCauTheoNac` trong `server/hocHanh/config.json` và tăng `version`.
