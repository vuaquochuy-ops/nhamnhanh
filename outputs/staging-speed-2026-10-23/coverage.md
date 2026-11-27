# Cấu hình luyện tốc độ — 23/10/2026

Đã biên soạn blueprint 8 câu cho 29 dạng. 27 dạng có cấu hình mốc giây để bật luyện tốc độ; 78 cấu hình theo dạng/bậc. Hai dạng chưa bật xác nhận tốc độ có lý do dữ liệu cụ thể bên dưới. Không dùng rule Cháy Não.

Snapshot 2026-10-23T14:20:15+07:00; sự kiện server nhận gần nhất 2026-10-23T14:20:08+07:00. Cửa sổ 30 ngày. 445 ván đạt được xác minh trong cửa sổ vượt bậc đầu tiên; tối đa hai ván đạt trong ba lần đã kích hoạt. Loại test đã biết và 10 hồ sơ nguồn của replay staging; không sửa production. Hồ sơ là account/guest owner, không khẳng định số người duy nhất hoặc mọi hồ sơ không cờ đều là người thật.

B = median giữa các hồ sơ của mean thời gian câu đúng mỗi hồ sơ, cùng dạng/bậc/sprint-mastery-v3; T = làm tròn lên 10 ms. Đủ mẫu ≥20 hồ sơ và ≥40 câu; tạm thời ≥5 hồ sơ và ≥10 câu. Không chuyển giây giữa chế độ. Không gộp mẫu các bậc.

Luyện tự do dùng một cấu hình tham khảo cố định công bố theo từng dạng (bậc nhỏ nhất có đủ mẫu; P2/C8 giữ cấu hình đã công bố). Không dùng log cá nhân để chọn đường. Gợi ý lấy đúng bậc/luật của bằng chứng và khóa benchmarkId vào lượt; không có ở bậc đó thì không mượn bậc khác.

P2/C8 bậc4 giữ T=3,34/3,67 và provenance snapshot21/10 đã công bố, không gọi là số liệu mới. Mọi lượt đã bắt đầu giữ hợp đồng cũ khi resume. Các cấu hình bổ sung dùng snapshot23/10; blueprint cấu hình staging dùng các kiểu đã biên soạn, không có rào pass riêng từng kiểu. Hiệu chỉnh từ nhịp game sang bộ luyện còn là mốc tham khảo, không phải bằng chứng hiệu quả học hoặc đã vượt bậc.

| Dạng | T tham khảo tự luyện (giây/câu) | Phạm vi | Mẫu của cấu hình này | Các bậc có mốc phù hợp |
| --- | --- | --- | --- | --- |
| Cộng trong 20 | 0.81 | Nước Rút bậc 1 | 125 hồ sơ / 293 câu đúng; đủ mẫu quy ước | 1, 2, 3, 4, 5 |
| Cộng thêm số nhỏ | 1.30 | Nước Rút bậc 1 | 93 hồ sơ / 132 câu đúng; đủ mẫu quy ước | 1, 2, 3 |
| Cộng qua hàng chục | 1.77 | Nước Rút bậc 1 | 125 hồ sơ / 598 câu đúng; đủ mẫu quy ước | 1, 2, 3, 4 |
| Trừ qua hàng chục | 2.12 | Nước Rút bậc 1 | 83 hồ sơ / 120 câu đúng; đủ mẫu quy ước | 1, 2 |
| Cộng hai số không nhớ | 2.00 | Nước Rút bậc 1 | 125 hồ sơ / 649 câu đúng; đủ mẫu quy ước | 1, 2, 3, 4 |
| Trừ hai số không mượn | 2.06 | Nước Rút bậc 1 | 118 hồ sơ / 392 câu đúng; đủ mẫu quy ước | 1, 2, 3, 4 |
| Cộng hai số nhỏ có nhớ | 2.50 | Nước Rút bậc 1 | 73 hồ sơ / 181 câu đúng; đủ mẫu quy ước | 1, 2, 3 |
| Cộng hai số có nhớ | 2.92 | Nước Rút bậc 2 | 56 hồ sơ / 336 câu đúng; đủ mẫu quy ước | 2, 3, 4, 5 |
| Trừ hai số có mượn | 2.63 | Nước Rút bậc 3 | 27 hồ sơ / 54 câu đúng; đủ mẫu quy ước | 3, 4, 5 |
| Cộng qua hàng trăm | 3.67 | Nước Rút bậc 4 | 9 hồ sơ / 36 câu đúng; tạm thời | 4, 5 |
| Trừ qua hàng trăm | 3.90 | Nước Rút bậc 5 | 5 hồ sơ / 20 câu đúng; tạm thời | 5 |
| Bảng nhân 2–5 | 0.82 | Nước Rút bậc 1 | 125 hồ sơ / 293 câu đúng; đủ mẫu quy ước | 1, 2, 3, 4, 5 |
| Bảng nhân 6–9 | 1.30 | Nước Rút bậc 1 | 125 hồ sơ / 314 câu đúng; đủ mẫu quy ước | 1, 2, 3 |
| Nhân hai chữ số không nhớ | 1.50 | Nước Rút bậc 1 | 125 hồ sơ / 636 câu đúng; đủ mẫu quy ước | 1, 2, 3, 4 |
| Nhân 11 | 2.64 | Nước Rút bậc 1 | 112 hồ sơ / 360 câu đúng; đủ mẫu quy ước | 1, 2, 3 |
| Nhân số nhỏ với 3 hoặc 4 | 2.94 | Nước Rút bậc 1 | 73 hồ sơ / 176 câu đúng; đủ mẫu quy ước | 1, 2, 3 |
| Nhân 25 và nhân 5 | 3.52 | Nước Rút bậc 4 | 10 hồ sơ / 20 câu đúng; tạm thời | 4, 5 |
| Nhân hai chữ số có nhớ | 4.22 | Nước Rút bậc 3 | 27 hồ sơ / 54 câu đúng; đủ mẫu quy ước | 3, 4, 5 |
| Chia cho 2–5 | 0.97 | Nước Rút bậc 1 | 98 hồ sơ / 142 câu đúng; đủ mẫu quy ước | 1, 2, 3, 4 |
| Chia cho 6–9 | 1.26 | Nước Rút bậc 1 | 82 hồ sơ / 126 câu đúng; đủ mẫu quy ước | 1, 2 |
| 10% và 50% | 1.65 | Nước Rút bậc 1 | 84 hồ sơ / 124 câu đúng; đủ mẫu quy ước | 1, 2 |
| Phần trăm | 3.34 | Nước Rút bậc 4 | 9 hồ sơ / 36 câu đúng; tạm thời | 4, 5 |
| Phân số của một số | 3.35 | Nước Rút bậc 5 | 5 hồ sơ / 20 câu đúng; tạm thời | 5 |
| Bình phương 3–12 | 1.39 | Nước Rút bậc 1 | 11 hồ sơ / 15 câu đúng; tạm thời | 1 |
| Căn bậc hai | Chưa đặt | — | Không đủ đúng phạm vi | — |
| Tìm số thiếu trong phép cộng | Chưa đặt | — | Không đủ đúng phạm vi | — |
| Nhân trước, cộng trừ sau | 2.71 | Nước Rút bậc 3 | 27 hồ sơ / 108 câu đúng; đủ mẫu quy ước | 3, 4, 5 |
| Tìm số thiếu với hai chữ số | 3.29 | Nước Rút bậc 2 | 56 hồ sơ / 224 câu đúng; đủ mẫu quy ước | 2, 3, 4, 5 |
| Biểu thức có ngoặc | 3.29 | Nước Rút bậc 5 | 5 hồ sơ / 20 câu đúng; tạm thời | 5 |

## Hai khoảng thiếu dữ liệu thực sự

- Tìm số thiếu trong phép cộng (mã kỹ thuật X1): không có quan sát câu đúng hợp lệ trong cohort Nước Rút đủ điều kiện vừa tính; chưa đạt tối thiểu 5 hồ sơ/10 câu. Không lấy mốc của X3 hoặc d để thay.
- Căn bậc hai: Huy đã chọn thêm √169 ngày23/10, miền đích n=6…13 có đúng8 đề. Bộ trộn 8 câu, ≥7 đúng đã được cấu hình; đây là kiểm chứng độ đúng. Benchmark cũ chỉ bao phủ n=6…12 nên không áp làm đích xác nhận tốc độ cho miền mới. Chờ log Nước Rút cùng miền/luật mới hoặc phép hiệu chỉnh được duyệt; không cần viết lại blueprint. Hiện generator Nước Rút vẫn n=6…12; lượt này không tự đổi luật game để lấy dữ liệu.

Với căn bậc hai, bộ 8 không lặp cần cả8 đề chưa lộ trong cửa sổ chống lặp24h. Nếu đã xem hướng dẫn/làm một đề trong miền, bộ mới có thể phải chờ cửa sổ này qua; không lặp lại đề hoặc bỏ cờ trợ giúp để giả đủ8 câu độc lập.

## Kiểm chứng

- So sánh độc lập toàn bộ số liệu aggregate với phép tính riêng: profiles, câu đúng, B và ceil10ms khớp;445 ván đủ điều kiện.
- Unit calibration kiểm tra không để hồ sơ nhiều câu lấn trọng số, hai ngưỡng mẫu đồng thời và làm tròn thực thi.
- Engine:27 dạng ×12 seed tạo đủ8 câu canonical khác nhau; đủ/thiếu đúng, chậm, timing invalid đều đúng điều kiện.78 scope chọn đúng bậc/luật và khóa vào lượt; S2 có đủ√36…√169, không mượn B miền cũ.
- Các số này không đo độ chính xác chẩn đoán trên toàn bộ người chơi hoặc hiệu quả sau luyện. Browser/mobile visual QA và release xem release.md.

Nguồn implementation: game-staging/scripts/training/{blueprints.py,calibrate.py,calibration_math.py,benchmarks-calibrated.json,build.py}; nguồn công thức: sources/practice-approved/specs/sprint-practice-direction-spec-2026-10-21.md §4. Raw SQLite, IDs và danh sách loại trừ chỉ giữ trong work/ riêng, không commit/upload.
