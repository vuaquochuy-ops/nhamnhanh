# Đúng/sai theo dạng trong ván đầu — snapshot mới 31/10/2026

Snapshot: **31/10/2026 16:13:09 VN**; event server nhận mới nhất: **31/10/2026 16:13:08 VN**.

Mẫu chính: **4.976 thiết bị/trình duyệt, mỗi thiết bị một ván đầu**, 100.548 lượt xử lý. Ván đầu bắt đầu từ 14/10/2026 16:45:17 VN đến 31/10/2026 15:44:09 VN.

Có dữ liệu cho **34/65 mã dạng**; 31 dạng chưa có outcome trong ván đầu của mẫu. Không thay dữ liệu thiếu bằng 0% sai.

## Kết quả chính

- **Nhân 11 (M4): 38,1% sai ngay lần gặp đầu** (743/1.950); 51,7% từng sai trong ván (1.009/1.950). Cao nhất theo cả hai tỷ lệ trong các dạng có ≥100 thiết bị quan sát.
- Nếu tính sai/bỏ/hết giờ ngay lần gặp đầu M4: 865/1.950 = 44,4%. Nếu tính từng có một trong ba outcome trong ván: 1.148/1.950 = 58,9%.
- 754/1.950 thiết bị chưa có lượt M4 đúng nào trong phần ván đầu ghi nhận (38,7%); có thể gồm bỏ/hết giờ hoặc dừng ván, không chứng minh không biết làm.
- Câu có thể dùng: “Trong số người chơi có dữ liệu gặp nhân 11 ở ván đầu, khoảng 52% từng trả lời sai dạng này.” Đơn vị quan sát thực tế là thiết bị/trình duyệt, chưa xác thực người duy nhất. Không có cơ sở cho mức 95%.

## Cách đọc

- Mẫu số của mỗi dòng là số thiết bị có ít nhất một outcome của dạng đó trong ván đầu. Không chia cho toàn bộ thiết bị chơi game.
- “Đúng đầu / Sai đầu / Bỏ-hết giờ đầu”: outcome đầu tiên của dạng, theo thứ tự `n`. Ba cột cộng 100% trước làm tròn; mỗi thiết bị có một phiếu mỗi dạng.
- “Từng sai trong ván”: có ít nhất một `wrong` ở dạng đó, dù sau đó làm đúng. Số cơ hội gặp lại dạng khác nhau nên không so cột này như bài thi có cùng số câu.
- Outcome là lượt xử lý: sai rồi sửa đúng cùng câu vẫn là hai lượt. Không phải tỷ lệ biểu thức riêng biệt bị làm sai.
- Ngưỡng 100 chỉ chia bảng cho dễ đọc, không phải ngưỡng nghiệm thu hoặc bảo đảm đại diện. Các chế độ có áp lực và phân phối câu khác nhau.

## Dạng có từ 100 thiết bị — xếp theo sai lần gặp đầu

| Mã | Dạng | Thiết bị gặp | Đúng đầu | Sai đầu | Bỏ/hết giờ đầu | Từng sai trong ván |
|---|---|---:|---:|---:|---:|---:|
| M4 | ×11 (hai chữ số) | 1.950 | 55,6% | 38,1% | 6,3% | 51,7% |
| S1 | n², n từ 3 đến 12 | 904 | 78,0% | 20,8% | 1,2% | 25,9% |
| C4 | 2 chữ số − 1 chữ số, có mượn | 2.249 | 78,6% | 20,7% | 0,7% | 28,1% |
| P1 | 10%, 50% của số tròn | 2.193 | 77,3% | 19,3% | 3,4% | 24,4% |
| D2 | Chia hết bảng 6–9 | 2.251 | 82,2% | 17,2% | 0,5% | 23,7% |
| M4a | 2 chữ số nhỏ × 3 hoặc 4, có nhớ | 511 | 83,0% | 16,4% | 0,6% | 34,4% |
| M2 | Bảng nhân 6–9 | 4.477 | 83,6% | 15,8% | 0,6% | 26,2% |
| D1 | Chia hết cho 2–5 | 2.776 | 87,4% | 12,1% | 0,5% | 16,5% |
| C5 | 2 chữ số + 2 chữ số, không nhớ | 2.959 | 88,5% | 11,4% | 0,1% | 27,9% |
| C3 | 2 chữ số + 1 chữ số, có nhớ | 4.084 | 88,9% | 11,0% | 0,2% | 31,4% |
| C5a | 2 chữ số − 2 chữ số, không mượn | 1.728 | 90,9% | 9,0% | 0,1% | 16,7% |
| C1 | 1 chữ số + 1 chữ số | 4.903 | 90,9% | 8,9% | 0,2% | 14,1% |
| S2 | √ số chính phương ≤ 144 | 1.699 | 90,5% | 8,7% | 0,8% | 12,6% |
| C2 | 2 chữ số + 1 chữ số, không nhớ | 2.830 | 91,7% | 8,1% | 0,2% | 10,5% |
| M3 | 2 chữ số × 1 chữ số, không nhớ | 2.941 | 92,1% | 7,7% | 0,2% | 23,4% |
| C5b | 2 chữ số nhỏ + 2 chữ số, có nhớ | 466 | 92,5% | 7,5% | 0,0% | 13,5% |
| M1 | Bảng nhân 2–5 | 4.884 | 92,7% | 6,8% | 0,5% | 12,9% |

## Dạng dưới 100 thiết bị — chỉ mô tả mẫu nhỏ

Không dùng thứ hạng của nhóm này để suy khả năng toàn bộ người chơi.

| Mã | Dạng | Thiết bị gặp | Đúng đầu | Sai đầu | Bỏ/hết giờ đầu | Từng sai trong ván |
|---|---|---:|---:|---:|---:|---:|
| C6 | 2 chữ số + 2 chữ số, có nhớ | 88 | 84,1% | 12,5% | 3,4% | 34,1% |
| P2 | 25%, 75%, 20% | 44 | 68,2% | 22,7% | 9,1% | 27,3% |
| X3 | Tìm ẩn cộng 2 chữ số | 40 | 77,5% | 17,5% | 5,0% | 17,5% |
| D3 | Số dư (2 chữ số ÷ 1 chữ số) | 33 | 90,9% | 3,0% | 6,1% | 6,1% |
| X2 | Thứ tự phép tính | 31 | 87,1% | 9,7% | 3,2% | 12,9% |
| M5 | ×25 hai chữ số / ×5 ba chữ số | 30 | 70,0% | 16,7% | 13,3% | 16,7% |
| D4 | 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số | 29 | 62,1% | 27,6% | 10,3% | 55,2% |
| C7 | 2 chữ số − 2 chữ số, có mượn | 15 | 100,0% | 0,0% | 0,0% | 46,7% |
| M6 | 2 chữ số × 1 chữ số, có nhớ | 8 | 100,0% | 0,0% | 0,0% | 12,5% |
| C8 | 3 chữ số + 2 chữ số, có nhớ | 6 | 83,3% | 16,7% | 0,0% | 50,0% |
| C9 | 3 chữ số − 2 chữ số, có mượn | 3 | 100,0% | 0,0% | 0,0% | 33,3% |
| X5 | Có ngoặc | 3 | 100,0% | 0,0% | 0,0% | 33,3% |
| P3 | Phân số của một số | 2 | 50,0% | 0,0% | 50,0% | 0,0% |
| D4a | 3 chữ số ÷ 1 chữ số, thương 31–79 | 1 | 100,0% | 0,0% | 0,0% | 100,0% |
| P4 | 5%, 15% | 1 | 100,0% | 0,0% | 0,0% | 0,0% |
| S3 | 2^k, k từ 7 đến 11 | 1 | 0,0% | 0,0% | 100,0% | 0,0% |
| X1 | Tìm ẩn cộng 1 chữ số | 1 | 100,0% | 0,0% | 0,0% | 0,0% |

## Dạng chưa có dữ liệu trong ván đầu

0 thiết bị có outcome không có nghĩa 0% sai hoặc mọi người đều làm được.

| Mã | Dạng | Thiết bị gặp | Đúng đầu | Sai đầu | Bỏ/hết giờ đầu | Từng sai trong ván |
|---|---|---:|---:|---:|---:|---:|
| C9a | 3 chữ số + 2 chữ số, nhớ hai hàng | 0 | — | — | — | — |
| C10 | 3 chữ số + 3 chữ số, có nhớ | 0 | — | — | — | — |
| C11 | 3 chữ số − 3 chữ số, có mượn | 0 | — | — | — | — |
| C12 | 4 chữ số + 3 chữ số, hoặc chuỗi 3 số | 0 | — | — | — | — |
| C13 | 4 chữ số + 4 chữ số, có nhớ | 0 | — | — | — | — |
| C14 | 4 chữ số − 4 chữ số, có mượn | 0 | — | — | — | — |
| M7 | 12–19 × 12–19 | 0 | — | — | — | — |
| M8 | Số gần 100 | 0 | — | — | — | — |
| M9 | 3 chữ số × 1 chữ số | 0 | — | — | — | — |
| M10 | 2 chữ số × 2 chữ số tổng quát | 0 | — | — | — | — |
| M11 | 2 chữ số lớn × 2 chữ số lớn | 0 | — | — | — | — |
| M12 | 3 chữ số × 2 chữ số | 0 | — | — | — | — |
| D5 | 3 chữ số ÷ 1 chữ số | 0 | — | — | — | — |
| D6 | 3 chữ số ÷ 2 chữ số | 0 | — | — | — | — |
| D7 | 4 chữ số ÷ 2 chữ số | 0 | — | — | — | — |
| P5 | x% tuỳ ý | 0 | — | — | — | — |
| P6 | Tăng/giảm x% | 0 | — | — | — | — |
| P7 | Tìm số gốc | 0 | — | — | — | — |
| S4 | n², n từ 13 đến 25 | 0 | — | — | — | — |
| S5 | n³, n từ 3 đến 10 | 0 | — | — | — | — |
| S6 | √ số chính phương ≤ 625 | 0 | — | — | — | — |
| S7 | n², n từ 26 đến 50 | 0 | — | — | — | — |
| S8 | √ số chính phương ≤ 2500 | 0 | — | — | — | — |
| S9 | n² (51–99) và √ 4 chữ số | 0 | — | — | — | — |
| X4 | Tìm ẩn nhân | 0 | — | — | — | — |
| X5a | Có ngoặc rồi cộng/trừ thêm | 0 | — | — | — | — |
| X6 | Ba phép tính | 0 | — | — | — | — |
| X7 | Hiệu hai bình phương | 0 | — | — | — | — |
| X8 | Hỗn hợp luỹ thừa/căn | 0 | — | — | — | — |
| X9 | Nhiều tầng | 0 | — | — | — | — |
| T1 | Chuỗi hai tầng | 0 | — | — | — | — |

## Nhân 11 theo chế độ của ván đầu

| Chế độ | Thiết bị | Đúng đầu | Sai đầu | Bỏ đầu | Hết giờ đầu |
|---|---:|---:|---:|---:|---:|
| Nước Rút | 1.199 | 53,5% | 40,2% | 6,3% | 0,0% |
| Cháy Não | 444 | 61,0% | 34,7% | 4,3% | 0,0% |
| Leo Tháp | 41 | 70,7% | 19,5% | 0,0% | 9,8% |
| 1v1 | 131 | 50,4% | 45,8% | 3,8% | 0,0% |
| Đua nhóm | 135 | 57,8% | 28,9% | 1,5% | 11,9% |

## Độ phủ, bộ lọc và giới hạn

- Có 7.442 thiết bị có start game; loại 4 thiết bị có start sớm hơn trong bảng `events` lịch sử. Còn 7.438 ván đầu.
- 2.452 ván đầu không có outcome chi tiết: 1.671 schema cũ và 781 schema mới chưa thấy outcome. Có 4.986 ván có outcome; 9 thiếu first_input; 1 thiếu chuỗi (68 số thứ tự); còn 4.976 ván trong mẫu chính.
- Giữ toàn bộ lịch sử khi tìm first start, xuyên 5 chế độ. Không lấy ván đầu hoàn thành, ván đầu từng chế độ hoặc ván sau có telemetry thay cho ván đầu thiếu log.
- `research_flags` hiện có 0 dòng; không loại thêm thiết bị test. Không có cờ không chứng minh dữ liệu đã sạch QA/test.
- Dữ liệu tính theo visitor; cùng người có thể dùng nhiều thiết bị hoặc cài lại. Không gộp tùy đoán tài khoản/guest thành người duy nhất.
- Chỉ giữ ván có first_input, có outcome và chuỗi n từ 1 đến questionNo lớn nhất liên tục, không xung đột. Chuỗi đủ đến mốc gửi không chứng minh toàn bộ ván đã đồng bộ.
- Giữ cả finish, quit và chưa thấy terminal. Không tính câu chỉ hiện/chưa xử lý hoặc outcome chưa gửi thành sai. Không dùng ticket server để gán finish cho client play.
- Phân bổ chế độ: Nước Rút: 3.114; Cháy Não: 1.137; Đua nhóm: 267; Leo Tháp: 116; 1v1: 342.
- Terminal: finish: 3.476; quit: 711; unobserved: 789. Thiếu terminal không tự có nghĩa bỏ game.
- Có 1 ván đầu gắn metadata từ luyện; đây là ván game đầu được ghi nhận, không chứng minh lần đầu làm toán/chưa từng luyện.
- Telemetry không có biểu thức và số đã gõ; một mã có thể gộp biến thể (ví dụ M5 gồm ×25 và ×5). Không tự chia thành dạng riêng. Không suy đúng/sai thành tốc độ đạt chuẩn hoặc khả năng lâu dài.

## Provenance và kiểm tra

- Snapshot mới qua skill `nham-nhanh-data`, script `scripts/pull-analytics.py` ở checkout analytics cũ, quyền đọc hiện có. Đã kiểm tra manifest, số dòng và schema. Raw SQLite chỉ ở `/private/tmp/nham-first-play-outcomes-20261031.sqlite`, mode=ro; output chung chỉ chứa aggregate.
- Tên đủ 65 mã theo `work/admin-report-memory-20261030/src/engine/skills.ts`, commit `c2e6ebf4273cfef3f49f4a42f46fa9f9abe37c9c`; taxonomy game, không phải toàn bộ bài/biến thể của thư viện luyện.
- independent SQL earliest-start selection PASS; SQL first outcome every skill PASS; SQL distinct ever-wrong/noncorrect every skill PASS; cohort/outcome sums PASS; no missing skill or unknown outcome in retained cohort PASS.
- Trùng outcome ở các ván đầu: 0; xung đột: 0. Không xuất visitor/user_id/free text.
- Tái tính: `python3 outputs/first-game-question-outcomes-2026-10-31/analyze.py --db /private/tmp/nham-first-play-outcomes-20261031.sqlite`, rồi chạy `render.py` cùng thư mục. Thực hiện tại root hub.
- Chỉ phân tích đọc; không sửa game/rule/state, không commit/push/deploy.
