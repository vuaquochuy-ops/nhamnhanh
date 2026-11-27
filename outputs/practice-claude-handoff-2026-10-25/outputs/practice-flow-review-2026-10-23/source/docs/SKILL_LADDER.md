# Thang kỹ năng — bản đề xuất v2 (độ khó tăng liên tục)

Thay thế bản trước (ma trận bước). Người chơi chính: **20–27 tuổi**. Mọi con số giây là **giả thuyết ban đầu**,
sẽ được chỉnh bằng log theo kỹ năng khi có dữ liệu. Đã bỏ ƯCLN, BCNN và số ước vì không quen thuộc.

## 1. Có bao nhiêu level
**100 level** (L1–L100), có trần L100 trong engine hiện tại.
Level 100 khó gấp **10 lần** level 1 (xét theo thời gian một người thạo cần để giải).

## 2. "Tuyến tính" nghĩa là gì ở đây
Không còn bậc thang. Mỗi level có một **độ khó mục tiêu `d(L)`** (giây), và câu hỏi được bốc từ **mọi dạng**
có độ khó gần `d(L)`, theo một cửa sổ Gauss. Khi `L` tăng một nấc, cửa sổ trượt một chút nên phân bố câu hỏi
đổi rất ít (đã đo: lệch trung bình **3.0%** giữa hai level liền nhau, lớn nhất **5.7%**).

Công thức: `d(L) = 1.2 · 1.02353^(L−1)` giây, tức **mỗi level khó hơn level trước 2.35%**.

Tôi chọn "đều theo tỉ lệ" (tuyến tính trên thang log) thay vì cộng đều số giây, vì người chơi cảm nhận
khoảng cách theo tỉ lệ: từ 1.2 giây lên 1.5 giây là cả một bước nhảy, còn từ 10 giây lên 10.3 giây thì không ai thấy.
Nếu bạn muốn cộng đều số giây (+0.11s mỗi level), nói tôi, nhưng các level đầu sẽ nhảy nhiều hơn các level cuối.

- Cửa sổ Gauss có độ rộng σ = 0.18 trên thang log (xấp xỉ ±20% quanh `d(L)`, trước giới hạn theo lịch sử).
- **Mở khoá dần từng đường kỹ năng** để vẫn có khoảnh khắc "dạng mới xuất hiện": mỗi đường có một level mở,
  rồi tỉ lệ của nó tăng dần: 20% ở level mở, đủ 100% sau 4 level. Level mở: **C, M: L1 · D: L6 · S: L11 · X: L16 · P: L21 · T: L90**.
  Dạng xuất hiện phải cùng vùng độ khó đang chơi; không bắt quay về dạng dễ nhất của đường mới.
- Đáp án luôn là **số nguyên không âm** (chỉ cần bàn phím số). Dạng mới được sinh **ngược từ đáp án**
  (chọn 42 rồi dựng `√1764`). Căn chỉ áp dụng cho số chính phương.

## 3. Danh mục dạng câu (65 dạng trong 7 đường)
`d` là trung vị số giây ước lượng của một người trưởng thành thạo.

### C — Cộng / Trừ
| Mã | Nội dung | Ví dụ | d (s) |
|---|---|---|---|
| C1 | 1 chữ số + 1 chữ số | `7 + 8` | 1.2 |
| C2 | 2 chữ số + 1 chữ số, không nhớ | `34 + 5` | 1.5 |
| C3 | 2 chữ số + 1 chữ số, có nhớ | `47 + 8` | 1.8 |
| C4 | 2 chữ số − 1 chữ số, có mượn | `52 − 7` | 2.0 |
| C5 | 2 chữ số + 2 chữ số, không nhớ | `34 + 25` | 2.2 |
| C5a | 2 chữ số − 2 chữ số, không mượn | `87 − 43` | 2.5 |
| C5b | 2 chữ số nhỏ + 2 chữ số, có nhớ | `28 + 17` | 2.8 |
| C6 | 2 chữ số + 2 chữ số, có nhớ | `47 + 36` | 3.0 |
| C7 | 2 chữ số − 2 chữ số, có mượn | `83 − 47` | 3.2 |
| C8 | 3 chữ số + 2 chữ số, có nhớ | `458 + 67` | 4.0 |
| C9 | 3 chữ số − 2 chữ số, có mượn | `421 − 68` | 4.2 |
| C9a | 3 chữ số + 2 chữ số, nhớ hai hàng | `478 + 67` | 4.5 |
| C10 | 3 chữ số + 3 chữ số, có nhớ | `458 + 367` | 5.0 |
| C11 | 3 chữ số − 3 chữ số, có mượn | `702 − 358` | 5.5 |
| C12 | 4 chữ số + 3 chữ số, hoặc chuỗi 3 số | `3847 + 659` | 6.5 |
| C13 | 4 chữ số + 4 chữ số, có nhớ | `3847 + 5968` | 7.5 |
| C14 | 4 chữ số − 4 chữ số, có mượn | `7203 − 3589` | 8.0 |

### M — Nhân
| Mã | Nội dung | Ví dụ | d (s) |
|---|---|---|---|
| M1 | Bảng nhân 2–5 | `4 × 7` | 1.2 |
| M2 | Bảng nhân 6–9 | `6 × 8` | 1.6 |
| M3 | 2 chữ số × 1 chữ số, không nhớ | `23 × 3` | 2.2 |
| M4 | ×11 (hai chữ số) | `34 × 11` | 2.5 |
| M4a | 2 chữ số nhỏ ×3/4, có nhớ | `27 × 3` | 2.8 |
| M5 | ×25 hai chữ số / ×5 ba chữ số | `48 × 25` | 3.0 |
| M6 | 2 chữ số × 1 chữ số, có nhớ | `47 × 6` | 3.2 |
| M7 | 12–19 × 12–19 | `14 × 17` | 4.5 |
| M8 | Số gần 100 | `97 × 96` | 5.0 |
| M9 | 3 chữ số × 1 chữ số | `487 × 6` | 5.5 |
| M10 | 2 chữ số × 2 chữ số tổng quát | `47 × 36` | 7.0 |
| M11 | 2 chữ số lớn × 2 chữ số lớn | `68 × 74` | 8.0 |
| M12 | 3 chữ số × 2 chữ số | `234 × 27` | 11.0 |

### D — Chia
| Mã | Nội dung | Ví dụ | d (s) |
|---|---|---|---|
| D1 | Chia hết cho 2–5 | `35 ÷ 5` | 1.5 |
| D2 | Chia hết bảng 6–9 | `56 ÷ 7` | 2.0 |
| D3 | Số dư (2 chữ số ÷ 1 chữ số) | `Dư của 47 ÷ 6` | 3.0 |
| D4 | 2 chữ số ÷ 1 chữ số, thương 2 chữ số | `156 ÷ 6` | 3.5 |
| D4a | 3 chữ số ÷ 1 chữ số, thương 31–79 | `413 ÷ 7` | 4.5 |
| D5 | 3 chữ số ÷ 1 chữ số | `744 ÷ 8` | 5.0 |
| D6 | 3 chữ số ÷ 2 chữ số | `588 ÷ 12` | 7.0 |
| D7 | 4 chữ số ÷ 2 chữ số | `1296 ÷ 36` | 9.0 |

### P — Phần trăm / Phân số
| Mã | Nội dung | Ví dụ | d (s) |
|---|---|---|---|
| P1 | 10%, 50% của số tròn | `10% của 340` | 2.0 |
| P2 | 25%, 75%, 20% | `25% của 84` | 3.0 |
| P3 | Phân số của một số | `3/4 của 120` | 3.5 |
| P4 | 5%, 15% | `15% của 80` | 4.0 |
| P5 | x% tuỳ ý | `35% của 240` | 6.0 |
| P6 | Tăng/giảm x% | `150 tăng 20%` | 6.0 |
| P7 | Tìm số gốc | `20% của ? là 30` | 8.0 |

### S — Luỹ thừa / Căn
| Mã | Nội dung | Ví dụ | d (s) |
|---|---|---|---|
| S1 | n², n từ 3 đến 12 | `9²` | 1.5 |
| S2 | √ số chính phương từ 36 đến 144 | `√81` | 2.5 |
| S3 | 2^k, k từ 7 đến 11 | `2⁹` | 3.5 |
| S4 | n², n từ 13 đến 25 | `17²` | 4.0 |
| S5 | n³, n từ 3 đến 10 | `7³` | 4.0 |
| S6 | √ số chính phương ≤ 625 | `√361` | 5.0 |
| S7 | n², n từ 26 đến 50 | `37²` | 7.0 |
| S8 | √ số chính phương ≤ 2500 | `√1764` | 7.0 |
| S9 | n² (51–99) và √ 4 chữ số | `√3969` | 9.0 |

### X — Biểu thức / Tìm x
| Mã | Nội dung | Ví dụ | d (s) |
|---|---|---|---|
| X1 | Tìm ẩn cộng 1 chữ số | `? + 7 = 15` | 1.5 |
| X2 | Thứ tự phép tính | `12 + 8 × 6` | 3.0 |
| X3 | Tìm ẩn cộng 2 chữ số | `38 + ? = 91` | 3.0 |
| X4 | Tìm ẩn nhân | `? × 7 = 91` | 3.5 |
| X5 | Có ngoặc | `(12 + 8) × 6` | 4.0 |
| X5a | Có ngoặc rồi cộng/trừ thêm | `(23 + 17) × 6 − 19` | 4.5 |
| X6 | Ba phép tính | `7 × 8 − 36 ÷ 4` | 6.0 |
| X7 | Hiệu hai bình phương | `53 × 47` | 6.5 |
| X8 | Hỗn hợp luỹ thừa/căn | `√144 + 7² − 15` | 7.0 |
| X9 | Nhiều tầng | `(√169 + 5) × 12` | 9.5 |

### T — Câu ghép hai tầng
| Mã | Nội dung | Ví dụ | d (s) |
|---|---|---|---|
| T1 | Chuỗi hai tầng nhân + căn | `48 × 25 + √1764` | 12.0 |

## 4. Tỉ lệ từng đường tại các level mốc (%)
| Mức | C | M | D | P | S | X | T |
|---|---|---|---|---|---|---|---|
| 1 | 58 | 42 | 0 | 0 | 0 | 0 | 0 |
| 6 | 56 | 39 | 5 | 0 | 0 | 0 | 0 |
| 11 | 46 | 30 | 21 | 0 | 3 | 0 | 0 |
| 16 | 39 | 27 | 18 | 0 | 13 | 2 | 0 |
| 21 | 34 | 24 | 16 | 2 | 12 | 12 | 0 |
| 26 | 28 | 23 | 14 | 12 | 12 | 12 | 0 |
| 30 | 26 | 22 | 13 | 13 | 12 | 14 | 0 |
| 40 | 22 | 20 | 12 | 14 | 15 | 17 | 0 |
| 50 | 22 | 18 | 11 | 14 | 18 | 17 | 0 |
| 60 | 23 | 18 | 10 | 14 | 18 | 16 | 0 |
| 70 | 23 | 18 | 10 | 14 | 17 | 17 | 0 |
| 80 | 21 | 19 | 11 | 13 | 18 | 18 | 0 |
| 90 | 18 | 20 | 13 | 11 | 18 | 18 | 1 |
| 100 | 12 | 23 | 12 | 8 | 15 | 16 | 14 |

## 5. Chi tiết từng level (L1–L100, trọng số bản cũ)
Cột C…T là tỉ lệ % câu thuộc từng đường. "Ví dụ chính" là ba dạng chiếm nhiều nhất.
"Mới" là dạng lần đầu có tỉ lệ ≥ 5%.

| Mức | d (s) | C | M | D | P | S | X | T | Ví dụ chính | Mới |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1.20 | 58 | 42 | 0 | 0 | 0 | 0 | 0 | C1 `7 + 8`; M1 `4 × 7`; C2 `34 + 5` | C1, C2, C3, C4, M1, M2 |
| 2 | 1.23 | 58 | 42 | 0 | 0 | 0 | 0 | 0 | C1 `7 + 8`; M1 `4 × 7`; C2 `34 + 5` |  |
| 3 | 1.26 | 59 | 41 | 0 | 0 | 0 | 0 | 0 | C1 `7 + 8`; M1 `4 × 7`; C2 `34 + 5` |  |
| 4 | 1.29 | 59 | 41 | 0 | 0 | 0 | 0 | 0 | C1 `7 + 8`; M1 `4 × 7`; C2 `34 + 5` |  |
| 5 | 1.32 | 59 | 41 | 0 | 0 | 0 | 0 | 0 | C1 `7 + 8`; M1 `4 × 7`; C2 `34 + 5` |  |
| 6 | 1.35 | 56 | 39 | 5 | 0 | 0 | 0 | 0 | C2 `34 + 5`; C1 `7 + 8`; M1 `4 × 7` |  |
| 7 | 1.38 | 54 | 37 | 9 | 0 | 0 | 0 | 0 | C2 `34 + 5`; C1 `7 + 8`; M1 `4 × 7` | D1 |
| 8 | 1.41 | 52 | 35 | 14 | 0 | 0 | 0 | 0 | C2 `34 + 5`; M2 `6 × 8`; C1 `7 + 8` |  |
| 9 | 1.45 | 49 | 33 | 18 | 0 | 0 | 0 | 0 | C2 `34 + 5`; M2 `6 × 8`; C1 `7 + 8` | C5, M3, D2 |
| 10 | 1.48 | 47 | 32 | 21 | 0 | 0 | 0 | 0 | C2 `34 + 5`; D1 `35 ÷ 5`; M2 `6 × 8` |  |
| 11 | 1.51 | 46 | 30 | 21 | 0 | 3 | 0 | 0 | C2 `34 + 5`; D1 `35 ÷ 5`; M2 `6 × 8` |  |
| 12 | 1.55 | 44 | 30 | 20 | 0 | 6 | 0 | 0 | M2 `6 × 8`; C2 `34 + 5`; D1 `35 ÷ 5` |  |
| 13 | 1.59 | 43 | 29 | 20 | 0 | 9 | 0 | 0 | M2 `6 × 8`; C2 `34 + 5`; D1 `35 ÷ 5` | S1 |
| 14 | 1.62 | 42 | 28 | 19 | 0 | 11 | 0 | 0 | M2 `6 × 8`; C2 `34 + 5`; D1 `35 ÷ 5` |  |
| 15 | 1.66 | 40 | 27 | 19 | 0 | 14 | 0 | 0 | M2 `6 × 8`; C3 `47 + 8`; C2 `34 + 5` |  |
| 16 | 1.70 | 39 | 27 | 18 | 0 | 13 | 2 | 0 | C3 `47 + 8`; M2 `6 × 8`; C2 `34 + 5` |  |
| 17 | 1.74 | 38 | 26 | 18 | 0 | 13 | 5 | 0 | C3 `47 + 8`; M2 `6 × 8`; C4 `52 − 7` |  |
| 18 | 1.78 | 37 | 26 | 18 | 0 | 13 | 7 | 0 | C3 `47 + 8`; M2 `6 × 8`; C4 `52 − 7` |  |
| 19 | 1.82 | 36 | 25 | 17 | 0 | 12 | 9 | 0 | C3 `47 + 8`; C4 `52 − 7`; D2 `56 ÷ 7` | X1 |
| 20 | 1.87 | 35 | 25 | 17 | 0 | 12 | 12 | 0 | C3 `47 + 8`; C4 `52 − 7`; D2 `56 ÷ 7` |  |
| 21 | 1.91 | 34 | 24 | 16 | 2 | 12 | 12 | 0 | C4 `52 − 7`; D2 `56 ÷ 7`; C3 `47 + 8` |  |
| 22 | 1.96 | 33 | 24 | 16 | 4 | 12 | 11 | 0 | C4 `52 − 7`; D2 `56 ÷ 7`; C3 `47 + 8` | M4, S2 |
| 23 | 2.00 | 31 | 24 | 15 | 7 | 12 | 12 | 0 | C4 `52 − 7`; D2 `56 ÷ 7`; C5 `34 + 25` |  |
| 24 | 2.05 | 30 | 23 | 15 | 9 | 12 | 12 | 0 | C4 `52 − 7`; D2 `56 ÷ 7`; C5 `34 + 25` | P1 |
| 25 | 2.10 | 29 | 23 | 14 | 11 | 11 | 12 | 0 | C4 `52 − 7`; D2 `56 ÷ 7`; P1 `10% của 340` |  |
| 26 | 2.15 | 28 | 23 | 14 | 12 | 12 | 12 | 0 | C5 `34 + 25`; M3 `23 × 3`; C4 `52 − 7` |  |
| 27 | 2.20 | 28 | 22 | 14 | 12 | 12 | 12 | 0 | C5 `34 + 25`; M3 `23 × 3`; C4 `52 − 7` |  |
| 28 | 2.25 | 27 | 22 | 14 | 12 | 12 | 13 | 0 | C5 `34 + 25`; M3 `23 × 3`; M4 `34 × 11` |  |
| 29 | 2.30 | 27 | 22 | 13 | 12 | 12 | 13 | 0 | C5 `34 + 25`; M3 `23 × 3`; M4 `34 × 11` |  |
| 30 | 2.36 | 26 | 22 | 13 | 13 | 12 | 14 | 0 | M4 `34 × 11`; S2 `√81`; C5 `34 + 25` |  |
| 31 | 2.41 | 26 | 22 | 13 | 13 | 13 | 14 | 0 | M4 `34 × 11`; S2 `√81`; C5 `34 + 25` |  |
| 32 | 2.47 | 25 | 22 | 13 | 13 | 13 | 14 | 0 | M4 `34 × 11`; S2 `√81`; C5 `34 + 25` |  |
| 33 | 2.53 | 25 | 22 | 13 | 13 | 13 | 15 | 0 | M4 `34 × 11`; S2 `√81`; C5 `34 + 25` |  |
| 34 | 2.59 | 24 | 21 | 13 | 13 | 13 | 15 | 0 | M4 `34 × 11`; S2 `√81`; C6 `47 + 36` |  |
| 35 | 2.65 | 24 | 21 | 13 | 13 | 14 | 16 | 0 | M4 `34 × 11`; S2 `√81`; C6 `47 + 36` |  |
| 36 | 2.71 | 23 | 21 | 12 | 14 | 14 | 16 | 0 | M4 `34 × 11`; S2 `√81`; C6 `47 + 36` |  |
| 37 | 2.77 | 23 | 21 | 12 | 14 | 14 | 16 | 0 | C6 `47 + 36`; M5 `48 × 25`; D3 `Dư của 47 ÷ 6` |  |
| 38 | 2.84 | 23 | 20 | 12 | 14 | 14 | 16 | 0 | C6 `47 + 36`; M5 `48 × 25`; D3 `Dư của 47 ÷ 6` |  |
| 39 | 2.90 | 23 | 20 | 12 | 14 | 15 | 17 | 0 | C6 `47 + 36`; M5 `48 × 25`; D3 `Dư của 47 ÷ 6` |  |
| 40 | 2.97 | 22 | 20 | 12 | 14 | 15 | 17 | 0 | C6 `47 + 36`; M5 `48 × 25`; D3 `Dư của 47 ÷ 6` |  |
| 41 | 3.04 | 22 | 20 | 12 | 14 | 15 | 17 | 0 | C6 `47 + 36`; M5 `48 × 25`; D3 `Dư của 47 ÷ 6` |  |
| 42 | 3.11 | 22 | 19 | 12 | 14 | 16 | 17 | 0 | C7 `83 − 47`; M6 `47 × 6`; C6 `47 + 36` |  |
| 43 | 3.19 | 22 | 19 | 12 | 14 | 16 | 17 | 0 | C7 `83 − 47`; M6 `47 × 6`; C6 `47 + 36` |  |
| 44 | 3.26 | 22 | 19 | 12 | 14 | 16 | 17 | 0 | C7 `83 − 47`; M6 `47 × 6`; D4 `156 ÷ 6` |  |
| 45 | 3.34 | 22 | 19 | 11 | 14 | 16 | 17 | 0 | C7 `83 − 47`; M6 `47 × 6`; D4 `156 ÷ 6` |  |
| 46 | 3.42 | 22 | 18 | 11 | 14 | 17 | 17 | 0 | D4 `156 ÷ 6`; P3 `3/4 của 120`; S3 `2⁹` |  |
| 47 | 3.50 | 22 | 18 | 11 | 14 | 17 | 17 | 0 | D4 `156 ÷ 6`; P3 `3/4 của 120`; S3 `2⁹` |  |
| 48 | 3.58 | 22 | 18 | 11 | 14 | 17 | 17 | 0 | D4 `156 ÷ 6`; P3 `3/4 của 120`; S3 `2⁹` |  |
| 49 | 3.66 | 22 | 18 | 11 | 14 | 17 | 17 | 0 | D4 `156 ÷ 6`; P3 `3/4 của 120`; S3 `2⁹` |  |
| 50 | 3.75 | 22 | 18 | 11 | 14 | 18 | 17 | 0 | C8 `458 + 67`; P4 `15% của 80`; S4 `17²` |  |
| 51 | 3.84 | 22 | 18 | 11 | 14 | 18 | 17 | 0 | C8 `458 + 67`; P4 `15% của 80`; S4 `17²` |  |
| 52 | 3.93 | 22 | 18 | 11 | 14 | 18 | 17 | 0 | C8 `458 + 67`; P4 `15% của 80`; S4 `17²` |  |
| 53 | 4.02 | 22 | 18 | 11 | 14 | 18 | 17 | 0 | C8 `458 + 67`; P4 `15% của 80`; S4 `17²` |  |
| 54 | 4.12 | 22 | 18 | 11 | 14 | 18 | 17 | 0 | C9 `421 − 68`; C8 `458 + 67`; P4 `15% của 80` |  |
| 55 | 4.21 | 23 | 18 | 10 | 14 | 18 | 16 | 0 | C9 `421 − 68`; C8 `458 + 67`; P4 `15% của 80` |  |
| 56 | 4.31 | 23 | 18 | 10 | 14 | 18 | 16 | 0 | C9 `421 − 68`; M7 `14 × 17`; C8 `458 + 67` |  |
| 57 | 4.41 | 23 | 18 | 10 | 14 | 18 | 16 | 0 | M7 `14 × 17`; C9 `421 − 68`; C8 `458 + 67` |  |
| 58 | 4.52 | 23 | 18 | 10 | 14 | 18 | 16 | 0 | M7 `14 × 17`; C9 `421 − 68`; C10 `458 + 367` |  |
| 59 | 4.62 | 23 | 18 | 10 | 14 | 18 | 16 | 0 | M7 `14 × 17`; C10 `458 + 367`; M8 `97 × 96` |  |
| 60 | 4.73 | 23 | 18 | 10 | 14 | 18 | 16 | 0 | M7 `14 × 17`; C10 `458 + 367`; M8 `97 × 96` |  |
| 61 | 4.84 | 23 | 18 | 10 | 14 | 18 | 16 | 0 | C10 `458 + 367`; M8 `97 × 96`; D5 `744 ÷ 8` |  |
| 62 | 4.96 | 23 | 18 | 10 | 14 | 18 | 16 | 0 | C10 `458 + 367`; M8 `97 × 96`; D5 `744 ÷ 8` |  |
| 63 | 5.08 | 23 | 18 | 10 | 14 | 18 | 16 | 0 | C10 `458 + 367`; M8 `97 × 96`; D5 `744 ÷ 8` |  |
| 64 | 5.19 | 23 | 18 | 10 | 14 | 18 | 16 | 0 | C10 `458 + 367`; M8 `97 × 96`; D5 `744 ÷ 8` |  |
| 65 | 5.32 | 23 | 18 | 10 | 14 | 18 | 16 | 0 | C11 `702 − 358`; M9 `487 × 6`; C10 `458 + 367` |  |
| 66 | 5.44 | 23 | 18 | 10 | 14 | 18 | 16 | 0 | C11 `702 − 358`; M9 `487 × 6`; C10 `458 + 367` |  |
| 67 | 5.57 | 23 | 19 | 10 | 14 | 18 | 16 | 0 | C11 `702 − 358`; M9 `487 × 6`; P5 `35% của 240` |  |
| 68 | 5.70 | 23 | 18 | 10 | 14 | 17 | 17 | 0 | C11 `702 − 358`; M9 `487 × 6`; P5 `35% của 240` |  |
| 69 | 5.84 | 23 | 18 | 10 | 14 | 17 | 17 | 0 | P5 `35% của 240`; P6 `150 tăng 20%`; X6 `7 × 8 − 36 ÷ 4` |  |
| 70 | 5.97 | 23 | 18 | 10 | 14 | 17 | 17 | 0 | P5 `35% của 240`; P6 `150 tăng 20%`; X6 `7 × 8 − 36 ÷ 4` |  |
| 71 | 6.11 | 23 | 18 | 10 | 14 | 17 | 17 | 0 | P5 `35% của 240`; P6 `150 tăng 20%`; X6 `7 × 8 − 36 ÷ 4` |  |
| 72 | 6.26 | 22 | 18 | 10 | 14 | 17 | 17 | 0 | C12 `3847 + 659`; X7 `53 × 47`; P5 `35% của 240` |  |
| 73 | 6.40 | 22 | 18 | 11 | 14 | 17 | 17 | 0 | C12 `3847 + 659`; X7 `53 × 47`; P5 `35% của 240` |  |
| 74 | 6.55 | 22 | 18 | 11 | 14 | 17 | 17 | 0 | C12 `3847 + 659`; X7 `53 × 47`; M10 `47 × 36` |  |
| 75 | 6.71 | 22 | 18 | 11 | 14 | 17 | 17 | 0 | C12 `3847 + 659`; X7 `53 × 47`; M10 `47 × 36` |  |
| 76 | 6.87 | 22 | 18 | 11 | 14 | 17 | 18 | 0 | M10 `47 × 36`; D6 `588 ÷ 12`; S7 `37²` |  |
| 77 | 7.03 | 22 | 18 | 11 | 14 | 17 | 18 | 0 | M10 `47 × 36`; D6 `588 ÷ 12`; S7 `37²` |  |
| 78 | 7.19 | 21 | 18 | 11 | 14 | 17 | 18 | 0 | M10 `47 × 36`; D6 `588 ÷ 12`; S7 `37²` |  |
| 79 | 7.36 | 21 | 18 | 11 | 14 | 17 | 18 | 0 | C13 `3847 + 5968`; M10 `47 × 36`; D6 `588 ÷ 12` |  |
| 80 | 7.54 | 21 | 19 | 11 | 13 | 18 | 18 | 0 | C13 `3847 + 5968`; C14 `7203 − 3589`; M11 `68 × 74` | C13, C14, M11, P7 |
| 81 | 7.71 | 21 | 19 | 12 | 13 | 18 | 18 | 0 | C13 `3847 + 5968`; C14 `7203 − 3589`; M11 `68 × 74` |  |
| 82 | 7.90 | 21 | 19 | 12 | 13 | 18 | 18 | 0 | C14 `7203 − 3589`; M11 `68 × 74`; P7 `20% của ? là 30` | M10, D6, S7, S8, X8 |
| 83 | 8.08 | 20 | 19 | 12 | 13 | 18 | 18 | 0 | C14 `7203 − 3589`; M11 `68 × 74`; P7 `20% của ? là 30` | D7, S9 |
| 84 | 8.27 | 20 | 19 | 12 | 13 | 18 | 18 | 0 | C14 `7203 − 3589`; M11 `68 × 74`; P7 `20% của ? là 30` | X9 |
| 85 | 8.47 | 20 | 19 | 12 | 13 | 18 | 18 | 0 | C14 `7203 − 3589`; M11 `68 × 74`; P7 `20% của ? là 30` |  |
| 86 | 8.66 | 20 | 19 | 12 | 12 | 18 | 18 | 0 | D7 `1296 ÷ 36`; S9 `√3969`; C14 `7203 − 3589` |  |
| 87 | 8.87 | 19 | 20 | 13 | 12 | 18 | 18 | 0 | D7 `1296 ÷ 36`; S9 `√3969`; X9 `(√169 + 5) × 12` | M12 |
| 88 | 9.08 | 19 | 20 | 13 | 12 | 18 | 18 | 0 | D7 `1296 ÷ 36`; S9 `√3969`; X9 `(√169 + 5) × 12` |  |
| 89 | 9.29 | 19 | 20 | 13 | 12 | 18 | 18 | 0 | X9 `(√169 + 5) × 12`; D7 `1296 ÷ 36`; S9 `√3969` |  |
| 90 | 9.51 | 18 | 20 | 13 | 11 | 18 | 18 | 1 | X9 `(√169 + 5) × 12`; D7 `1296 ÷ 36`; S9 `√3969` |  |
| 91 | 9.73 | 18 | 21 | 13 | 11 | 17 | 18 | 3 | X9 `(√169 + 5) × 12`; D7 `1296 ÷ 36`; S9 `√3969` |  |
| 92 | 9.96 | 17 | 21 | 13 | 11 | 17 | 18 | 4 | X9 `(√169 + 5) × 12`; M12 `234 × 27`; D7 `1296 ÷ 36` |  |
| 93 | 10.20 | 16 | 21 | 13 | 10 | 17 | 17 | 6 | X9 `(√169 + 5) × 12`; M12 `234 × 27`; D7 `1296 ÷ 36` | T1 |
| 94 | 10.44 | 15 | 21 | 12 | 10 | 16 | 17 | 8 | M12 `234 × 27`; X9 `(√169 + 5) × 12`; T1 `48 × 25 + √1764` |  |
| 95 | 10.68 | 15 | 21 | 12 | 9 | 16 | 17 | 9 | M12 `234 × 27`; T1 `48 × 25 + √1764`; X9 `(√169 + 5) × 12` |  |
| 96 | 10.93 | 14 | 21 | 12 | 9 | 16 | 17 | 10 | M12 `234 × 27`; T1 `48 × 25 + √1764`; X9 `(√169 + 5) × 12` |  |
| 97 | 11.19 | 14 | 22 | 12 | 9 | 16 | 17 | 11 | M12 `234 × 27`; T1 `48 × 25 + √1764`; X9 `(√169 + 5) × 12` |  |
| 98 | 11.45 | 13 | 22 | 12 | 8 | 15 | 16 | 12 | M12 `234 × 27`; T1 `48 × 25 + √1764`; X9 `(√169 + 5) × 12` |  |
| 99 | 11.72 | 13 | 22 | 12 | 8 | 15 | 16 | 13 | T1 `48 × 25 + √1764`; M12 `234 × 27`; X9 `(√169 + 5) × 12` |  |
| 100 | 12.00 | 12 | 23 | 12 | 8 | 15 | 16 | 14 | T1 `48 × 25 + √1764`; M12 `234 × 27`; X9 `(√169 + 5) × 12` |  |

## 6. Vùng trình độ dự kiến (giả thuyết, theo `d`)
| Vùng | Mức | `d` | Ghi chú |
|---|---|---|---|
| Khởi động | L1–L15 | ≤ 1.7s | phần dễ, chủ yếu để vào nhịp |
| Phổ thông | L16–L45 | 1.7–3.3s | phần lớn người chơi bình thường |
| Giỏi | L46–L70 | 3.3–6s | người quen tính nhẩm |
| Xuất sắc | L71–L90 | 6–9.5s | cần mẹo (×11, gần 100, √) |
| Ngoài thang | L91+ | > 9.5s | đua tốc độ |

## 7. Leo chậm dần và hồi phục sau sai (2026-10-08)

Luật hiện tại (2026-10-08, hồi phục ở mọi chế độ): Nước Rút `s6`, Cháy Não `b7`, 1v1 `vs5`, Leo Tới Nóc `t2`/kho `tower-v2`, Đua nhóm `g2`. Chung ngân hàng 65 dạng, bỏ `2¹²` (S3 chỉ 2⁷–2¹¹), không có căn bậc ba/trung bình cộng. `progression.ts` giữ mức đề, số bước đã củng cố, ba câu đúng hồi phục và số sai liên tiếp. Tám câu đầu d mục tiêu=1.2+0.15n; sau đó d=2.25+0.375 ln(1+(n−7)/2.5). Quy đổi L=1+99 log10(d/1.2), trần 100; chưa sai thì câu 8 ở L28.03, câu 20 ở L39.07. Mỗi lỗi/bỏ qua hạ round(2+max(0,L−20)×0.12+2×min(3,sai liên tiếp−1)), tối đa 16, sàn L1. Ba câu đúng tiếp giữ mức, rồi tiếp tục bước tăng theo số bước đã củng cố, không nhảy về đích cũ. Sai chuyển câu ngay, dấu câu/thời gian được cập nhật cả dự đoán lẫn server. Tầng tháp/thành tích đã kiếm không giảm; tim, thưởng trùm và điểm phạt giữ nguyên. Đồng hồ tháp/nhóm co chậm theo log, sàn hệ số 1.

Bộ chọn đề không vượt d mục tiêu, không tụt d khi level không giảm, bước tăng thực ≤30%; bám mức gần mục tiêu phía dưới, giảm lặp trong sáu câu và tránh cùng dạng liên tiếp khi còn lựa chọn. C5b/M4a ở d=2.8 lấp khoảng tới d=3.0. Cùng seed + cùng chuỗi kết quả → cùng đề; khác chuỗi sai → có thể khác đề. NQ `nq1` giữ nguyên; mỗi dòng nhật ký luật mới là một câu, ván khách cũ đã chấm vẫn nhận vào tài khoản bằng cách đọc log theo luật cũ. Kỷ lục cũ giữ riêng; link mới Sprint v15, Blitz v16, tháp v14. 1v1/nhóm kiểm tra phiên bản trước khi chơi. D vẫn là ước lượng cần chỉnh bằng người chơi thật.

Với n bước tăng đã thực hiện và x=max(0,n−7):

`d(n) = 1.2 + 0.15 × [min(n,7) + 2.5 ln(1+x/2.5)]`

`L(n) = min(100, 1 + 99 log10(d(n)/1.2))`

| Câu đang hiện (chưa sai) | Level | d mục tiêu (ước lượng) |
|---|---|---|
| 1 | 1.00 | 1.20 |
| 2 | 6.06 | 1.35 |
| 5 | 18.43 | 1.80 |
| 8 | 28.03 | 2.25 |
| 9 | 30.37 | 2.38 |
| 15 | 36.66 | 2.75 |
| 20 | 39.07 | 2.91 |
| 30 | 41.89 | 3.11 |
| 40 | 43.63 | 3.23 |
| 60 | 45.85 | 3.41 |

Đúng liên tục: sau câu 8 độ dốc giảm nhanh hơn bản trước (hệ số log 12 → 2.5). Khi có sai, level hiện tại là trạng thái riêng: hạ mức rồi giữ ba câu đúng; bước tăng tiếp theo dùng số bước đã củng cố, không lấy tổng câu đúng làm đích để bật ngược lên. Phạt giữ Sprint +2s/+3s, Blitz −20/−30 điểm và mất combo; tháp/nhóm mất tim. Tháp vẫn tám câu thường và một trùm để tăng tầng, thưởng trùm +500 và hồi một tim, nhưng không ép thêm cú nhảy khó riêng ở trùm/tầng.

| Level khi sai lần đầu | Level giảm |
|---|---|
| L20 | 2 |
| L40 | 4 |
| L60 | 7 |
| L80 | 9 |
| L100 | 12 |

Sai liên tiếp tăng thêm mức giảm, trần 16. Sàn L1. Ở mức quá thấp/khoảng trống ngân hàng, hạ level có thể vẫn cùng nhóm d, nên không đảm bảo mỗi lỗi đều sinh dạng đơn giản hơn.

Ứng dụng [The Level Design Book — Pacing](https://book.leveldesignbook.com/process/preproduction/pacing): có khoảng củng cố sau giới thiệu, hồi phục sau thất bại, kiểm tra nhịp bằng chơi thật. Sách không quy định công thức trên. d của các dạng là giả thuyết, không đảm bảo từng phép tính được mọi người cảm nhận đúng thứ tự khó.

Mô phỏng 2.000 seed × năm chế độ (Sprint 20, nhóm 30, các chế độ khác 60): 460.000 bước xử lý, không tụt d khi đúng và không vượt mục tiêu. Kiểm tra riêng chuỗi sai L60→L53→L45, ba câu giữ L45, câu thứ tư L45.10. Bảng 100 mức phía trên là phân bố Gauss lý thuyết cũ, không phải tỷ lệ thực tế của bộ chọn có lịch sử. Kiểm thử vùng khó đặt trạng thái đã leo lên vùng đó, không suy ra rằng ván 60 giây bình thường sẽ chạm L60.

## 8. Dạng câu đã bỏ và dạng cần xem lại
**Đã bỏ:** `2¹²`, ƯCLN, BCNN, số ước, căn bậc ba, trung bình cộng.
**Có thể còn xa lạ với một số người:** S3, D3, X7, P7
(luỹ thừa của 2, số dư, hiệu hai bình phương, tìm số gốc). Chúng nằm ở giữa thang; bỏ bớt thì độ khó vẫn mượt vì cửa sổ trượt tự lấp chỗ trống.

## 9. Triển khai hiện tại
- `src/engine/skills.ts`: 65 dạng câu (sinh ngược từ đáp án), cửa sổ Gauss, mở khoá từng đường, `dOfLevel`.
- `QuestionStream.nextAt(level)`: sinh câu theo thang; xác định theo seed (trọng số làm tròn về số nguyên để hai máy
  chọn giống nhau). Tất cả chế độ đã dùng thang chung; câu rẽ nhánh theo kết quả trong ván.
- `speed.ts` (`budgetMsForD`), `modes.ts` (`pointsForD`, `PACE_LADDER`, `RULESET`), `run.ts` (luật leo), `rank.ts`
  (danh hiệu tính trọng số theo `d`). `verifyRun` chạy lại đúng engine nên server chấm Blitz mới như cũ.
- **Phiên bản luật:** cột `runs.rules`; bảng xếp hạng và kỷ lục chỉ tính ván có `rules = RULESET[mode]`. Ván Blitz cũ
  vẫn nằm trong database (gán `v1`) nhưng không còn được tính. Kỷ lục trên máy dùng khoá `b7`/`s6`; link thách đấu Blitz/Sprint cũ
  (`v5`/`v3`) bị bỏ qua; thẻ luật Blitz hiện lại một lần.
- **Log theo kỹ năng:** mỗi ván Sprint/Blitz (cả khách) gửi `skills` (số lần thử, đúng, bỏ qua, thời gian các câu đúng ngay lần
  đầu theo từng mã) và `level` cao nhất, số câu sai. `/admin` có bảng: tốc độ leo Blitz, phân bố level cao nhất,
  và từng dạng câu (độ khó ước lượng so với trung vị đo được; tỉ lệ > 1 nghĩa là khó hơn dự đoán).
  Đây là số liệu phân tích do app tự báo, không dùng để chấm điểm.
- Test: `cd server && npm run test:skills` (các nhóm: tính chất từng dạng, độ mượt, xác định theo seed, luật Blitz, server
  chấm lại) cùng các test cũ.
- NQ, top % và hiệu ứng "VÃI!": đã làm ở bước 2, xem `LEVEL_DESIGN_NQ.md` mục 7.
- **Đã chuyển Sprint và 1v1 sang thang chung.** Nhịp có lịch sử đề và đường cong giảm bước như mục 7.
