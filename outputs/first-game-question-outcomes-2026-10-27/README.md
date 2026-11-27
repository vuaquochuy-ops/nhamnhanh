# Đúng/sai theo dạng câu trong ván đầu tiên

Snapshot: **27/10/2026 17:28:50 VN**. Sự kiện server nhận cuối: **27/10/2026 17:28:36 VN**.

Mẫu phân tích: **2.301 thiết bị/trình duyệt, mỗi thiết bị một ván đầu**, 47.979 lượt xử lý câu. Ván bắt đầu từ 14/10/2026 16:45:17 VN đến 27/10/2026 17:11:05 VN.

## Cách đọc và mẫu số

- Chọn lần `start` đầu trong TOÀN BỘ `research_events` của mỗi `visitor`, xuyên cả năm chế độ. Kiểm tra `events` cũ; không chọn lại ván đầu trong từng chế độ, ván đầu có log chi tiết hay ván đầu hoàn thành.
- Chỉ phân tích ván đầu có `first_input`, có ít nhất một outcome theo câu và chuỗi `n` liên tục từ 1 đến `questionNo` lớn nhất đã ghi. Một ván thiếu 68 số thứ tự bị loại để tránh nhầm lần gặp đầu của dạng.
- Không yêu cầu hoàn thành ván: giữ cả ván quit hoặc chưa thấy terminal. Chuỗi đủ tới mốc đã gửi KHÔNG chứng minh đã đo hết ván; hành động chưa gửi/đề chỉ hiện chưa xử lý không được điền thành sai.
- Mỗi dòng: số thiết bị có outcome của dạng trong ván đầu. Lấy outcome đầu theo thứ tự `n` của từng thiết bị cho dạng đó; mỗi thiết bị chỉ có một phiếu mỗi dạng. Outcome là một lượt xử lý: đúng, nộp sai, bỏ qua hoặc hết giờ.
- “Đã từng sai trong ván” là có ≥1 outcome `wrong` của dạng trong toàn phần ván đã ghi, dù sau đó sửa đúng. Khác tỷ lệ câu sai trên tổng lượt và khác sai ở lần gặp đầu.
- Thiết bị/trình duyệt (`visitor`) không đồng nghĩa một người duy nhất; không gộp guest, tài khoản và các thiết bị thành một người.
- Áp `research_flags` hiện hành theo visitor hoặc user_id. Snapshot có **0 cờ**, nên không có thiết bị bị loại bởi cờ; không thể xác nhận đã sạch QA/test. Không tự suy đoán ID test.
- Tracking chỉ có mã dạng, outcome và metadata; không đủ để báo chính xác biểu thức như `47 × 11` hay đáp án người chơi đã gõ. Một mã có thể bao gồm nhiều biến thể.

## Dạng có từ 100 thiết bị quan sát

Ngưỡng 100 chỉ để chia bảng cho dễ đọc, không phải ngưỡng nghiệm thu/thống kê. Ba cột outcome đầu cộng thành 100% trước làm tròn; cột cuối là chỉ số riêng trong toàn ván.

| Mã | Dạng câu | Thiết bị gặp | Đúng lần gặp đầu | Sai lần gặp đầu | Bỏ/hết giờ lần đầu | Đã từng sai trong ván |
|---|---|---:|---:|---:|---:|---:|
| M4 | ×11 (hai chữ số) | 925 | 56,5% | 36,9% | 6,6% | 50,5% |
| S1 | n², n từ 3 đến 12 | 440 | 78,2% | 20,7% | 1,1% | 25,7% |
| P1 | 10%, 50% của số tròn | 1.025 | 77,1% | 19,5% | 3,4% | 25,0% |
| C4 | 2 chữ số − 1 chữ số, có mượn | 1.059 | 80,0% | 19,2% | 0,8% | 26,3% |
| M4a | 2 chữ số nhỏ × 3 hoặc 4, có nhớ | 251 | 81,7% | 17,9% | 0,4% | 35,5% |
| D2 | Chia hết bảng 6–9 | 1.050 | 83,1% | 16,3% | 0,6% | 24,5% |
| M2 | Bảng nhân 6–9 | 2.089 | 83,7% | 15,7% | 0,5% | 26,6% |
| D1 | Chia hết cho 2–5 | 1.284 | 87,9% | 11,6% | 0,5% | 16,2% |
| C3 | 2 chữ số + 1 chữ số, có nhớ | 1.912 | 88,4% | 11,3% | 0,2% | 30,8% |
| C5 | 2 chữ số + 2 chữ số, không nhớ | 1.390 | 89,4% | 10,5% | 0,1% | 28,4% |
| C1 | 1 chữ số + 1 chữ số | 2.271 | 90,1% | 9,7% | 0,2% | 14,6% |
| C5a | 2 chữ số − 2 chữ số, không mượn | 821 | 90,3% | 9,6% | 0,1% | 19,5% |
| S2 | √ số chính phương ≤ 144 | 819 | 89,4% | 9,5% | 1,1% | 13,7% |
| M3 | 2 chữ số × 1 chữ số, không nhớ | 1.387 | 91,3% | 8,5% | 0,1% | 23,7% |
| C2 | 2 chữ số + 1 chữ số, không nhớ | 1.317 | 92,3% | 7,7% | 0,0% | 10,6% |
| M1 | Bảng nhân 2–5 | 2.265 | 93,3% | 6,2% | 0,5% | 12,5% |
| C5b | 2 chữ số nhỏ + 2 chữ số, có nhớ | 222 | 94,1% | 5,9% | 0,0% | 12,6% |

## Riêng nhân 11 (M4)

Có 925 thiết bị có outcome M4 trong ván đầu:

- Lần gặp đầu: 523 đúng (56,5%); 341 sai (36,9%); 45 bỏ qua (4,9%); 16 hết giờ (1,7%).
- Toàn phần ván đã ghi: 467/925 từng sai ít nhất một lần (50,5%); 385/925 chỉ có các lượt đúng, không sai/bỏ/hết giờ (41,6%).
- 540/925 từng có ít nhất một outcome sai/bỏ/hết giờ (58,4%). Các nhóm từng sai, từng bỏ, từng hết giờ có thể giao nhau.
- Nếu lấy đơn vị lượt xử lý thay vì thiết bị: 554 sai/1.902 lượt M4 = 29,1%. Con số này không phải tỷ lệ người chơi.
- M4 có tỷ lệ sai ở lần gặp đầu cao nhất trong 17 dạng có ≥100 thiết bị của mẫu. Không có cơ sở cho phát biểu “95% người chơi sai nhân 11”.

### M4 theo chế độ ván đầu

| Chế độ | Thiết bị | Đúng lần gặp đầu | Sai lần gặp đầu | Bỏ qua | Hết giờ |
|---|---:|---:|---:|---:|---:|
| Cháy Não | 192 | 60,4% | 34,9% | 4,7% | 0,0% |
| Đua nhóm | 84 | 60,7% | 22,6% | 2,4% | 14,3% |
| Nước Rút | 540 | 54,4% | 40,0% | 5,6% | 0,0% |
| 1v1 | 75 | 50,7% | 44,0% | 5,3% | 0,0% |
| Leo Tháp | 34 | 70,6% | 17,6% | 0,0% | 11,8% |

## Dạng ít người gặp trong ván đầu

Chỉ mô tả mẫu đã thấy. Mẫu nhỏ, người tới được các dạng này có thể đã đi xa hơn trong ván; không dùng để xếp hạng khả năng của toàn bộ người chơi.

| Mã | Dạng câu | Thiết bị gặp | Đúng đầu | Sai đầu | Bỏ đầu | Hết giờ đầu |
|---|---|---:|---:|---:|---:|---:|
| C6 | 2 chữ số + 2 chữ số, có nhớ | 37 | 89,2% | 5,4% | 0,0% | 5,4% |
| X3 | Tìm ẩn cộng 2 chữ số | 27 | 77,8% | 14,8% | 7,4% | 0,0% |
| P2 | 25%, 75%, 20% | 24 | 66,7% | 29,2% | 0,0% | 4,2% |
| D3 | Số dư (2 chữ số ÷ 1 chữ số) | 22 | 95,5% | 0,0% | 4,5% | 0,0% |
| M5 | ×25 hai chữ số / ×5 ba chữ số | 19 | 57,9% | 26,3% | 0,0% | 15,8% |
| X2 | Thứ tự phép tính | 18 | 88,9% | 5,6% | 0,0% | 5,6% |
| C7 | 2 chữ số − 2 chữ số, có mượn | 8 | 100,0% | 0,0% | 0,0% | 0,0% |
| D4 | 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số | 8 | 62,5% | 25,0% | 0,0% | 12,5% |
| M6 | 2 chữ số × 1 chữ số, có nhớ | 6 | 100,0% | 0,0% | 0,0% | 0,0% |
| C8 | 3 chữ số + 2 chữ số, có nhớ | 3 | 100,0% | 0,0% | 0,0% | 0,0% |
| P3 | Phân số của một số | 2 | 50,0% | 0,0% | 50,0% | 0,0% |
| C9 | 3 chữ số − 2 chữ số, có mượn | 1 | 100,0% | 0,0% | 0,0% | 0,0% |
| S3 | 2^k, k từ 7 đến 11 | 1 | 0,0% | 0,0% | 100,0% | 0,0% |
| X1 | Tìm ẩn cộng 1 chữ số | 1 | 100,0% | 0,0% | 0,0% | 0,0% |
| X5 | Có ngoặc | 1 | 100,0% | 0,0% | 0,0% | 0,0% |

## Độ phủ và giới hạn

- Có 4.301 thiết bị có start. Loại 4 có start cũ hơn trong bảng lịch sử. Trong 4.297 thiết bị còn lại: 1.990 không có log outcome theo câu ở ván đầu (1.671 dùng schema cũ; 319 có schema mới nhưng chưa có outcome); 2.307 có outcome, trong đó 5 không có first_input và 1 thiếu chuỗi → còn **2.301**.
- Mẫu có log chi tiết là một phần lịch sử, không đại diện chắc chắn cho toàn bộ 4.301 thiết bị. Không lấy ván sau thay cho ván đầu thiếu log.
- Phân bổ ván đầu: Nước Rút: 1.360; Cháy Não: 543; Đua nhóm: 165; Leo Tháp: 66; 1v1: 167.
- Terminal: 1.672 finish; 285 quit; 344 chưa thấy terminal. Thiếu terminal không tự có nghĩa bỏ game.
- Các chế độ có phân phối câu, nhịp và áp lực khác nhau; bảng chung phản ánh cơ cấu người chơi quan sát được. Dạng chưa tới không phải không biết làm.
- Tỷ lệ đúng/sai không đo tốc độ đạt chuẩn và không phải kết luận đạt/không đạt mục tiêu luyện.
- Có một ván đầu gắn metadata quay lại từ luyện; vẫn là ván game đầu được ghi trên visitor đó, không chứng minh chưa luyện trước.

## Kiểm tra và provenance

- Nguồn: snapshot Railway mới qua `scripts/pull-analytics.py` và kết nối analytics chỉ đọc hiện có. File raw giữ trong `work/private/first-game-20261027/` bị Git ignore; SQLite mở `mode=ro`. Không ghi production.
- Đã kiểm tra `analytics_manifest`, số dòng/schema, current test flags, history trước cửa sổ, khử trùng `(visitor,play,n)`. Không có dòng câu trùng hoặc xung đột; cohort cuối không thiếu mã dạng hoặc số thứ tự.
- Đối chiếu độc lập bằng SQL: số thiết bị/lượt/outcome toàn mẫu và M4 (lần đầu/toàn ván) phải khớp bộ tính Python. **PASS**: toàn mẫu 2.301 thiết bị/47.979 lượt (41.543 đúng, 5.994 sai, 338 bỏ, 104 hết giờ); M4-first 925/523 đúng/341 sai/45 bỏ/16 hết giờ; M4-ever 467 từng sai.
- Tên dạng theo `game/src/engine/skills.ts`; không dùng tên bài luyện mở rộng để tự tách biến thể không có trong telemetry.
- Đây là phân tích chỉ đọc; không sửa rule/game, không commit/push/deploy.
