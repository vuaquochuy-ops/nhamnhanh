# Khả năng cấp 20 câu theo đường luyện v1

Snapshot: 2026-10-23T15:51:09.961Z UTC; kiểm tra trên owner sạch, không dùng dữ liệu người chơi.

65 dạng / 79 phương pháp / 262 bước. 47 dạng có ít nhất một phương pháp đi từ đầu; 59 dạng có ít nhất một bộ làm thẳng đủ kho.

Số lượng ở đây là khả năng phân bổ của generator hiện tại và chống lộ/canonical key, chưa phải nghiệm thu sư phạm. Bài đã xem/làm hoặc đang được giữ ở bài lưu có thể làm khả năng thực tế thấp hơn. Kho đại diện không phải toàn bộ miền toán học.

| Dạng | Phương pháp | Từ bước đầu | Làm thẳng | Bước bị chặn khi vào từ đầu |
| --- | --- | --- | --- | --- |
| C1 · 1 chữ số + 1 chữ số | main | Đủ | Đủ | — |
| C2 · 2 chữ số + 1 chữ số, không nhớ | main | Thiếu | Đủ | Tính ở hàng đơn vị |
| C3 · 2 chữ số + 1 chữ số, có nhớ | main | Đủ | Đủ | — |
| C4 · 2 chữ số − 1 chữ số, có mượn | main | Đủ | Đủ | — |
| C5 · 2 chữ số + 2 chữ số, không nhớ | main | Đủ | Đủ | — |
| C5a · 2 chữ số − 2 chữ số, không mượn | main | Đủ | Đủ | — |
| C5b · 2 chữ số nhỏ + 2 chữ số, có nhớ | main | Đủ | Đủ | — |
| C6 · 2 chữ số + 2 chữ số, có nhớ | main | Đủ | Đủ | — |
| C7 · 2 chữ số − 2 chữ số, có mượn | main | Đủ | Đủ | — |
| C8 · 3 chữ số + 2 chữ số, có nhớ | main | Đủ | Đủ | — |
| C9 · 3 chữ số − 2 chữ số, có mượn | main | Đủ | Đủ | — |
| C9a · 3 chữ số + 2 chữ số, nhớ hai hàng | main | Đủ | Đủ | — |
| C10 · 3 chữ số + 3 chữ số, có nhớ | main | Đủ | Đủ | — |
| C11 · 3 chữ số − 3 chữ số, có mượn | main | Đủ | Đủ | — |
| C12 · 4 chữ số + 3 chữ số, hoặc chuỗi 3 số | −(+(n,n),n) | Đủ | Đủ | — |
| C12 · 4 chữ số + 3 chữ số, hoặc chuỗi 3 số | main | Đủ | Đủ | — |
| C13 · 4 chữ số + 4 chữ số, có nhớ | main | Đủ | Đủ | — |
| C14 · 4 chữ số − 4 chữ số, có mượn | main | Đủ | Đủ | — |
| M1 · Bảng nhân 2–5 | main | Đủ | Đủ | — |
| M2 · Bảng nhân 6–9 | main | Đủ | Đủ | — |
| M3 · 2 chữ số × 1 chữ số, không nhớ | main | Thiếu | Đủ | Nhân phần chục |
| M4 · Nhân 11 | main | Đủ | Đủ | — |
| M4a · 2 chữ số nhỏ × 3 hoặc 4, có nhớ | main | Thiếu | Đủ | Nhân phần chục |
| M5 · ×25 hai chữ số / ×5 ba chữ số | times5 | Đủ | Đủ | — |
| M5 · ×25 hai chữ số / ×5 ba chữ số | times25 | Thiếu | Đủ | Chia đôi |
| M6 · 2 chữ số × 1 chữ số, có nhớ | main | Đủ | Đủ | — |
| M7 · 12–19 × 12–19 | main | Thiếu | Đủ | Nhân phần chục |
| M8 · Số gần 100 | main | Thiếu | Đủ | Nhân với 100 |
| M9 · 3 chữ số × 1 chữ số | main | Đủ | Đủ | — |
| M10 · 2 chữ số × 2 chữ số tổng quát | main | Đủ | Đủ | — |
| M11 · 2 chữ số lớn × 2 chữ số lớn | main | Đủ | Đủ | — |
| M12 · 3 chữ số × 2 chữ số | main | Đủ | Đủ | — |
| D1 · Chia hết cho 2–5 | main | Đủ | Đủ | — |
| D2 · Chia hết bảng 6–9 | main | Đủ | Đủ | — |
| D3 · Số dư (2 chữ số ÷ 1 chữ số) | main | Đủ | Đủ | — |
| D4 · 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số | main | Thiếu | Đủ | Tìm phần chục của thương |
| D4a · 3 chữ số ÷ 1 chữ số, thương 31–79 | main | Đủ | Đủ | — |
| D5 · 3 chữ số ÷ 1 chữ số | main | Đủ | Đủ | — |
| D6 · 3 chữ số ÷ 2 chữ số | main | Đủ | Đủ | — |
| D7 · 4 chữ số ÷ 2 chữ số | main | Đủ | Đủ | — |
| P1 · 10%, 50% của số tròn | percent-10 | Đủ | Đủ | — |
| P1 · 10%, 50% của số tròn | percent-50 | Đủ | Đủ | — |
| P2 · 25%, 75%, 20% | percent-75 | Đủ | Đủ | — |
| P2 · 25%, 75%, 20% | percent-25 | Đủ | Đủ | — |
| P2 · 25%, 75%, 20% | percent-20 | Đủ | Đủ | — |
| P3 · Phân số của một số | main | Đủ | Đủ | — |
| P4 · 5%, 15% | percent-15 | Thiếu | Đủ | Tìm 10% |
| P4 · 5%, 15% | percent-5 | Thiếu | Đủ | Tìm 10% |
| P5 · x% tuỳ ý | percent-general | Đủ | Đủ | — |
| P6 · Tăng/giảm x% | change-giảm | Đủ | Đủ | — |
| P6 · Tăng/giảm x% | change-tăng | Đủ | Đủ | — |
| P7 · Tìm số gốc | main | Đủ | Đủ | — |
| S1 · n², n từ 3 đến 12 | main | Thiếu | Thiếu | Làm thẳng |
| S2 · Căn số chính phương (√36…√169) | main | Thiếu | Thiếu | Làm thẳng |
| S3 · 2^k, k từ 7 đến 11 | main | Thiếu | Thiếu | Làm thẳng |
| S4 · n², n từ 13 đến 25 | square | Thiếu | Thiếu | Tìm phần hơn mốc quen thuộc |
| S5 · n³, n từ 3 đến 10 | main | Thiếu | Thiếu | Làm thẳng |
| S6 · √ số chính phương ≤ 625 | main | Thiếu | Thiếu | Làm thẳng |
| S7 · n², n từ 26 đến 50 | square | Thiếu | Đủ | Tìm phần hơn mốc quen thuộc |
| S8 · √ số chính phương ≤ 2500 | main | Đủ | Đủ | — |
| S9 · n² (51–99) và √ 4 chữ số | root | Đủ | Đủ | — |
| S9 · n² (51–99) và √ 4 chữ số | square | Đủ | Đủ | — |
| X1 · Tìm ẩn cộng 1 chữ số | main | Đủ | Đủ | — |
| X2 · Thứ tự phép tính | +(n,×(n,n)) | Đủ | Đủ | — |
| X2 · Thứ tự phép tính | −(n,×(n,n)) | Đủ | Đủ | — |
| X3 · Tìm ẩn cộng 2 chữ số | main | Đủ | Đủ | — |
| X4 · Tìm ẩn nhân | main | Đủ | Đủ | — |
| X5 · Có ngoặc | ×(−(n,n),n) | Đủ | Đủ | — |
| X5 · Có ngoặc | ×(+(n,n),n) | Đủ | Đủ | — |
| X5a · Có ngoặc rồi cộng/trừ thêm | −(×(+(n,n),n),n) | Đủ | Đủ | — |
| X5a · Có ngoặc rồi cộng/trừ thêm | +(×(+(n,n),n),n) | Đủ | Đủ | — |
| X6 · Ba phép tính | −(×(n,n),÷(n,n)) | Đủ | Đủ | — |
| X6 · Ba phép tính | +(×(n,n),÷(n,n)) | Đủ | Đủ | — |
| X7 · Hiệu hai bình phương | main | Thiếu | Đủ | Bình phương mốc giữa |
| X8 · Hỗn hợp luỹ thừa/căn | −(power(n),root(n)) | Thiếu | Đủ | Tính phần lũy thừa |
| X8 · Hỗn hợp luỹ thừa/căn | −(+(root(n),power(n)),n) | Thiếu | Đủ | Tính phần căn |
| X9 · Nhiều tầng | ×(+(root(n),n),n) | Thiếu | Đủ | Tính phần căn |
| T1 · Chuỗi hai tầng | −(power(n),×(n,n)) | Thiếu | Đủ | Tính phần lũy thừa |
| T1 · Chuỗi hai tầng | +(×(n,n),root(n)) | Thiếu | Đủ | Tính tích thành phần |

## Cách xử lý thiếu kho

Runtime báo `insufficient_pool`, giữ bước đã đạt. Có thể tự chọn làm thẳng nếu bộ này đủ câu; việc chọn đó không cấp đạt các bước trước. Không tự rút bộ, đổi 18/20, lặp đề, mở miền hay bỏ cửa sổ 24 giờ.

Nếu do đã xem đề: chờ cửa sổ hoặc tiếp tục bài đã lưu. Nếu do miền nhỏ hoặc các bước dùng hết các câu độc lập cần cho bước sau: cần Huy chọn biên soạn lại/phạm vi/policy riêng; chờ 24 giờ không giải quyết được miền vốn quá nhỏ.
