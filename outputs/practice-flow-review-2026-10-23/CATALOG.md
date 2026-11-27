# Toàn bộ 29 dạng: path, kiểu câu, cặp thử, bộ tám câu

Dữ liệu trích trực tiếp từ catalog/path/pool của commit `bc4405d`. Đây là cấu hình đang implement; không tự coi mọi cấu hình biên soạn đã được Huy duyệt chi tiết hoặc hiệu quả học đã được đo.

[Về bản tổng hợp](REVIEW.md) · [Benchmark từng bậc](BENCHMARKS.md) · [Bản đồ code](CODE-MAP.md)

| Mã tra code | Tên dạng | Nhóm | Thứ tự path tự do | Số kiểu học | T speed mặc định tự do |
| --- | --- | --- | --- | --- | --- |
| C1 | [Cộng trong 20](#dang-c1) | Cộng & trừ | Cộng hai số một chữ số | 3 | 0,81s · bậc1 |
| C2 | [Cộng thêm số nhỏ](#dang-c2) | Cộng & trừ | Giữ chục, cộng đơn vị | 3 | 1,3s · bậc1 |
| C3 | [Cộng qua hàng chục](#dang-c3) | Cộng & trừ | Kết quả dưới 100 → Kết quả từ 100 | 4 | 1,77s · bậc1 |
| C4 | [Trừ qua hàng chục](#dang-c4) | Cộng & trừ | Bớt qua một chục | 3 | 2,12s · bậc1 |
| C5 | [Cộng hai số không nhớ](#dang-c5) | Cộng & trừ | Cộng chục và đơn vị | 3 | 2s · bậc1 |
| C5a | [Trừ hai số không mượn](#dang-c5a) | Cộng & trừ | Trừ chục và đơn vị | 3 | 2,06s · bậc1 |
| C5b | [Cộng hai số nhỏ có nhớ](#dang-c5b) | Cộng & trừ | Cộng có nhớ | 2 | 2,5s · bậc1 |
| C6 | [Cộng hai số có nhớ](#dang-c6) | Cộng & trừ | Kết quả dưới 100 → Kết quả từ 100 | 4 | 2,92s · bậc2 |
| C7 | [Trừ hai số có mượn](#dang-c7) | Cộng & trừ | Trừ có mượn | 3 | 2,63s · bậc3 |
| C8 | [Cộng qua hàng trăm](#dang-c8) | Cộng & trừ | Cộng chưa qua trăm → Cộng qua trăm | 4 | 3,67s · bậc4 |
| C9 | [Trừ qua hàng trăm](#dang-c9) | Cộng & trừ | Trừ chưa qua trăm → Trừ qua trăm | 5 | 3,9s · bậc5 |
| M1 | [Bảng nhân 2–5](#dang-m1) | Nhân | Nhân với 2, 3, 4, 5 | 4 | 0,82s · bậc1 |
| M2 | [Bảng nhân 6–9](#dang-m2) | Nhân | Nhân với 6, 7, 8, 9 | 4 | 1,3s · bậc1 |
| M3 | [Nhân hai chữ số không nhớ](#dang-m3) | Nhân | Nhân với 2, 3, 4 | 3 | 1,5s · bậc1 |
| M4 | [Nhân 11](#dang-m4) | Nhân | Nhân 11 không nhớ → Nhân 11 có nhớ | 4 | 2,64s · bậc1 |
| M4a | [Nhân số nhỏ với 3 hoặc 4](#dang-m4a) | Nhân | Nhân với 3 hoặc 4 | 2 | 2,94s · bậc1 |
| M5 | [Nhân 25 và nhân 5](#dang-m5) | Nhân | Nhân 25 thuận tính → Nhân 25 với số còn lại → Nhân 5 thuận tính → Nhân 5 với số còn lại | 9 | 3,52s · bậc4 |
| M6 | [Nhân hai chữ số có nhớ](#dang-m6) | Nhân | Nhân và giữ số nhớ | 6 | 4,22s · bậc3 |
| D1 | [Chia cho 2–5](#dang-d1) | Chia | Chia theo bảng 2–5 | 4 | 0,97s · bậc1 |
| D2 | [Chia cho 6–9](#dang-d2) | Chia | Chia theo bảng 6–9 | 4 | 1,26s · bậc1 |
| P1 | [10% và 50%](#dang-p1) | % & phân số | Tìm 10% → 50% thuận tính → 50% với số còn lại | 6 | 1,65s · bậc1 |
| P2 | [Phần trăm](#dang-p2) | % & phân số | 25% thuận tính → 25% với các số còn lại → 75% thuận tính → 75% với các số còn lại → 20% số tận cùng 0 → 20% số tận cùng 5 → Trộn các tỷ lệ | 30 | 3,34s · bậc4 |
| P3 | [Phân số của một số](#dang-p3) | % & phân số | Tìm phân số của một số | 10 | 3,35s · bậc5 |
| S1 | [Bình phương 3–12](#dang-s1) | Dạng khác | Bình phương từ 3 đến 12 | 3 | 1,39s · bậc1 |
| S2 | [Căn bậc hai](#dang-s2) | Dạng khác | Căn bậc hai của số chính phương → Bộ trộn 8 căn bậc hai | 2 | Chưa bật |
| X1 | [Tìm số thiếu trong phép cộng](#dang-x1) | Dạng khác | Tìm số hạng còn thiếu | 4 | Chưa bật |
| X2 | [Nhân trước, cộng trừ sau](#dang-x2) | Dạng khác | Phép nhân rồi phép cộng → Phép nhân rồi phép trừ | 4 | 2,71s · bậc3 |
| X3 | [Tìm số thiếu với hai chữ số](#dang-x3) | Dạng khác | Tìm số thiếu, không mượn → Tìm số thiếu, có mượn | 4 | 3,29s · bậc2 |
| X5 | [Biểu thức có ngoặc](#dang-x5) | Dạng khác | Tính trong ngoặc, không nhớ → Tính trong ngoặc và nhân | 6 | 3,29s · bậc5 |

Đếm từ pool: 94,442 đề canonical khi tính riêng theo dạng; 94,498 lượt thuộc kiểu. Số này không phải số người/ván, không khẳng định số đề còn mới của một hồ sơ.

## Cách đọc cấu hình

Các chặng distinct_types cần một câu mới tự làm đúng mỗi kiểu. Một kiểu không được thay bằng nhiều câu cùng kiểu khác. Chặng fixed_batch cần bộ8, ít nhất7 đúng. Chỉ dạng có chặng fixed_batch mới có bài trộn độ đúng trong path; blueprint speed tồn tại không tự tạo checkpoint đúng.

Tự do đi theo thứ tự chặng bên dưới từ điểm tự chọn. Guided đưa nhánh chứa lỗi gần nhất lên trước, dùng tín chỉ/log/cặp thử; không sao chép điểm vào tự do. Probe cố định đã lộ sẽ được thay bằng câu cùng kiểu hợp lệ nếu có. Thiếu cặp mới không bị giả định hai fail.

Predicate dùng ký hiệu tác giả: a/b là các toán hạng raw, u/v thường là hàng đơn vị, t/w hàng chục; H/h đếm thao tác chia đôi có giữ phần dư. Đọc `classify.py` và `domains.py` để có định nghĩa chính xác. Mã chỉ để đối chiếu nguồn, không phải copy UI cho người chơi.

## Dạng C1: Cộng trong 20

Nhóm: Cộng & trừ. Ví dụ toàn dạng: **3 + 3 = 6**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Cộng hai số một chữ số | 3 + 3 = 6 | Bù cho đủ 10, rồi cộng phần còn lại. | Đủ 3 kiểu: A1, A2, A3 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Cộng hai số một chữ số | A1 | a+b<10 | 6 | 3 + 3 = 6 |
| Cộng hai số một chữ số | A2 | a+b=10 | 3 | 7 + 3 = 10 |
| Cộng hai số một chữ số | A3 | a+b>10 | 19 | 8 + 3 = 11 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A | Cộng trong 10; bù đủ 10 rồi cộng phần còn lại. | 3 + 5 = 8 [A1] ; 4 + 7 = 11 [A3] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | A3 |
| 4 | A1 |
| 5 | A2 |
| 6 | A3 |
| 7 | A1 |
| 8 | A2 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤0,81s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc1; đủ ngưỡng mẫu cấu hình. Scope `sprint-mastery-v3/tier1/C1`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng C2: Cộng thêm số nhỏ

Nhóm: Cộng & trừ. Ví dụ toàn dạng: **11 + 2 = 13**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Giữ chục, cộng đơn vị | 11 + 2 = 13 | Giữ hàng chục, cộng thêm phần đơn vị. | Đủ 3 kiểu: A1, A2, A3 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Giữ chục, cộng đơn vị | A1 | u+v<9; t≤4 | 84 | 11 + 2 = 13 |
| Giữ chục, cộng đơn vị | A2 | u+v<9; t≥5 | 105 | 51 + 2 = 53 |
| Giữ chục, cộng đơn vị | A3 | u+v=9; t từ 1–9 | 63 | 11 + 8 = 19 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A | Giữ hàng chục, chỉ cộng phần đơn vị rồi ghép. | 23 + 4 = 27 [A1] ; 51 + 6 = 57 [A2] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | A3 |
| 4 | A1 |
| 5 | A2 |
| 6 | A3 |
| 7 | A1 |
| 8 | A2 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤1,3s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc1; đủ ngưỡng mẫu cấu hình. Scope `sprint-mastery-v3/tier1/C2`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng C3: Cộng qua hàng chục

Nhóm: Cộng & trừ. Ví dụ toàn dạng: **12 + 8 = 20**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Kết quả dưới 100 | 12 + 8 = 20 | Cộng cho tròn chục, rồi cộng phần còn lại. | Đủ 2 kiểu: A1, A2 |
| 2 | B | Kết quả từ 100 | 92 + 8 = 100 | Cộng cho tròn chục, rồi cộng phần còn lại. | Đủ 2 kiểu: B1, B2 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Kết quả dưới 100 | A1 | a+b<100; u+v=10 | 56 | 12 + 8 = 20 |
| Kết quả dưới 100 | A2 | a+b<100; u+v>10 | 288 | 12 + 9 = 21 |
| Kết quả từ 100 | B1 | a+b=100 | 7 | 92 + 8 = 100 |
| Kết quả từ 100 | B2 | a+b>100 | 36 | 92 + 9 = 101 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A → B | Bù tới chục rồi cộng phần còn lại; qua 100 được giải thích tại B. | 24 + 6 = 30 [A1] ; 37 + 5 = 42 [A2] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | B1 |
| 4 | B2 |
| 5 | A1 |
| 6 | A2 |
| 7 | B1 |
| 8 | B2 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤1,77s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc1; đủ ngưỡng mẫu cấu hình. Scope `sprint-mastery-v3/tier1/C3`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng C4: Trừ qua hàng chục

Nhóm: Cộng & trừ. Ví dụ toàn dạng: **21 − 2 = 19**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Bớt qua một chục | 21 − 2 = 19 | Bớt cho tròn chục, rồi bớt phần còn lại. | Đủ 3 kiểu: A1, A2, A3 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Bớt qua một chục | A1 | u>0; a−b≥10 | 280 | 21 − 2 = 19 |
| Bớt qua một chục | A2 | u=0; a−b≥10 | 72 | 20 − 1 = 19 |
| Bớt qua một chục | A3 | a−b<10, gồm u=0 hoặc u>0 | 44 | 10 − 1 = 9 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A | Trừ đến chục rồi trừ phần còn lại; số tròn chục dùng một chục để trừ. | 32 − 3 = 29 [A1] ; 54 − 8 = 46 [A1] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | A3 |
| 4 | A1 |
| 5 | A2 |
| 6 | A3 |
| 7 | A1 |
| 8 | A2 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤2,12s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc1; đủ ngưỡng mẫu cấu hình. Scope `sprint-mastery-v3/tier1/C4`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng C5: Cộng hai số không nhớ

Nhóm: Cộng & trừ. Ví dụ toàn dạng: **11 + 11 = 22**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Cộng chục và đơn vị | 11 + 11 = 22 | Cộng hàng chục trước, rồi cộng đơn vị. | Đủ 3 kiểu: A1, A2, A3 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Cộng chục và đơn vị | A1 | t+w≤8 và u+v≤8 | 400 | 11 + 11 = 22 |
| Cộng chục và đơn vị | A2 | t+w=9, bất kể u+v trong miền | 144 | 81 + 11 = 92 |
| Cộng chục và đơn vị | A3 | t+w≤8 và u+v=9 | 112 | 18 + 11 = 29 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A | Cộng chục số thứ hai rồi cộng đơn vị; giữ kết quả trung gian. | 23 + 14 = 37 [A1] ; 42 + 25 = 67 [A1] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | A3 |
| 4 | A1 |
| 5 | A2 |
| 6 | A3 |
| 7 | A1 |
| 8 | A2 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤2s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc1; đủ ngưỡng mẫu cấu hình. Scope `sprint-mastery-v3/tier1/C5`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng C5a: Trừ hai số không mượn

Nhóm: Cộng & trừ. Ví dụ toàn dạng: **32 − 11 = 21**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Trừ chục và đơn vị | 32 − 11 = 21 | Trừ hàng chục trước, rồi trừ đơn vị. | Đủ 3 kiểu: A1, A2, A3 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Trừ chục và đơn vị | A1 | u−v>0; t−w≥2 | 1008 | 32 − 11 = 21 |
| Trừ chục và đơn vị | A2 | u=v: kết quả tận cùng 0 | 280 | 32 − 12 = 20 |
| Trừ chục và đơn vị | A3 | u−v>0; t−w=1 | 252 | 32 − 21 = 11 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A | Trừ chục rồi đơn vị, giữ kết quả trung gian. | 67 − 24 = 43 [A1] ; 85 − 32 = 53 [A1] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | A3 |
| 4 | A1 |
| 5 | A2 |
| 6 | A3 |
| 7 | A1 |
| 8 | A2 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤2,06s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc1; đủ ngưỡng mẫu cấu hình. Scope `sprint-mastery-v3/tier1/C5a`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng C5b: Cộng hai số nhỏ có nhớ

Nhóm: Cộng & trừ. Ví dụ toàn dạng: **11 + 19 = 30**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Cộng có nhớ | 11 + 19 = 30 | Cộng phần chục trước, rồi cộng phần đơn vị. | Đủ 2 kiểu: A1, A2 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Cộng có nhớ | A1 | u+v=10 | 69 | 19 + 11 = 30 |
| Cộng có nhớ | A2 | u+v>10 | 276 | 19 + 12 = 31 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A | Cộng chục rồi bù chục khi cộng phần đơn vị. | 23 + 17 = 40 [A1] ; 36 + 18 = 54 [A2] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | A1 |
| 4 | A2 |
| 5 | A1 |
| 6 | A2 |
| 7 | A1 |
| 8 | A2 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤2,5s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc1; đủ ngưỡng mẫu cấu hình. Scope `sprint-mastery-v3/tier1/C5b`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng C6: Cộng hai số có nhớ

Nhóm: Cộng & trừ. Ví dụ toàn dạng: **11 + 19 = 30**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Kết quả dưới 100 | 11 + 19 = 30 | Cộng phần chục trước, rồi cộng phần đơn vị. | Đủ 2 kiểu: A1, A2 |
| 2 | B | Kết quả từ 100 | 11 + 89 = 100 | Cộng phần chục trước, rồi cộng phần đơn vị. | Đủ 2 kiểu: B1, B2 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Kết quả dưới 100 | A1 | a+b<100; u+v=10 | 128 | 19 + 11 = 30 |
| Kết quả dưới 100 | A2 | a+b<100; u+v>10 | 512 | 19 + 12 = 31 |
| Kết quả từ 100 | B1 | a+b=100 | 36 | 89 + 11 = 100 |
| Kết quả từ 100 | B2 | a+b>100 | 1169 | 99 + 11 = 110 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A → B | Ghép hai phần; giải thích chuyển qua trăm ngay tại B. | 24 + 16 = 40 [A1] ; 37 + 25 = 62 [A2] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | B1 |
| 4 | B2 |
| 5 | A1 |
| 6 | A2 |
| 7 | B1 |
| 8 | B2 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤2,92s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc2; đủ ngưỡng mẫu cấu hình. Scope `sprint-mastery-v3/tier2/C6`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng C7: Trừ hai số có mượn

Nhóm: Cộng & trừ. Ví dụ toàn dạng: **31 − 12 = 19**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Trừ có mượn | 31 − 12 = 19 | Trừ phần chục, rồi bớt phần đơn vị. | Đủ 3 kiểu: A1, A2, A3 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Trừ có mượn | A1 | u>0; t−w≥2 | 1008 | 31 − 12 = 19 |
| Trừ có mượn | A2 | u=0; t−w≥2 | 252 | 30 − 11 = 19 |
| Trừ có mượn | A3 | t−w=1: kết quả một chữ số | 360 | 20 − 11 = 9 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A | Trừ chục rồi bớt phần đơn vị; hai số sát nhau có thể tìm chênh lệch. | 63 − 27 = 36 [A1] ; 74 − 28 = 46 [A1] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | A3 |
| 4 | A1 |
| 5 | A2 |
| 6 | A3 |
| 7 | A1 |
| 8 | A2 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤2,63s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc3; đủ ngưỡng mẫu cấu hình. Scope `sprint-mastery-v3/tier3/C7`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng C8: Cộng qua hàng trăm

Nhóm: Cộng & trừ. Ví dụ toàn dạng: **101 + 19 = 120**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Cộng chưa qua trăm | 101 + 19 = 120 | Cộng phần chục trước, rồi cộng phần đơn vị. | Đủ 2 kiểu: A1, A2 |
| 2 | B | Cộng qua trăm | 268 + 57 = 325 | Cộng phần chục trước, rồi cộng phần đơn vị. | Đủ 2 kiểu: B1, B2 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Cộng chưa qua trăm | A1 | t+w≤8; u+v=10 | 2592 | 101 + 19 = 120 |
| Cộng chưa qua trăm | A2 | t+w≤8; u+v>10 | 10368 | 102 + 19 = 121 |
| Cộng qua trăm | B1 | t+w=9: nhớ đơn vị mới làm qua trăm | 3240 | 101 + 99 = 200 |
| Cộng qua trăm | B2 | t+w≥10: cộng phần chục đã qua trăm | 16200 | 111 + 99 = 210 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A → B | Giữ số ba chữ số, cộng chục rồi đơn vị; không bắt qua trăm ở nền. | 124 + 16 = 140 [A1] ; 243 + 28 = 271 [A2] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | B2 |
| 3 | A2 |
| 4 | B2 |
| 5 | B1 |
| 6 | B2 |
| 7 | A2 |
| 8 | B2 |

C8 shuffle8 kiểu bằng seed rồi chọn đề random trong từng kiểu: A1:A2:B1:B2=1:2:1:4. Đây là bộ speed; path đúng không có mixed stage riêng.

Speed tự do: **T≤3,67s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc4; tạm thời. Scope `sprint-mastery-v3/tier4/C8`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng C9: Trừ qua hàng trăm

Nhóm: Cộng & trừ. Ví dụ toàn dạng: **121 − 12 = 109**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Trừ chưa qua trăm | 121 − 12 = 109 | Trừ phần chục trước, rồi trừ phần đơn vị. | Đủ 2 kiểu: A1, A2 |
| 2 | B | Trừ qua trăm | 100 − 11 = 89 | Trừ phần chục trước, rồi trừ phần đơn vị. | Đủ 3 kiểu: B1, B2, B3 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Trừ chưa qua trăm | A1 | t>w; u>0 | 10368 | 121 − 12 = 109 |
| Trừ chưa qua trăm | A2 | t>w; u=0 | 2592 | 120 − 11 = 109 |
| Trừ qua trăm | B1 | t=0: đi qua hàng chục 0 | 3240 | 100 − 11 = 89 |
| Trừ qua trăm | B2 | 1≤t≤w; a−b<100 | 2025 | 110 − 11 = 99 |
| Trừ qua trăm | B3 | 1≤t≤w; a−b≥100 | 14175 | 210 − 11 = 199 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A → B | Giữ trung gian sau khi trừ chục; qua hàng trăm được hướng dẫn tại B. | 374 − 28 = 346 [A1] ; 560 − 24 = 536 [A2] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | B1 |
| 4 | B2 |
| 5 | B3 |
| 6 | A1 |
| 7 | A2 |
| 8 | B1 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤3,9s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc5; tạm thời. Scope `sprint-mastery-v3/tier5/C9`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng M1: Bảng nhân 2–5

Nhóm: Nhân. Ví dụ toàn dạng: **2 × 2 = 4**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Nhân với 2, 3, 4, 5 | 2 × 2 = 4 | Nhân 2 là gấp đôi; nhân 3 là gấp đôi rồi cộng thêm; nhân 4 là gấp đôi hai lần; nhân 5 là lấy nửa của nhân 10. | Đủ 4 kiểu: A1, A2, A3, A4 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Nhân với 2, 3, 4, 5 | A1 | Nhóm ×2: f là thừa số nhỏ nhất nằm trong tập bảng 2–5 | 8 | 2 × 2 = 4 |
| Nhân với 2, 3, 4, 5 | A2 | Nhóm ×3: f là thừa số nhỏ nhất nằm trong tập bảng 2–5 | 7 | 3 × 3 = 9 |
| Nhân với 2, 3, 4, 5 | A3 | Nhóm ×4: f là thừa số nhỏ nhất nằm trong tập bảng 2–5 | 6 | 4 × 4 = 16 |
| Nhân với 2, 3, 4, 5 | A4 | Nhóm ×5: f là thừa số nhỏ nhất nằm trong tập bảng 2–5 | 5 | 5 × 5 = 25 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A | Nhóm bằng nhau: ×2 gấp đôi; ×3 gấp đôi rồi thêm; ×4 gấp đôi hai lần; ×5 nửa của ×10. | 3 × 4 = 12 [A2] ; 5 × 7 = 35 [A4] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | A3 |
| 4 | A4 |
| 5 | A1 |
| 6 | A2 |
| 7 | A3 |
| 8 | A4 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤0,82s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc1; đủ ngưỡng mẫu cấu hình. Scope `sprint-mastery-v3/tier1/M1`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng M2: Bảng nhân 6–9

Nhóm: Nhân. Ví dụ toàn dạng: **3 × 6 = 18**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Nhân với 6, 7, 8, 9 | 3 × 6 = 18 | Nhân 6 là nhân 5 rồi cộng thêm; nhân 7 là nhân 5 cộng nhân 2; nhân 8 là gấp đôi ba lần; nhân 9 là nhân 10 rồi bớt đi một lần. | Đủ 4 kiểu: A1, A2, A3, A4 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Nhân với 6, 7, 8, 9 | A1 | Nhóm ×6: f là thừa số nhỏ nhất nằm trong tập bảng 6–9 | 7 | 6 × 3 = 18 |
| Nhân với 6, 7, 8, 9 | A2 | Nhóm ×7: f là thừa số nhỏ nhất nằm trong tập bảng 6–9 | 6 | 7 × 3 = 21 |
| Nhân với 6, 7, 8, 9 | A3 | Nhóm ×8: f là thừa số nhỏ nhất nằm trong tập bảng 6–9 | 5 | 8 × 3 = 24 |
| Nhân với 6, 7, 8, 9 | A4 | Nhóm ×9: f là thừa số nhỏ nhất nằm trong tập bảng 6–9 | 4 | 9 × 3 = 27 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A | ×6=×5+×1; ×7=×5+×2; ×8 gấp đôi ba lần; ×9=×10−×1. | 6 × 3 = 18 [A1] ; 9 × 4 = 36 [A4] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | A3 |
| 4 | A4 |
| 5 | A1 |
| 6 | A2 |
| 7 | A3 |
| 8 | A4 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤1,3s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc1; đủ ngưỡng mẫu cấu hình. Scope `sprint-mastery-v3/tier1/M2`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng M3: Nhân hai chữ số không nhớ

Nhóm: Nhân. Ví dụ toàn dạng: **11 × 2 = 22**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Nhân với 2, 3, 4 | 11 × 2 = 22 | Nhân phần chục và phần đơn vị, rồi cộng hai kết quả đúng giá trị hàng. | Đủ 3 kiểu: A1, A2, A3 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Nhân với 2, 3, 4 | A1 | b=2; không nhớ ở hai tích chữ số | 16 | 11 × 2 = 22 |
| Nhân với 2, 3, 4 | A2 | b=3; không nhớ ở hai tích chữ số | 9 | 11 × 3 = 33 |
| Nhân với 2, 3, 4 | A3 | b=4; không nhớ ở hai tích chữ số | 4 | 11 × 4 = 44 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A | Nhân phần chục và phần đơn vị, cộng đúng giá trị hàng. | 12 × 3 = 36 [A2] ; 21 × 4 = 84 [A3] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | A3 |
| 4 | A1 |
| 5 | A2 |
| 6 | A3 |
| 7 | A1 |
| 8 | A2 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤1,5s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc1; đủ ngưỡng mẫu cấu hình. Scope `sprint-mastery-v3/tier1/M3`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng M4: Nhân 11

Nhóm: Nhân. Ví dụ toàn dạng: **23 × 11 = 253**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Nhân 11 không nhớ | 23 × 11 = 253 | Nhân với 10, rồi cộng thêm chính số đó. | Đủ 2 kiểu: A1, A2 |
| 2 | B | Nhân 11 có nhớ | 19 × 11 = 209 | Nhân với 10, rồi cộng thêm chính số đó. | Đủ 2 kiểu: B1, B2 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Nhân 11 không nhớ | A1 | N không tận cùng 0; t+u<10 | 32 | 12 × 11 = 132 |
| Nhân 11 không nhớ | A2 | N tận cùng 0 | 8 | 20 × 11 = 220 |
| Nhân 11 có nhớ | B1 | t+u=10 | 8 | 19 × 11 = 209 |
| Nhân 11 có nhớ | B2 | t+u>10 | 31 | 29 × 11 = 319 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A → B | N×11=N×10+N; mẹo tổng hai chữ số là cách rút gọn. | 23 × 11 = 253 [A1] ; 34 × 11 = 374 [A1] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | B1 |
| 4 | B2 |
| 5 | A1 |
| 6 | A2 |
| 7 | B1 |
| 8 | B2 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤2,64s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc1; đủ ngưỡng mẫu cấu hình. Scope `sprint-mastery-v3/tier1/M4`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng M4a: Nhân số nhỏ với 3 hoặc 4

Nhóm: Nhân. Ví dụ toàn dạng: **14 × 3 = 42**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Nhân với 3 hoặc 4 | 14 × 3 = 42 | Tách hàng chục và đơn vị để nhân. | Đủ 2 kiểu: A1, A2 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Nhân với 3 hoặc 4 | A1 | b=3 | 18 | 14 × 3 = 42 |
| Nhân với 3 hoặc 4 | A2 | b=4 | 21 | 13 × 4 = 52 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A | Tích đơn vị có hai chữ số, phải cộng vào tích chục. | 14 × 3 = 42 [A1] ; 16 × 4 = 64 [A2] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | A1 |
| 4 | A2 |
| 5 | A1 |
| 6 | A2 |
| 7 | A1 |
| 8 | A2 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤2,94s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc1; đủ ngưỡng mẫu cấu hình. Scope `sprint-mastery-v3/tier1/M4a`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng M5: Nhân 25 và nhân 5

Nhóm: Nhân. Ví dụ toàn dạng: **40 × 25 = 1000**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | 25-A | Nhân 25 thuận tính | 40 × 25 = 1000 | Chia đôi hai lần rồi nhân 100. | Đủ 2 kiểu: 25-A1, 25-A2 |
| 2 | 25-B | Nhân 25 với số còn lại | 44 × 25 = 1100 | Chia đôi hai lần rồi nhân 100. | Đủ 3 kiểu: 25-B1, 25-B2, 25-B3 |
| 3 | 5-A | Nhân 5 thuận tính | 200 × 5 = 1000 | Chia đôi rồi nhân 10. | Đủ 1 kiểu: 5-A1 |
| 4 | 5-B | Nhân 5 với số còn lại | 102 × 5 = 510 | Chia đôi rồi nhân 10. | Đủ 3 kiểu: 5-B1, 5-B2, 5-B3 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Nhân 25 thuận tính | 25-A1 | b=25; N chia hết 20; q=N/4 tận cùng 0 | 2 | 40 × 25 = 1000 |
| Nhân 25 thuận tính | 25-A2 | b=25; N chia hết 20; q tận cùng 5 | 2 | 20 × 25 = 500 |
| Nhân 25 với số còn lại | 25-B1 | b=25; N không chia hết 20; H(N)=0 | 4 | 44 × 25 = 1100 |
| Nhân 25 với số còn lại | 25-B2 | b=25; N không chia hết 20; H(N)=1 | 10 | 12 × 25 = 300 |
| Nhân 25 với số còn lại | 25-B3 | b=25; N không chia hết 20; H(N)=2 | 4 | 32 × 25 = 800 |
| Nhân 5 thuận tính | 5-A1 | b=5; h(N)=0 | 100 | 200 × 5 = 1000 |
| Nhân 5 với số còn lại | 5-B1 | b=5; h(N)>0 và N<200 | 49 | 102 × 5 = 510 |
| Nhân 5 với số còn lại | 5-B2 | b=5; N≥200 và h(N)=1 | 200 | 210 × 5 = 1050 |
| Nhân 5 với số còn lại | 5-B3 | b=5; N≥200 và h(N)=2 | 100 | 310 × 5 = 1550 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| 25 | 25-A → 25-B | Chia 4 rồi nhân 100: vì 4×25=100. | 40 × 25 = 1000 [25-A1] ; 60 × 25 = 1500 [25-A2] |
| 5 | 5-A → 5-B | Chia đôi rồi nhân 10: vì 5=10÷2. | 248 × 5 = 1240 [5-A1] ; 426 × 5 = 2130 [5-A1] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | 25-A1 |
| 2 | 25-A2 |
| 3 | 25-B1 hoặc 25-B2 |
| 4 | 25-B3 |
| 5 | 5-A1 |
| 6 | 5-B1 |
| 7 | 5-B2 |
| 8 | 5-B3 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤3,52s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc4; tạm thời. Scope `sprint-mastery-v3/tier4/M5`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng M6: Nhân hai chữ số có nhớ

Nhóm: Nhân. Ví dụ toàn dạng: **13 × 4 = 52**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Nhân và giữ số nhớ | 13 × 4 = 52 | Nhân phần chục và phần đơn vị, rồi cộng lại. | Đủ 6 kiểu: A1, A2, A3, A4, A5, A6 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Nhân và giữ số nhớ | A1 | 3≤b≤4; 10≤u×b<20 (nhớ 1) | 45 | 13 × 4 = 52 |
| Nhân và giữ số nhớ | A2 | 3≤b≤4; u×b≥20 (nhớ từ 2) | 72 | 15 × 4 = 60 |
| Nhân và giữ số nhớ | A3 | 5≤b≤7; 10≤u×b<20 (nhớ 1) | 45 | 12 × 5 = 60 |
| Nhân và giữ số nhớ | A4 | 5≤b≤7; u×b≥20 (nhớ từ 2) | 171 | 13 × 7 = 91 |
| Nhân và giữ số nhớ | A5 | 8≤b≤9; 10≤u×b<20 (nhớ 1) | 18 | 12 × 8 = 96 |
| Nhân và giữ số nhớ | A6 | 8≤b≤9; u×b≥20 (nhớ từ 2) | 126 | 13 × 8 = 104 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A | Hai tích phần rồi cộng; bắt đầu multiplier quen, mở rộng ngay trong A. | 14 × 3 = 42 [A1] ; 16 × 4 = 64 [A2] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | A3 |
| 4 | A4 |
| 5 | A5 |
| 6 | A6 |
| 7 | A1 |
| 8 | A2 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤4,22s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc3; đủ ngưỡng mẫu cấu hình. Scope `sprint-mastery-v3/tier3/M6`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng D1: Chia cho 2–5

Nhóm: Chia. Ví dụ toàn dạng: **6 ÷ 2 = 3**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Chia theo bảng 2–5 | 6 ÷ 2 = 3 | Dùng phép nhân ngược để tìm thương. | Đủ 4 kiểu: A1, A2, A3, A4 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Chia theo bảng 2–5 | A1 | Số chia d=2; thương q=3–9 | 7 | 6 ÷ 2 = 3 |
| Chia theo bảng 2–5 | A2 | Số chia d=3; thương q=3–9 | 7 | 9 ÷ 3 = 3 |
| Chia theo bảng 2–5 | A3 | Số chia d=4; thương q=3–9 | 7 | 12 ÷ 4 = 3 |
| Chia theo bảng 2–5 | A4 | Số chia d=5; thương q=3–9 | 7 | 15 ÷ 5 = 3 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A | Tìm số nhóm d tạo thành N; nối với d×q=N rồi che gợi ý. | 12 ÷ 3 = 4 [A2] ; 35 ÷ 5 = 7 [A4] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | A3 |
| 4 | A4 |
| 5 | A1 |
| 6 | A2 |
| 7 | A3 |
| 8 | A4 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤0,97s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc1; đủ ngưỡng mẫu cấu hình. Scope `sprint-mastery-v3/tier1/D1`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng D2: Chia cho 6–9

Nhóm: Chia. Ví dụ toàn dạng: **18 ÷ 6 = 3**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Chia theo bảng 6–9 | 18 ÷ 6 = 3 | Dùng phép nhân ngược để tìm thương. | Đủ 4 kiểu: A1, A2, A3, A4 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Chia theo bảng 6–9 | A1 | Số chia d=6; thương q=3–9 | 7 | 18 ÷ 6 = 3 |
| Chia theo bảng 6–9 | A2 | Số chia d=7; thương q=3–9 | 7 | 21 ÷ 7 = 3 |
| Chia theo bảng 6–9 | A3 | Số chia d=8; thương q=3–9 | 7 | 24 ÷ 8 = 3 |
| Chia theo bảng 6–9 | A4 | Số chia d=9; thương q=3–9 | 7 | 27 ÷ 9 = 3 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A | Tìm số nhóm bằng nhau; minh họa với tích nhỏ rồi tự chia. | 18 ÷ 6 = 3 [A1] ; 36 ÷ 9 = 4 [A4] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | A3 |
| 4 | A4 |
| 5 | A1 |
| 6 | A2 |
| 7 | A3 |
| 8 | A4 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤1,26s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc1; đủ ngưỡng mẫu cấu hình. Scope `sprint-mastery-v3/tier1/D2`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng P1: 10% và 50%

Nhóm: % & phân số. Ví dụ toàn dạng: **10% của 30 = 3**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-A | Tìm 10% | 10% của 30 = 3 | 10% là một phần mười: chia số đó cho 10. | Đủ 2 kiểu: 10-A1, 10-A2 |
| 2 | 50-A | 50% thuận tính | 50% của 20 = 10 | 50% là một nửa: chia số đó cho 2. | Đủ 2 kiểu: 50-A1, 50-A2 |
| 3 | 50-B | 50% với số còn lại | 50% của 30 = 15 | 50% là một nửa: chia số đó cho 2. | Đủ 2 kiểu: 50-B1, 50-B2 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Tìm 10% | 10-A1 | p=10; N hai chữ số | 7 | 10% của 30 = 3 |
| Tìm 10% | 10-A2 | p=10; N ba chữ số | 90 | 10% của 100 = 10 |
| 50% thuận tính | 50-A1 | p=50; h(N)=0; N hai chữ số | 20 | 50% của 20 = 10 |
| 50% thuận tính | 50-A2 | p=50; h(N)=0; N ba chữ số | 50 | 50% của 200 = 100 |
| 50% với số còn lại | 50-B1 | p=50; h(N)=1 | 121 | 50% của 30 = 15 |
| 50% với số còn lại | 50-B2 | p=50; h(N)=2 | 50 | 50% của 110 = 55 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| 10 | 10-A | 10% là một phần mười. | 10% của 80 = 8 [10-A1] ; 10% của 240 = 24 [10-A2] |
| 50 | 50-A → 50-B | 50% là một nửa; chuyển phần dư được giải thích tại B. | 50% của 48 = 24 [50-A1] ; 50% của 64 = 32 [50-A1] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | 10-A1 |
| 2 | 10-A2 |
| 3 | 50-A1 |
| 4 | 50-A2 |
| 5 | 50-B1 |
| 6 | 50-B2 |
| 7 | 10-A1 |
| 8 | 10-A2 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤1,65s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc1; đủ ngưỡng mẫu cấu hình. Scope `sprint-mastery-v3/tier1/P1`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng P2: Phần trăm

Nhóm: % & phân số. Ví dụ toàn dạng: **25% của 40 = 10**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | S1 | 25% thuận tính | 25% của 40 = 10 | Chia số đó cho 4. Có thể chia đôi hai lần. | Đủ 4 kiểu: S1.1, S1.2, S1.3, S1.4 |
| 2 | S2 | 25% với các số còn lại | 25% của 44 = 11 | Chia đôi hai lần, giữ kết quả lần chia đầu. | Đủ 4 kiểu: S2.1, S2.2, S2.3, S2.4 |
| 3 | S3 | 75% thuận tính | 75% của 40 = 30 | Tìm 25% trước, rồi nhân kết quả với 3. | Đủ 4 kiểu: S3.1, S3.2, S3.3, S3.4 |
| 4 | S4 | 75% với các số còn lại | 75% của 268 = 201 | Tìm 25% trước, rồi nhân kết quả với 3. | Đủ 6 kiểu: S4.1, S4.2, S4.3, S4.4, S4.5, S4.6 |
| 5 | S5 | 20% số tận cùng 0 | 20% của 20 = 4 | Tìm 10% rồi nhân kết quả với 2. | Đủ 6 kiểu: S5.1, S5.2, S5.3, S5.4, S5.5, S5.6 |
| 6 | S6 | 20% số tận cùng 5 | 20% của 25 = 5 | Gấp đôi số đó, rồi chia cho 10. | Đủ 6 kiểu: S6.1, S6.2, S6.3, S6.4, S6.5, S6.6 |
| 7 | mixed | Trộn các tỷ lệ | 25% · 75% · 20% = None | Trộn 25%, 75% và 20%. Tự nhẩm cả câu. | Trọn bộ8; ≥7 đúng độc lập |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| 25% thuận tính | S1.1 | p=25; N chia hết 20; q=N/4 tận cùng 0; N<100 | 2 | 25% của 40 = 10 |
| 25% thuận tính | S1.2 | p=25; N chia hết 20; q tận cùng 0; N≥100 | 8 | 25% của 120 = 30 |
| 25% thuận tính | S1.3 | p=25; N chia hết 20; q tận cùng 5; N<100 | 2 | 25% của 20 = 5 |
| 25% thuận tính | S1.4 | p=25; N chia hết 20; q tận cùng 5; N≥100 | 8 | 25% của 100 = 25 |
| 25% với các số còn lại | S2.1 | p=25; N không chia hết 20; H=0; N<100 | 4 | 25% của 44 = 11 |
| 25% với các số còn lại | S2.2 | p=25; N không chia hết 20; H=1 | 18 | 25% của 24 = 6 |
| 25% với các số còn lại | S2.3 | p=25; N không chia hết 20; H=2 | 28 | 25% của 32 = 8 |
| 25% với các số còn lại | S2.4 | p=25; N không chia hết 20; H≥3; N≥100 | 26 | 25% của 112 = 28 |
| 75% thuận tính | S3.1 | p=75; N chia hết 20; q tận cùng 0; 3q<100 | 3 | 75% của 40 = 30 |
| 75% thuận tính | S3.2 | p=75; N chia hết 20; q tận cùng 0; 3q≥100 | 7 | 75% của 160 = 120 |
| 75% thuận tính | S3.3 | p=75; N chia hết 20; q tận cùng 5; 3q<100 | 3 | 75% của 20 = 15 |
| 75% thuận tính | S3.4 | p=75; N chia hết 20; q tận cùng 5; 3q≥100 | 7 | 75% của 140 = 105 |
| 75% với các số còn lại | S4.1 | p=75; N không chia hết 20; H=0, M=0; 3q<100 | 4 | 75% của 44 = 33 |
| 75% với các số còn lại | S4.2 | p=75; N không chia hết 20; H=1, M=0 | 14 | 75% của 24 = 18 |
| 75% với các số còn lại | S4.3 | p=75; N không chia hết 20; H=2, M=0 | 11 | 75% của 32 = 24 |
| 75% với các số còn lại | S4.4 | p=75; N không chia hết 20; H≥3, M=0; 3q≥100 | 2 | 75% của 332 = 249 |
| 75% với các số còn lại | S4.5 | p=75; N không chia hết 20; H≤1, M=1 | 4 | 75% của 56 = 42 |
| 75% với các số còn lại | S4.6 | p=75; N không chia hết 20; H≥2, M=1 | 41 | 75% của 72 = 54 |
| 20% số tận cùng 0 | S5.1 | p=20; N tận cùng 0; N<100; N/5<10 | 3 | 20% của 20 = 4 |
| 20% số tận cùng 0 | S5.2 | p=20; N tận cùng 0; N<100; N/5≥10 | 5 | 20% của 50 = 10 |
| 20% số tận cùng 0 | S5.3 | p=20; N tận cùng 0; hàng trăm 1; đơn vị N/10 từ 0–4 | 5 | 20% của 100 = 20 |
| 20% số tận cùng 0 | S5.4 | p=20; N tận cùng 0; hàng trăm 2–4; đơn vị N/10 từ 0–4; N≤400 | 11 | 20% của 200 = 40 |
| 20% số tận cùng 0 | S5.5 | p=20; N tận cùng 0; N≥100; đơn vị N/10 là 5 | 3 | 20% của 150 = 30 |
| 20% số tận cùng 0 | S5.6 | p=20; N tận cùng 0; N≥100; đơn vị N/10 từ 6–9 | 12 | 20% của 160 = 32 |
| 20% số tận cùng 5 | S6.1 | p=20; N tận cùng 5; N<100; N/5<10 | 3 | 20% của 25 = 5 |
| 20% số tận cùng 5 | S6.2 | p=20; N tận cùng 5; N<100; N/5≥10 | 5 | 20% của 55 = 11 |
| 20% số tận cùng 5 | S6.3 | p=20; N tận cùng 5; hàng trăm 1; hàng chục 0–4 | 5 | 20% của 105 = 21 |
| 20% số tận cùng 5 | S6.4 | p=20; N tận cùng 5; hàng trăm 2–3; hàng chục 0–4 | 10 | 20% của 205 = 41 |
| 20% số tận cùng 5 | S6.5 | p=20; N tận cùng 5; hàng trăm 1; hàng chục 5–9 | 5 | 20% của 155 = 31 |
| 20% số tận cùng 5 | S6.6 | p=20; N tận cùng 5; hàng trăm 2–3; hàng chục 5–9 | 10 | 20% của 255 = 51 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| 25 | S1 → S2 | 25% là một phần tư; giữ hai lần chia. | 25% của 48 = 12 [S2.1] ; 25% của 28 = 7 [S2.2] |
| 75 | S3 → S4 | 75% là ba phần tư; tính phần tư rồi nhân 3 hoặc lấy N trừ phần tư. | 75% của 48 = 36 [S4.1] ; 75% của 28 = 21 [S4.2] |
| 20 | S5 → S6 | 20% là hai phần mười; số tận cùng 5 có thể nhân 2 rồi chia 10. | 20% của 35 = 7 [S6.1] ; 20% của 75 = 15 [S6.2] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | S1.1 hoặc S1.2 hoặc S1.3 hoặc S1.4 |
| 2 | S3.1 hoặc S3.2 hoặc S3.3 hoặc S3.4 |
| 3 | S5.3 hoặc S5.4 |
| 4 | S2.1 hoặc S2.2 |
| 5 | S4.1 hoặc S4.2 |
| 6 | S2.4 |
| 7 | S4.6 |
| 8 | S6.5 hoặc S6.6 |

P2 dùng đúng thứ tự8 slot này; không shuffle toàn bộ câu. Có chặn hai câu25%/75% cùng N liền kề. Cơ cấu3/3/2. Đây cũng là blueprint chặng trộn.

Speed tự do: **T≤3,34s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc4; tạm thời. Scope `sprint-mastery-v3/tier4/P2`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng P3: Phân số của một số

Nhóm: % & phân số. Ví dụ toàn dạng: **2/3 của 36 = 24**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Tìm phân số của một số | 2/3 của 36 = 24 | Chia cho mẫu số, rồi nhân với tử số. | Đủ 10 kiểu: A1, A2, A3, A4, A5, A6, A7, A8, A9, A10 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Tìm phân số của một số | A1 | Phân số 2/3; k=N/3; (k mod 10)×2<10 | 24 | 2/3 của 36 = 24 |
| Tìm phân số của một số | A2 | Phân số 2/3; k=N/3; (k mod 10)×2≥10 | 25 | 2/3 của 45 = 30 |
| Tìm phân số của một số | A3 | Phân số 3/4; k=N/4; (k mod 10)×3<10 | 19 | 3/4 của 48 = 36 |
| Tìm phân số của một số | A4 | Phân số 3/4; k=N/4; (k mod 10)×3≥10 | 30 | 3/4 của 56 = 42 |
| Tìm phân số của một số | A5 | Phân số 2/5; k=N/5; (k mod 10)×2<10 | 24 | 2/5 của 60 = 24 |
| Tìm phân số của một số | A6 | Phân số 2/5; k=N/5; (k mod 10)×2≥10 | 25 | 2/5 của 75 = 30 |
| Tìm phân số của một số | A7 | Phân số 3/5; k=N/5; (k mod 10)×3<10 | 19 | 3/5 của 60 = 36 |
| Tìm phân số của một số | A8 | Phân số 3/5; k=N/5; (k mod 10)×3≥10 | 30 | 3/5 của 70 = 42 |
| Tìm phân số của một số | A9 | Phân số 4/5; k=N/5; (k mod 10)×4<10 | 14 | 4/5 của 60 = 48 |
| Tìm phân số của một số | A10 | Phân số 4/5; k=N/5; (k mod 10)×4≥10 | 35 | 4/5 của 65 = 52 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A | Chia cho mẫu để lấy một phần, nhân tử để lấy đủ phần. | 2/3 của 36 = 24 [A1] ; 3/4 của 80 = 60 [A3] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | A3 |
| 4 | A4 |
| 5 | A5 |
| 6 | A6 |
| 7 | A7 hoặc A8 |
| 8 | A9 hoặc A10 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤3,35s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc5; tạm thời. Scope `sprint-mastery-v3/tier5/P3`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng S1: Bình phương 3–12

Nhóm: Dạng khác. Ví dụ toàn dạng: **3² = 9**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Bình phương từ 3 đến 12 | 3² = 9 | Nhân số đó với chính nó. | Đủ 3 kiểu: A1, A2, A3 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Bình phương từ 3 đến 12 | A1 | n từ 3–5 | 3 | 3² = 9 |
| Bình phương từ 3 đến 12 | A2 | n từ 6–9 | 4 | 6² = 36 |
| Bình phương từ 3 đến 12 | A3 | n từ 10–12 | 3 | 10² = 100 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A | n²=n×n, khác 2n; dùng ví dụ đã lộ hoặc ký hiệu để giữ đề mới. | 3² = 9 [A1] ; 4² = 16 [A1] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | A3 |
| 4 | A1 |
| 5 | A2 |
| 6 | A3 |
| 7 | A1 |
| 8 | A2 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤1,39s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc1; tạm thời. Scope `sprint-mastery-v3/tier1/S1`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng S2: Căn bậc hai

Nhóm: Dạng khác. Ví dụ toàn dạng: **√36 = 6**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Căn bậc hai của số chính phương | √36 = 6 | Tìm số nhân với chính nó ra số đã cho. | Đủ 2 kiểu: A1, A2 |
| 2 | mixed | Bộ trộn 8 căn bậc hai | √169 = 13 | Tìm số không âm có bình phương bằng số dưới dấu căn. | Trọn bộ8; ≥7 đúng độc lập |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Căn bậc hai của số chính phương | A1 | n=√N từ 6–9 | 4 | √36 = 6 |
| Căn bậc hai của số chính phương | A2 | n=√N từ 10–13 | 4 | √100 = 10 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A | √N hỏi số không âm nào bình phương thành N. | √36 = 6 [A1] ; √100 = 10 [A2] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | A1 |
| 4 | A2 |
| 5 | A1 |
| 6 | A2 |
| 7 | A1 |
| 8 | A2 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

**Chưa bật speed:** Đã mở miền đến √169 để đủ 8 đề. Dữ liệu Nước Rút hiện chỉ bao phủ √36 đến √144, chưa có mốc giây cho miền mới. Bạn có thể thử bộ trộn 8 câu ở phần Luyện cho đúng.

**Ca cần review:** miền chỉ8 đề. Học/xem trước làm thiếu8 đề mới cho mixed trong24h; vào mixed trực tiếp chưa lộ đề có thể chạy, không chứng minh tuyến A→mixed chạy thông suốt.

## Dạng X1: Tìm số thiếu trong phép cộng

Nhóm: Dạng khác. Ví dụ toàn dạng: **? + 3 = 10 = 7**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Tìm số hạng còn thiếu | ? + 3 = 10 = 7 | Lấy tổng trừ đi số hạng đã biết. | Đủ 4 kiểu: A1, A2, A3, A4 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Tìm số hạng còn thiếu | A1 | Ẩn bên trái; tổng ≤10 | 21 | ? + 3 = 5 → ? = 2 |
| Tìm số hạng còn thiếu | A2 | Ẩn bên phải; tổng ≤10 | 21 | 3 + ? = 5 → ? = 2 |
| Tìm số hạng còn thiếu | A3 | Ẩn bên trái; tổng >10 | 35 | ? + 3 = 11 → ? = 8 |
| Tìm số hạng còn thiếu | A4 | Ẩn bên phải; tổng >10 | 35 | 3 + ? = 11 → ? = 8 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A | Tổng trừ phần đã biết bằng phần thiếu; đọc cả hai vị trí. | ? + 3 = 8 → ? = 5 [A1] ; 4 + ? = 11 → ? = 7 [A4] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | A3 |
| 4 | A4 |
| 5 | A1 |
| 6 | A2 |
| 7 | A3 |
| 8 | A4 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

**Chưa bật speed:** Chưa có câu đúng hợp lệ của dạng này trong mẫu Nước Rút đủ điều kiện. Không lấy mốc của dạng toán khác thay thế.

## Dạng X2: Nhân trước, cộng trừ sau

Nhóm: Dạng khác. Ví dụ toàn dạng: **5 + 3 × 4 = 17**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Phép nhân rồi phép cộng | 5 + 3 × 4 = 17 | Tính phép nhân trước, rồi cộng hoặc trừ. | Đủ 2 kiểu: A1, A2 |
| 2 | B | Phép nhân rồi phép trừ | 13 − 3 × 4 = 1 | Tính phép nhân trước, rồi cộng hoặc trừ. | Đủ 2 kiểu: B1, B2 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Phép nhân rồi phép cộng | A1 | Nhánh cộng; u(a)+u(bc)<10 | 543 | 5 + 4 × 3 = 17 |
| Phép nhân rồi phép cộng | A2 | Nhánh cộng; u(a)+u(bc)≥10 | 465 | 5 + 3 × 3 = 14 |
| Phép nhân rồi phép trừ | B1 | Nhánh trừ; u(a)≥u(bc) | 632 | 13 − 4 × 3 = 1 |
| Phép nhân rồi phép trừ | B2 | Nhánh trừ; u(a)<u(bc) | 488 | 10 − 3 × 3 = 1 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A → B | Nhân trước, giữ tích rồi cộng/trừ; nhánh trừ được giới thiệu tại B. | 8 + 3 × 4 = 20 [A2] ; 7 + 4 × 5 = 27 [A1] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | A2 |
| 3 | B1 |
| 4 | B2 |
| 5 | A1 |
| 6 | A2 |
| 7 | B1 |
| 8 | B2 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤2,71s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc3; đủ ngưỡng mẫu cấu hình. Scope `sprint-mastery-v3/tier3/X2`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng X3: Tìm số thiếu với hai chữ số

Nhóm: Dạng khác. Ví dụ toàn dạng: **11 + ? = 22 = 11**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Tìm số thiếu, không mượn | 11 + ? = 22 = 11 | Lấy tổng trừ đi số hạng đã biết. | Đủ 1 kiểu: A1 |
| 2 | B | Tìm số thiếu, có mượn | 11 + ? = 30 = 19 | Lấy tổng trừ đi số hạng đã biết. | Đủ 3 kiểu: B1, B2, B3 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Tìm số thiếu, không mượn | A1 | Tổng s<100; u(s)≥u(a): phép trừ đảo không mượn | 1731 | 11 + ? = 22 → ? = 11 |
| Tìm số thiếu, có mượn | B1 | Tổng s<100; u(s)<u(a): phép trừ đảo có mượn | 1260 | 11 + ? = 30 → ? = 19 |
| Tìm số thiếu, có mượn | B2 | Tổng s≥100; u(s)≥u(a) | 825 | 30 + ? = 100 → ? = 70 |
| Tìm số thiếu, có mượn | B3 | Tổng s≥100; u(s)<u(a) | 945 | 21 + ? = 100 → ? = 79 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A → B | Tự chọn phép đảo s−a; rồi thực hiện phép trừ. | 23 + ? = 57 → ? = 34 [A1] ; 32 + ? = 75 → ? = 43 [A1] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | B1 |
| 3 | B2 |
| 4 | B3 |
| 5 | A1 |
| 6 | B1 |
| 7 | B2 |
| 8 | B3 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤3,29s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc2; đủ ngưỡng mẫu cấu hình. Scope `sprint-mastery-v3/tier2/X3`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.

## Dạng X5: Biểu thức có ngoặc

Nhóm: Dạng khác. Ví dụ toàn dạng: **(5 + 10) × 3 = 45**.

Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).

### Path và điều kiện qua

| Bước | Mã chặng | Tên | Ví dụ chuẩn bị | Cách nhẩm | Điều kiện |
| --- | --- | --- | --- | --- | --- |
| 1 | A | Tính trong ngoặc, không nhớ | (5 + 10) × 3 = 45 | Tính trong ngoặc trước, rồi nhân. | Đủ 2 kiểu: A1, A2 |
| 2 | B | Tính trong ngoặc và nhân | (5 + 15) × 3 = 60 | Tính trong ngoặc trước, rồi nhân. | Đủ 4 kiểu: B1, B2, B3, B4 |

### Toàn bộ kiểu cần làm được

| Chặng | Mã kiểu | Phân lớp nội dung chính xác | Đề trong pool kiểu | Một ví dụ từ pool |
| --- | --- | --- | --- | --- |
| Tính trong ngoặc, không nhớ | A1 | Ngoặc cộng; không nhớ/mượn tại đơn vị; c=3 hoặc 4 | 672 | (10 + 5) × 3 = 45 |
| Tính trong ngoặc, không nhớ | A2 | Ngoặc trừ; không nhớ/mượn tại đơn vị; c=3 hoặc 4 | 1350 | (20 − 10) × 3 = 30 |
| Tính trong ngoặc và nhân | B1 | Ngoặc cộng; có nhớ/mượn tại đơn vị; c=3 hoặc 4 | 660 | (15 + 5) × 3 = 60 |
| Tính trong ngoặc và nhân | B2 | Ngoặc trừ; có nhớ/mượn tại đơn vị; c=3 hoặc 4 | 1192 | (20 − 11) × 3 = 27 |
| Tính trong ngoặc và nhân | B3 | Ngoặc cộng; c=5–9, bất kể nhớ/mượn trong ngoặc | 3330 | (10 + 5) × 5 = 75 |
| Tính trong ngoặc và nhân | B4 | Ngoặc trừ; c=5–9, bất kể nhớ/mượn trong ngoặc | 6355 | (20 − 10) × 5 = 50 |

### Nhánh và cặp thử guided

| Nhánh | Chặng theo thứ tự nhánh | Hướng dẫn nhánh | Hai câu thử cấu hình |
| --- | --- | --- | --- |
| main | A → B | Ngoặc trước, giữ kết quả rồi nhân; tăng khó trong ngoặc trước khi tăng multiplier. | (10 + 5) × 3 = 45 [A1] ; (28 − 6) × 3 = 66 [A2] |

### Bộ tám câu toàn dạng

| Vị trí slot cấu hình | Kiểu được phép chọn |
| --- | --- |
| 1 | A1 |
| 2 | B1 |
| 3 | B3 |
| 4 | A2 |
| 5 | B2 |
| 6 | B4 |
| 7 | A1 |
| 8 | B1 |

Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.

Speed tự do: **T≤3,29s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc5; tạm thời. Scope `sprint-mastery-v3/tier5/X5`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.
