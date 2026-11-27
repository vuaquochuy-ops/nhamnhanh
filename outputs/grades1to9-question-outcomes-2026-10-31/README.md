# Nhóm Lớp 1–9 làm đúng/sai những dạng nào ở ván đầu?

Snapshot **31/10/2026 22:42:41 VN**; event nhận cuối **31/10/2026 22:42:33 VN**.

Mẫu **1292 thiết bị** có danh hiệu từ Lớp 1 đến Lớp 9 ở ván game đầu được ghi nhận: 882 Nước Rút và 410 Cháy Não. Nhóm gồm các chỉ số từ0 đến dưới23 theo rank.ts; gộp tất cả thiết bị, không lấy trung bình tỷ lệ của9lớp. Mỗi thiết bị lấy first start xuyên5mode, không lấy ván hoàn thành sau thay cho ván đầu.

Trong toàn snapshot, 7479 thiết bị có start, loại 4 có start sớm hơn trong legacy; 2335 ván đầu tính được danh hiệu, trong đó 1292 Lớp1–9. Mẫu này không bao phủ mọi người mới.

## Kết quả dễ diễn giải

- Phần lớn làm đúng ngay các dạng cộng đơn giản, bảng nhân2–5, cộng có nhớ và nhân không nhớ. Nhân11 là điểm vấp rõ trong các dạng có nhiều quan sát.
- Nhân11: 366 thiết bị có outcome; lần gặp đầu 133 đúng (36,3%), 202 sai (55,2%), 31 bỏ (8,5%).
- Trong cả phần ván đã ghi, 223/366 chưa có lượt nhân11 đúng (60,9%). Đây là chưa ghi nhận làm đúng trong ván, không chứng minh không biết làm lâu dài.
- Có 24/1292 ván chỉ có outcome đúng và vẫn nằm trong nhóm Lớp1–9. Danh hiệu không quyết định người đó làm sai dạng nào.

## Cách đọc

- Mẫu số mỗi dòng: số thiết bị trong nhóm Lớp1–9 có ít nhất một outcome của dạng. Câu chưa gặp không tính là sai/không biết.
- Đúng đầu, sai đầu, bỏ/hết giờ đầu lấy outcome n nhỏ nhất của dạng trên mỗi thiết bị. Ba cột cộng100% trước làm tròn.
- Chưa đúng lần nào: không có outcome correct của dạng trong cả ván. Từng sai: có ≥1wrong, có thể sau đó vẫn đúng. Hai khái niệm khác nhau.
- Thời gian là trung vị ms của outcome đầu tiên ở các thiết bị làm đúng ngay; một phiếu mỗi thiết bị/dạng. Chỉ nhận giá trị hữu hạn >0, không tự đặt cutoff. Bao gồm đọc, nhập và có thể gián đoạn/background; không phải thời gian tư duy thuần hoặc chuẩn đạt của bài luyện.
- Ví dụ biểu thức dưới đây chỉ minh họa loại câu hợp lệ theo bộ sinh. Telemetry lưu mã dạng, không lưu biểu thức/đáp án gõ, nên không xác định được người chơi cụ thể đã sai chính phép tính16×11 hay86×11.

## Toàn nhóm Lớp1–9

1292 thiết bị. Các dòng có mẫu rất nhỏ (đặc biệt M4a/C5b) chỉ mô tả số đã thấy, không dùng xếp khả năng chung.

| Mã / dạng | Ví dụ minh họa | Thiết bị gặp | Đúng đầu | Sai đầu | Bỏ/hết giờ đầu | Chưa đúng lần nào | Trung vị nếu đúng đầu |
|---|---|---:|---:|---:|---:|---:|---:|
| C1 · 1 chữ số + 1 chữ số | 7 + 5 | 1292 | 91,2% | 8,8% | 0,0% | 0,0% | 1,4s |
| M1 · Bảng nhân 2–5 | 5 × 4 | 1292 | 92,6% | 6,7% | 0,6% | 0,0% | 1,4s |
| M2 · Bảng nhân 6–9 | 8 × 7 | 1277 | 77,8% | 22,0% | 0,2% | 2,5% | 1,9s |
| C3 · 2 chữ số + 1 chữ số, có nhớ | 46 + 8 | 1192 | 86,0% | 13,8% | 0,3% | 3,5% | 2,4s |
| C2 · 2 chữ số + 1 chữ số, không nhớ | 14 + 4 | 877 | 91,2% | 8,7% | 0,1% | 4,9% | 2,0s |
| D1 · Chia hết cho 2–5 | 36 ÷ 4 | 855 | 83,9% | 15,9% | 0,2% | 8,9% | 1,4s |
| C4 · 2 chữ số − 1 chữ số, có mượn | 42 − 7 | 759 | 69,7% | 29,6% | 0,7% | 20,9% | 3,0s |
| P1 · 10%, 50% của số tròn | 10% của 470 | 755 | 71,9% | 24,0% | 4,1% | 21,7% | 3,0s |
| D2 · Chia hết bảng 6–9 | 56 ÷ 7 | 734 | 76,0% | 23,7% | 0,3% | 16,2% | 1,9s |
| C5 · 2 chữ số + 2 chữ số, không nhớ | 55 + 21 | 730 | 82,2% | 17,8% | 0,0% | 11,2% | 3,1s |
| M3 · 2 chữ số × 1 chữ số, không nhớ | 34 × 2 | 721 | 89,3% | 10,4% | 0,3% | 8,2% | 2,4s |
| S1 · n², n từ 3 đến 12 | 9² | 410 | 75,6% | 23,7% | 0,7% | 17,8% | 1,9s |
| M4 · ×11 (hai chữ số) | 16 × 11 | 366 | 36,3% | 55,2% | 8,5% | 60,9% | 9,6s |
| C5a · 2 chữ số − 2 chữ số, không mượn | 39 − 16 | 282 | 89,7% | 10,3% | 0,0% | 9,2% | 3,2s |
| S2 · √ số chính phương ≤ 144 | √121 | 277 | 81,9% | 16,2% | 1,8% | 17,0% | 1,8s |
| M4a · 2 chữ số nhỏ × 3 hoặc 4, có nhớ | 13 × 4 | 32 | 68,8% | 31,2% | 0,0% | 31,2% | 4,5s |
| C5b · 2 chữ số nhỏ + 2 chữ số, có nhớ | 26 + 28 | 28 | 89,3% | 10,7% | 0,0% | 10,7% | 3,2s |

## Riêng Nước Rút

882 thiết bị. Các dòng có mẫu rất nhỏ (đặc biệt M4a/C5b) chỉ mô tả số đã thấy, không dùng xếp khả năng chung.

| Mã / dạng | Ví dụ minh họa | Thiết bị gặp | Đúng đầu | Sai đầu | Bỏ/hết giờ đầu | Chưa đúng lần nào | Trung vị nếu đúng đầu |
|---|---|---:|---:|---:|---:|---:|---:|
| C1 · 1 chữ số + 1 chữ số | 7 + 5 | 882 | 92,5% | 7,5% | 0,0% | 0,0% | 1,4s |
| M1 · Bảng nhân 2–5 | 5 × 4 | 882 | 93,0% | 6,5% | 0,6% | 0,0% | 1,4s |
| M2 · Bảng nhân 6–9 | 8 × 7 | 874 | 77,8% | 22,0% | 0,2% | 2,3% | 1,9s |
| C3 · 2 chữ số + 1 chữ số, có nhớ | 46 + 8 | 821 | 85,5% | 14,1% | 0,4% | 3,3% | 2,4s |
| C2 · 2 chữ số + 1 chữ số, không nhớ | 14 + 4 | 612 | 90,7% | 9,3% | 0,0% | 5,4% | 1,9s |
| D1 · Chia hết cho 2–5 | 36 ÷ 4 | 583 | 82,8% | 16,8% | 0,3% | 9,4% | 1,4s |
| C4 · 2 chữ số − 1 chữ số, có mượn | 42 − 7 | 535 | 72,0% | 27,3% | 0,7% | 18,9% | 3,0s |
| P1 · 10%, 50% của số tròn | 10% của 470 | 534 | 72,5% | 23,0% | 4,5% | 20,6% | 3,0s |
| D2 · Chia hết bảng 6–9 | 56 ÷ 7 | 525 | 75,4% | 24,6% | 0,0% | 16,4% | 1,8s |
| C5 · 2 chữ số + 2 chữ số, không nhớ | 55 + 21 | 516 | 81,4% | 18,6% | 0,0% | 11,4% | 3,1s |
| M3 · 2 chữ số × 1 chữ số, không nhớ | 34 × 2 | 503 | 90,3% | 9,3% | 0,4% | 7,0% | 2,5s |
| S1 · n², n từ 3 đến 12 | 9² | 282 | 79,8% | 20,2% | 0,0% | 13,5% | 1,9s |
| M4 · ×11 (hai chữ số) | 16 × 11 | 273 | 36,6% | 54,2% | 9,2% | 59,7% | 15,2s |
| C5a · 2 chữ số − 2 chữ số, không mượn | 39 − 16 | 209 | 89,5% | 10,5% | 0,0% | 9,1% | 3,3s |
| S2 · √ số chính phương ≤ 144 | √121 | 207 | 82,6% | 15,5% | 1,9% | 15,9% | 1,8s |
| M4a · 2 chữ số nhỏ × 3 hoặc 4, có nhớ | 13 × 4 | 28 | 78,6% | 21,4% | 0,0% | 21,4% | 4,5s |
| C5b · 2 chữ số nhỏ + 2 chữ số, có nhớ | 26 + 28 | 27 | 92,6% | 7,4% | 0,0% | 7,4% | 3,2s |

## Riêng Cháy Não

410 thiết bị. Các dòng có mẫu rất nhỏ (đặc biệt M4a/C5b) chỉ mô tả số đã thấy, không dùng xếp khả năng chung.

| Mã / dạng | Ví dụ minh họa | Thiết bị gặp | Đúng đầu | Sai đầu | Bỏ/hết giờ đầu | Chưa đúng lần nào | Trung vị nếu đúng đầu |
|---|---|---:|---:|---:|---:|---:|---:|
| C1 · 1 chữ số + 1 chữ số | 7 + 5 | 410 | 88,3% | 11,7% | 0,0% | 0,0% | 1,4s |
| M1 · Bảng nhân 2–5 | 5 × 4 | 410 | 92,0% | 7,3% | 0,7% | 0,0% | 1,3s |
| M2 · Bảng nhân 6–9 | 8 × 7 | 403 | 77,9% | 22,1% | 0,0% | 3,0% | 1,9s |
| C3 · 2 chữ số + 1 chữ số, có nhớ | 46 + 8 | 371 | 87,1% | 12,9% | 0,0% | 4,0% | 2,4s |
| D1 · Chia hết cho 2–5 | 36 ÷ 4 | 272 | 86,0% | 14,0% | 0,0% | 7,7% | 1,5s |
| C2 · 2 chữ số + 1 chữ số, không nhớ | 14 + 4 | 265 | 92,5% | 7,2% | 0,4% | 3,8% | 2,0s |
| C4 · 2 chữ số − 1 chữ số, có mượn | 42 − 7 | 224 | 64,3% | 35,3% | 0,4% | 25,9% | 3,1s |
| P1 · 10%, 50% của số tròn | 10% của 470 | 221 | 70,6% | 26,2% | 3,2% | 24,4% | 3,2s |
| M3 · 2 chữ số × 1 chữ số, không nhớ | 34 × 2 | 218 | 87,2% | 12,8% | 0,0% | 11,0% | 2,3s |
| C5 · 2 chữ số + 2 chữ số, không nhớ | 55 + 21 | 214 | 84,1% | 15,9% | 0,0% | 10,7% | 3,1s |
| D2 · Chia hết bảng 6–9 | 56 ÷ 7 | 209 | 77,5% | 21,5% | 1,0% | 15,8% | 1,9s |
| S1 · n², n từ 3 đến 12 | 9² | 128 | 66,4% | 31,2% | 2,3% | 27,3% | 2,1s |
| M4 · ×11 (hai chữ số) | 16 × 11 | 93 | 35,5% | 58,1% | 6,5% | 64,5% | 5,5s |
| C5a · 2 chữ số − 2 chữ số, không mượn | 39 − 16 | 73 | 90,4% | 9,6% | 0,0% | 9,6% | 3,2s |
| S2 · √ số chính phương ≤ 144 | √121 | 70 | 80,0% | 18,6% | 1,4% | 20,0% | 1,7s |
| M4a · 2 chữ số nhỏ × 3 hoặc 4, có nhớ | 13 × 4 | 4 | 0,0% | 100,0% | 0,0% | 100,0% | — |
| C5b · 2 chữ số nhỏ + 2 chữ số, có nhớ | 26 + 28 | 1 | 0,0% | 100,0% | 0,0% | 100,0% | — |

## Dạng chưa có quan sát trong nhóm Lớp1–9

C6, C7, C8, C9, C9a, C10, C11, C12, C13, C14, M5, M6, M7, M8, M9, M10, M11, M12, D3, D4, D4a, D5, D6, D7, P2, P3, P4, P5, P6, P7, S3, S4, S5, S6, S7, S8, S9, X1, X2, X3, X4, X5, X5a, X6, X7, X8, X9, T1.

Không có outcome không có nghĩa cả nhóm không làm được dạng đó.

## Thành phần nhóm theo danh hiệu

| Danh hiệu | Thiết bị |
|---|---:|
| Học sinh lớp 1 | 9 |
| Học sinh lớp 2 | 39 |
| Học sinh lớp 3 | 70 |
| Học sinh lớp 4 | 111 |
| Học sinh lớp 5 | 144 |
| Học sinh lớp 6 | 211 |
| Học sinh lớp 7 | 206 |
| Học sinh lớp 8 | 247 |
| Học sinh lớp 9 | 255 |

## Kiểm tra và provenance

- Kéo mới qua skill nham-nhanh-data và kết nối chỉ đọc; SQLite mode=ro ở `/private/tmp/nham-grades1to9-outcomes-20261031.sqlite`. Output chung chỉ aggregate, không visitor/user_id/free text/raw log.
- Nguồn danh hiệu và tên dạng ở backend sạch `c2e6ebf4273cfef3f49f4a42f46fa9f9abe37c9c`; rank.ts đã đối chiếu byte-for-byte với production25de3eb và giống nhau. Tái dùng cohort/rank reconstruction `outputs/first-game-titles-2026-10-31/analyze.py`, SHA256 `c0ec09b4a43375ca250e93ae5a4841fe611711bdc559537f8ac5532eee9dbf5e`; không ghi đè báo cáo snapshot trước.
- research_flags hiện có 0 dòng. Loại 0 first play đã xác minh bằng marker QA riêng (trong nhóm1–9: 0); không chứng minh mọi record là người chơi thật. Thiết bị≠người; các mode có nhịp/cơ cấu đề khác nhau nên giữ bảng tách.
- Cohort là ván đầu đủ first_input/finish/log liên tục/counter khớp/duration chính xác và gán được title. Không suy dữ liệu thiếu thành0. Quan hệ đúng/sai theo nhóm danh hiệu mang tính mô tả; chính accuracy và độ khó đã tham gia công thức danh hiệu.
- all 15 title rows and cohort/status partitions sum PASS; question sequence and finish counters agree for classified plays PASS; independent SQL earliest start membership PASS; SQL first outcome and ever-correct every grades1to9 skill PASS; actual rank.ts on 1292 reconstructed first-play cases PASS.
- Tái tính từ root hub: `python3 outputs/grades1to9-question-outcomes-2026-10-31/analyze.py --db /private/tmp/nham-grades1to9-outcomes-20261031.sqlite`, rồi `node outputs/grades1to9-question-outcomes-2026-10-31/check-rank.cjs`, rồi `python3 outputs/grades1to9-question-outcomes-2026-10-31/render.py`.
- Không sửa rule/game/state, không commit/push/deploy. Hai snapshot tạm cũ của chính chat (16:13/21:28) được nén gzip, xác minh SHA256 rồi mới bỏ bản chưa nén để đủ chỗ kéo mới; không sửa báo cáo cũ hoặc dữ liệu server.
