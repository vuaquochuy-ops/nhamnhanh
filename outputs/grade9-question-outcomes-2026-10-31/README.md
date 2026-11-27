# Nhóm Lớp 9 làm đúng/sai những dạng nào ở ván đầu?

Snapshot **31/10/2026 22:31:07 VN**; event nhận cuối **31/10/2026 22:31:06 VN**.

Mẫu **255 thiết bị** nhận danh hiệu Lớp 9 ở ván game đầu được ghi nhận: 171 Nước Rút và 84 Cháy Não. Lớp 9 = chỉ số từ20 đến dưới23 theo rank.ts. Mỗi thiết bị lấy first start xuyên5mode, không lấy ván hoàn thành sau thay cho ván đầu.

Trong toàn snapshot, 7479 thiết bị có start, loại 4 có start sớm hơn trong legacy; 2335 ván đầu tính được danh hiệu, trong đó 255 Lớp9. Mẫu này không bao phủ mọi người mới.

## Kết quả dễ diễn giải

- Phần lớn làm đúng ngay các dạng cộng đơn giản, bảng nhân2–5, cộng có nhớ và nhân không nhớ. Nhân11 là điểm vấp rõ trong các dạng có nhiều quan sát.
- Nhân11: 129 thiết bị có outcome; lần gặp đầu 50 đúng (38,8%), 66 sai (51,2%), 13 bỏ (10,1%).
- Trong cả phần ván đã ghi, 72/129 chưa có lượt nhân11 đúng (55,8%). Đây là chưa ghi nhận làm đúng trong ván, không chứng minh không biết làm lâu dài.
- Có 6/255 ván chỉ có outcome đúng mà vẫn nhận Lớp9. Danh hiệu không quyết định người đó làm sai dạng nào.

## Cách đọc

- Mẫu số mỗi dòng: số thiết bị trong nhóm Lớp9 có ít nhất một outcome của dạng. Câu chưa gặp không tính là sai/không biết.
- Đúng đầu, sai đầu, bỏ/hết giờ đầu lấy outcome n nhỏ nhất của dạng trên mỗi thiết bị. Ba cột cộng100% trước làm tròn.
- Chưa đúng lần nào: không có outcome correct của dạng trong cả ván. Từng sai: có ≥1wrong, có thể sau đó vẫn đúng. Hai khái niệm khác nhau.
- Thời gian là trung vị ms của outcome đầu tiên ở các thiết bị làm đúng ngay; một phiếu mỗi thiết bị/dạng. Chỉ nhận giá trị hữu hạn >0, không tự đặt cutoff. Bao gồm đọc, nhập và có thể gián đoạn/background; không phải thời gian tư duy thuần hoặc chuẩn đạt của bài luyện.
- Ví dụ biểu thức dưới đây chỉ minh họa loại câu hợp lệ theo bộ sinh. Telemetry lưu mã dạng, không lưu biểu thức/đáp án gõ, nên không xác định được người chơi cụ thể đã sai chính phép tính16×11 hay86×11.

## Toàn nhóm Lớp9

255 thiết bị. Các dòng có mẫu rất nhỏ (đặc biệt M4a/C5b) chỉ mô tả số đã thấy, không dùng xếp khả năng chung.

| Mã / dạng | Ví dụ minh họa | Thiết bị gặp | Đúng đầu | Sai đầu | Bỏ/hết giờ đầu | Chưa đúng lần nào | Trung vị nếu đúng đầu |
|---|---|---:|---:|---:|---:|---:|---:|
| C1 · 1 chữ số + 1 chữ số | 7 + 5 | 255 | 95,7% | 4,3% | 0,0% | 0,0% | 1,3s |
| M1 · Bảng nhân 2–5 | 5 × 4 | 255 | 96,5% | 3,5% | 0,0% | 0,0% | 1,3s |
| M2 · Bảng nhân 6–9 | 8 × 7 | 255 | 85,5% | 14,5% | 0,0% | 0,0% | 1,7s |
| C3 · 2 chữ số + 1 chữ số, có nhớ | 46 + 8 | 254 | 94,1% | 5,9% | 0,0% | 0,4% | 2,2s |
| C5 · 2 chữ số + 2 chữ số, không nhớ | 55 + 21 | 231 | 88,7% | 11,3% | 0,0% | 3,5% | 2,9s |
| M3 · 2 chữ số × 1 chữ số, không nhớ | 34 × 2 | 226 | 93,8% | 6,2% | 0,0% | 3,1% | 2,1s |
| C4 · 2 chữ số − 1 chữ số, có mượn | 42 − 7 | 177 | 80,8% | 19,2% | 0,0% | 6,8% | 2,9s |
| D2 · Chia hết bảng 6–9 | 56 ÷ 7 | 168 | 88,7% | 10,7% | 0,6% | 3,6% | 1,6s |
| P1 · 10%, 50% của số tròn | 10% của 470 | 155 | 86,5% | 11,6% | 1,9% | 7,1% | 2,8s |
| D1 · Chia hết cho 2–5 | 36 ÷ 4 | 151 | 90,7% | 9,3% | 0,0% | 7,3% | 1,3s |
| C2 · 2 chữ số + 1 chữ số, không nhớ | 14 + 4 | 149 | 94,0% | 6,0% | 0,0% | 4,0% | 1,8s |
| M4 · ×11 (hai chữ số) | 16 × 11 | 129 | 38,8% | 51,2% | 10,1% | 55,8% | 6,6s |
| C5a · 2 chữ số − 2 chữ số, không mượn | 39 − 16 | 114 | 90,4% | 9,6% | 0,0% | 7,0% | 3,1s |
| S2 · √ số chính phương ≤ 144 | √121 | 112 | 84,8% | 13,4% | 1,8% | 15,2% | 1,7s |
| S1 · n², n từ 3 đến 12 | 9² | 39 | 94,9% | 5,1% | 0,0% | 5,1% | 1,9s |
| M4a · 2 chữ số nhỏ × 3 hoặc 4, có nhớ | 13 × 4 | 10 | 40,0% | 60,0% | 0,0% | 60,0% | 4,2s |
| C5b · 2 chữ số nhỏ + 2 chữ số, có nhớ | 26 + 28 | 6 | 66,7% | 33,3% | 0,0% | 33,3% | 3,1s |

## Riêng Nước Rút

171 thiết bị. Các dòng có mẫu rất nhỏ (đặc biệt M4a/C5b) chỉ mô tả số đã thấy, không dùng xếp khả năng chung.

| Mã / dạng | Ví dụ minh họa | Thiết bị gặp | Đúng đầu | Sai đầu | Bỏ/hết giờ đầu | Chưa đúng lần nào | Trung vị nếu đúng đầu |
|---|---|---:|---:|---:|---:|---:|---:|
| C1 · 1 chữ số + 1 chữ số | 7 + 5 | 171 | 96,5% | 3,5% | 0,0% | 0,0% | 1,3s |
| M1 · Bảng nhân 2–5 | 5 × 4 | 171 | 97,1% | 2,9% | 0,0% | 0,0% | 1,3s |
| M2 · Bảng nhân 6–9 | 8 × 7 | 171 | 84,2% | 15,8% | 0,0% | 0,0% | 1,7s |
| C3 · 2 chữ số + 1 chữ số, có nhớ | 46 + 8 | 170 | 94,1% | 5,9% | 0,0% | 0,0% | 2,3s |
| C5 · 2 chữ số + 2 chữ số, không nhớ | 55 + 21 | 158 | 88,6% | 11,4% | 0,0% | 3,2% | 2,8s |
| M3 · 2 chữ số × 1 chữ số, không nhớ | 34 × 2 | 152 | 94,1% | 5,9% | 0,0% | 2,0% | 2,2s |
| C4 · 2 chữ số − 1 chữ số, có mượn | 42 − 7 | 121 | 84,3% | 15,7% | 0,0% | 5,0% | 2,8s |
| D2 · Chia hết bảng 6–9 | 56 ÷ 7 | 111 | 91,9% | 8,1% | 0,0% | 2,7% | 1,6s |
| P1 · 10%, 50% của số tròn | 10% của 470 | 108 | 88,0% | 9,3% | 2,8% | 4,6% | 2,8s |
| D1 · Chia hết cho 2–5 | 36 ÷ 4 | 105 | 90,5% | 9,5% | 0,0% | 6,7% | 1,4s |
| C2 · 2 chữ số + 1 chữ số, không nhớ | 14 + 4 | 96 | 94,8% | 5,2% | 0,0% | 3,1% | 1,9s |
| M4 · ×11 (hai chữ số) | 16 × 11 | 91 | 35,2% | 54,9% | 9,9% | 57,1% | 9,0s |
| C5a · 2 chữ số − 2 chữ số, không mượn | 39 − 16 | 81 | 88,9% | 11,1% | 0,0% | 7,4% | 3,1s |
| S2 · √ số chính phương ≤ 144 | √121 | 79 | 83,5% | 13,9% | 2,5% | 16,5% | 1,7s |
| S1 · n², n từ 3 đến 12 | 9² | 24 | 91,7% | 8,3% | 0,0% | 8,3% | 1,8s |
| M4a · 2 chữ số nhỏ × 3 hoặc 4, có nhớ | 13 × 4 | 6 | 66,7% | 33,3% | 0,0% | 33,3% | 4,2s |
| C5b · 2 chữ số nhỏ + 2 chữ số, có nhớ | 26 + 28 | 5 | 80,0% | 20,0% | 0,0% | 20,0% | 3,1s |

## Riêng Cháy Não

84 thiết bị. Các dòng có mẫu rất nhỏ (đặc biệt M4a/C5b) chỉ mô tả số đã thấy, không dùng xếp khả năng chung.

| Mã / dạng | Ví dụ minh họa | Thiết bị gặp | Đúng đầu | Sai đầu | Bỏ/hết giờ đầu | Chưa đúng lần nào | Trung vị nếu đúng đầu |
|---|---|---:|---:|---:|---:|---:|---:|
| C1 · 1 chữ số + 1 chữ số | 7 + 5 | 84 | 94,0% | 6,0% | 0,0% | 0,0% | 1,2s |
| C3 · 2 chữ số + 1 chữ số, có nhớ | 46 + 8 | 84 | 94,0% | 6,0% | 0,0% | 1,2% | 2,1s |
| M1 · Bảng nhân 2–5 | 5 × 4 | 84 | 95,2% | 4,8% | 0,0% | 0,0% | 1,2s |
| M2 · Bảng nhân 6–9 | 8 × 7 | 84 | 88,1% | 11,9% | 0,0% | 0,0% | 1,6s |
| M3 · 2 chữ số × 1 chữ số, không nhớ | 34 × 2 | 74 | 93,2% | 6,8% | 0,0% | 5,4% | 2,1s |
| C5 · 2 chữ số + 2 chữ số, không nhớ | 55 + 21 | 73 | 89,0% | 11,0% | 0,0% | 4,1% | 3,1s |
| D2 · Chia hết bảng 6–9 | 56 ÷ 7 | 57 | 82,5% | 15,8% | 1,8% | 5,3% | 1,6s |
| C4 · 2 chữ số − 1 chữ số, có mượn | 42 − 7 | 56 | 73,2% | 26,8% | 0,0% | 10,7% | 2,9s |
| C2 · 2 chữ số + 1 chữ số, không nhớ | 14 + 4 | 53 | 92,5% | 7,5% | 0,0% | 5,7% | 1,8s |
| P1 · 10%, 50% của số tròn | 10% của 470 | 47 | 83,0% | 17,0% | 0,0% | 12,8% | 2,7s |
| D1 · Chia hết cho 2–5 | 36 ÷ 4 | 46 | 91,3% | 8,7% | 0,0% | 8,7% | 1,2s |
| M4 · ×11 (hai chữ số) | 16 × 11 | 38 | 47,4% | 42,1% | 10,5% | 52,6% | 5,2s |
| C5a · 2 chữ số − 2 chữ số, không mượn | 39 − 16 | 33 | 93,9% | 6,1% | 0,0% | 6,1% | 3,2s |
| S2 · √ số chính phương ≤ 144 | √121 | 33 | 87,9% | 12,1% | 0,0% | 12,1% | 1,7s |
| S1 · n², n từ 3 đến 12 | 9² | 15 | 100,0% | 0,0% | 0,0% | 0,0% | 1,9s |
| M4a · 2 chữ số nhỏ × 3 hoặc 4, có nhớ | 13 × 4 | 4 | 0,0% | 100,0% | 0,0% | 100,0% | — |
| C5b · 2 chữ số nhỏ + 2 chữ số, có nhớ | 26 + 28 | 1 | 0,0% | 100,0% | 0,0% | 100,0% | — |

## Dạng chưa có quan sát trong nhóm Lớp9

C6, C7, C8, C9, C9a, C10, C11, C12, C13, C14, M5, M6, M7, M8, M9, M10, M11, M12, D3, D4, D4a, D5, D6, D7, P2, P3, P4, P5, P6, P7, S3, S4, S5, S6, S7, S8, S9, X1, X2, X3, X4, X5, X5a, X6, X7, X8, X9, T1.

Không có outcome không có nghĩa cả nhóm không làm được dạng đó.

## Kiểm tra và provenance

- Kéo mới qua skill nham-nhanh-data và kết nối chỉ đọc; SQLite mode=ro ở `/private/tmp/nham-grade9-outcomes-20261031.sqlite`. Output chung chỉ aggregate, không visitor/user_id/free text/raw log.
- Nguồn danh hiệu và tên dạng ở backend sạch `c2e6ebf4273cfef3f49f4a42f46fa9f9abe37c9c`. Tái dùng cohort/rank reconstruction `outputs/first-game-titles-2026-10-31/analyze.py`, SHA256 `c0ec09b4a43375ca250e93ae5a4841fe611711bdc559537f8ac5532eee9dbf5e`; không ghi đè báo cáo snapshot trước.
- research_flags hiện có 0 dòng, không loại thêm test; không chứng minh mọi record là người chơi thật. Thiết bị≠người; các mode có nhịp/cơ cấu đề khác nhau nên giữ bảng tách.
- Cohort là ván đầu đủ first_input/finish/log liên tục/counter khớp/duration chính xác và gán được title. Không suy dữ liệu thiếu thành0. Quan hệ đúng/sai theo nhóm danh hiệu mang tính mô tả; chính accuracy và độ khó đã tham gia công thức danh hiệu.
- all 15 title rows and cohort/status partitions sum PASS; question sequence and finish counters agree for classified plays PASS; independent SQL earliest start membership PASS; SQL first outcome and ever-correct every grade9 skill PASS; actual rank.ts on 255 reconstructed first-play cases PASS.
- Tái tính từ root hub: `python3 outputs/grade9-question-outcomes-2026-10-31/analyze.py --db /private/tmp/nham-grade9-outcomes-20261031.sqlite`, rồi `node outputs/grade9-question-outcomes-2026-10-31/check-rank.cjs`, rồi `python3 outputs/grade9-question-outcomes-2026-10-31/render.py`.
- Không sửa rule/game/state, không commit/push/deploy.
