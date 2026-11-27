# Tất cả benchmark được khai báo trong bản staging

[Về review](REVIEW.md) · [29 path](CATALOG.md)

Trích nguyên giá trị config ở commit bc4405d; không query/tính lại dữ liệu production. Đơn vị trong bảng là giây/câu đúng. Scope ghi sprint-mastery-v3 là bối cảnh Nước Rút/mastery version, không phải chuẩn Cháy Não. Free dùng benchmark mặc định cố định của dạng; guided chọn đúng bậc, thiếu thì không fallback.

B là benchmark thô; T là đích làm tròn lên10ms. Mean kết quả giữ độ chính xác gốc khi so T. 78 scope/27 dạng; S2 và X1 chưa có scope. Cỡ mẫu là hồ sơ owner và câu đúng của cohort, không phải số người duy nhất đã được xác minh.

## Bảng đầy đủ

| Dạng | Bậc | Default free | B thô(s) | T(s) | Hồ sơ | Câu đúng | Mẫu | Scope | Snapshot nguồn | File aggregate |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Cộng trong 20 (C1) | 1 | Có | 0,80125 | 0,81 | 125 | 293 | Đủ mẫu | sprint-mastery-v3/tier1/C1 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng trong 20 (C1) | 2 |  | 0,75 | 0,75 | 56 | 116 | Đủ mẫu | sprint-mastery-v3/tier2/C1 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng trong 20 (C1) | 3 |  | 0,844 | 0,85 | 27 | 56 | Đủ mẫu | sprint-mastery-v3/tier3/C1 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng trong 20 (C1) | 4 |  | 0,59925 | 0,6 | 10 | 20 | Tạm thời | sprint-mastery-v3/tier4/C1 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng trong 20 (C1) | 5 |  | 0,734 | 0,74 | 5 | 10 | Tạm thời | sprint-mastery-v3/tier5/C1 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng thêm số nhỏ (C2) | 1 | Có | 1,292 | 1,3 | 93 | 132 | Đủ mẫu | sprint-mastery-v3/tier1/C2 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng thêm số nhỏ (C2) | 2 |  | 1,367 | 1,37 | 43 | 62 | Đủ mẫu | sprint-mastery-v3/tier2/C2 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng thêm số nhỏ (C2) | 3 |  | 1,37 | 1,37 | 21 | 27 | Tạm thời | sprint-mastery-v3/tier3/C2 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng qua hàng chục (C3) | 1 | Có | 1,76875 | 1,77 | 125 | 598 | Đủ mẫu | sprint-mastery-v3/tier1/C3 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng qua hàng chục (C3) | 2 |  | 1,57238 | 1,58 | 56 | 133 | Đủ mẫu | sprint-mastery-v3/tier2/C3 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng qua hàng chục (C3) | 3 |  | 1,75475 | 1,76 | 26 | 58 | Đủ mẫu | sprint-mastery-v3/tier3/C3 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng qua hàng chục (C3) | 4 |  | 1,411 | 1,42 | 10 | 19 | Tạm thời | sprint-mastery-v3/tier4/C3 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Trừ qua hàng chục (C4) | 1 | Có | 2,113 | 2,12 | 83 | 120 | Đủ mẫu | sprint-mastery-v3/tier1/C4 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Trừ qua hàng chục (C4) | 2 |  | 1,898 | 1,9 | 28 | 38 | Tạm thời | sprint-mastery-v3/tier2/C4 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng hai số không nhớ (C5) | 1 | Có | 1,99925 | 2 | 125 | 649 | Đủ mẫu | sprint-mastery-v3/tier1/C5 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng hai số không nhớ (C5) | 2 |  | 2,04483 | 2,05 | 56 | 176 | Đủ mẫu | sprint-mastery-v3/tier2/C5 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng hai số không nhớ (C5) | 3 |  | 2,00175 | 2,01 | 23 | 84 | Đủ mẫu | sprint-mastery-v3/tier3/C5 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng hai số không nhớ (C5) | 4 |  | 2,02233 | 2,03 | 7 | 19 | Tạm thời | sprint-mastery-v3/tier4/C5 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Trừ hai số không mượn (C5a) | 1 | Có | 2,05611 | 2,06 | 118 | 392 | Đủ mẫu | sprint-mastery-v3/tier1/C5a | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Trừ hai số không mượn (C5a) | 2 |  | 2,18333 | 2,19 | 54 | 153 | Đủ mẫu | sprint-mastery-v3/tier2/C5a | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Trừ hai số không mượn (C5a) | 3 |  | 2,23125 | 2,24 | 20 | 45 | Đủ mẫu | sprint-mastery-v3/tier3/C5a | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Trừ hai số không mượn (C5a) | 4 |  | 2,594 | 2,6 | 7 | 10 | Tạm thời | sprint-mastery-v3/tier4/C5a | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng hai số nhỏ có nhớ (C5b) | 1 | Có | 2,493 | 2,5 | 73 | 181 | Đủ mẫu | sprint-mastery-v3/tier1/C5b | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng hai số nhỏ có nhớ (C5b) | 2 |  | 2,48 | 2,48 | 45 | 64 | Đủ mẫu | sprint-mastery-v3/tier2/C5b | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng hai số nhỏ có nhớ (C5b) | 3 |  | 2,54775 | 2,55 | 15 | 38 | Tạm thời | sprint-mastery-v3/tier3/C5b | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng hai số có nhớ (C6) | 2 | Có | 2,91758 | 2,92 | 56 | 336 | Đủ mẫu | sprint-mastery-v3/tier2/C6 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng hai số có nhớ (C6) | 3 |  | 2,62675 | 2,63 | 27 | 108 | Đủ mẫu | sprint-mastery-v3/tier3/C6 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng hai số có nhớ (C6) | 4 |  | 2,2555 | 2,26 | 10 | 20 | Tạm thời | sprint-mastery-v3/tier4/C6 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng hai số có nhớ (C6) | 5 |  | 2,0405 | 2,05 | 5 | 10 | Tạm thời | sprint-mastery-v3/tier5/C6 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Trừ hai số có mượn (C7) | 3 | Có | 2,628 | 2,63 | 27 | 54 | Đủ mẫu | sprint-mastery-v3/tier3/C7 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Trừ hai số có mượn (C7) | 4 |  | 2,1415 | 2,15 | 10 | 20 | Tạm thời | sprint-mastery-v3/tier4/C7 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Trừ hai số có mượn (C7) | 5 |  | 1,79 | 1,79 | 5 | 10 | Tạm thời | sprint-mastery-v3/tier5/C7 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Cộng qua hàng trăm (C8) | 4 | Có | 3,66725 | 3,67 | 9 | 36 | Tạm thời | sprint-mastery-v3/tier4/C8 | 2026-10-21T00:46:18+07:00 | sprint-benchmark-validation-2026-10-21.json |
| Cộng qua hàng trăm (C8) | 5 |  | 2,9475 | 2,95 | 5 | 10 | Tạm thời | sprint-mastery-v3/tier5/C8 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Trừ qua hàng trăm (C9) | 5 | Có | 3,8975 | 3,9 | 5 | 20 | Tạm thời | sprint-mastery-v3/tier5/C9 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Bảng nhân 2–5 (M1) | 1 | Có | 0,8135 | 0,82 | 125 | 293 | Đủ mẫu | sprint-mastery-v3/tier1/M1 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Bảng nhân 2–5 (M1) | 2 |  | 0,73475 | 0,74 | 56 | 114 | Đủ mẫu | sprint-mastery-v3/tier2/M1 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Bảng nhân 2–5 (M1) | 3 |  | 0,685 | 0,69 | 27 | 58 | Đủ mẫu | sprint-mastery-v3/tier3/M1 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Bảng nhân 2–5 (M1) | 4 |  | 0,679 | 0,68 | 10 | 20 | Tạm thời | sprint-mastery-v3/tier4/M1 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Bảng nhân 2–5 (M1) | 5 |  | 0,477 | 0,48 | 5 | 10 | Tạm thời | sprint-mastery-v3/tier5/M1 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Bảng nhân 6–9 (M2) | 1 | Có | 1,2975 | 1,3 | 125 | 314 | Đủ mẫu | sprint-mastery-v3/tier1/M2 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Bảng nhân 6–9 (M2) | 2 |  | 1,2215 | 1,23 | 56 | 128 | Đủ mẫu | sprint-mastery-v3/tier2/M2 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Bảng nhân 6–9 (M2) | 3 |  | 1,1735 | 1,18 | 27 | 64 | Đủ mẫu | sprint-mastery-v3/tier3/M2 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Nhân hai chữ số không nhớ (M3) | 1 | Có | 1,491 | 1,5 | 125 | 636 | Đủ mẫu | sprint-mastery-v3/tier1/M3 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Nhân hai chữ số không nhớ (M3) | 2 |  | 1,406 | 1,41 | 56 | 181 | Đủ mẫu | sprint-mastery-v3/tier2/M3 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Nhân hai chữ số không nhớ (M3) | 3 |  | 1,34725 | 1,35 | 19 | 60 | Tạm thời | sprint-mastery-v3/tier3/M3 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Nhân hai chữ số không nhớ (M3) | 4 |  | 1,0535 | 1,06 | 9 | 30 | Tạm thời | sprint-mastery-v3/tier4/M3 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Nhân 11 (M4) | 1 | Có | 2,6325 | 2,64 | 112 | 360 | Đủ mẫu | sprint-mastery-v3/tier1/M4 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Nhân 11 (M4) | 2 |  | 2,46925 | 2,47 | 55 | 141 | Đủ mẫu | sprint-mastery-v3/tier2/M4 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Nhân 11 (M4) | 3 |  | 2,415 | 2,42 | 21 | 38 | Tạm thời | sprint-mastery-v3/tier3/M4 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Nhân số nhỏ với 3 hoặc 4 (M4a) | 1 | Có | 2,9335 | 2,94 | 73 | 176 | Đủ mẫu | sprint-mastery-v3/tier1/M4a | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Nhân số nhỏ với 3 hoặc 4 (M4a) | 2 |  | 2,63925 | 2,64 | 42 | 60 | Đủ mẫu | sprint-mastery-v3/tier2/M4a | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Nhân số nhỏ với 3 hoặc 4 (M4a) | 3 |  | 2,6415 | 2,65 | 9 | 21 | Tạm thời | sprint-mastery-v3/tier3/M4a | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Nhân 25 và nhân 5 (M5) | 4 | Có | 3,51325 | 3,52 | 10 | 20 | Tạm thời | sprint-mastery-v3/tier4/M5 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Nhân 25 và nhân 5 (M5) | 5 |  | 2,314 | 2,32 | 5 | 10 | Tạm thời | sprint-mastery-v3/tier5/M5 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Nhân hai chữ số có nhớ (M6) | 3 | Có | 4,214 | 4,22 | 27 | 54 | Đủ mẫu | sprint-mastery-v3/tier3/M6 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Nhân hai chữ số có nhớ (M6) | 4 |  | 3,00775 | 3,01 | 10 | 20 | Tạm thời | sprint-mastery-v3/tier4/M6 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Nhân hai chữ số có nhớ (M6) | 5 |  | 2,01 | 2,01 | 5 | 10 | Tạm thời | sprint-mastery-v3/tier5/M6 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Chia cho 2–5 (D1) | 1 | Có | 0,96675 | 0,97 | 98 | 142 | Đủ mẫu | sprint-mastery-v3/tier1/D1 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Chia cho 2–5 (D1) | 2 |  | 0,973 | 0,98 | 43 | 57 | Đủ mẫu | sprint-mastery-v3/tier2/D1 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Chia cho 2–5 (D1) | 3 |  | 0,943 | 0,95 | 23 | 29 | Tạm thời | sprint-mastery-v3/tier3/D1 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Chia cho 2–5 (D1) | 4 |  | 0,849 | 0,85 | 9 | 11 | Tạm thời | sprint-mastery-v3/tier4/D1 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Chia cho 6–9 (D2) | 1 | Có | 1,26 | 1,26 | 82 | 126 | Đủ mẫu | sprint-mastery-v3/tier1/D2 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Chia cho 6–9 (D2) | 2 |  | 1,1335 | 1,14 | 42 | 57 | Đủ mẫu | sprint-mastery-v3/tier2/D2 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| 10% và 50% (P1) | 1 | Có | 1,6425 | 1,65 | 84 | 124 | Đủ mẫu | sprint-mastery-v3/tier1/P1 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| 10% và 50% (P1) | 2 |  | 1,577 | 1,58 | 27 | 33 | Tạm thời | sprint-mastery-v3/tier2/P1 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Phần trăm (P2) | 4 | Có | 3,3375 | 3,34 | 9 | 36 | Tạm thời | sprint-mastery-v3/tier4/P2 | 2026-10-21T12:45:19+07:00 | percentage-practice-benchmark-check-2026-10-21.json |
| Phần trăm (P2) | 5 |  | 2,304 | 2,31 | 5 | 10 | Tạm thời | sprint-mastery-v3/tier5/P2 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Phân số của một số (P3) | 5 | Có | 3,34725 | 3,35 | 5 | 20 | Tạm thời | sprint-mastery-v3/tier5/P3 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Bình phương 3–12 (S1) | 1 | Có | 1,383 | 1,39 | 11 | 15 | Tạm thời | sprint-mastery-v3/tier1/S1 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Nhân trước, cộng trừ sau (X2) | 3 | Có | 2,71 | 2,71 | 27 | 108 | Đủ mẫu | sprint-mastery-v3/tier3/X2 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Nhân trước, cộng trừ sau (X2) | 4 |  | 2,877 | 2,88 | 10 | 20 | Tạm thời | sprint-mastery-v3/tier4/X2 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Nhân trước, cộng trừ sau (X2) | 5 |  | 1,8185 | 1,82 | 5 | 10 | Tạm thời | sprint-mastery-v3/tier5/X2 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Tìm số thiếu với hai chữ số (X3) | 2 | Có | 3,28063 | 3,29 | 56 | 224 | Đủ mẫu | sprint-mastery-v3/tier2/X3 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Tìm số thiếu với hai chữ số (X3) | 3 |  | 2,86575 | 2,87 | 27 | 108 | Đủ mẫu | sprint-mastery-v3/tier3/X3 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Tìm số thiếu với hai chữ số (X3) | 4 |  | 2,45187 | 2,46 | 10 | 40 | Tạm thời | sprint-mastery-v3/tier4/X3 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Tìm số thiếu với hai chữ số (X3) | 5 |  | 2,276 | 2,28 | 5 | 10 | Tạm thời | sprint-mastery-v3/tier5/X3 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |
| Biểu thức có ngoặc (X5) | 5 | Có | 3,28875 | 3,29 | 5 | 20 | Tạm thời | sprint-mastery-v3/tier5/X5 | 2026-10-23T14:20:15+07:00 | benchmarks-calibrated.json |

## ID, phiên bản và hash đầy đủ

### Cộng trong 20 (C1)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 1 | sprint-tier1-C1-20261023 | 2026-10-23-C1-tier1-owner-mean-median | c1-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 2 | sprint-tier2-C1-20261023 | 2026-10-23-C1-tier2-owner-mean-median | c1-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 3 | sprint-tier3-C1-20261023 | 2026-10-23-C1-tier3-owner-mean-median | c1-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 4 | sprint-tier4-C1-20261023 | 2026-10-23-C1-tier4-owner-mean-median | c1-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 5 | sprint-tier5-C1-20261023 | 2026-10-23-C1-tier5-owner-mean-median | c1-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Cộng thêm số nhỏ (C2)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 1 | sprint-tier1-C2-20261023 | 2026-10-23-C2-tier1-owner-mean-median | c2-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 2 | sprint-tier2-C2-20261023 | 2026-10-23-C2-tier2-owner-mean-median | c2-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 3 | sprint-tier3-C2-20261023 | 2026-10-23-C2-tier3-owner-mean-median | c2-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Cộng qua hàng chục (C3)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 1 | sprint-tier1-C3-20261023 | 2026-10-23-C3-tier1-owner-mean-median | c3-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 2 | sprint-tier2-C3-20261023 | 2026-10-23-C3-tier2-owner-mean-median | c3-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 3 | sprint-tier3-C3-20261023 | 2026-10-23-C3-tier3-owner-mean-median | c3-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 4 | sprint-tier4-C3-20261023 | 2026-10-23-C3-tier4-owner-mean-median | c3-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Trừ qua hàng chục (C4)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 1 | sprint-tier1-C4-20261023 | 2026-10-23-C4-tier1-owner-mean-median | c4-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 2 | sprint-tier2-C4-20261023 | 2026-10-23-C4-tier2-owner-mean-median | c4-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Cộng hai số không nhớ (C5)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 1 | sprint-tier1-C5-20261023 | 2026-10-23-C5-tier1-owner-mean-median | c5-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 2 | sprint-tier2-C5-20261023 | 2026-10-23-C5-tier2-owner-mean-median | c5-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 3 | sprint-tier3-C5-20261023 | 2026-10-23-C5-tier3-owner-mean-median | c5-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 4 | sprint-tier4-C5-20261023 | 2026-10-23-C5-tier4-owner-mean-median | c5-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Trừ hai số không mượn (C5a)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 1 | sprint-tier1-C5a-20261023 | 2026-10-23-C5a-tier1-owner-mean-median | c5a-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 2 | sprint-tier2-C5a-20261023 | 2026-10-23-C5a-tier2-owner-mean-median | c5a-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 3 | sprint-tier3-C5a-20261023 | 2026-10-23-C5a-tier3-owner-mean-median | c5a-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 4 | sprint-tier4-C5a-20261023 | 2026-10-23-C5a-tier4-owner-mean-median | c5a-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Cộng hai số nhỏ có nhớ (C5b)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 1 | sprint-tier1-C5b-20261023 | 2026-10-23-C5b-tier1-owner-mean-median | c5b-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 2 | sprint-tier2-C5b-20261023 | 2026-10-23-C5b-tier2-owner-mean-median | c5b-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 3 | sprint-tier3-C5b-20261023 | 2026-10-23-C5b-tier3-owner-mean-median | c5b-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Cộng hai số có nhớ (C6)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 2 | sprint-tier2-C6-20261023 | 2026-10-23-C6-tier2-owner-mean-median | c6-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 3 | sprint-tier3-C6-20261023 | 2026-10-23-C6-tier3-owner-mean-median | c6-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 4 | sprint-tier4-C6-20261023 | 2026-10-23-C6-tier4-owner-mean-median | c6-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 5 | sprint-tier5-C6-20261023 | 2026-10-23-C6-tier5-owner-mean-median | c6-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Trừ hai số có mượn (C7)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 3 | sprint-tier3-C7-20261023 | 2026-10-23-C7-tier3-owner-mean-median | c7-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 4 | sprint-tier4-C7-20261023 | 2026-10-23-C7-tier4-owner-mean-median | c7-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 5 | sprint-tier5-C7-20261023 | 2026-10-23-C7-tier5-owner-mean-median | c7-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Cộng qua hàng trăm (C8)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 4 | sprint-tier4-C8 | 2026-10-21-owner-mean-median | c8-1-2-1-4-v1 | e3be3360790ae963c4403dbc42fba9c7ed6b2abaf7aebf54471f5955ff38e3a9 |
| 5 | sprint-tier5-C8-20261023 | 2026-10-23-C8-tier5-owner-mean-median | c8-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Trừ qua hàng trăm (C9)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 5 | sprint-tier5-C9-20261023 | 2026-10-23-C9-tier5-owner-mean-median | c9-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Bảng nhân 2–5 (M1)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 1 | sprint-tier1-M1-20261023 | 2026-10-23-M1-tier1-owner-mean-median | m1-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 2 | sprint-tier2-M1-20261023 | 2026-10-23-M1-tier2-owner-mean-median | m1-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 3 | sprint-tier3-M1-20261023 | 2026-10-23-M1-tier3-owner-mean-median | m1-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 4 | sprint-tier4-M1-20261023 | 2026-10-23-M1-tier4-owner-mean-median | m1-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 5 | sprint-tier5-M1-20261023 | 2026-10-23-M1-tier5-owner-mean-median | m1-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Bảng nhân 6–9 (M2)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 1 | sprint-tier1-M2-20261023 | 2026-10-23-M2-tier1-owner-mean-median | m2-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 2 | sprint-tier2-M2-20261023 | 2026-10-23-M2-tier2-owner-mean-median | m2-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 3 | sprint-tier3-M2-20261023 | 2026-10-23-M2-tier3-owner-mean-median | m2-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Nhân hai chữ số không nhớ (M3)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 1 | sprint-tier1-M3-20261023 | 2026-10-23-M3-tier1-owner-mean-median | m3-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 2 | sprint-tier2-M3-20261023 | 2026-10-23-M3-tier2-owner-mean-median | m3-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 3 | sprint-tier3-M3-20261023 | 2026-10-23-M3-tier3-owner-mean-median | m3-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 4 | sprint-tier4-M3-20261023 | 2026-10-23-M3-tier4-owner-mean-median | m3-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Nhân 11 (M4)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 1 | sprint-tier1-M4-20261023 | 2026-10-23-M4-tier1-owner-mean-median | m4-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 2 | sprint-tier2-M4-20261023 | 2026-10-23-M4-tier2-owner-mean-median | m4-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 3 | sprint-tier3-M4-20261023 | 2026-10-23-M4-tier3-owner-mean-median | m4-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Nhân số nhỏ với 3 hoặc 4 (M4a)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 1 | sprint-tier1-M4a-20261023 | 2026-10-23-M4a-tier1-owner-mean-median | m4a-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 2 | sprint-tier2-M4a-20261023 | 2026-10-23-M4a-tier2-owner-mean-median | m4a-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 3 | sprint-tier3-M4a-20261023 | 2026-10-23-M4a-tier3-owner-mean-median | m4a-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Nhân 25 và nhân 5 (M5)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 4 | sprint-tier4-M5-20261023 | 2026-10-23-M5-tier4-owner-mean-median | m5-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 5 | sprint-tier5-M5-20261023 | 2026-10-23-M5-tier5-owner-mean-median | m5-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Nhân hai chữ số có nhớ (M6)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 3 | sprint-tier3-M6-20261023 | 2026-10-23-M6-tier3-owner-mean-median | m6-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 4 | sprint-tier4-M6-20261023 | 2026-10-23-M6-tier4-owner-mean-median | m6-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 5 | sprint-tier5-M6-20261023 | 2026-10-23-M6-tier5-owner-mean-median | m6-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Chia cho 2–5 (D1)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 1 | sprint-tier1-D1-20261023 | 2026-10-23-D1-tier1-owner-mean-median | d1-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 2 | sprint-tier2-D1-20261023 | 2026-10-23-D1-tier2-owner-mean-median | d1-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 3 | sprint-tier3-D1-20261023 | 2026-10-23-D1-tier3-owner-mean-median | d1-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 4 | sprint-tier4-D1-20261023 | 2026-10-23-D1-tier4-owner-mean-median | d1-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Chia cho 6–9 (D2)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 1 | sprint-tier1-D2-20261023 | 2026-10-23-D2-tier1-owner-mean-median | d2-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 2 | sprint-tier2-D2-20261023 | 2026-10-23-D2-tier2-owner-mean-median | d2-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### 10% và 50% (P1)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 1 | sprint-tier1-P1-20261023 | 2026-10-23-P1-tier1-owner-mean-median | p1-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 2 | sprint-tier2-P1-20261023 | 2026-10-23-P1-tier2-owner-mean-median | p1-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Phần trăm (P2)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 4 | sprint-tier4-P2 | 2026-10-21-owner-mean-median | p2-8-3-3-2-20261023-v1 | 8a832f3c1c35e82837e8e0694e249710c89bd4f534966162f8d9be50a12321a9 |
| 5 | sprint-tier5-P2-20261023 | 2026-10-23-P2-tier5-owner-mean-median | p2-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Phân số của một số (P3)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 5 | sprint-tier5-P3-20261023 | 2026-10-23-P3-tier5-owner-mean-median | p3-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Bình phương 3–12 (S1)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 1 | sprint-tier1-S1-20261023 | 2026-10-23-S1-tier1-owner-mean-median | s1-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Nhân trước, cộng trừ sau (X2)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 3 | sprint-tier3-X2-20261023 | 2026-10-23-X2-tier3-owner-mean-median | x2-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 4 | sprint-tier4-X2-20261023 | 2026-10-23-X2-tier4-owner-mean-median | x2-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 5 | sprint-tier5-X2-20261023 | 2026-10-23-X2-tier5-owner-mean-median | x2-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Tìm số thiếu với hai chữ số (X3)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 2 | sprint-tier2-X3-20261023 | 2026-10-23-X3-tier2-owner-mean-median | x3-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 3 | sprint-tier3-X3-20261023 | 2026-10-23-X3-tier3-owner-mean-median | x3-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 4 | sprint-tier4-X3-20261023 | 2026-10-23-X3-tier4-owner-mean-median | x3-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |
| 5 | sprint-tier5-X3-20261023 | 2026-10-23-X3-tier5-owner-mean-median | x3-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

### Biểu thức có ngoặc (X5)

| Bậc | ID | Version | Blueprint | Source SHA-256 |
| --- | --- | --- | --- | --- |
| 5 | sprint-tier5-X5-20261023 | 2026-10-23-X5-tier5-owner-mean-median | x5-8-20261023-v1 | 4326d8a310a36e4dad00477521f642f0a02bf4200a4733cb04cc6ce50733ad89 |

## Giới hạn của benchmark

Mốc3,34/3,67 của P2/C8 bậc4 lấy từ snapshot lịch sử21/10; các scope mới nguồn23/10 có mốc riêng. Không chép T của hai dạng mẫu sang dạng khác. Mốc trong game chuyển sang mix luyện hiện là tham khảo; chưa có bằng chứng đo hiệu quả học hoặc độ chính xác toàn dân số.

Phương pháp/điều kiện mẫu: [TRAINING_SPEED_CONFIG](code/docs/TRAINING_SPEED_CONFIG.md.html), [calibrate.py](code/scripts/training/calibrate.py.html), [calibration_math.py](code/scripts/training/calibration_math.py.html). FileJSON nguyên: [catalog](source/src/training/catalog.json), [benchmarks-calibrated](source/scripts/training/benchmarks-calibrated.json), [benchmarks](source/scripts/training/benchmarks.json).
