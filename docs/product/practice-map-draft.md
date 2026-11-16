# Bản đồ luyện tập theo màn

Trạng thái: **Draft để Huy review.** Soạn ngày 15/11/2026 từ trao đổi giữa Huy và Claude. Chưa code, chưa staging, chưa deploy. Các điểm ở §1 là những gì Huy đã đồng ý trong lúc trao đổi; toàn bộ bản đồ, thứ tự và các con số vẫn chờ Huy review lại một lượt.

Prototype giao diện (Draft): [bản đồ theo cấp học](https://claude.ai/artifact/4nSQ1toRixJd9XDZb2KfpR).

> **Cập nhật 16/11 (thay luật chấm bên dưới):** bản đồ thành chế độ riêng **Học Hành**; mọi màn kiểu Nước Rút. Spec cơ chế đầy đủ: [hoc-hanh-spec.md](hoc-hanh-spec.md).

> **Cập nhật 15/11 lần 9:** Prototype toàn luồng theo luật đã chốt (25 chặng, 346 màn, điểm thang 10): [canvas](https://claude.ai/artifact/4nSQ1toRixJd9XDZb2KfpR) — bản đồ leo từ Lớp 1 đến Thiên tài, thẻ màn, màn chơi giả lập (đúng kịp / đúng chậm / sai, tua nhanh), kết quả điểm, giấy khen/bằng khi hết chặng; bảng tổng quan 25 chặng. Mã nguồn lưu ở `outputs/practice-map-2026-11-15/prototype/`. Chưa có màn làm bài thật (câu hỏi là câu ví dụ, kết quả bấm giả lập).

> **Cập nhật 15/11 lần 8:** Huy chốt **mỗi chặng tối đa 15 màn** → tối đa 6 nấc/chặng. Để giữ đủ 145 nấc, bản đồ thành **25 chặng**: lớp 1–12, đại học năm 1–4, thạc sĩ năm 1–2, nghiên cứu sinh năm 1–3, tiến sĩ, phó giáo sư, giáo sư, thiên tài (Claude đề xuất cách chia thêm năm và học hàm). 12–15 màn/chặng, tổng 346 màn. Bảo vệ luận văn thạc sĩ sau thạc sĩ năm 2; bảo vệ luận án tiến sĩ gồm nghiên cứu sinh + tiến sĩ; phó giáo sư, giáo sư, thiên tài chỉ có kiểm tra.

> **Cập nhật 15/11 lần 7:** Thêm **Nghiên cứu sinh** và **Thiên tài**: bản đồ thành **20 chặng** (lớp 1–12, đại học năm 1–4, thạc sĩ, nghiên cứu sinh, tiến sĩ, thiên tài), mỗi chặng 7–8 nấc (~16–17 màn), tổng 336 màn. Bảo vệ luận án tiến sĩ gồm nội dung nghiên cứu sinh + tiến sĩ; chặng Thiên tài chỉ có kiểm tra giữa/cuối kỳ, không có bài thi riêng.

> **Cập nhật 15/11 lần 6:** Huy chốt chia ngắn cho đỡ nản: **18 chặng** gồm lớp 1–12, đại học năm 1–4, thạc sĩ, tiến sĩ; mỗi chặng 8–9 nấc (~18 màn). Thi chuyển cấp sau lớp 5, 9; thi tốt nghiệp THPT sau lớp 12, tốt nghiệp đại học sau năm 4; bảo vệ luận văn thạc sĩ và luận án tiến sĩ. Tổng 332 màn.

> **Cập nhật 15/11 lần 5:** Huy chọn thêm 12 dạng mới ngày 15/11: nhóm A (tròn chục/trăm, số bù 10/100/1000, ×÷10/100/1000, nhân đôi/chia đôi, nhân 9/99, bình phương tận cùng 5, cộng nhiều số), nhóm B (đổi đơn vị, khoảng thời gian), nhóm C (tìm x, số dư khi chia 3/9, trung bình cộng). Bản đồ thành 145 nấc, 317 màn; bước tăng độ khó giữa hai nấc liền nhau tối đa ~15%.

> **Cập nhật 15/11 lần 4:** Huy chốt mốc Tốc độ để **khoảng 60% người đã làm đúng tốt qua màn trong một lượt** (theo chuẩn đo của các game khác). Huy chốt thêm: kiểm tra giữa kỳ/cuối kỳ ~50%/lượt, thi chuyển cấp/tốt nghiệp ~40%/lượt, đều tính giờ.

> **Cập nhật 15/11 lần 3:** mốc Tốc độ đổi sang "80% người đã làm đúng tốt kịp mốc" (đã thay bằng lần 4); 65 dạng tách thành **106 nấc** nhỏ, 12 lớp, **239 màn**; số 3 chữ số mở dần từ lớp 4, lập phương lùi về lớp 9. [Phân tích](../../outputs/practice-map-2026-11-15/README.md), [Excel](../../outputs/practice-map-2026-11-15/ban-do-luyen-tap.xlsx).

> **Cập nhật 15/11 lần 2 (thay cấu trúc chương/cấp bên dưới):** Huy chốt chia theo **12 lớp**, **bỏ Đại trùm**, và chỉnh **mốc Tốc độ theo số liệu thật chỉ cho bản đồ** (các chế độ khác giữ nguyên). Mỗi lớp 5–6 dạng: nửa đầu → kiểm tra giữa kỳ → nửa sau → kiểm tra cuối kỳ; đề xuất thi chuyển cấp sau lớp 5, 9 và thi tốt nghiệp sau lớp 12. Tổng 157 màn. Mốc mới cho 26 dạng đủ dữ liệu (ước 40% người chơi đạt màn Tốc độ), 39 dạng còn lại giữ mốc thiết kế. [Phân tích và cách tính](../../outputs/practice-map-2026-11-15/README.md), [Excel](../../outputs/practice-map-2026-11-15/ban-do-luyen-tap.xlsx). Các phần chương 1–11 bên dưới là bản trước.

> **Cập nhật 15/11 sau review của Huy (thay các phần tương ứng bên dưới):** mỗi màn **20 câu** (dạng ít câu hơn thì lấy tối đa số câu có); **đạt từ 8 điểm = 16/20**; **Thành thạo** chỉ cần đúng, không tính giờ; **Tốc độ** phải vừa đúng vừa kịp mốc 60% thanh. Bỏ màn Ôn/Trùm, thay bằng **kiểm tra giữa kỳ** (giữa chương), **kiểm tra cuối kỳ** (cuối chương), **thi tốt nghiệp** cuối mỗi cấp (sau chương 3, 6, 9) và **Đại trùm** = thi tốt nghiệp Đại học ở màn cuối. Tổng **156 màn**. Danh sách đầy đủ theo luật mới: [ban-do-luyen-tap.xlsx](../../outputs/practice-map-2026-11-15/ban-do-luyen-tap.xlsx). Huy chốt: kết quả màn tính bằng **điểm thang 10** (8; 9; 10…), **không dùng sao**. Chưa chốt: cách chấm bài kiểm tra (đề xuất như Thành thạo) và thi tốt nghiệp/Đại trùm (đề xuất như Tốc độ). Bảng §5 và prototype vẫn là bản trước (164 màn).

## 1. Những điểm đã thống nhất khi trao đổi

- Luyện tập được chia thành **các màn trên một bản đồ**, kiểu Candy Crush. Người chơi chỉ chơi bản đồ cũng được.
- **Đi tuần tự từng màn, không nhảy cóc.**
- **Chơi lại thoải mái**: thua không mất gì, không có mạng chơi.
- **Chấm theo thang 10 điểm**: từ 7 điểm là đạt (mở màn sau), 10 điểm được 3 sao.
- **Mỗi màn là một dạng câu.** Ngoại lệ là màn Ôn và màn Trùm (trộn nhiều dạng).
- Mỗi dạng có **2 màn: Thành thạo → Tốc độ**. Không có màn Làm quen.
- **"Xem cách làm" là tùy chọn**, không bắt buộc.
- Câu đúng nhưng chậm hơn mốc được **0,5 điểm** ở mọi màn (cách b). Theo dõi số lần thua ở màn đầu của mỗi dạng rồi mới tính có cần nới không.
- **6 dạng bậc đệm được chèn vào đúng chỗ** (cách a), nên chương 3–4 cũ được tách thành 4 chương.
- **Lũy thừa của 2** chuyển sang chương học thuộc (chương 7 trong bản này).
- Phần bài luyện hiện có chỉ là **kho nguyên liệu** (bộ sinh câu, mẹo, ví dụ). Màn không cần khớp 1-1 với bài.
- **Tạm bỏ** điểm xếp hạng/ranking khỏi phạm vi lần này.
- Dạng có ít hơn 10 câu khác nhau: **màn ít câu hơn, quy đổi về thang 10** (không lặp câu trong một lượt).

## 2. Luật của một màn

**10 câu, mỗi câu tối đa 1 điểm:**

| Kết quả câu | Điểm |
|---|---|
| Đúng, trong thời gian mốc | 1 |
| Đúng, nhưng chậm hơn mốc | 0,5 |
| Sai hoặc bỏ | 0 |

**Sao:**

| Tổng điểm | Kết quả |
|---|---|
| Dưới 7 | Chưa đạt, chơi lại |
| 7 – 8,5 | ⭐ Đạt, mở màn sau |
| 9 – 9,5 | ⭐⭐ |
| 10 | ⭐⭐⭐ |

Mốc 2 sao (9 điểm) là đề xuất của Claude, Huy chưa xác nhận riêng.

**Mốc thời gian mỗi câu** lấy theo thanh tốc độ Cháy Não đang có trong code (`budgetMsForD`: thanh = max(3 giây, 2,6 × d), d là độ khó ước lượng của dạng trong `skills.ts`):

| Loại màn | Mốc |
|---|---|
| Thành thạo | Hết thanh (mức "Cấp 2") |
| Tốc độ | 60% thanh (mức "Cấp 3"), trùng đích tốc độ luyện tập đã chốt |
| Ôn, Trùm | Mỗi câu dùng mốc Thành thạo của chính dạng câu đó |

**Xem cách làm:**
- Thẻ màn có nút "Xem cách làm" trước khi bấm Chơi.
- Lần đầu gặp một dạng, thẻ màn có nhãn 🆕 "Dạng mới".
- Chưa đạt 2 lần liên tiếp thì gợi ý nhẹ "Xem cách làm nhé?".
- Nội dung lấy từ phần "Hiểu cách làm" của các bài luyện hiện có.

## 3. Nhịp của một chương

```
Dạng A Thành thạo → Dạng B Thành thạo → Dạng A Tốc độ → Dạng B Tốc độ
→ (cặp tiếp theo)
→ ÔN: trộn các dạng vừa học + 1 dạng liên quan của chương trước
→ … → TRÙM: trộn mọi dạng của chương
```

- Ghép **theo cặp liên quan**, thường là hai phép ngược nhau (cộng/trừ, nhân/chia, bình phương/căn), hoặc hai dạng dùng chung một mẹo (nhân 25 và 25%).
- Màn Tốc độ được dời ra sau màn Thành thạo của dạng kia, để người chơi gặp lại dạng cũ sau một quãng nghỉ.
- Màn Ôn kéo theo một dạng của chương trước, để dạng cũ không bị quên mà không cần thêm màn.

## 4. Tổng quan

| Chương | Tên | Số dạng | Số màn |
|---|---|---|---|
| 1 | Khởi động | 7 | 17 |
| 2 | Qua chục | 8 | 19 |
| 3 | Nhớ và mượn | 6 | 15 |
| 4 | Mẹo 25 và chia | 5 | 13 |
| 5 | Ba chữ số và ngoặc | 6 | 15 |
| 6 | Phân số và chia ba chữ số | 5 | 13 |
| 7 | Học thuộc và mẹo nhân | 6 | 15 |
| 8 | Phép lớn và phần trăm bất kỳ | 6 | 15 |
| 9 | Nhân chia hai chữ số | 6 | 15 |
| 10 | Bốn chữ số và tìm số gốc | 5 | 13 |
| 11 | Đỉnh | 5 | 14 |
| **Tổng** | | **65** | **164** |

Thời gian chơi hết bản đồ với 1 sao ước khoảng 3,5–4 giờ, chưa tính chơi lại. Đây là ước lượng thô.

**Các mạch xuyên suốt bản đồ:**
- **Cộng/trừ:** chương 1 → 10
- **Nhân/chia:** chương 1 → 11
- **Phần trăm:** chương 2 → 10
- **Bình phương/căn:** chương 1 → 11
- **Nhiều bước:** chương 5 → 11

## 5. Danh sách màn từng chương

🆕 = lần đầu gặp dạng này (thẻ màn có nhãn "Dạng mới").

### Chương 1 · Khởi động: 7 dạng, 17 màn

| Màn | Dạng | Loại | Câu ví dụ | Mốc mỗi câu |
|---|---|---|---|---|
| 1 | Cộng 1 chữ số 🆕 | Thành thạo | 8 + 7 | 3,1s |
| 2 | Bảng nhân 2–5 🆕 | Thành thạo | 4 × 7 | 3,1s |
| 3 | Cộng 1 chữ số | Tốc độ |  | 1,9s |
| 4 | Bảng nhân 2–5 | Tốc độ |  | 1,9s |
| 5 | Cộng 2 chữ số với 1 chữ số, không nhớ 🆕 | Thành thạo | 43 + 5 | 3,9s |
| 6 | Chia bảng 2–5 🆕 | Thành thạo | 35 : 5 | 3,9s |
| 7 | Cộng 2 chữ số với 1 chữ số, không nhớ | Tốc độ |  | 2,3s |
| 8 | Chia bảng 2–5 | Tốc độ |  | 2,3s |
| 9 | **ÔN 1:** Cộng 1 chữ số; Bảng nhân 2–5; Cộng 2 chữ số với 1 chữ số, không nhớ; Chia bảng 2–5 | Trộn |  | mốc Thành thạo |
| 10 | Bảng nhân 6–9 🆕 | Thành thạo | 8 × 7 | 4,2s |
| 11 | Tìm số còn thiếu (1 chữ số) 🆕 | Thành thạo | 6 + ? = 13 | 3,9s |
| 12 | Bảng nhân 6–9 | Tốc độ |  | 2,5s |
| 13 | Tìm số còn thiếu (1 chữ số) | Tốc độ |  | 2,3s |
| 14 | Bình phương 3–12 🆕 | Thành thạo | 11² | 3,9s |
| 15 | Bình phương 3–12 | Tốc độ |  | 2,3s |
| 16 | **ÔN 2:** Bảng nhân 6–9; Tìm số còn thiếu (1 chữ số); Bình phương 3–12 | Trộn |  | mốc Thành thạo |
| 17 | **TRÙM:** trộn cả 7 dạng chương 1 | Trộn |  | mốc Thành thạo |

### Chương 2 · Qua chục: 8 dạng, 19 màn

| Màn | Dạng | Loại | Câu ví dụ | Mốc mỗi câu |
|---|---|---|---|---|
| 1 | Cộng 2 chữ số với 1 chữ số, có nhớ 🆕 | Thành thạo | 27 + 8 | 4,7s |
| 2 | Trừ 2 chữ số cho 1 chữ số, có mượn 🆕 | Thành thạo | 52 − 7 | 5,2s |
| 3 | Cộng 2 chữ số với 1 chữ số, có nhớ | Tốc độ |  | 2,8s |
| 4 | Trừ 2 chữ số cho 1 chữ số, có mượn | Tốc độ |  | 3,1s |
| 5 | Chia bảng 6–9 🆕 | Thành thạo | 56 : 7 | 5,2s |
| 6 | Nhân 2 chữ số với 1 chữ số, không nhớ 🆕 | Thành thạo | 23 × 3 | 5,7s |
| 7 | Chia bảng 6–9 | Tốc độ |  | 3,1s |
| 8 | Nhân 2 chữ số với 1 chữ số, không nhớ | Tốc độ |  | 3,4s |
| 9 | **ÔN 1:** Cộng 2 chữ số với 1 chữ số, có nhớ; Trừ 2 chữ số cho 1 chữ số, có mượn; Chia bảng 6–9; Nhân 2 chữ số với 1 chữ số, không nhớ; + Bảng nhân 6–9 (chương 1) | Trộn |  | mốc Thành thạo |
| 10 | Cộng hai số 2 chữ số, không nhớ 🆕 | Thành thạo | 34 + 25 | 5,7s |
| 11 | 10% và 50% của số tròn 🆕 | Thành thạo | 10% của 80 | 5,2s |
| 12 | Cộng hai số 2 chữ số, không nhớ | Tốc độ |  | 3,4s |
| 13 | 10% và 50% của số tròn | Tốc độ |  | 3,1s |
| 14 | Nhân 11 🆕 | Thành thạo | 23 × 11 | 6,5s |
| 15 | Căn bậc hai (đến √144) 🆕 | Thành thạo | √81 | 6,5s |
| 16 | Nhân 11 | Tốc độ |  | 3,9s |
| 17 | Căn bậc hai (đến √144) | Tốc độ |  | 3,9s |
| 18 | **ÔN 2:** Cộng hai số 2 chữ số, không nhớ; 10% và 50% của số tròn; Nhân 11; Căn bậc hai (đến √144); + Bình phương 3–12 (chương 1) | Trộn |  | mốc Thành thạo |
| 19 | **TRÙM:** trộn cả 8 dạng chương 2 | Trộn |  | mốc Thành thạo |

### Chương 3 · Nhớ và mượn: 6 dạng, 15 màn

| Màn | Dạng | Loại | Câu ví dụ | Mốc mỗi câu |
|---|---|---|---|---|
| 1 | Trừ hai số 2 chữ số, không mượn 🆕 | Thành thạo | 68 − 25 | 6,5s |
| 2 | Cộng 2 chữ số nhỏ với 2 chữ số, có nhớ 🆕 | Thành thạo | 18 + 47 | 7,3s |
| 3 | Trừ hai số 2 chữ số, không mượn | Tốc độ |  | 3,9s |
| 4 | Cộng 2 chữ số nhỏ với 2 chữ số, có nhớ | Tốc độ |  | 4,4s |
| 5 | Cộng hai số 2 chữ số, có nhớ 🆕 | Thành thạo | 38 + 47 | 7,8s |
| 6 | Trừ hai số 2 chữ số, có mượn 🆕 | Thành thạo | 82 − 39 | 8,3s |
| 7 | Cộng hai số 2 chữ số, có nhớ | Tốc độ |  | 4,7s |
| 8 | Trừ hai số 2 chữ số, có mượn | Tốc độ |  | 5,0s |
| 9 | **ÔN 1:** Trừ hai số 2 chữ số, không mượn; Cộng 2 chữ số nhỏ với 2 chữ số, có nhớ; Cộng hai số 2 chữ số, có nhớ; Trừ hai số 2 chữ số, có mượn; + Cộng hai số 2 chữ số, không nhớ (chương 2) | Trộn |  | mốc Thành thạo |
| 10 | Nhân 2 chữ số nhỏ với 3 hoặc 4, có nhớ 🆕 | Thành thạo | 17 × 4 | 7,3s |
| 11 | Nhân 2 chữ số với 1 chữ số, có nhớ 🆕 | Thành thạo | 68 × 7 | 8,3s |
| 12 | Nhân 2 chữ số nhỏ với 3 hoặc 4, có nhớ | Tốc độ |  | 4,4s |
| 13 | Nhân 2 chữ số với 1 chữ số, có nhớ | Tốc độ |  | 5,0s |
| 14 | **ÔN 2:** Nhân 2 chữ số nhỏ với 3 hoặc 4, có nhớ; Nhân 2 chữ số với 1 chữ số, có nhớ; + Nhân 2 chữ số với 1 chữ số, không nhớ (chương 2) | Trộn |  | mốc Thành thạo |
| 15 | **TRÙM:** trộn cả 6 dạng chương 3 | Trộn |  | mốc Thành thạo |

### Chương 4 · Mẹo 25 và chia: 5 dạng, 13 màn

| Màn | Dạng | Loại | Câu ví dụ | Mốc mỗi câu |
|---|---|---|---|---|
| 1 | Nhân 5 và nhân 25 🆕 | Thành thạo | 36 × 25 | 7,8s |
| 2 | 25%, 75%, 20% 🆕 | Thành thạo | 25% của 48 | 7,8s |
| 3 | Nhân 5 và nhân 25 | Tốc độ |  | 4,7s |
| 4 | 25%, 75%, 20% | Tốc độ |  | 4,7s |
| 5 | **ÔN 1:** Nhân 5 và nhân 25; 25%, 75%, 20%; + 10% và 50% của số tròn (chương 2) | Trộn |  | mốc Thành thạo |
| 6 | Chia ra thương 2 chữ số 🆕 | Thành thạo | 84 : 3 | 9,1s |
| 7 | Tìm số dư 🆕 | Thành thạo | 47 : 6 dư mấy? | 7,8s |
| 8 | Chia ra thương 2 chữ số | Tốc độ |  | 5,5s |
| 9 | Tìm số dư | Tốc độ |  | 4,7s |
| 10 | Tìm số hạng còn thiếu (2 chữ số) 🆕 | Thành thạo | ? + 27 = 64 | 7,8s |
| 11 | Tìm số hạng còn thiếu (2 chữ số) | Tốc độ |  | 4,7s |
| 12 | **ÔN 2:** Chia ra thương 2 chữ số; Tìm số dư; Tìm số hạng còn thiếu (2 chữ số); + Nhân 2 chữ số với 1 chữ số, có nhớ (chương 3) | Trộn |  | mốc Thành thạo |
| 13 | **TRÙM:** trộn cả 5 dạng chương 4 | Trộn |  | mốc Thành thạo |

### Chương 5 · Ba chữ số và ngoặc: 6 dạng, 15 màn

| Màn | Dạng | Loại | Câu ví dụ | Mốc mỗi câu |
|---|---|---|---|---|
| 1 | Cộng 3 chữ số với 2 chữ số, có nhớ 🆕 | Thành thạo | 267 + 58 | 10,4s |
| 2 | Trừ 3 chữ số cho 2 chữ số, có mượn 🆕 | Thành thạo | 342 − 67 | 10,9s |
| 3 | Cộng 3 chữ số với 2 chữ số, có nhớ | Tốc độ |  | 6,2s |
| 4 | Trừ 3 chữ số cho 2 chữ số, có mượn | Tốc độ |  | 6,6s |
| 5 | Cộng 3 chữ số với 2 chữ số, nhớ hai hàng 🆕 | Thành thạo | 386 + 57 | 11,7s |
| 6 | Cộng 3 chữ số với 2 chữ số, nhớ hai hàng | Tốc độ |  | 7,0s |
| 7 | **ÔN 1:** Cộng 3 chữ số với 2 chữ số, có nhớ; Trừ 3 chữ số cho 2 chữ số, có mượn; Cộng 3 chữ số với 2 chữ số, nhớ hai hàng; + Cộng hai số 2 chữ số, có nhớ (chương 3) | Trộn |  | mốc Thành thạo |
| 8 | Thứ tự phép tính 🆕 | Thành thạo | 4 + 6 × 3 | 7,8s |
| 9 | Có ngoặc 🆕 | Thành thạo | (12 + 8) × 3 | 10,4s |
| 10 | Thứ tự phép tính | Tốc độ |  | 4,7s |
| 11 | Có ngoặc | Tốc độ |  | 6,2s |
| 12 | Có ngoặc rồi cộng/trừ thêm 🆕 | Thành thạo | (12 + 8) × 3 + 15 | 11,7s |
| 13 | Có ngoặc rồi cộng/trừ thêm | Tốc độ |  | 7,0s |
| 14 | **ÔN 2:** Thứ tự phép tính; Có ngoặc; Có ngoặc rồi cộng/trừ thêm; + Nhân 2 chữ số với 1 chữ số, có nhớ (chương 3) | Trộn |  | mốc Thành thạo |
| 15 | **TRÙM:** trộn cả 6 dạng chương 5 | Trộn |  | mốc Thành thạo |

### Chương 6 · Phân số và chia ba chữ số: 5 dạng, 13 màn

| Màn | Dạng | Loại | Câu ví dụ | Mốc mỗi câu |
|---|---|---|---|---|
| 1 | Phân số của một số 🆕 | Thành thạo | 3/4 của 36 | 9,1s |
| 2 | 5% và 15% 🆕 | Thành thạo | 15% của 60 | 10,4s |
| 3 | Phân số của một số | Tốc độ |  | 5,5s |
| 4 | 5% và 15% | Tốc độ |  | 6,2s |
| 5 | **ÔN 1:** Phân số của một số; 5% và 15%; + 25%, 75%, 20% (chương 4) | Trộn |  | mốc Thành thạo |
| 6 | Tìm thừa số còn thiếu 🆕 | Thành thạo | 7 × ? = 63 | 9,1s |
| 7 | Chia 3 chữ số cho 1 chữ số, thương 31–79 🆕 | Thành thạo | 252 : 4 | 11,7s |
| 8 | Tìm thừa số còn thiếu | Tốc độ |  | 5,5s |
| 9 | Chia 3 chữ số cho 1 chữ số, thương 31–79 | Tốc độ |  | 7,0s |
| 10 | Chia 3 chữ số cho 1 chữ số 🆕 | Thành thạo | 714 : 6 | 13,0s |
| 11 | Chia 3 chữ số cho 1 chữ số | Tốc độ |  | 7,8s |
| 12 | **ÔN 2:** Tìm thừa số còn thiếu; Chia 3 chữ số cho 1 chữ số, thương 31–79; Chia 3 chữ số cho 1 chữ số; + Chia ra thương 2 chữ số (chương 4) | Trộn |  | mốc Thành thạo |
| 13 | **TRÙM:** trộn cả 5 dạng chương 6 | Trộn |  | mốc Thành thạo |

### Chương 7 · Học thuộc và mẹo nhân: 6 dạng, 15 màn

| Màn | Dạng | Loại | Câu ví dụ | Mốc mỗi câu |
|---|---|---|---|---|
| 1 | Bình phương 13–25 🆕 | Thành thạo | 17² | 10,4s |
| 2 | Căn bậc hai (đến √625) 🆕 | Thành thạo | √441 | 13,0s |
| 3 | Bình phương 13–25 | Tốc độ |  | 6,2s |
| 4 | Căn bậc hai (đến √625) | Tốc độ |  | 7,8s |
| 5 | Lũy thừa của 2 (2⁷ đến 2¹¹) 🆕 | Thành thạo | 2⁹ | 9,1s |
| 6 | Lập phương 3–10 🆕 | Thành thạo | 7³ | 10,4s |
| 7 | Lũy thừa của 2 (2⁷ đến 2¹¹) | Tốc độ |  | 5,5s |
| 8 | Lập phương 3–10 | Tốc độ |  | 6,2s |
| 9 | **ÔN 1:** Bình phương 13–25; Căn bậc hai (đến √625); Lũy thừa của 2 (2⁷ đến 2¹¹); Lập phương 3–10; + Căn bậc hai (đến √144) (chương 2) | Trộn |  | mốc Thành thạo |
| 10 | Nhân hai số từ 12 đến 19 🆕 | Thành thạo | 14 × 17 | 11,7s |
| 11 | Nhân hai số gần 100 🆕 | Thành thạo | 97 × 96 | 13,0s |
| 12 | Nhân hai số từ 12 đến 19 | Tốc độ |  | 7,0s |
| 13 | Nhân hai số gần 100 | Tốc độ |  | 7,8s |
| 14 | **ÔN 2:** Nhân hai số từ 12 đến 19; Nhân hai số gần 100; + Bình phương 13–25 (chương 7) | Trộn |  | mốc Thành thạo |
| 15 | **TRÙM:** trộn cả 6 dạng chương 7 | Trộn |  | mốc Thành thạo |

### Chương 8 · Phép lớn và phần trăm bất kỳ: 6 dạng, 15 màn

| Màn | Dạng | Loại | Câu ví dụ | Mốc mỗi câu |
|---|---|---|---|---|
| 1 | Cộng hai số 3 chữ số, có nhớ 🆕 | Thành thạo | 468 + 375 | 13,0s |
| 2 | Trừ hai số 3 chữ số, có mượn 🆕 | Thành thạo | 723 − 458 | 14,3s |
| 3 | Cộng hai số 3 chữ số, có nhớ | Tốc độ |  | 7,8s |
| 4 | Trừ hai số 3 chữ số, có mượn | Tốc độ |  | 8,6s |
| 5 | Nhân 3 chữ số với 1 chữ số 🆕 | Thành thạo | 238 × 7 | 14,3s |
| 6 | Ba phép tính 🆕 | Thành thạo | 6 × 7 − 24 : 3 | 15,6s |
| 7 | Nhân 3 chữ số với 1 chữ số | Tốc độ |  | 8,6s |
| 8 | Ba phép tính | Tốc độ |  | 9,4s |
| 9 | **ÔN 1:** Cộng hai số 3 chữ số, có nhớ; Trừ hai số 3 chữ số, có mượn; Nhân 3 chữ số với 1 chữ số; Ba phép tính; + Chia 3 chữ số cho 1 chữ số (chương 6) | Trộn |  | mốc Thành thạo |
| 10 | Phần trăm bất kỳ 🆕 | Thành thạo | 35% của 240 | 15,6s |
| 11 | Tăng/giảm phần trăm 🆕 | Thành thạo | 150 tăng 20% | 15,6s |
| 12 | Phần trăm bất kỳ | Tốc độ |  | 9,4s |
| 13 | Tăng/giảm phần trăm | Tốc độ |  | 9,4s |
| 14 | **ÔN 2:** Phần trăm bất kỳ; Tăng/giảm phần trăm; + 5% và 15% (chương 6) | Trộn |  | mốc Thành thạo |
| 15 | **TRÙM:** trộn cả 6 dạng chương 8 | Trộn |  | mốc Thành thạo |

### Chương 9 · Nhân chia hai chữ số: 6 dạng, 15 màn

| Màn | Dạng | Loại | Câu ví dụ | Mốc mỗi câu |
|---|---|---|---|---|
| 1 | Nhân hai số 2 chữ số 🆕 | Thành thạo | 47 × 36 | 18,2s |
| 2 | Chia 3 chữ số cho 2 chữ số 🆕 | Thành thạo | 864 : 24 | 18,2s |
| 3 | Nhân hai số 2 chữ số | Tốc độ |  | 10,9s |
| 4 | Chia 3 chữ số cho 2 chữ số | Tốc độ |  | 10,9s |
| 5 | Bình phương 26–50 🆕 | Thành thạo | 37² | 18,2s |
| 6 | Căn bậc hai (đến √2500) 🆕 | Thành thạo | √1849 | 18,2s |
| 7 | Bình phương 26–50 | Tốc độ |  | 10,9s |
| 8 | Căn bậc hai (đến √2500) | Tốc độ |  | 10,9s |
| 9 | **ÔN 1:** Nhân hai số 2 chữ số; Chia 3 chữ số cho 2 chữ số; Bình phương 26–50; Căn bậc hai (đến √2500); + Bình phương 13–25 (chương 7) | Trộn |  | mốc Thành thạo |
| 10 | Nhân hai số cách đều một mốc 🆕 | Thành thạo | 47 × 53 | 16,9s |
| 11 | Cộng 4 chữ số với 3 chữ số, hoặc chuỗi ba số 🆕 | Thành thạo | 2457 + 386 | 16,9s |
| 12 | Nhân hai số cách đều một mốc | Tốc độ |  | 10,1s |
| 13 | Cộng 4 chữ số với 3 chữ số, hoặc chuỗi ba số | Tốc độ |  | 10,1s |
| 14 | **ÔN 2:** Nhân hai số cách đều một mốc; Cộng 4 chữ số với 3 chữ số, hoặc chuỗi ba số; + Nhân hai số gần 100 (chương 7) | Trộn |  | mốc Thành thạo |
| 15 | **TRÙM:** trộn cả 6 dạng chương 9 | Trộn |  | mốc Thành thạo |

### Chương 10 · Bốn chữ số và tìm số gốc: 5 dạng, 13 màn

| Màn | Dạng | Loại | Câu ví dụ | Mốc mỗi câu |
|---|---|---|---|---|
| 1 | Cộng hai số 4 chữ số, có nhớ 🆕 | Thành thạo | 4786 + 3459 | 19,5s |
| 2 | Trừ hai số 4 chữ số, có mượn 🆕 | Thành thạo | 8213 − 4675 | 20,8s |
| 3 | Cộng hai số 4 chữ số, có nhớ | Tốc độ |  | 11,7s |
| 4 | Trừ hai số 4 chữ số, có mượn | Tốc độ |  | 12,5s |
| 5 | Nhân hai số 2 chữ số lớn 🆕 | Thành thạo | 87 × 76 | 20,8s |
| 6 | Hỗn hợp lũy thừa và căn 🆕 | Thành thạo | 13² − √144 | 18,2s |
| 7 | Nhân hai số 2 chữ số lớn | Tốc độ |  | 12,5s |
| 8 | Hỗn hợp lũy thừa và căn | Tốc độ |  | 10,9s |
| 9 | **ÔN 1:** Cộng hai số 4 chữ số, có nhớ; Trừ hai số 4 chữ số, có mượn; Nhân hai số 2 chữ số lớn; Hỗn hợp lũy thừa và căn; + Nhân hai số 2 chữ số (chương 9) | Trộn |  | mốc Thành thạo |
| 10 | Tìm số gốc 🆕 | Thành thạo | 30% của số nào là 45? | 20,8s |
| 11 | Tìm số gốc | Tốc độ |  | 12,5s |
| 12 | **ÔN 2:** Tìm số gốc; + Phần trăm bất kỳ (chương 8); + Tăng/giảm phần trăm (chương 8) | Trộn |  | mốc Thành thạo |
| 13 | **TRÙM:** trộn cả 5 dạng chương 10 | Trộn |  | mốc Thành thạo |

### Chương 11 · Đỉnh: 5 dạng, 14 màn

| Màn | Dạng | Loại | Câu ví dụ | Mốc mỗi câu |
|---|---|---|---|---|
| 1 | Nhân 3 chữ số với 2 chữ số 🆕 | Thành thạo | 347 × 26 | 28,6s |
| 2 | Chia 4 chữ số cho 2 chữ số 🆕 | Thành thạo | 8736 : 24 | 23,4s |
| 3 | Nhân 3 chữ số với 2 chữ số | Tốc độ |  | 17,2s |
| 4 | Chia 4 chữ số cho 2 chữ số | Tốc độ |  | 14,0s |
| 5 | Bình phương 51–99 và căn 4 chữ số 🆕 | Thành thạo | 73², √5329 | 23,4s |
| 6 | Bình phương 51–99 và căn 4 chữ số | Tốc độ |  | 14,0s |
| 7 | **ÔN 1:** Nhân 3 chữ số với 2 chữ số; Chia 4 chữ số cho 2 chữ số; Bình phương 51–99 và căn 4 chữ số; + Bình phương 26–50 (chương 9) | Trộn |  | mốc Thành thạo |
| 8 | Nhiều tầng 🆕 | Thành thạo | (√196 + 6) × 15 | 24,7s |
| 9 | Chuỗi hai tầng 🆕 | Thành thạo | 36 × 25 + √1764 | 31,2s |
| 10 | Nhiều tầng | Tốc độ |  | 14,8s |
| 11 | Chuỗi hai tầng | Tốc độ |  | 18,7s |
| 12 | **ÔN 2:** Nhiều tầng; Chuỗi hai tầng; + Hỗn hợp lũy thừa và căn (chương 10) | Trộn |  | mốc Thành thạo |
| 13 | **TRÙM:** trộn cả 5 dạng chương 11 | Trộn |  | mốc Thành thạo |
| 14 | **ĐẠI TRÙM:** dạng khó nhất của mỗi mạch trên toàn bản đồ | Trộn |  | mốc Thành thạo |


## 6. Ghi chú thiết kế theo chương

- **Chương 1–2:** rất ngắn và dễ để người mới thắng liền nhiều màn. Phần trăm (10%, 50%) bắt đầu ở chương 2; có thể đưa lên sớm hơn nếu Huy muốn.
- **Chương 3:** ba dạng bậc đệm (trừ không mượn, cộng nhỏ có nhớ, nhân nhỏ có nhớ) đứng ngay trước dạng chính tương ứng.
- **Chương 4:** nhân 25 đặt cạnh 25% vì cùng là "chia 4". Chia ra thương 2 chữ số đi với tìm số dư (cùng chia cho 1 chữ số).
- **Chương 5:** thứ tự phép tính đặt cạnh có ngoặc để tập phân biệt 4 + 6 × 3 với (4 + 6) × 3.
- **Chương 7:** cụm học thuộc (bình phương, căn, lũy thừa của 2, lập phương), rồi hai mẹo nhân liên quan đến bình phương.
- **Chương 9:** nhân hai số cách đều một mốc đặt sau bình phương 26–50, vì mẹo của nó cần bình phương số tròn (47 × 53 = 50² − 3²).
- **Chương 10:** Ôn 2 gom cả ba dạng phần trăm khó, chốt mạch phần trăm.
- **Chương 11:** Đại trùm gom dạng khó nhất của mỗi mạch; qua màn này là "phá đảo".

## 7. Việc còn mở và rủi ro

1. **Mốc thời gian chưa kiểm tra bằng dữ liệu thật.** Mốc đang là số tính từ d. Ví dụ 1,9 giây cho "8 + 7" có thể gắt, còn khoảng 10 giây cho "267 + 58" có thể quá rộng. Cần so với thời gian trả lời thật trong log Cháy Não/Nước Rút trước khi chốt.
2. **Dạng có ít hơn 10 câu khác nhau.** Chơi lại màn được gặp lại câu cũ ngay, theo quyết định [Luyện lại ngay](../decisions/2026-10-23-practice-immediate-retry.md) (đã bỏ chặn 24 giờ trong luyện tập; không liên quan tới các chế độ chơi khác). Vấn đề còn lại chỉ nằm **trong một màn**: lũy thừa của 2 có 5 câu, lập phương 8 câu, nên không đủ 10 câu khác nhau. **Huy chốt 15/11: ít câu, quy đổi.** Màn của các dạng này dùng đúng số câu khác nhau có trong miền (không lặp câu trong cùng lượt) và quy về thang 10 điểm; ví dụ 5 câu thì mỗi câu tối đa 2 điểm, đạt/sao giữ mốc 7/9/10.
3. **Màn Ôn và Trùm trộn nhiều dạng** là kiểu bộ đề mới; engine luyện hiện chỉ trộn trong một dạng.
4. **Nội dung "Xem cách làm"** lấy từ 83 bài luyện, vốn vẫn đang chờ review sư phạm.
5. **Các màn dễ làm người chơi kẹt** cần theo dõi sau khi ra mắt: các dạng mẹo (nhân 11, nhân 25, nhân 12–19, nhân gần 100, cách đều một mốc) và nhân hai số 2 chữ số (chương 9), dạng khó và gặp nhiều nhất trong Nước Rút/Cháy Não.
6. **Tiến độ luyện cũ:** người đã qua bài nào thì màn tương ứng có tự sáng không. Cần quyết khi viết spec.
7. **Vị trí trên Home và quan hệ với Home luyện tập hiện tại** (danh sách dạng được gợi ý, Huy chốt 24/10): bản đồ thay thế hay đặt cạnh. Chưa quyết.
8. **Sau khi phá đảo:** mục tiêu 3 sao toàn bản đồ; về lâu dài cần chương mới định kỳ.
9. **Nối với chế độ tự do** (đã bàn, chưa quyết): nút ở màn kết quả ván tự do dẫn tới màn của dạng hay sai; một tiến độ chung ở Home. Để sau khi chốt bản đồ.
10. **Thứ tự chương** là xếp theo d trong code, cộng các cặp liên quan. Chưa có review sư phạm về trình tự học.

## Nguồn

- Danh mục 65 dạng, d và tên: `game/src/engine/skills.ts` (clone `game/` là mốc cũ; đối chiếu checkout hiện hành trước khi code).
- Thanh tốc độ: `game/src/engine/speed.ts` (`budgetMsForD`, mức Cấp 2/Cấp 3).
- Đích tốc độ luyện 60%: [quyết định](../decisions/2026-10-23-blitz-speed-target-60-percent.md).
- Bài luyện, phần "Hiểu cách làm": `outputs/practice-curriculum-review-2026-10-24/` (Draft).
- Luật không lặp đề 24 giờ: [thư viện luyện](blitz-library-content.md), [practice](practice.md).
- Mốc giây ở §5 tính tự động từ d theo công thức ở §2; câu ví dụ do Claude viết, đã kiểm tra đáp án các phép chia và căn.
