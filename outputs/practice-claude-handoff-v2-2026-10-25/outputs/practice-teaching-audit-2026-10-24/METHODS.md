# Phụ lục nội dung của 74 nhánh / 226 bước

Source HEAD `b67b2fe`; trích nguyên nội dung sinh từ code để truy vết, không phải nội dung mới đề xuất. Phân loại ở [REVIEW.md](REVIEW.md).

## C1 / main — 1 chữ số + 1 chữ số

Nguồn: C1. Kho đại diện compile: 28; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **3 + 3 = 6**. Hai số giống nhau: nhớ cặp cộng đôi.

-  Cặp cộng đôi: 3 + 3 = 6


### direct — Làm thẳng

Ví dụ: **3 + 3 = 6**. Hai số giống nhau: nhớ cặp cộng đôi.

Mốc hiện hành: 1872–1872 ms. Runtime: stage_ready, 20 câu.

-  Cặp cộng đôi: 3 + 3 = 6


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**6 + 4 = 10**; mốc 1872 ms; nguồn C1.

- Bắt đầu từ 6, thêm 4 đơn vị.

- 6 + 4 = 10


**9 + 5 = 14**; mốc 1872 ms; nguồn C1.

- Tách 5 = 1 + 4.

- 9 + 1 = 10

- 10 + 4 = 14

## C2 / main — 2 chữ số + 1 chữ số, không nhớ

Nguồn: C2. Kho đại diện compile: 252; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **11 + 2 = 13**. Giữ 10, cộng 2 vào phần đơn vị 1.

- Cộng 2 vào 1 1 + 2 = 3

- Ghép lại với 10 10 + 3 = 13


### direct — Làm thẳng

Ví dụ: **11 + 2 = 13**. Giữ 10, cộng 2 vào phần đơn vị 1.

Mốc hiện hành: 2340–2340 ms. Runtime: stage_ready, 20 câu.

- Cộng 2 vào 1 1 + 2 = 3

- Ghép lại với 10 10 + 3 = 13


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**6 + 82 = 88**; mốc 2340 ms; nguồn C2.

- 2 + 6 = 8

- 80 + 8 = 88

## C3 / main — 2 chữ số + 1 chữ số, có nhớ

Nguồn: C3. Kho đại diện compile: 387; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **12 + 8 = 20**. Cộng 8 để đưa 12 lên số tròn chục 20.

- Cộng đến chục gần nhất 12 + 8 = 20


### bridge — Cộng đến chục gần nhất

Ví dụ: **16 + 4 = 20**. Cộng 4 vào 16.

Mốc hiện hành: 2246.4–2246.4 ms. Runtime: stage_ready, 20 câu.

-  16 + 4 = 20


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**48 + 2 = 50**; mốc 2246.4 ms; nguồn C3.

- 48 + 2 = 50


### remainder — Cộng phần còn lại

Ví dụ: **20 + 1 = 21**. Cộng 1 vào 20.

Mốc hiện hành: 1965.6–1965.6 ms. Runtime: stage_ready, 20 câu.

-  20 + 1 = 21


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**90 + 4 = 94**; mốc 1965.6 ms; nguồn C3.

- 90 + 4 = 94


**100 + 5 = 105**; mốc 1965.6 ms; nguồn C3.

- 100 + 5 = 105


### direct — Làm thẳng

Ví dụ: **12 + 8 = 20**. Cộng 8 để đưa 12 lên số tròn chục 20.

Mốc hiện hành: 2808–2808 ms. Runtime: stage_ready, 20 câu.

- Cộng đến chục gần nhất 12 + 8 = 20


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**16 + 7 = 23**; mốc 2808 ms; nguồn C3.

- 16 + 4 = 20

- 20 + 3 = 23

## C4 / main — 2 chữ số − 1 chữ số, có mượn

Nguồn: C4. Kho đại diện compile: 395; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **21 − 2 = 19**. Tách 2 thành các phần dễ trừ. Tính lần lượt từ trái sang phải.

- Trừ phần đơn vị trước 21 − 1 = 20

- Trừ phần còn lại 20 − 1 = 19


### bridge — Trừ phần đơn vị trước

Ví dụ: **21 − 1 = 20**. Lấy 21 trừ 1.

Mốc hiện hành: 2148–2148 ms. Runtime: stage_ready, 20 câu.

-  21 − 1 = 20


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**47 − 7 = 40**; mốc 2148 ms; nguồn C4.

- 47 − 7 = 40


### remainder — Trừ phần còn lại

Ví dụ: **20 − 1 = 19**. Lấy 20 trừ 1.

Mốc hiện hành: 2472–2472 ms. Runtime: stage_ready, 20 câu.

-  20 − 1 = 19


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**40 − 2 = 38**; mốc 2472 ms; nguồn C4.

- 40 − 2 = 38


### direct — Làm thẳng

Ví dụ: **21 − 2 = 19**. Tách 2 thành các phần dễ trừ. Tính lần lượt từ trái sang phải.

Mốc hiện hành: 3120–3120 ms. Runtime: stage_ready, 20 câu.

- Trừ phần đơn vị trước 21 − 1 = 20

- Trừ phần còn lại 20 − 1 = 19


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**20 − 3 = 17**; mốc 3120 ms; nguồn C4.

- 20 − 3 = 17


**22 − 6 = 16**; mốc 3120 ms; nguồn C4.

- 22 − 2 = 20

- 20 − 4 = 16

## C5 / main — 2 chữ số + 2 chữ số, không nhớ

Nguồn: C5. Kho đại diện compile: 655; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **11 + 11 = 22**. Tách 11 thành các phần dễ cộng. Tính lần lượt từ trái sang phải.

- Tính phần chục 11 + 10 = 21

- Tính phần đơn vị 21 + 1 = 22


### place-1 — Tính phần chục

Ví dụ: **11 + 10 = 21**. Cộng 10 vào 11.

Mốc hiện hành: 2466–2466 ms. Runtime: stage_ready, 20 câu.

-  11 + 10 = 21


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**30 + 32 = 62**; mốc 2466 ms; nguồn C5.

- 32 + 30 = 62


### place-0 — Tính phần đơn vị

Ví dụ: **21 + 1 = 22**. Cộng 1 vào 21.

Mốc hiện hành: 2466–2466 ms. Runtime: stage_ready, 20 câu.

-  21 + 1 = 22


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**51 + 7 = 58**; mốc 2466 ms; nguồn C5.

- 51 + 7 = 58


### direct — Làm thẳng

Ví dụ: **11 + 11 = 22**. Tách 11 thành các phần dễ cộng. Tính lần lượt từ trái sang phải.

Mốc hiện hành: 3432–3432 ms. Runtime: stage_ready, 20 câu.

- Tính phần chục 11 + 10 = 21

- Tính phần đơn vị 21 + 1 = 22


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**63 + 36 = 99**; mốc 3432 ms; nguồn C5.

- 36 + 60 = 96

- 96 + 3 = 99

## C5a / main — 2 chữ số − 2 chữ số, không mượn

Nguồn: C5a. Kho đại diện compile: 768; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **32 − 11 = 21**. Tách 11 thành các phần dễ trừ. Tính lần lượt từ trái sang phải.

- Tính phần chục 32 − 10 = 22

- Tính phần đơn vị 22 − 1 = 21


### place-1 — Tính phần chục

Ví dụ: **32 − 10 = 22**. Lấy 32 trừ 10.

Mốc hiện hành: 2700–2700 ms. Runtime: stage_ready, 20 câu.

-  32 − 10 = 22


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**79 − 60 = 19**; mốc 2700 ms; nguồn C5a.

- 79 − 60 = 19


### place-0 — Tính phần đơn vị

Ví dụ: **22 − 1 = 21**. Lấy 22 trừ 1.

Mốc hiện hành: 2700–2700 ms. Runtime: stage_ready, 20 câu.

-  22 − 1 = 21


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**44 − 1 = 43**; mốc 2700 ms; nguồn C5a.

- 44 − 1 = 43


### direct — Làm thẳng

Ví dụ: **32 − 11 = 21**. Tách 11 thành các phần dễ trừ. Tính lần lượt từ trái sang phải.

Mốc hiện hành: 3900–3900 ms. Runtime: stage_ready, 20 câu.

- Tính phần chục 32 − 10 = 22

- Tính phần đơn vị 22 − 1 = 21


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**69 − 34 = 35**; mốc 3900 ms; nguồn C5a.

- 69 − 30 = 39

- 39 − 4 = 35

## C5b / main — 2 chữ số nhỏ + 2 chữ số, có nhớ

Nguồn: C5b. Kho đại diện compile: 344; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **11 + 19 = 30**. Tách 19 thành các phần dễ cộng. Tính lần lượt từ trái sang phải.

- Tính phần chục 11 + 10 = 21

- Tính phần đơn vị 21 + 9 = 30


### place-1 — Tính phần chục

Ví dụ: **11 + 10 = 21**. Cộng 10 vào 11.

Mốc hiện hành: 2647.2–2647.2 ms. Runtime: stage_ready, 20 câu.

-  11 + 10 = 21


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**30 + 15 = 45**; mốc 2647.2 ms; nguồn C5b.

- 15 + 30 = 45


### place-0 — Tính phần đơn vị

Ví dụ: **21 + 9 = 30**. Cộng 9 vào 21.

Mốc hiện hành: 3220.7999999999997–3220.7999999999997 ms. Runtime: stage_ready, 20 câu.

-  21 + 9 = 30


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**77 + 5 = 82**; mốc 3220.7999999999997 ms; nguồn C5b.

- 77 + 5 = 82


### direct — Làm thẳng

Ví dụ: **11 + 19 = 30**. Tách 19 thành các phần dễ cộng. Tính lần lượt từ trái sang phải.

Mốc hiện hành: 4368–4368 ms. Runtime: stage_ready, 20 câu.

- Tính phần chục 11 + 10 = 21

- Tính phần đơn vị 21 + 9 = 30


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**47 + 27 = 74**; mốc 4368 ms; nguồn C5b.

- 47 + 20 = 67

- 67 + 7 = 74

## C6 / main — 2 chữ số + 2 chữ số, có nhớ

Nguồn: C6. Kho đại diện compile: 768; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **13 + 17 = 30**. Tách 17 thành các phần dễ cộng. Tính lần lượt từ trái sang phải.

- Tính phần chục 13 + 10 = 23

- Tính phần đơn vị 23 + 7 = 30


### place-1 — Tính phần chục

Ví dụ: **13 + 10 = 23**. Cộng 10 vào 13.

Mốc hiện hành: 3090–3090 ms. Runtime: stage_ready, 20 câu.

-  13 + 10 = 23


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**20 + 63 = 83**; mốc 3090 ms; nguồn C6.

- 63 + 20 = 83


### place-0 — Tính phần đơn vị

Ví dụ: **23 + 7 = 30**. Cộng 7 vào 23.

Mốc hiện hành: 3090–3090 ms. Runtime: stage_ready, 20 câu.

-  23 + 7 = 30


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**7 + 129 = 136**; mốc 3090 ms; nguồn C6.

- 129 + 7 = 136


### direct — Làm thẳng

Ví dụ: **13 + 17 = 30**. Tách 17 thành các phần dễ cộng. Tính lần lượt từ trái sang phải.

Mốc hiện hành: 4680–4680 ms. Runtime: stage_ready, 20 câu.

- Tính phần chục 13 + 10 = 23

- Tính phần đơn vị 23 + 7 = 30


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**45 + 48 = 93**; mốc 4680 ms; nguồn C6.

- 45 + 40 = 85

- 85 + 8 = 93

## C7 / main — 2 chữ số − 2 chữ số, có mượn

Nguồn: C7. Kho đại diện compile: 768; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **90 − 89 = 1**. Tách 89 thành các phần dễ trừ. Tính lần lượt từ trái sang phải.

- Tính phần chục 90 − 80 = 10

- Tính phần đơn vị 10 − 9 = 1


### place-1 — Tính phần chục

Ví dụ: **90 − 80 = 10**. Lấy 90 trừ 80.

Mốc hiện hành: 2896.7999999999997–2896.7999999999997 ms. Runtime: stage_ready, 20 câu.

-  90 − 80 = 10


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**73 − 20 = 53**; mốc 2896.7999999999997 ms; nguồn C7.

- 73 − 20 = 53


### place-0 — Tính phần đơn vị

Ví dụ: **10 − 9 = 1**. Lấy 10 trừ 9.

Mốc hiện hành: 3595.2–3595.2 ms. Runtime: stage_ready, 20 câu.

-  10 − 9 = 1


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**10 − 4 = 6**; mốc 3595.2 ms; nguồn C7.

- 10 − 4 = 6


### direct — Làm thẳng

Ví dụ: **90 − 89 = 1**. Tách 89 thành các phần dễ trừ. Tính lần lượt từ trái sang phải.

Mốc hiện hành: 4992–4992 ms. Runtime: stage_ready, 20 câu.

- Tính phần chục 90 − 80 = 10

- Tính phần đơn vị 10 − 9 = 1


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**61 − 44 = 17**; mốc 4992 ms; nguồn C7.

- 61 − 40 = 21

- 21 − 4 = 17

## C8 / main — 3 chữ số + 2 chữ số, có nhớ

Nguồn: C8. Kho đại diện compile: 768; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **102 + 19 = 121**. Tách 19 thành các phần dễ cộng. Tính lần lượt từ trái sang phải.

- Tính phần chục 102 + 10 = 112

- Tính phần đơn vị 112 + 9 = 121


### place-1 — Tính phần chục

Ví dụ: **102 + 10 = 112**. Cộng 10 vào 102.

Mốc hiện hành: 3870–3870 ms. Runtime: stage_ready, 20 câu.

-  102 + 10 = 112


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**90 + 884 = 974**; mốc 3870 ms; nguồn C8.

- 884 + 90 = 974


### place-0 — Tính phần đơn vị

Ví dụ: **112 + 9 = 121**. Cộng 9 vào 112.

Mốc hiện hành: 3870–3870 ms. Runtime: stage_ready, 20 câu.

-  112 + 9 = 121


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**365 + 8 = 373**; mốc 3870 ms; nguồn C8.

- 365 + 8 = 373


### direct — Làm thẳng

Ví dụ: **102 + 19 = 121**. Tách 19 thành các phần dễ cộng. Tính lần lượt từ trái sang phải.

Mốc hiện hành: 6240–6240 ms. Runtime: stage_ready, 20 câu.

- Tính phần chục 102 + 10 = 112

- Tính phần đơn vị 112 + 9 = 121


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**819 + 57 = 876**; mốc 6240 ms; nguồn C8.

- 819 + 50 = 869

- 869 + 7 = 876

## C9 / main — 3 chữ số − 2 chữ số, có mượn

Nguồn: C9. Kho đại diện compile: 768; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **102 − 87 = 15**. Tách 87 thành các phần dễ trừ. Tính lần lượt từ trái sang phải.

- Tính phần chục 102 − 80 = 22

- Tính phần đơn vị 22 − 7 = 15


### place-1 — Tính phần chục

Ví dụ: **102 − 80 = 22**. Lấy 102 trừ 80.

Mốc hiện hành: 4026–4026 ms. Runtime: stage_ready, 20 câu.

-  102 − 80 = 22


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**700 − 30 = 670**; mốc 4026 ms; nguồn C9.

- 700 − 30 = 670


### place-0 — Tính phần đơn vị

Ví dụ: **22 − 7 = 15**. Lấy 22 trừ 7.

Mốc hiện hành: 4026–4026 ms. Runtime: stage_ready, 20 câu.

-  22 − 7 = 15


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**424 − 8 = 416**; mốc 4026 ms; nguồn C9.

- 424 − 8 = 416


### direct — Làm thẳng

Ví dụ: **102 − 87 = 15**. Tách 87 thành các phần dễ trừ. Tính lần lượt từ trái sang phải.

Mốc hiện hành: 6552–6552 ms. Runtime: stage_ready, 20 câu.

- Tính phần chục 102 − 80 = 22

- Tính phần đơn vị 22 − 7 = 15


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**401 − 75 = 326**; mốc 6552 ms; nguồn C9.

- 401 − 70 = 331

- 331 − 5 = 326

## C9a / main — 3 chữ số + 2 chữ số, nhớ hai hàng

Nguồn: C9a. Kho đại diện compile: 768; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **126 + 74 = 200**. Tách 74 thành các phần dễ cộng. Tính lần lượt từ trái sang phải.

- Tính phần chục 126 + 70 = 196

- Tính phần đơn vị 196 + 4 = 200


### place-1 — Tính phần chục

Ví dụ: **126 + 70 = 196**. Cộng 70 vào 126.

Mốc hiện hành: 4260–4260 ms. Runtime: stage_ready, 20 câu.

-  126 + 70 = 196


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**50 + 685 = 735**; mốc 4260 ms; nguồn C9a.

- 685 + 50 = 735


### place-0 — Tính phần đơn vị

Ví dụ: **196 + 4 = 200**. Cộng 4 vào 196.

Mốc hiện hành: 4260–4260 ms. Runtime: stage_ready, 20 câu.

-  196 + 4 = 200


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**612 + 9 = 621**; mốc 4260 ms; nguồn C9a.

- 612 + 9 = 621


### direct — Làm thẳng

Ví dụ: **126 + 74 = 200**. Tách 74 thành các phần dễ cộng. Tính lần lượt từ trái sang phải.

Mốc hiện hành: 7020–7020 ms. Runtime: stage_ready, 20 câu.

- Tính phần chục 126 + 70 = 196

- Tính phần đơn vị 196 + 4 = 200


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**88 + 373 = 461**; mốc 7020 ms; nguồn C9a.

- 373 + 80 = 453

- 453 + 8 = 461

## C10 / main — 3 chữ số + 3 chữ số, có nhớ

Nguồn: C10. Kho đại diện compile: 768; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **126 + 107 = 233**. Tách 107 thành các phần dễ cộng. Tính lần lượt từ trái sang phải.

- Tính phần trăm 126 + 100 = 226

- Tính phần đơn vị 226 + 7 = 233


### place-2 — Tính phần trăm

Ví dụ: **126 + 100 = 226**. Cộng 100 vào 126.

Mốc hiện hành: 3600–4650 ms. Runtime: stage_ready, 20 câu.

-  126 + 100 = 226


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**632 + 800 = 1432**; mốc 3600 ms; nguồn C10.

- 632 + 800 = 1432


### place-1 — Tính phần chục

Ví dụ: **216 + 40 = 256**. Cộng 40 vào 216.

Mốc hiện hành: 3600–3600 ms. Runtime: stage_ready, 20 câu.

-  216 + 40 = 256


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**50 + 1696 = 1746**; mốc 3600 ms; nguồn C10.

- 1696 + 50 = 1746


### place-0 — Tính phần đơn vị

Ví dụ: **226 + 7 = 233**. Cộng 7 vào 226.

Mốc hiện hành: 3600–4650 ms. Runtime: stage_ready, 20 câu.

-  226 + 7 = 233


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**6 + 578 = 584**; mốc 3600 ms; nguồn C10.

- 578 + 6 = 584


**5 + 1455 = 1460**; mốc 3600 ms; nguồn C10.

- 1455 + 5 = 1460


### direct — Làm thẳng

Ví dụ: **126 + 107 = 233**. Tách 107 thành các phần dễ cộng. Tính lần lượt từ trái sang phải.

Mốc hiện hành: 7800–7800 ms. Runtime: stage_ready, 20 câu.

- Tính phần trăm 126 + 100 = 226

- Tính phần đơn vị 226 + 7 = 233


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**178 + 674 = 852**; mốc 7800 ms; nguồn C10.

- 674 + 100 = 774

- 774 + 70 = 844

- 844 + 8 = 852

## C11 / main — 3 chữ số − 3 chữ số, có mượn

Nguồn: C11. Kho đại diện compile: 768; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **502 − 489 = 13**. Tách 489 thành các phần dễ trừ. Tính lần lượt từ trái sang phải.

- Tính phần trăm 502 − 400 = 102

- Tính phần chục 102 − 80 = 22

- Tính phần đơn vị 22 − 9 = 13


### place-2 — Tính phần trăm

Ví dụ: **502 − 400 = 102**. Lấy 502 trừ 400.

Mốc hiện hành: 3270–4332 ms. Runtime: stage_ready, 20 câu.

-  502 − 400 = 102


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**751 − 100 = 651**; mốc 4332 ms; nguồn C11.

- 751 − 100 = 651


### place-1 — Tính phần chục

Ví dụ: **102 − 80 = 22**. Lấy 102 trừ 80.

Mốc hiện hành: 4155–4155 ms. Runtime: stage_ready, 20 câu.

-  102 − 80 = 22


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**215 − 40 = 175**; mốc 4155 ms; nguồn C11.

- 215 − 40 = 175


### place-0 — Tính phần đơn vị

Ví dụ: **22 − 9 = 13**. Lấy 22 trừ 9.

Mốc hiện hành: 4155–5748 ms. Runtime: stage_ready, 20 câu.

-  22 − 9 = 13


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**471 − 2 = 469**; mốc 4155 ms; nguồn C11.

- 471 − 2 = 469


### direct — Làm thẳng

Ví dụ: **502 − 489 = 13**. Tách 489 thành các phần dễ trừ. Tính lần lượt từ trái sang phải.

Mốc hiện hành: 8580–8580 ms. Runtime: stage_ready, 20 câu.

- Tính phần trăm 502 − 400 = 102

- Tính phần chục 102 − 80 = 22

- Tính phần đơn vị 22 − 9 = 13


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**873 − 424 = 449**; mốc 8580 ms; nguồn C11.

- 873 − 400 = 473

- 473 − 20 = 453

- 453 − 4 = 449

## C12 / −(+(n,n),n) — 4 chữ số + 3 chữ số, hoặc chuỗi 3 số

Nguồn: C12. Kho đại diện compile: 386; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **585 + 112 − 597 = 100**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

- Cộng hoặc trừ các phần vừa tính 585 + 112 = 697

- Cộng hoặc trừ các phần vừa tính 697 − 597 = 100


### rootl — Ghép các kết quả trung gian

Ví dụ: **585 + 112 = 697**. Cộng 112 vào 585.

Mốc hiện hành: 5820–5820 ms. Runtime: stage_ready, 20 câu.

-  Tách 112 = 100 + 10 + 2.

-  585 + 100 = 685

-  685 + 10 = 695

-  695 + 2 = 697


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**555 + 243 = 798**; mốc 5820 ms; nguồn C12.

- Tách 243 = 200 + 40 + 3.

- 555 + 200 = 755

- 755 + 40 = 795

- 795 + 3 = 798


### root — Ghép các kết quả trung gian

Ví dụ: **697 − 597 = 100**. Lấy 697 trừ 597.

Mốc hiện hành: 5820–5820 ms. Runtime: stage_ready, 20 câu.

-  Tách 597 = 500 + 90 + 7.

-  697 − 500 = 197

-  197 − 90 = 107

-  107 − 7 = 100


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**974 − 828 = 146**; mốc 5820 ms; nguồn C12.

- Tách 828 = 800 + 20 + 8.

- 974 − 800 = 174

- 174 − 20 = 154

- 154 − 8 = 146


**1005 − 676 = 329**; mốc 5820 ms; nguồn C12.

- Tách 676 = 600 + 70 + 6.

- 1005 − 600 = 405

- 405 − 70 = 335

- 335 − 6 = 329


### direct — Làm thẳng

Ví dụ: **585 + 112 − 597 = 100**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

Mốc hiện hành: 10140–10140 ms. Runtime: stage_ready, 20 câu.

- Cộng hoặc trừ các phần vừa tính 585 + 112 = 697

- Cộng hoặc trừ các phần vừa tính 697 − 597 = 100


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**668 + 314 − 763 = 219**; mốc 10140 ms; nguồn C12.

- 668 + 314 = 982

- 982 − 763 = 219

## C12 / main — 4 chữ số + 3 chữ số, hoặc chuỗi 3 số

Nguồn: C12. Kho đại diện compile: 382; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **1186 + 165 = 1351**. Tách 165 thành các phần dễ cộng. Tính lần lượt từ trái sang phải.

- Tính phần trăm 1186 + 100 = 1286

- Tính phần chục 1286 + 60 = 1346

- Tính phần đơn vị 1346 + 5 = 1351


### place-2 — Tính phần trăm

Ví dụ: **1186 + 100 = 1286**. Cộng 100 vào 1186.

Mốc hiện hành: 4380–5820 ms. Runtime: stage_ready, 20 câu.

-  1186 + 100 = 1286


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**9966 + 700 = 10666**; mốc 4380 ms; nguồn C12.

- 9966 + 700 = 10666


### place-1 — Tính phần chục

Ví dụ: **1286 + 60 = 1346**. Cộng 60 vào 1286.

Mốc hiện hành: 4380–4380 ms. Runtime: stage_ready, 20 câu.

-  1286 + 60 = 1346


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**30 + 8352 = 8382**; mốc 4380 ms; nguồn C12.

- 8352 + 30 = 8382


**10875 + 80 = 10955**; mốc 4380 ms; nguồn C12.

- 10875 + 80 = 10955


### place-0 — Tính phần đơn vị

Ví dụ: **1346 + 5 = 1351**. Cộng 5 vào 1346.

Mốc hiện hành: 4380–5820 ms. Runtime: stage_ready, 20 câu.

-  1346 + 5 = 1351


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**9 + 10264 = 10273**; mốc 4380 ms; nguồn C12.

- 10264 + 9 = 10273


### direct — Làm thẳng

Ví dụ: **1186 + 165 = 1351**. Tách 165 thành các phần dễ cộng. Tính lần lượt từ trái sang phải.

Mốc hiện hành: 10140–10140 ms. Runtime: stage_ready, 20 câu.

- Tính phần trăm 1186 + 100 = 1286

- Tính phần chục 1286 + 60 = 1346

- Tính phần đơn vị 1346 + 5 = 1351


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**5322 + 589 = 5911**; mốc 10140 ms; nguồn C12.

- 5322 + 500 = 5822

- 5822 + 80 = 5902

- 5902 + 9 = 5911

## C13 / main — 4 chữ số + 4 chữ số, có nhớ

Nguồn: C13. Kho đại diện compile: 768; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **1049 + 1156 = 2205**. Tách 1156 thành các phần dễ cộng. Tính lần lượt từ trái sang phải.

- Tính phần nghìn 1049 + 1000 = 2049

- Tính phần trăm 2049 + 100 = 2149

- Tính phần chục 2149 + 50 = 2199

- Tính phần đơn vị 2199 + 6 = 2205


### place-3 — Tính phần nghìn

Ví dụ: **1049 + 1000 = 2049**. Cộng 1000 vào 1049.

Mốc hiện hành: 4050–6600 ms. Runtime: stage_ready, 20 câu.

-  1049 + 1000 = 2049


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**2000 + 4667 = 6667**; mốc 4050 ms; nguồn C13.

- 4667 + 2000 = 6667


### place-2 — Tính phần trăm

Ví dụ: **2049 + 100 = 2149**. Cộng 100 vào 2049.

Mốc hiện hành: 4050–4900.2 ms. Runtime: stage_ready, 20 câu.

-  2049 + 100 = 2149


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**7471 + 300 = 7771**; mốc 4050 ms; nguồn C13.

- 7471 + 300 = 7771


**800 + 10695 = 11495**; mốc 4050 ms; nguồn C13.

- 10695 + 800 = 11495


### place-1 — Tính phần chục

Ví dụ: **2149 + 50 = 2199**. Cộng 50 vào 2149.

Mốc hiện hành: 4050–4900.2 ms. Runtime: stage_ready, 20 câu.

-  2149 + 50 = 2199


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**10954 + 40 = 10994**; mốc 4050 ms; nguồn C13.

- 10954 + 40 = 10994


### place-0 — Tính phần đơn vị

Ví dụ: **2199 + 6 = 2205**. Cộng 6 vào 2199.

Mốc hiện hành: 4050–6600 ms. Runtime: stage_ready, 20 câu.

-  2199 + 6 = 2205


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**8953 + 7 = 8960**; mốc 4900.2 ms; nguồn C13.

- 8953 + 7 = 8960


**9 + 10011 = 10020**; mốc 4050 ms; nguồn C13.

- 10011 + 9 = 10020


### direct — Làm thẳng

Ví dụ: **1049 + 1156 = 2205**. Tách 1156 thành các phần dễ cộng. Tính lần lượt từ trái sang phải.

Mốc hiện hành: 11700–11700 ms. Runtime: stage_ready, 20 câu.

- Tính phần nghìn 1049 + 1000 = 2049

- Tính phần trăm 2049 + 100 = 2149

- Tính phần chục 2149 + 50 = 2199

- Tính phần đơn vị 2199 + 6 = 2205


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**2452 + 4848 = 7300**; mốc 11700 ms; nguồn C13.

- 4848 + 2000 = 6848

- 6848 + 400 = 7248

- 7248 + 50 = 7298

- 7298 + 2 = 7300

## C14 / main — 4 chữ số − 4 chữ số, có mượn

Nguồn: C14. Kho đại diện compile: 768; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **2921 − 2622 = 299**. Tách 2622 thành các phần dễ trừ. Tính lần lượt từ trái sang phải.

- Tính phần nghìn 2921 − 2000 = 921

- Tính phần trăm 921 − 600 = 321

- Tính phần chục 321 − 20 = 301

- Tính phần đơn vị 301 − 2 = 299


### place-3 — Tính phần nghìn

Ví dụ: **2921 − 2000 = 921**. Lấy 2921 trừ 2000.

Mốc hiện hành: 3496.2–5892 ms. Runtime: stage_ready, 20 câu.

-  2921 − 2000 = 921


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**9054 − 5000 = 4054**; mốc 3496.2 ms; nguồn C14.

- 9054 − 5000 = 4054


### place-2 — Tính phần trăm

Ví dụ: **921 − 600 = 321**. Lấy 921 trừ 600.

Mốc hiện hành: 4494.599999999999–5617.8 ms. Runtime: stage_ready, 20 câu.

-  921 − 600 = 321


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**2840 − 500 = 2340**; mốc 5617.8 ms; nguồn C14.

- 2840 − 500 = 2340


### place-1 — Tính phần chục

Ví dụ: **321 − 20 = 301**. Lấy 321 trừ 20.

Mốc hiện hành: 4494.599999999999–5617.8 ms. Runtime: stage_ready, 20 câu.

-  321 − 20 = 301


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**3511 − 60 = 3451**; mốc 4494.599999999999 ms; nguồn C14.

- 3511 − 60 = 3451


### place-0 — Tính phần đơn vị

Ví dụ: **301 − 2 = 299**. Lấy 301 trừ 2.

Mốc hiện hành: 4494.599999999999–8088 ms. Runtime: stage_ready, 20 câu.

-  301 − 2 = 299


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**2976 − 7 = 2969**; mốc 4494.599999999999 ms; nguồn C14.

- 2976 − 7 = 2969


### direct — Làm thẳng

Ví dụ: **2921 − 2622 = 299**. Tách 2622 thành các phần dễ trừ. Tính lần lượt từ trái sang phải.

Mốc hiện hành: 12480–12480 ms. Runtime: stage_ready, 20 câu.

- Tính phần nghìn 2921 − 2000 = 921

- Tính phần trăm 921 − 600 = 321

- Tính phần chục 321 − 20 = 301

- Tính phần đơn vị 301 − 2 = 299


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**9281 − 4358 = 4923**; mốc 12480 ms; nguồn C14.

- 9281 − 4000 = 5281

- 5281 − 300 = 4981

- 4981 − 50 = 4931

- 4931 − 8 = 4923

## M1 / main — Bảng nhân 2–5

Nguồn: M1. Kho đại diện compile: 26; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **2 × 2 = 4**. 2 nhóm, mỗi nhóm có 2. Cộng các nhóm hoặc nhớ bảng nhân.

- Cộng các nhóm 2 + 2 = 4

-  2 × 2 = 4


### direct — Làm thẳng

Ví dụ: **2 × 2 = 4**. 2 nhóm, mỗi nhóm có 2. Cộng các nhóm hoặc nhớ bảng nhân.

Mốc hiện hành: 1872–1872 ms. Runtime: stage_ready, 20 câu.

- Cộng các nhóm 2 + 2 = 4

-  2 × 2 = 4


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**4 × 4 = 16**; mốc 1872 ms; nguồn M1.

- 4 × 4 = 16

## M2 / main — Bảng nhân 6–9

Nguồn: M2. Kho đại diện compile: 22; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **6 × 3 = 18**. 6 nhóm, mỗi nhóm có 3. Cộng các nhóm hoặc nhớ bảng nhân.

- Cộng các nhóm 3 + 3 + 3 + 3 + 3 + 3 = 18

-  6 × 3 = 18


### direct — Làm thẳng

Ví dụ: **6 × 3 = 18**. 6 nhóm, mỗi nhóm có 3. Cộng các nhóm hoặc nhớ bảng nhân.

Mốc hiện hành: 2496–2496 ms. Runtime: stage_ready, 20 câu.

- Cộng các nhóm 3 + 3 + 3 + 3 + 3 + 3 = 18

-  6 × 3 = 18


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**5 × 6 = 30**; mốc 2496 ms; nguồn M2.

- 6 × 5 = 30

## M3 / main — 2 chữ số × 1 chữ số, không nhớ

Nguồn: M3. Kho đại diện compile: 29; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **11 × 2 = 22**. Tách một số thành phần chục và đơn vị. Nhân từng phần, rồi cộng lại.

- Nhân phần chục 2 × 10 = 20

- Cộng các kết quả vừa nhân 20 + 2 = 22


### direct — Làm thẳng

Ví dụ: **11 × 2 = 22**. Tách một số thành phần chục và đơn vị. Nhân từng phần, rồi cộng lại.

Mốc hiện hành: 3432–3432 ms. Runtime: stage_ready, 20 câu.

- Nhân phần chục 2 × 10 = 20

- Cộng các kết quả vừa nhân 20 + 2 = 22


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**21 × 3 = 63**; mốc 3432 ms; nguồn M3.

- 3 × 20 = 60

- 60 + 3 = 63


**2 × 34 = 68**; mốc 3432 ms; nguồn M3.

- 2 × 30 = 60

- 2 × 4 = 8

- 60 + 8 = 68

## M4 / main — Nhân 11

Nguồn: M4. Kho đại diện compile: 79; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **34 × 11 = 374**. Nhân với 10 trước, rồi cộng thêm 34 một lần nữa.

- Nhân với 10 34 × 10 = 340

- Cộng thêm số ban đầu 340 + 34 = 374


### times10 — Nhân với 10

Ví dụ: **34 × 10 = 340**. Nhân 34 với 10: viết thêm một chữ số 0 vào bên phải.

Mốc hiện hành: 2100–2100 ms. Runtime: stage_ready, 20 câu.

-  Nhân với 10: thêm 1 chữ số 0 vào bên phải số 34.

-  34 × 10 = 340


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**10 × 15 = 150**; mốc 2100 ms; nguồn M4.

- Nhân với 10: thêm 1 chữ số 0 vào bên phải số 15.

- 15 × 10 = 150


### add-original — Cộng thêm số ban đầu

Ví dụ: **340 + 34 = 374**. Đã có 34 × 10 = 340. Bây giờ cộng thêm số ban đầu.

Mốc hiện hành: 3300–3300 ms. Runtime: stage_ready, 20 câu.

-  Tách 34 = 30 + 4.

-  340 + 30 = 370

-  370 + 4 = 374


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**74 + 740 = 814**; mốc 3300 ms; nguồn M4.

- Tách 74 = 70 + 4.

- 740 + 70 = 810

- 810 + 4 = 814


### direct — Làm thẳng

Ví dụ: **34 × 11 = 374**. Nhân với 10 trước, rồi cộng thêm 34 một lần nữa.

Mốc hiện hành: 3900–3900 ms. Runtime: stage_ready, 20 câu.

- Nhân với 10 34 × 10 = 340

- Cộng thêm số ban đầu 340 + 34 = 374


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**11 × 52 = 572**; mốc 3900 ms; nguồn M4.

- 52 × 10 = 520

- 520 + 52 = 572

## M4a / main — 2 chữ số nhỏ × 3 hoặc 4, có nhớ

Nguồn: M4a. Kho đại diện compile: 39; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **14 × 3 = 42**. Tách một số thành phần chục và đơn vị. Nhân từng phần, rồi cộng lại.

- Nhân phần chục 3 × 10 = 30

- Nhân phần đơn vị 3 × 4 = 12

- Cộng các kết quả vừa nhân 30 + 12 = 42


### direct — Làm thẳng

Ví dụ: **14 × 3 = 42**. Tách một số thành phần chục và đơn vị. Nhân từng phần, rồi cộng lại.

Mốc hiện hành: 4368–4368 ms. Runtime: stage_ready, 20 câu.

- Nhân phần chục 3 × 10 = 30

- Nhân phần đơn vị 3 × 4 = 12

- Cộng các kết quả vừa nhân 30 + 12 = 42


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**4 × 39 = 156**; mốc 4368 ms; nguồn M4a.

- 4 × 30 = 120

- 4 × 9 = 36

- 120 + 36 = 156

## M5 / times5 — ×25 hai chữ số / ×5 ba chữ số

Nguồn: M5. Kho đại diện compile: 448; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **246 × 5 = 1230**. Nhân 5 bằng cách chia đôi, rồi nhân với 10.

- Chia đôi 246 ÷ 2 = 123

- Nhân với số tròn 123 × 10 = 1230


### halve — Chia đôi

Ví dụ: **246 ÷ 2 = 123**. Chia 246 cho 2.

Mốc hiện hành: 3885–3885 ms. Runtime: stage_ready, 20 câu.

-  Tách 246 = 240 + 6.

-  240 ÷ 2 = 120

-  6 ÷ 2 = 3

-  120 + 3 = 123


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**142 ÷ 2 = 71**; mốc 3885 ms; nguồn M5.

- Tách 142 = 140 + 2.

- 140 ÷ 2 = 70

- 2 ÷ 2 = 1

- 70 + 1 = 71


### shift — Nhân với số tròn

Ví dụ: **123 × 10 = 1230**. Nhân 123 với 10.

Mốc hiện hành: 2295–2295 ms. Runtime: stage_ready, 20 câu.

-  Nhân với 10: thêm 1 chữ số 0 vào bên phải số 123.

-  123 × 10 = 1230


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**249 × 10 = 2490**; mốc 2295 ms; nguồn M5.

- Nhân với 10: thêm 1 chữ số 0 vào bên phải số 249.

- 249 × 10 = 2490


### direct — Làm thẳng

Ví dụ: **246 × 5 = 1230**. Nhân 5 bằng cách chia đôi, rồi nhân với 10.

Mốc hiện hành: 4680–4680 ms. Runtime: stage_ready, 20 câu.

- Chia đôi 246 ÷ 2 = 123

- Nhân với số tròn 123 × 10 = 1230


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**920 × 5 = 4600**; mốc 4680 ms; nguồn M5.

- 920 ÷ 2 = 460

- 460 × 10 = 4600

## M5 / times25 — ×25 hai chữ số / ×5 ba chữ số

Nguồn: M5. Kho đại diện compile: 22; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **36 × 25 = 900**. Nhân 25 bằng cách chia cho 4, rồi nhân với 100.

- Chia cho 4 36 ÷ 4 = 9

- Nhân với số tròn 9 × 100 = 900


### quarter — Chia cho 4

Ví dụ: **36 ÷ 4 = 9**. Chia cho 4 bằng hai lần chia đôi.

Mốc hiện hành: 4225.8–4225.8 ms. Runtime: stage_ready, 20 câu.

-  Chia cho 4 bằng hai lần chia đôi.

-  36 ÷ 2 = 18

-  18 ÷ 2 = 9


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**48 ÷ 4 = 12**; mốc 4225.8 ms; nguồn M5.

- Chia cho 4 bằng hai lần chia đôi.

- 48 ÷ 2 = 24

- 24 ÷ 2 = 12


### direct — Làm thẳng

Ví dụ: **36 × 25 = 900**. Nhân 25 bằng cách chia cho 4, rồi nhân với 100.

Mốc hiện hành: 4680–4680 ms. Runtime: stage_ready, 20 câu.

- Chia cho 4 36 ÷ 4 = 9

- Nhân với số tròn 9 × 100 = 900


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**84 × 25 = 2100**; mốc 4680 ms; nguồn M5.

- 84 ÷ 4 = 21

- 21 × 100 = 2100

## M6 / main — 2 chữ số × 1 chữ số, có nhớ

Nguồn: M6. Kho đại diện compile: 477; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **14 × 3 = 42**. Tách một số thành phần chục và đơn vị. Nhân từng phần, rồi cộng lại.

- Nhân phần chục 3 × 10 = 30

- Nhân phần đơn vị 3 × 4 = 12

- Cộng các kết quả vừa nhân 30 + 12 = 42


### product-1 — Nhân phần chục

Ví dụ: **3 × 10 = 30**. Nhân 3 với 10.

Mốc hiện hành: 2809.7999999999997–2809.7999999999997 ms. Runtime: stage_ready, 20 câu.

-  Nhân với 10: thêm 1 chữ số 0 vào bên phải số 3.

-  3 × 10 = 30


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**80 × 7 = 560**; mốc 2809.7999999999997 ms; nguồn M6.

- 7 × 80 = 560


**3 × 10 = 30**; mốc 2809.7999999999997 ms; nguồn M6.

- Nhân với 10: thêm 1 chữ số 0 vào bên phải số 3.

- 3 × 10 = 30


### product-0 — Nhân phần đơn vị

Ví dụ: **3 × 4 = 12**. Nhân 3 với 4.

Mốc hiện hành: 2373–2373 ms. Runtime: stage_ready, 20 câu.

-  3 × 4 = 12


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**6 × 3 = 18**; mốc 2373 ms; nguồn M6.

- 6 × 3 = 18


### sum-1 — Cộng các tích thành phần

Ví dụ: **30 + 12 = 42**. Cộng 12 vào 30.

Mốc hiện hành: 2809.7999999999997–2809.7999999999997 ms. Runtime: stage_ready, 20 câu.

-  Tách 12 = 10 + 2.

-  30 + 10 = 40

-  40 + 2 = 42


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**12 + 540 = 552**; mốc 2809.7999999999997 ms; nguồn M6.

- Tách 12 = 10 + 2.

- 540 + 10 = 550

- 550 + 2 = 552


### direct — Làm thẳng

Ví dụ: **14 × 3 = 42**. Tách một số thành phần chục và đơn vị. Nhân từng phần, rồi cộng lại.

Mốc hiện hành: 4992–4992 ms. Runtime: stage_ready, 20 câu.

- Nhân phần chục 3 × 10 = 30

- Nhân phần đơn vị 3 × 4 = 12

- Cộng các kết quả vừa nhân 30 + 12 = 42


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**7 × 14 = 98**; mốc 4992 ms; nguồn M6.

- 7 × 10 = 70

- 7 × 4 = 28

- 70 + 28 = 98

## M7 / main — 12–19 × 12–19

Nguồn: M7. Kho đại diện compile: 36; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **12 × 12 = 144**. Tách một số thành phần chục và đơn vị. Nhân từng phần, rồi cộng lại.

- Nhân phần chục 12 × 10 = 120

- Nhân phần đơn vị 12 × 2 = 24

- Cộng các kết quả vừa nhân 120 + 24 = 144


### product-0 — Nhân phần đơn vị

Ví dụ: **12 × 2 = 24**. Nhân 12 với 2.

Mốc hiện hành: 3865.7999999999997–3865.7999999999997 ms. Runtime: stage_ready, 20 câu.

-  Tách 12 = 10 + 2.

-  10 × 2 = 20

-  2 × 2 = 4

-  20 + 4 = 24


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**19 × 6 = 114**; mốc 3865.7999999999997 ms; nguồn M7.

- Tách 19 = 10 + 9.

- 10 × 6 = 60

- 9 × 6 = 54

- 60 + 54 = 114


### direct — Làm thẳng

Ví dụ: **12 × 12 = 144**. Tách một số thành phần chục và đơn vị. Nhân từng phần, rồi cộng lại.

Mốc hiện hành: 7020–7020 ms. Runtime: stage_ready, 20 câu.

- Nhân phần chục 12 × 10 = 120

- Nhân phần đơn vị 12 × 2 = 24

- Cộng các kết quả vừa nhân 120 + 24 = 144


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**19 × 15 = 285**; mốc 7020 ms; nguồn M7.

- 15 × 10 = 150

- 15 × 9 = 135

- 150 + 135 = 285

## M8 / main — Số gần 100

Nguồn: M8. Kho đại diện compile: 171; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **91 × 91 = 8281**. Tính với 100 trước, rồi bù lại phần chênh.

- Nhân với 100 91 × 100 = 9100

- Tính phần chênh so với 100 91 × 9 = 819

- Ghép phần chênh 9100 − 819 = 8281


### gap — Tính phần chênh so với 100

Ví dụ: **91 × 9 = 819**. Nhân 91 với 9.

Mốc hiện hành: 4200–4200 ms. Runtime: stage_ready, 20 câu.

-  Tách 91 = 90 + 1.

-  90 × 9 = 810

-  1 × 9 = 9

-  810 + 9 = 819


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**104 × 4 = 416**; mốc 4200 ms; nguồn M8.

- Tách 104 = 100 + 4.

- 100 × 4 = 400

- 4 × 4 = 16

- 400 + 16 = 416


### combine — Ghép phần chênh

Ví dụ: **9100 − 819 = 8281**. Lấy 9100 trừ 819.

Mốc hiện hành: 4200–6225 ms. Runtime: stage_ready, 20 câu.

-  Tách 819 = 800 + 10 + 9.

-  9100 − 800 = 8300

-  8300 − 10 = 8290

-  8290 − 9 = 8281


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**9300 + 372 = 9672**; mốc 4200 ms; nguồn M8.

- Tách 372 = 300 + 70 + 2.

- 9300 + 300 = 9600

- 9600 + 70 = 9670

- 9670 + 2 = 9672


**10900 − 654 = 10246**; mốc 4200 ms; nguồn M8.

- Tách 654 = 600 + 50 + 4.

- 10900 − 600 = 10300

- 10300 − 50 = 10250

- 10250 − 4 = 10246


### direct — Làm thẳng

Ví dụ: **91 × 91 = 8281**. Tính với 100 trước, rồi bù lại phần chênh.

Mốc hiện hành: 7800–7800 ms. Runtime: stage_ready, 20 câu.

- Nhân với 100 91 × 100 = 9100

- Tính phần chênh so với 100 91 × 9 = 819

- Ghép phần chênh 9100 − 819 = 8281


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**103 × 108 = 11124**; mốc 7800 ms; nguồn M8.

- 108 × 100 = 10800

- 108 × 3 = 324

- 10800 + 324 = 11124

## M9 / main — 3 chữ số × 1 chữ số

Nguồn: M9. Kho đại diện compile: 768; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **105 × 3 = 315**. Tách một số thành phần chục và đơn vị. Nhân từng phần, rồi cộng lại.

- Nhân phần trăm 3 × 100 = 300

- Nhân phần đơn vị 3 × 5 = 15

- Cộng các kết quả vừa nhân 300 + 15 = 315


### product-2 — Nhân phần trăm

Ví dụ: **3 × 100 = 300**. Nhân 3 với 100.

Mốc hiện hành: 3017.4–5040 ms. Runtime: stage_ready, 20 câu.

-  Nhân với 100: thêm 2 chữ số 0 vào bên phải số 3.

-  3 × 100 = 300


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**4 × 100 = 400**; mốc 3859.7999999999997 ms; nguồn M9.

- Nhân với 100: thêm 2 chữ số 0 vào bên phải số 4.

- 4 × 100 = 400


### product-1 — Nhân phần chục

Ví dụ: **3 × 20 = 60**. Nhân 3 với 20.

Mốc hiện hành: 3017.4–3859.7999999999997 ms. Runtime: stage_ready, 20 câu.

-  3 × 20 = 60


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**3 × 90 = 270**; mốc 3270 ms; nguồn M9.

- 3 × 90 = 270


**10 × 7 = 70**; mốc 3017.4 ms; nguồn M9.

- Nhân với 10: thêm 1 chữ số 0 vào bên phải số 7.

- 7 × 10 = 70


### product-0 — Nhân phần đơn vị

Ví dụ: **3 × 5 = 15**. Nhân 3 với 5.

Mốc hiện hành: 2511.6–3270 ms. Runtime: stage_ready, 20 câu.

-  3 × 5 = 15


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**3 × 3 = 9**; mốc 2511.6 ms; nguồn M9.

- 3 × 3 = 9


### sum-1 — Cộng các tích thành phần

Ví dụ: **300 + 15 = 315**. Cộng 15 vào 300.

Mốc hiện hành: 3017.4–5040 ms. Runtime: stage_ready, 20 câu.

-  Tách 15 = 10 + 5.

-  300 + 10 = 310

-  310 + 5 = 315


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**70 + 700 = 770**; mốc 3017.4 ms; nguồn M9.

- 700 + 70 = 770


**4000 + 250 = 4250**; mốc 3017.4 ms; nguồn M9.

- Tách 250 = 200 + 50.

- 4000 + 200 = 4200

- 4200 + 50 = 4250


### sum-2 — Cộng các tích thành phần

Ví dụ: **360 + 3 = 363**. Cộng 3 vào 360.

Mốc hiện hành: 3017.4–3270 ms. Runtime: stage_ready, 20 câu.

-  360 + 3 = 363


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**27 + 660 = 687**; mốc 3017.4 ms; nguồn M9.

- Tách 27 = 20 + 7.

- 660 + 20 = 680

- 680 + 7 = 687


**1890 + 15 = 1905**; mốc 3017.4 ms; nguồn M9.

- Tách 15 = 10 + 5.

- 1890 + 10 = 1900

- 1900 + 5 = 1905


### direct — Làm thẳng

Ví dụ: **105 × 3 = 315**. Tách một số thành phần chục và đơn vị. Nhân từng phần, rồi cộng lại.

Mốc hiện hành: 8580–8580 ms. Runtime: stage_ready, 20 câu.

- Nhân phần trăm 3 × 100 = 300

- Nhân phần đơn vị 3 × 5 = 15

- Cộng các kết quả vừa nhân 300 + 15 = 315


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**379 × 3 = 1137**; mốc 8580 ms; nguồn M9.

- 3 × 300 = 900

- 3 × 70 = 210

- 3 × 9 = 27

- 900 + 210 = 1110

- 1110 + 27 = 1137

## M10 / main — 2 chữ số × 2 chữ số tổng quát

Nguồn: M10. Kho đại diện compile: 768; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **23 × 23 = 529**. Tách một số thành phần chục và đơn vị. Nhân từng phần, rồi cộng lại.

- Nhân phần chục 23 × 20 = 460

- Nhân phần đơn vị 23 × 3 = 69

- Cộng các kết quả vừa nhân 460 + 69 = 529


### product-1 — Nhân phần chục

Ví dụ: **23 × 20 = 460**. Nhân 23 với 20.

Mốc hiện hành: 4639.8–6210 ms. Runtime: stage_ready, 20 câu.

-  23 × 20 = 460


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**80 × 73 = 5840**; mốc 4639.8 ms; nguồn M10.

- 73 × 80 = 5840


### product-0 — Nhân phần đơn vị

Ví dụ: **23 × 3 = 69**. Nhân 23 với 3.

Mốc hiện hành: 4639.8–4639.8 ms. Runtime: stage_ready, 20 câu.

-  Tách 23 = 20 + 3.

-  20 × 3 = 60

-  3 × 3 = 9

-  60 + 9 = 69


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**4 × 23 = 92**; mốc 4639.8 ms; nguồn M10.

- Tách 23 = 20 + 3.

- 20 × 4 = 80

- 3 × 4 = 12

- 80 + 12 = 92


### sum-1 — Cộng các tích thành phần

Ví dụ: **460 + 69 = 529**. Cộng 69 vào 460.

Mốc hiện hành: 4639.8–6210 ms. Runtime: stage_ready, 20 câu.

-  Tách 69 = 60 + 9.

-  460 + 60 = 520

-  520 + 9 = 529


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**1620 + 54 = 1674**; mốc 6210 ms; nguồn M10.

- Tách 54 = 50 + 4.

- 1620 + 50 = 1670

- 1670 + 4 = 1674


**3850 + 275 = 4125**; mốc 4639.8 ms; nguồn M10.

- Tách 275 = 200 + 70 + 5.

- 3850 + 200 = 4050

- 4050 + 70 = 4120

- 4120 + 5 = 4125


### direct — Làm thẳng

Ví dụ: **23 × 23 = 529**. Tách một số thành phần chục và đơn vị. Nhân từng phần, rồi cộng lại.

Mốc hiện hành: 10920–10920 ms. Runtime: stage_ready, 20 câu.

- Nhân phần chục 23 × 20 = 460

- Nhân phần đơn vị 23 × 3 = 69

- Cộng các kết quả vừa nhân 460 + 69 = 529


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**25 × 37 = 925**; mốc 10920 ms; nguồn M10.

- 25 × 30 = 750

- 25 × 7 = 175

- 750 + 175 = 925

## M11 / main — 2 chữ số lớn × 2 chữ số lớn

Nguồn: M11. Kho đại diện compile: 768; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **56 × 56 = 3136**. Tách một số thành phần chục và đơn vị. Nhân từng phần, rồi cộng lại.

- Nhân phần chục 56 × 50 = 2800

- Nhân phần đơn vị 56 × 6 = 336

- Cộng các kết quả vừa nhân 2800 + 336 = 3136


### product-1 — Nhân phần chục

Ví dụ: **56 × 50 = 2800**. Nhân 56 với 50.

Mốc hiện hành: 5160–6990 ms. Runtime: stage_ready, 20 câu.

-  56 × 50 = 2800


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**80 × 87 = 6960**; mốc 5160 ms; nguồn M11.

- 87 × 80 = 6960


### product-0 — Nhân phần đơn vị

Ví dụ: **56 × 6 = 336**. Nhân 56 với 6.

Mốc hiện hành: 5160–5160 ms. Runtime: stage_ready, 20 câu.

-  Tách 56 = 50 + 6.

-  50 × 6 = 300

-  6 × 6 = 36

-  300 + 36 = 336


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**85 × 7 = 595**; mốc 5160 ms; nguồn M11.

- Tách 85 = 80 + 5.

- 80 × 7 = 560

- 5 × 7 = 35

- 560 + 35 = 595


### sum-1 — Cộng các tích thành phần

Ví dụ: **2800 + 336 = 3136**. Cộng 336 vào 2800.

Mốc hiện hành: 5160–6990 ms. Runtime: stage_ready, 20 câu.

-  Tách 336 = 300 + 30 + 6.

-  2800 + 300 = 3100

-  3100 + 30 = 3130

-  3130 + 6 = 3136


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**5580 + 248 = 5828**; mốc 5160 ms; nguồn M11.

- Tách 248 = 200 + 40 + 8.

- 5580 + 200 = 5780

- 5780 + 40 = 5820

- 5820 + 8 = 5828


### direct — Làm thẳng

Ví dụ: **56 × 56 = 3136**. Tách một số thành phần chục và đơn vị. Nhân từng phần, rồi cộng lại.

Mốc hiện hành: 12480–12480 ms. Runtime: stage_ready, 20 câu.

- Nhân phần chục 56 × 50 = 2800

- Nhân phần đơn vị 56 × 6 = 336

- Cộng các kết quả vừa nhân 2800 + 336 = 3136


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**99 × 72 = 7128**; mốc 12480 ms; nguồn M11.

- 72 × 90 = 6480

- 72 × 9 = 648

- 6480 + 648 = 7128

## M12 / main — 3 chữ số × 2 chữ số

Nguồn: M12. Kho đại diện compile: 768; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **113 × 13 = 1469**. Tách một số thành phần chục và đơn vị. Nhân từng phần, rồi cộng lại.

- Nhân phần chục 113 × 10 = 1130

- Nhân phần đơn vị 113 × 3 = 339

- Cộng các kết quả vừa nhân 1130 + 339 = 1469


### product-1 — Nhân phần chục

Ví dụ: **113 × 10 = 1130**. Nhân 113 với 10.

Mốc hiện hành: 6720–9330 ms. Runtime: stage_ready, 20 câu.

-  Nhân với 10: thêm 1 chữ số 0 vào bên phải số 113.

-  113 × 10 = 1130


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**515 × 40 = 20600**; mốc 6720 ms; nguồn M12.

- 515 × 40 = 20600


**10 × 318 = 3180**; mốc 6720 ms; nguồn M12.

- Nhân với 10: thêm 1 chữ số 0 vào bên phải số 318.

- 318 × 10 = 3180


### product-0 — Nhân phần đơn vị

Ví dụ: **113 × 3 = 339**. Nhân 113 với 3.

Mốc hiện hành: 6720–6720 ms. Runtime: stage_ready, 20 câu.

-  Tách 113 = 110 + 3.

-  110 × 3 = 330

-  3 × 3 = 9

-  330 + 9 = 339


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**5 × 233 = 1165**; mốc 6720 ms; nguồn M12.

- Tách 233 = 230 + 3.

- 230 × 5 = 1150

- 3 × 5 = 15

- 1150 + 15 = 1165


### sum-1 — Cộng các tích thành phần

Ví dụ: **1130 + 339 = 1469**. Cộng 339 vào 1130.

Mốc hiện hành: 6720–9330 ms. Runtime: stage_ready, 20 câu.

-  Tách 339 = 300 + 30 + 9.

-  1130 + 300 = 1430

-  1430 + 30 = 1460

-  1460 + 9 = 1469


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**990 + 6600 = 7590**; mốc 6720 ms; nguồn M12.

- Tách 990 = 900 + 90.

- 6600 + 900 = 7500

- 7500 + 90 = 7590


**4976 + 24880 = 29856**; mốc 6720 ms; nguồn M12.

- Tách 4976 = 4000 + 900 + 70 + 6.

- 24880 + 4000 = 28880

- 28880 + 900 = 29780

- 29780 + 70 = 29850

- 29850 + 6 = 29856


### direct — Làm thẳng

Ví dụ: **113 × 13 = 1469**. Tách một số thành phần chục và đơn vị. Nhân từng phần, rồi cộng lại.

Mốc hiện hành: 17160–17160 ms. Runtime: stage_ready, 20 câu.

- Nhân phần chục 113 × 10 = 1130

- Nhân phần đơn vị 113 × 3 = 339

- Cộng các kết quả vừa nhân 1130 + 339 = 1469


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**159 × 21 = 3339**; mốc 17160 ms; nguồn M12.

- 159 × 20 = 3180

- 3180 + 159 = 3339


**47 × 219 = 10293**; mốc 17160 ms; nguồn M12.

- 219 × 40 = 8760

- 219 × 7 = 1533

- 8760 + 1533 = 10293

## D1 / main — Chia hết cho 2–5

Nguồn: D1. Kho đại diện compile: 28; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **6 ÷ 2 = 3**. Tìm số nhân với 2 để được 6.

-  Dùng bảng nhân 2: 2 × 3 = 6

-  6 ÷ 2 = 3


### direct — Làm thẳng

Ví dụ: **6 ÷ 2 = 3**. Tìm số nhân với 2 để được 6.

Mốc hiện hành: 2340–2340 ms. Runtime: stage_ready, 20 câu.

-  Dùng bảng nhân 2: 2 × 3 = 6

-  6 ÷ 2 = 3


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**30 ÷ 5 = 6**; mốc 2340 ms; nguồn D1.

- Dùng bảng nhân 5: 5 × 6 = 30

- 30 ÷ 5 = 6


**36 ÷ 4 = 9**; mốc 2340 ms; nguồn D1.

- Chia cho 4 bằng hai lần chia đôi.

- 36 ÷ 2 = 18

- 18 ÷ 2 = 9

## D2 / main — Chia hết bảng 6–9

Nguồn: D2. Kho đại diện compile: 28; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **21 ÷ 7 = 3**. Tìm số nhân với 7 để được 21.

-  Dùng bảng nhân 7: 7 × 3 = 21

-  21 ÷ 7 = 3


### direct — Làm thẳng

Ví dụ: **21 ÷ 7 = 3**. Tìm số nhân với 7 để được 21.

Mốc hiện hành: 3120–3120 ms. Runtime: stage_ready, 20 câu.

-  Dùng bảng nhân 7: 7 × 3 = 21

-  21 ÷ 7 = 3


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**72 ÷ 9 = 8**; mốc 3120 ms; nguồn D2.

- Dùng bảng nhân 9: 9 × 8 = 72

- 72 ÷ 9 = 8

## D3 / main — Số dư (2 chữ số ÷ 1 chữ số)

Nguồn: D3. Kho đại diện compile: 453; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **Dư của 73 ÷ 3 = 1**. Tìm phần chia hết trước. Phần còn lại chính là số dư.

- Tìm thương nguyên Thương nguyên của 73 ÷ 3 = 24

- Tính phần đã chia hết 24 × 3 = 72

- Tính số dư 73 − 72 = 1


### quotient — Tìm thương nguyên

Ví dụ: **Thương nguyên của 73 ÷ 3 = 24**. Trong 73 có bao nhiêu nhóm đủ 3? Phần lẻ để lại.

Mốc hiện hành: 2560.2–2560.2 ms. Runtime: stage_ready, 20 câu.

- Lấy 24 nhóm, mỗi nhóm 3 24 × 3 = 72

- Phần còn lại 73 − 72 = 1


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**Thương nguyên của 59 ÷ 7 = 8**; mốc 2560.2 ms; nguồn D3.

- Thương nguyên của 59 ÷ 7 = 8


### multiple — Tính phần đã chia hết

Ví dụ: **24 × 3 = 72**. Nhân 24 với 3.

Mốc hiện hành: 2560.2–2560.2 ms. Runtime: stage_ready, 20 câu.

-  Tách 24 = 20 + 4.

-  20 × 3 = 60

-  4 × 3 = 12

-  60 + 12 = 72


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**4 × 8 = 32**; mốc 2560.2 ms; nguồn D3.

- 8 × 4 = 32


**12 × 4 = 48**; mốc 2560.2 ms; nguồn D3.

- Tách 12 = 10 + 2.

- 10 × 4 = 40

- 2 × 4 = 8

- 40 + 8 = 48


### remainder — Tính số dư

Ví dụ: **73 − 72 = 1**. Lấy 73 trừ 72.

Mốc hiện hành: 2560.2–2560.2 ms. Runtime: stage_ready, 20 câu.

-  Tách 72 = 70 + 2.

-  73 − 70 = 3

-  3 − 2 = 1


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**73 − 72 = 1**; mốc 2560.2 ms; nguồn D3.

- Tách 72 = 70 + 2.

- 73 − 70 = 3

- 3 − 2 = 1


### direct — Làm thẳng

Ví dụ: **Dư của 73 ÷ 3 = 1**. Tìm phần chia hết trước. Phần còn lại chính là số dư.

Mốc hiện hành: 4680–4680 ms. Runtime: stage_ready, 20 câu.

- Tìm thương nguyên Thương nguyên của 73 ÷ 3 = 24

- Tính phần đã chia hết 24 × 3 = 72

- Tính số dư 73 − 72 = 1


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**Dư của 35 ÷ 3 = 2**; mốc 4680 ms; nguồn D3.

- Thương nguyên của 35 ÷ 3 = 11

- 11 × 3 = 33

- 35 − 33 = 2

## D4 / main — 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số

Nguồn: D4. Kho đại diện compile: 84; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **52 ÷ 4 = 13**. Chia phần lớn trước, rồi chia phần còn lại. Cộng hai phần thương.

- Tìm phần chục của thương Phần chục của thương 52 ÷ 4 = 10

- Nhân lại phần thương đã tìm 4 × 10 = 40

- Tính phần còn lại 52 − 40 = 12

- Chia phần còn lại 12 ÷ 4 = 3

- Cộng hai phần thương 10 + 3 = 13


### estimate — Tìm phần chục của thương

Ví dụ: **Phần chục của thương 52 ÷ 4 = 10**. Chia 52 cho 4: tìm phần tròn chục trước, phần còn lại sẽ tính sau.

Mốc hiện hành: 2348.4–2348.4 ms. Runtime: stage_ready, 20 câu.

- Lấy 10 nhóm, mỗi nhóm 4 10 × 4 = 40

- Phần còn lại 52 − 40 = 12


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**Phần chục của thương 112 ÷ 4 = 20**; mốc 2348.4 ms; nguồn D4.

- Phần chục của thương 112 ÷ 4 = 20


### left — Tính phần còn lại

Ví dụ: **52 − 40 = 12**. Lấy 52 trừ 40.

Mốc hiện hành: 2348.4–2348.4 ms. Runtime: stage_ready, 20 câu.

-  52 − 40 = 12


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**171 − 90 = 81**; mốc 2348.4 ms; nguồn D4.

- 171 − 90 = 81


**184 − 160 = 24**; mốc 2348.4 ms; nguồn D4.

- Tách 160 = 100 + 60.

- 184 − 100 = 84

- 84 − 60 = 24


### units — Chia phần còn lại

Ví dụ: **12 ÷ 4 = 3**. Chia 12 cho 4.

Mốc hiện hành: 2348.4–2348.4 ms. Runtime: stage_ready, 20 câu.

-  Chia cho 4 bằng hai lần chia đôi.

-  12 ÷ 2 = 6

-  6 ÷ 2 = 3


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**36 ÷ 9 = 4**; mốc 2348.4 ms; nguồn D4.

- Dùng bảng nhân 9: 9 × 4 = 36

- 36 ÷ 9 = 4


**28 ÷ 4 = 7**; mốc 2348.4 ms; nguồn D4.

- Chia cho 4 bằng hai lần chia đôi.

- 28 ÷ 2 = 14

- 14 ÷ 2 = 7


### direct — Làm thẳng

Ví dụ: **52 ÷ 4 = 13**. Chia phần lớn trước, rồi chia phần còn lại. Cộng hai phần thương.

Mốc hiện hành: 5460–5460 ms. Runtime: stage_ready, 20 câu.

- Tìm phần chục của thương Phần chục của thương 52 ÷ 4 = 10

- Nhân lại phần thương đã tìm 4 × 10 = 40

- Tính phần còn lại 52 − 40 = 12

- Chia phần còn lại 12 ÷ 4 = 3

- Cộng hai phần thương 10 + 3 = 13


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**72 ÷ 4 = 18**; mốc 5460 ms; nguồn D4.

- Phần chục của thương 72 ÷ 4 = 10

- 4 × 10 = 40

- 72 − 40 = 32

- 32 ÷ 4 = 8

- 10 + 8 = 18


**102 ÷ 6 = 17**; mốc 5460 ms; nguồn D4.

- Phần chục của thương 102 ÷ 6 = 10

- 6 × 10 = 60

- 102 − 60 = 42

- 42 ÷ 6 = 7

- 10 + 7 = 17

## D4a / main — 3 chữ số ÷ 1 chữ số, thương 31–79

Nguồn: D4a. Kho đại diện compile: 200; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **248 ÷ 8 = 31**. Chia phần lớn trước, rồi chia phần còn lại. Cộng hai phần thương.

- Tìm phần chục của thương Phần chục của thương 248 ÷ 8 = 30

- Nhân lại phần thương đã tìm 8 × 30 = 240

- Tính phần còn lại 248 − 240 = 8

- Chia phần còn lại 8 ÷ 8 = 1

- Cộng hai phần thương 30 + 1 = 31


### estimate — Tìm phần chục của thương

Ví dụ: **Phần chục của thương 248 ÷ 8 = 30**. Chia 248 cho 8: tìm phần tròn chục trước, phần còn lại sẽ tính sau.

Mốc hiện hành: 2682.6–2682.6 ms. Runtime: stage_ready, 20 câu.

- Lấy 30 nhóm, mỗi nhóm 8 30 × 8 = 240

- Phần còn lại 248 − 240 = 8


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**Phần chục của thương 459 ÷ 9 = 50**; mốc 2682.6 ms; nguồn D4a.

- Phần chục của thương 459 ÷ 9 = 50


### multiple — Nhân lại phần thương đã tìm

Ví dụ: **8 × 30 = 240**. Nhân 8 với 30.

Mốc hiện hành: 2682.6–2682.6 ms. Runtime: stage_ready, 20 câu.

-  8 × 30 = 240


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**60 × 4 = 240**; mốc 2682.6 ms; nguồn D4a.

- 4 × 60 = 240


### left — Tính phần còn lại

Ví dụ: **248 − 240 = 8**. Lấy 248 trừ 240.

Mốc hiện hành: 2682.6–2682.6 ms. Runtime: stage_ready, 20 câu.

-  Tách 240 = 200 + 40.

-  248 − 200 = 48

-  48 − 40 = 8


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**693 − 630 = 63**; mốc 2682.6 ms; nguồn D4a.

- Tách 630 = 600 + 30.

- 693 − 600 = 93

- 93 − 30 = 63


### units — Chia phần còn lại

Ví dụ: **8 ÷ 8 = 1**. Chia 8 cho 8.

Mốc hiện hành: 2682.6–2682.6 ms. Runtime: stage_ready, 20 câu.

-  Dùng bảng nhân 8: 8 × 1 = 8

-  8 ÷ 8 = 1


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**24 ÷ 6 = 4**; mốc 2682.6 ms; nguồn D4a.

- Dùng bảng nhân 6: 6 × 4 = 24

- 24 ÷ 6 = 4


**28 ÷ 4 = 7**; mốc 2682.6 ms; nguồn D4a.

- Chia cho 4 bằng hai lần chia đôi.

- 28 ÷ 2 = 14

- 14 ÷ 2 = 7


### combine — Ghép thương

Ví dụ: **30 + 1 = 31**. Cộng 1 vào 30.

Mốc hiện hành: 2288.4–2288.4 ms. Runtime: stage_ready, 20 câu.

-  30 + 1 = 31


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**3 + 60 = 63**; mốc 2288.4 ms; nguồn D4a.

- 60 + 3 = 63


### direct — Làm thẳng

Ví dụ: **248 ÷ 8 = 31**. Chia phần lớn trước, rồi chia phần còn lại. Cộng hai phần thương.

Mốc hiện hành: 7020–7020 ms. Runtime: stage_ready, 20 câu.

- Tìm phần chục của thương Phần chục của thương 248 ÷ 8 = 30

- Nhân lại phần thương đã tìm 8 × 30 = 240

- Tính phần còn lại 248 − 240 = 8

- Chia phần còn lại 8 ÷ 8 = 1

- Cộng hai phần thương 30 + 1 = 31


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**333 ÷ 9 = 37**; mốc 7020 ms; nguồn D4a.

- Phần chục của thương 333 ÷ 9 = 30

- 9 × 30 = 270

- 333 − 270 = 63

- 63 ÷ 9 = 7

- 30 + 7 = 37

## D5 / main — 3 chữ số ÷ 1 chữ số

Nguồn: D5. Kho đại diện compile: 768; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **126 ÷ 9 = 14**. Chia phần lớn trước, rồi chia phần còn lại. Cộng hai phần thương.

- Tìm phần chục của thương Phần chục của thương 126 ÷ 9 = 10

- Nhân lại phần thương đã tìm 9 × 10 = 90

- Tính phần còn lại 126 − 90 = 36

- Chia phần còn lại 36 ÷ 9 = 4

- Cộng hai phần thương 10 + 4 = 14


### estimate — Tìm phần chục của thương

Ví dụ: **Phần chục của thương 126 ÷ 9 = 10**. Chia 126 cho 9: tìm phần tròn chục trước, phần còn lại sẽ tính sau.

Mốc hiện hành: 2850–2850 ms. Runtime: stage_ready, 20 câu.

- Lấy 10 nhóm, mỗi nhóm 9 10 × 9 = 90

- Phần còn lại 126 − 90 = 36


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**Phần chục của thương 450 ÷ 6 = 70**; mốc 2850 ms; nguồn D5.

- Phần chục của thương 450 ÷ 6 = 70


### multiple — Nhân lại phần thương đã tìm

Ví dụ: **9 × 10 = 90**. Nhân 9 với 10.

Mốc hiện hành: 2850–2850 ms. Runtime: stage_ready, 20 câu.

-  Nhân với 10: thêm 1 chữ số 0 vào bên phải số 9.

-  9 × 10 = 90


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**70 × 6 = 420**; mốc 2850 ms; nguồn D5.

- 6 × 70 = 420


**5 × 100 = 500**; mốc 2850 ms; nguồn D5.

- Nhân với 100: thêm 2 chữ số 0 vào bên phải số 5.

- 5 × 100 = 500


### left — Tính phần còn lại

Ví dụ: **126 − 90 = 36**. Lấy 126 trừ 90.

Mốc hiện hành: 2850–2850 ms. Runtime: stage_ready, 20 câu.

-  126 − 90 = 36


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**340 − 320 = 20**; mốc 2850 ms; nguồn D5.

- Tách 320 = 300 + 20.

- 340 − 300 = 40

- 40 − 20 = 20


### units — Chia phần còn lại

Ví dụ: **36 ÷ 9 = 4**. Chia 36 cho 9.

Mốc hiện hành: 2850–2850 ms. Runtime: stage_ready, 20 câu.

-  Dùng bảng nhân 9: 9 × 4 = 36

-  36 ÷ 9 = 4


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**25 ÷ 5 = 5**; mốc 2850 ms; nguồn D5.

- Dùng bảng nhân 5: 5 × 5 = 25

- 25 ÷ 5 = 5


**24 ÷ 4 = 6**; mốc 2850 ms; nguồn D5.

- Chia cho 4 bằng hai lần chia đôi.

- 24 ÷ 2 = 12

- 12 ÷ 2 = 6


### combine — Ghép thương

Ví dụ: **10 + 4 = 14**. Cộng 4 vào 10.

Mốc hiện hành: 2400–2400 ms. Runtime: stage_ready, 20 câu.

-  10 + 4 = 14


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**190 + 4 = 194**; mốc 2400 ms; nguồn D5.

- 190 + 4 = 194


### direct — Làm thẳng

Ví dụ: **126 ÷ 9 = 14**. Chia phần lớn trước, rồi chia phần còn lại. Cộng hai phần thương.

Mốc hiện hành: 7800–7800 ms. Runtime: stage_ready, 20 câu.

- Tìm phần chục của thương Phần chục của thương 126 ÷ 9 = 10

- Nhân lại phần thương đã tìm 9 × 10 = 90

- Tính phần còn lại 126 − 90 = 36

- Chia phần còn lại 36 ÷ 9 = 4

- Cộng hai phần thương 10 + 4 = 14


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**405 ÷ 3 = 135**; mốc 7800 ms; nguồn D5.

- Phần chục của thương 405 ÷ 3 = 130

- 3 × 130 = 390

- 405 − 390 = 15

- 15 ÷ 3 = 5

- 130 + 5 = 135

## D6 / main — 3 chữ số ÷ 2 chữ số

Nguồn: D6. Kho đại diện compile: 640; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **288 ÷ 24 = 12**. Chia phần lớn trước, rồi chia phần còn lại. Cộng hai phần thương.

- Tìm phần chục của thương Phần chục của thương 288 ÷ 24 = 10

- Nhân lại phần thương đã tìm 24 × 10 = 240

- Tính phần còn lại 288 − 240 = 48

- Chia phần còn lại 48 ÷ 24 = 2

- Cộng hai phần thương 10 + 2 = 12


### estimate — Tìm phần chục của thương

Ví dụ: **Phần chục của thương 288 ÷ 24 = 10**. Chia 288 cho 24: tìm phần tròn chục trước, phần còn lại sẽ tính sau.

Mốc hiện hành: 3518.4–3518.4 ms. Runtime: stage_ready, 20 câu.

- Lấy 10 nhóm, mỗi nhóm 24 10 × 24 = 240

- Phần còn lại 288 − 240 = 48


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**Phần chục của thương 611 ÷ 13 = 40**; mốc 3518.4 ms; nguồn D6.

- Phần chục của thương 611 ÷ 13 = 40


### multiple — Nhân lại phần thương đã tìm

Ví dụ: **24 × 10 = 240**. Nhân 24 với 10.

Mốc hiện hành: 3518.4–3518.4 ms. Runtime: stage_ready, 20 câu.

-  Nhân với 10: thêm 1 chữ số 0 vào bên phải số 24.

-  24 × 10 = 240


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**10 × 23 = 230**; mốc 3518.4 ms; nguồn D6.

- Nhân với 10: thêm 1 chữ số 0 vào bên phải số 23.

- 23 × 10 = 230


### left — Tính phần còn lại

Ví dụ: **288 − 240 = 48**. Lấy 288 trừ 240.

Mốc hiện hành: 3518.4–3518.4 ms. Runtime: stage_ready, 20 câu.

-  Tách 240 = 200 + 40.

-  288 − 200 = 88

-  88 − 40 = 48


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**380 − 200 = 180**; mốc 3518.4 ms; nguồn D6.

- 380 − 200 = 180


**722 − 570 = 152**; mốc 3518.4 ms; nguồn D6.

- Tách 570 = 500 + 70.

- 722 − 500 = 222

- 222 − 70 = 152


### units — Chia phần còn lại

Ví dụ: **48 ÷ 24 = 2**. Chia 48 cho 24.

Mốc hiện hành: 3518.4–3518.4 ms. Runtime: stage_ready, 20 câu.

-  Dùng bảng nhân 24: 24 × 2 = 48

-  48 ÷ 24 = 2


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**22 ÷ 22 = 1**; mốc 3518.4 ms; nguồn D6.

- Dùng bảng nhân 22: 22 × 1 = 22

- 22 ÷ 22 = 1


**115 ÷ 23 = 5**; mốc 3518.4 ms; nguồn D6.

- Dùng bảng nhân 23: 23 × 5 = 115

- 115 ÷ 23 = 5


### combine — Ghép thương

Ví dụ: **10 + 2 = 12**. Cộng 2 vào 10.

Mốc hiện hành: 2845.7999999999997–2845.7999999999997 ms. Runtime: stage_ready, 20 câu.

-  10 + 2 = 12


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**20 + 2 = 22**; mốc 2845.7999999999997 ms; nguồn D6.

- 20 + 2 = 22


### direct — Làm thẳng

Ví dụ: **288 ÷ 24 = 12**. Chia phần lớn trước, rồi chia phần còn lại. Cộng hai phần thương.

Mốc hiện hành: 10920–10920 ms. Runtime: stage_ready, 20 câu.

- Tìm phần chục của thương Phần chục của thương 288 ÷ 24 = 10

- Nhân lại phần thương đã tìm 24 × 10 = 240

- Tính phần còn lại 288 − 240 = 48

- Chia phần còn lại 48 ÷ 24 = 2

- Cộng hai phần thương 10 + 2 = 12


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**760 ÷ 19 = 40**; mốc 10920 ms; nguồn D6.

- Dùng bảng nhân 19: 19 × 40 = 760

- 760 ÷ 19 = 40


**544 ÷ 17 = 32**; mốc 10920 ms; nguồn D6.

- Phần chục của thương 544 ÷ 17 = 30

- 17 × 30 = 510

- 544 − 510 = 34

- 34 ÷ 17 = 2

- 30 + 2 = 32

## D7 / main — 4 chữ số ÷ 2 chữ số

Nguồn: D7. Kho đại diện compile: 768; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **1008 ÷ 48 = 21**. Chia phần lớn trước, rồi chia phần còn lại. Cộng hai phần thương.

- Tìm phần chục của thương Phần chục của thương 1008 ÷ 48 = 20

- Nhân lại phần thương đã tìm 48 × 20 = 960

- Tính phần còn lại 1008 − 960 = 48

- Chia phần còn lại 48 ÷ 48 = 1

- Cộng hai phần thương 20 + 1 = 21


### estimate — Tìm phần chục của thương

Ví dụ: **Phần chục của thương 1008 ÷ 48 = 20**. Chia 1008 cho 48: tìm phần tròn chục trước, phần còn lại sẽ tính sau.

Mốc hiện hành: 4187.4–4187.4 ms. Runtime: stage_ready, 20 câu.

- Lấy 20 nhóm, mỗi nhóm 48 20 × 48 = 960

- Phần còn lại 1008 − 960 = 48


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**Phần chục của thương 1312 ÷ 41 = 30**; mốc 4187.4 ms; nguồn D7.

- Phần chục của thương 1312 ÷ 41 = 30


### multiple — Nhân lại phần thương đã tìm

Ví dụ: **48 × 20 = 960**. Nhân 48 với 20.

Mốc hiện hành: 4187.4–4187.4 ms. Runtime: stage_ready, 20 câu.

-  48 × 20 = 960


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**40 × 46 = 1840**; mốc 4187.4 ms; nguồn D7.

- 46 × 40 = 1840


### left — Tính phần còn lại

Ví dụ: **1008 − 960 = 48**. Lấy 1008 trừ 960.

Mốc hiện hành: 4187.4–4187.4 ms. Runtime: stage_ready, 20 câu.

-  Tách 960 = 900 + 60.

-  1008 − 900 = 108

-  108 − 60 = 48


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**1872 − 1800 = 72**; mốc 4187.4 ms; nguồn D7.

- Tách 1800 = 1000 + 800.

- 1872 − 1000 = 872

- 872 − 800 = 72


**1872 − 1820 = 52**; mốc 4187.4 ms; nguồn D7.

- Tách 1820 = 1000 + 800 + 20.

- 1872 − 1000 = 872

- 872 − 800 = 72

- 72 − 20 = 52


### units — Chia phần còn lại

Ví dụ: **48 ÷ 48 = 1**. Chia 48 cho 48.

Mốc hiện hành: 4187.4–4187.4 ms. Runtime: stage_ready, 20 câu.

-  Dùng bảng nhân 48: 48 × 1 = 48

-  48 ÷ 48 = 1


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**52 ÷ 26 = 2**; mốc 4187.4 ms; nguồn D7.

- Dùng bảng nhân 26: 26 × 2 = 52

- 52 ÷ 26 = 2


**351 ÷ 39 = 9**; mốc 4187.4 ms; nguồn D7.

- Dùng bảng nhân 39: 39 × 9 = 351

- 351 ÷ 39 = 9


### combine — Ghép thương

Ví dụ: **20 + 1 = 21**. Cộng 1 vào 20.

Mốc hiện hành: 3291.6–3291.6 ms. Runtime: stage_ready, 20 câu.

-  20 + 1 = 21


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**70 + 4 = 74**; mốc 3291.6 ms; nguồn D7.

- 70 + 4 = 74


### direct — Làm thẳng

Ví dụ: **1008 ÷ 48 = 21**. Chia phần lớn trước, rồi chia phần còn lại. Cộng hai phần thương.

Mốc hiện hành: 14040–14040 ms. Runtime: stage_ready, 20 câu.

- Tìm phần chục của thương Phần chục của thương 1008 ÷ 48 = 20

- Nhân lại phần thương đã tìm 48 × 20 = 960

- Tính phần còn lại 1008 − 960 = 48

- Chia phần còn lại 48 ÷ 48 = 1

- Cộng hai phần thương 20 + 1 = 21


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**2451 ÷ 43 = 57**; mốc 14040 ms; nguồn D7.

- Phần chục của thương 2451 ÷ 43 = 50

- 43 × 50 = 2150

- 2451 − 2150 = 301

- 301 ÷ 43 = 7

- 50 + 7 = 57

## P1 / percent-10 — 10%, 50% của số tròn

Nguồn: P1. Kho đại diện compile: 97; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **10% của 30 = 3**. Lấy một phần mười: chia số đó cho 10.

-  30 ÷ 10 = 3


### direct — Làm thẳng

Ví dụ: **10% của 30 = 3**. Lấy một phần mười: chia số đó cho 10.

Mốc hiện hành: 3120–3120 ms. Runtime: stage_ready, 20 câu.

-  30 ÷ 10 = 3


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**10% của 50 = 5**; mốc 3120 ms; nguồn P1.

- 50 ÷ 10 = 5


**10% của 810 = 81**; mốc 3120 ms; nguồn P1.

- 810 ÷ 10 = 81

## P1 / percent-50 — 10%, 50% của số tròn

Nguồn: P1. Kho đại diện compile: 241; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **50% của 20 = 10**. Lấy một nửa: chia số đó cho 2.

-  20 ÷ 2 = 10


### direct — Làm thẳng

Ví dụ: **50% của 20 = 10**. Lấy một nửa: chia số đó cho 2.

Mốc hiện hành: 3120–3120 ms. Runtime: stage_ready, 20 câu.

-  20 ÷ 2 = 10


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**50% của 422 = 211**; mốc 3120 ms; nguồn P1.

- 422 ÷ 2 = 211

## P2 / percent-75 — 25%, 75%, 20%

Nguồn: P2. Kho đại diện compile: 96; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **75% của 20 = 15**. Tìm một phần tư bằng hai lần chia đôi, rồi lấy ba phần như vậy.

- Chia đôi 20 ÷ 2 = 10

- Chia đôi để được một phần tư 10 ÷ 2 = 5

- Lấy ba phần tư 5 × 3 = 15


### half — Chia đôi

Ví dụ: **20 ÷ 2 = 10**. Chia 20 cho 2.

Mốc hiện hành: 2560.2–2560.2 ms. Runtime: stage_ready, 20 câu.

-  20 ÷ 2 = 10

-  Hai nửa bằng nhau: 10 + 10 = 20


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**204 ÷ 2 = 102**; mốc 2560.2 ms; nguồn P2.

- Tách 204 = 200 + 4.

- 200 ÷ 2 = 100

- 4 ÷ 2 = 2

- 100 + 2 = 102


### quarter — Chia đôi để được một phần tư

Ví dụ: **10 ÷ 2 = 5**. Chia cho 4 bằng hai lần chia đôi.

Mốc hiện hành: 2560.2–2560.2 ms. Runtime: stage_ready, 20 câu.

-  Dùng bảng nhân 2: 2 × 5 = 10

-  10 ÷ 2 = 5


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**170 ÷ 2 = 85**; mốc 2560.2 ms; nguồn P2.

- Tách 170 = 160 + 10.

- 160 ÷ 2 = 80

- 10 ÷ 2 = 5

- 80 + 5 = 85


### three — Lấy ba phần tư

Ví dụ: **5 × 3 = 15**. Nhân 5 với 3.

Mốc hiện hành: 2560.2–2560.2 ms. Runtime: stage_ready, 20 câu.

-  5 × 3 = 15


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**91 × 3 = 273**; mốc 2560.2 ms; nguồn P2.

- Tách 91 = 90 + 1.

- 90 × 3 = 270

- 1 × 3 = 3

- 270 + 3 = 273


### direct — Làm thẳng

Ví dụ: **75% của 20 = 15**. Tìm một phần tư bằng hai lần chia đôi, rồi lấy ba phần như vậy.

Mốc hiện hành: 4680–4680 ms. Runtime: stage_ready, 20 câu.

- Chia đôi 20 ÷ 2 = 10

- Chia đôi để được một phần tư 10 ÷ 2 = 5

- Lấy ba phần tư 5 × 3 = 15


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**75% của 188 = 141**; mốc 4680 ms; nguồn P2.

- 188 ÷ 2 = 94

- 94 ÷ 2 = 47

- 47 × 3 = 141

## P2 / percent-25 — 25%, 75%, 20%

Nguồn: P2. Kho đại diện compile: 96; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **25% của 20 = 5**. Chia đôi hai lần để lấy một phần tư.

- Chia đôi 20 ÷ 2 = 10

- Chia đôi để được một phần tư 10 ÷ 2 = 5


### half — Chia đôi

Ví dụ: **20 ÷ 2 = 10**. Chia 20 cho 2.

Mốc hiện hành: 3090–3090 ms. Runtime: stage_ready, 20 câu.

-  20 ÷ 2 = 10

-  Hai nửa bằng nhau: 10 + 10 = 20


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**220 ÷ 2 = 110**; mốc 3090 ms; nguồn P2.

- 220 ÷ 2 = 110

- Hai nửa bằng nhau: 110 + 110 = 220


**168 ÷ 2 = 84**; mốc 3090 ms; nguồn P2.

- Tách 168 = 160 + 8.

- 160 ÷ 2 = 80

- 8 ÷ 2 = 4

- 80 + 4 = 84


### quarter — Chia đôi để được một phần tư

Ví dụ: **10 ÷ 2 = 5**. Chia cho 4 bằng hai lần chia đôi.

Mốc hiện hành: 3090–3090 ms. Runtime: stage_ready, 20 câu.

-  Dùng bảng nhân 2: 2 × 5 = 10

-  10 ÷ 2 = 5


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**32 ÷ 2 = 16**; mốc 3090 ms; nguồn P2.

- Tách 32 = 20 + 12.

- 20 ÷ 2 = 10

- 12 ÷ 2 = 6

- 10 + 6 = 16


**114 ÷ 2 = 57**; mốc 3090 ms; nguồn P2.

- Tách 114 = 100 + 14.

- 100 ÷ 2 = 50

- 14 ÷ 2 = 7

- 50 + 7 = 57


### direct — Làm thẳng

Ví dụ: **25% của 20 = 5**. Chia đôi hai lần để lấy một phần tư.

Mốc hiện hành: 4680–4680 ms. Runtime: stage_ready, 20 câu.

- Chia đôi 20 ÷ 2 = 10

- Chia đôi để được một phần tư 10 ÷ 2 = 5


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**25% của 300 = 75**; mốc 4680 ms; nguồn P2.

- 300 ÷ 2 = 150

- 150 ÷ 2 = 75

## P2 / percent-20 — 25%, 75%, 20%

Nguồn: P2. Kho đại diện compile: 77; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **20% của 20 = 4**. Tìm một phần dễ tính trước, rồi lấy đủ số phần cần tìm.

- Nhân đôi 20 × 2 = 40

- Chia cho 10 40 ÷ 10 = 4


### double — Nhân đôi

Ví dụ: **20 × 2 = 40**. Nhân 20 với 2.

Mốc hiện hành: 3885–3885 ms. Runtime: stage_ready, 20 câu.

-  Tách 20 = 20 + 0.

-  20 × 2 = 40

-  0 × 2 = 0

-  40 + 0 = 40


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**2 × 380 = 760**; mốc 3885 ms; nguồn P2.

- Tách 380 = 380 + 0.

- 380 × 2 = 760

- 0 × 2 = 0

- 760 + 0 = 760


### shift — Chia cho 10

Ví dụ: **40 ÷ 10 = 4**. Chia 40 cho 10.

Mốc hiện hành: 2295–2295 ms. Runtime: stage_ready, 20 câu.

-  Dùng bảng nhân 10: 10 × 4 = 40

-  40 ÷ 10 = 4


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**400 ÷ 10 = 40**; mốc 2295 ms; nguồn P2.

- Dùng bảng nhân 10: 10 × 40 = 400

- 400 ÷ 10 = 40


**140 ÷ 10 = 14**; mốc 2295 ms; nguồn P2.

- Tách 140 = 100 + 40.

- 100 ÷ 10 = 10

- 40 ÷ 10 = 4

- 10 + 4 = 14


### direct — Làm thẳng

Ví dụ: **20% của 20 = 4**. Tìm một phần dễ tính trước, rồi lấy đủ số phần cần tìm.

Mốc hiện hành: 4680–4680 ms. Runtime: stage_ready, 20 câu.

- Nhân đôi 20 × 2 = 40

- Chia cho 10 40 ÷ 10 = 4


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**20% của 35 = 7**; mốc 4680 ms; nguồn P2.

- 35 × 2 = 70

- 70 ÷ 10 = 7


**20% của 360 = 72**; mốc 4680 ms; nguồn P2.

- 360 × 2 = 720

- 720 ÷ 10 = 72

## P3 / main — Phân số của một số

Nguồn: P3. Kho đại diện compile: 245; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **2/3 của 36 = 24**. Tìm một phần dễ tính trước, rồi lấy đủ số phần cần tìm.

- Tìm một phần 36 ÷ 3 = 12

- Lấy đủ số phần 12 × 2 = 24


### unit — Tìm một phần

Ví dụ: **36 ÷ 3 = 12**. Chia 36 cho 3.

Mốc hiện hành: 3480–3480 ms. Runtime: stage_ready, 20 câu.

-  Tách 36 = 30 + 6.

-  30 ÷ 3 = 10

-  6 ÷ 3 = 2

-  10 + 2 = 12


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**105 ÷ 5 = 21**; mốc 3480 ms; nguồn P3.

- Tách 105 = 100 + 5.

- 100 ÷ 5 = 20

- 5 ÷ 5 = 1

- 20 + 1 = 21


### scale — Lấy đủ số phần

Ví dụ: **12 × 2 = 24**. Nhân 12 với 2.

Mốc hiện hành: 3480–3480 ms. Runtime: stage_ready, 20 câu.

-  Tách 12 = 10 + 2.

-  10 × 2 = 20

-  2 × 2 = 4

-  20 + 4 = 24


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**2 × 47 = 94**; mốc 3480 ms; nguồn P3.

- Tách 47 = 40 + 7.

- 40 × 2 = 80

- 7 × 2 = 14

- 80 + 14 = 94


### direct — Làm thẳng

Ví dụ: **2/3 của 36 = 24**. Tìm một phần dễ tính trước, rồi lấy đủ số phần cần tìm.

Mốc hiện hành: 5460–5460 ms. Runtime: stage_ready, 20 câu.

- Tìm một phần 36 ÷ 3 = 12

- Lấy đủ số phần 12 × 2 = 24


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**2/3 của 39 = 26**; mốc 5460 ms; nguồn P3.

- 39 ÷ 3 = 13

- 13 × 2 = 26


**3/5 của 195 = 117**; mốc 5460 ms; nguồn P3.

- 195 ÷ 5 = 39

- 39 × 3 = 117

## P4 / percent-15 — 5%, 15%

Nguồn: P4. Kho đại diện compile: 24; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **15% của 40 = 6**. Tìm 10% và 5%, rồi cộng hai phần lại.

- Tìm 10% 40 ÷ 10 = 4

- Chia đôi để tìm 5% 4 ÷ 2 = 2

- Cộng 10% và 5% 4 + 2 = 6


### ten — Tìm 10%

Ví dụ: **40 ÷ 10 = 4**. Chia 40 cho 10.

Mốc hiện hành: 2177.4–2177.4 ms. Runtime: stage_ready, 20 câu.

-  Dùng bảng nhân 10: 10 × 4 = 40

-  40 ÷ 10 = 4


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**140 ÷ 10 = 14**; mốc 2177.4 ms; nguồn P4.

- Tách 140 = 100 + 40.

- 100 ÷ 10 = 10

- 40 ÷ 10 = 4

- 10 + 4 = 14


### five — Chia đôi để tìm 5%

Ví dụ: **4 ÷ 2 = 2**. Chia 4 cho 2.

Mốc hiện hành: 3531.6–3531.6 ms. Runtime: stage_ready, 20 câu.

-  Dùng bảng nhân 2: 2 × 2 = 4

-  4 ÷ 2 = 2


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**36 ÷ 2 = 18**; mốc 3531.6 ms; nguồn P4.

- Tách 36 = 20 + 16.

- 20 ÷ 2 = 10

- 16 ÷ 2 = 8

- 10 + 8 = 18


### direct — Làm thẳng

Ví dụ: **15% của 40 = 6**. Tìm 10% và 5%, rồi cộng hai phần lại.

Mốc hiện hành: 6240–6240 ms. Runtime: stage_ready, 20 câu.

- Tìm 10% 40 ÷ 10 = 4

- Chia đôi để tìm 5% 4 ÷ 2 = 2

- Cộng 10% và 5% 4 + 2 = 6


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**15% của 400 = 60**; mốc 6240 ms; nguồn P4.

- 400 ÷ 10 = 40

- 40 ÷ 2 = 20

- 40 + 20 = 60

## P4 / percent-5 — 5%, 15%

Nguồn: P4. Kho đại diện compile: 24; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **5% của 40 = 2**. Tìm 10% trước, rồi lấy một nửa.

- Tìm 10% 40 ÷ 10 = 4

- Chia đôi để tìm 5% 4 ÷ 2 = 2


### ten — Tìm 10%

Ví dụ: **40 ÷ 10 = 4**. Chia 40 cho 10.

Mốc hiện hành: 2685–2685 ms. Runtime: stage_ready, 20 câu.

-  Dùng bảng nhân 10: 10 × 4 = 40

-  40 ÷ 10 = 4


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**460 ÷ 10 = 46**; mốc 2685 ms; nguồn P4.

- Tách 460 = 400 + 60.

- 400 ÷ 10 = 40

- 60 ÷ 10 = 6

- 40 + 6 = 46


### direct — Làm thẳng

Ví dụ: **5% của 40 = 2**. Tìm 10% trước, rồi lấy một nửa.

Mốc hiện hành: 6240–6240 ms. Runtime: stage_ready, 20 câu.

- Tìm 10% 40 ÷ 10 = 4

- Chia đôi để tìm 5% 4 ÷ 2 = 2


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**5% của 400 = 20**; mốc 6240 ms; nguồn P4.

- 400 ÷ 10 = 40

- 40 ÷ 2 = 20

## P5 / percent-general — x% tuỳ ý

Nguồn: P5. Kho đại diện compile: 476; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **15% của 60 = 9**. Tìm 10% và 5%, rồi cộng hai phần lại.

- Tìm 5% 60 ÷ 20 = 3

- Lấy đủ số phần 5% 3 × 3 = 9


### five — Tìm 5%

Ví dụ: **60 ÷ 20 = 3**. Chia 60 cho 20.

Mốc hiện hành: 5430–5430 ms. Runtime: stage_ready, 20 câu.

-  Dùng bảng nhân 20: 20 × 3 = 60

-  60 ÷ 20 = 3


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**480 ÷ 20 = 24**; mốc 5430 ms; nguồn P5.

- Tách 480 = 400 + 80.

- 400 ÷ 20 = 20

- 80 ÷ 20 = 4

- 20 + 4 = 24


### scale — Lấy đủ số phần 5%

Ví dụ: **3 × 3 = 9**. Nhân 3 với 3.

Mốc hiện hành: 5430–5430 ms. Runtime: stage_ready, 20 câu.

-  3 × 3 = 9


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**8 × 5 = 40**; mốc 5430 ms; nguồn P5.

- 8 × 5 = 40


**5 × 20 = 100**; mốc 5430 ms; nguồn P5.

- Tách 20 = 20 + 0.

- 20 × 5 = 100

- 0 × 5 = 0

- 100 + 0 = 100


### direct — Làm thẳng

Ví dụ: **15% của 60 = 9**. Tìm 10% và 5%, rồi cộng hai phần lại.

Mốc hiện hành: 9360–9360 ms. Runtime: stage_ready, 20 câu.

- Tìm 5% 60 ÷ 20 = 3

- Lấy đủ số phần 5% 3 × 3 = 9


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**65% của 120 = 78**; mốc 9360 ms; nguồn P5.

- 120 ÷ 20 = 6

- 6 × 13 = 78

## P6 / change-giảm — Tăng/giảm x%

Nguồn: P6. Kho đại diện compile: 196; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **60 giảm 50% = 30**. Tìm một phần dễ tính trước, rồi lấy đủ số phần cần tìm.

- Tìm 5% 60 ÷ 20 = 3

- Tìm phần tăng hoặc giảm 3 × 10 = 30

- Tính giá trị mới 60 − 30 = 30


### five — Tìm 5%

Ví dụ: **60 ÷ 20 = 3**. Chia 60 cho 20.

Mốc hiện hành: 4120.2–4120.2 ms. Runtime: stage_ready, 20 câu.

-  Dùng bảng nhân 20: 20 × 3 = 60

-  60 ÷ 20 = 3


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**240 ÷ 20 = 12**; mốc 4120.2 ms; nguồn P6.

- Tách 240 = 200 + 40.

- 200 ÷ 20 = 10

- 40 ÷ 20 = 2

- 10 + 2 = 12


### scale — Tìm phần tăng hoặc giảm

Ví dụ: **3 × 10 = 30**. Nhân 3 với 10.

Mốc hiện hành: 4120.2–4120.2 ms. Runtime: stage_ready, 20 câu.

-  Nhân với 10: thêm 1 chữ số 0 vào bên phải số 3.

-  3 × 10 = 30


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**3 × 7 = 21**; mốc 4120.2 ms; nguồn P6.

- 7 × 3 = 21


**6 × 14 = 84**; mốc 4120.2 ms; nguồn P6.

- Tách 14 = 10 + 4.

- 10 × 6 = 60

- 4 × 6 = 24

- 60 + 24 = 84


### combine — Tính giá trị mới

Ví dụ: **60 − 30 = 30**. Lấy 60 trừ 30.

Mốc hiện hành: 4120.2–4120.2 ms. Runtime: stage_ready, 20 câu.

-  60 − 30 = 30


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**480 − 240 = 240**; mốc 4120.2 ms; nguồn P6.

- Tách 240 = 200 + 40.

- 480 − 200 = 280

- 280 − 40 = 240


**380 − 152 = 228**; mốc 4120.2 ms; nguồn P6.

- Tách 152 = 100 + 50 + 2.

- 380 − 100 = 280

- 280 − 50 = 230

- 230 − 2 = 228


### direct — Làm thẳng

Ví dụ: **60 giảm 50% = 30**. Tìm một phần dễ tính trước, rồi lấy đủ số phần cần tìm.

Mốc hiện hành: 9360–9360 ms. Runtime: stage_ready, 20 câu.

- Tìm 5% 60 ÷ 20 = 3

- Tìm phần tăng hoặc giảm 3 × 10 = 30

- Tính giá trị mới 60 − 30 = 30


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**480 giảm 40% = 288**; mốc 9360 ms; nguồn P6.

- 480 ÷ 20 = 24

- 24 × 8 = 192

- 480 − 192 = 288

## P6 / change-tăng — Tăng/giảm x%

Nguồn: P6. Kho đại diện compile: 196; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **60 tăng 10% = 66**. Tìm một phần dễ tính trước, rồi lấy đủ số phần cần tìm.

- Tìm 5% 60 ÷ 20 = 3

- Tìm phần tăng hoặc giảm 3 × 2 = 6

- Tính giá trị mới 60 + 6 = 66


### five — Tìm 5%

Ví dụ: **60 ÷ 20 = 3**. Chia 60 cho 20.

Mốc hiện hành: 4120.2–4120.2 ms. Runtime: stage_ready, 20 câu.

-  Dùng bảng nhân 20: 20 × 3 = 60

-  60 ÷ 20 = 3


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**320 ÷ 20 = 16**; mốc 4120.2 ms; nguồn P6.

- Tách 320 = 200 + 120.

- 200 ÷ 20 = 10

- 120 ÷ 20 = 6

- 10 + 6 = 16


### scale — Tìm phần tăng hoặc giảm

Ví dụ: **3 × 2 = 6**. Nhân 3 với 2.

Mốc hiện hành: 4120.2–4120.2 ms. Runtime: stage_ready, 20 câu.

-  3 × 2 = 6


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**5 × 23 = 115**; mốc 4120.2 ms; nguồn P6.

- Tách 23 = 20 + 3.

- 20 × 5 = 100

- 3 × 5 = 15

- 100 + 15 = 115


### combine — Tính giá trị mới

Ví dụ: **60 + 6 = 66**. Cộng 6 vào 60.

Mốc hiện hành: 4120.2–4120.2 ms. Runtime: stage_ready, 20 câu.

-  60 + 6 = 66


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**220 + 110 = 330**; mốc 4120.2 ms; nguồn P6.

- Tách 110 = 100 + 10.

- 220 + 100 = 320

- 320 + 10 = 330


**380 + 114 = 494**; mốc 4120.2 ms; nguồn P6.

- Tách 114 = 100 + 10 + 4.

- 380 + 100 = 480

- 480 + 10 = 490

- 490 + 4 = 494


### direct — Làm thẳng

Ví dụ: **60 tăng 10% = 66**. Tìm một phần dễ tính trước, rồi lấy đủ số phần cần tìm.

Mốc hiện hành: 9360–9360 ms. Runtime: stage_ready, 20 câu.

- Tìm 5% 60 ÷ 20 = 3

- Tìm phần tăng hoặc giảm 3 × 2 = 6

- Tính giá trị mới 60 + 6 = 66


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**200 tăng 50% = 300**; mốc 9360 ms; nguồn P6.

- 200 ÷ 20 = 10

- 10 × 10 = 100

- 200 + 100 = 300

## P7 / main — Tìm số gốc

Nguồn: P7. Kho đại diện compile: 196; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **10% của ? là 6 = 60**. Tìm một phần dễ tính trước, rồi lấy đủ số phần cần tìm.

- Đổi về một trăm phần 6 × 100 = 600

- Tìm số gốc 600 ÷ 10 = 60


### hundred — Đổi về một trăm phần

Ví dụ: **6 × 100 = 600**. Nhân 6 với 100.

Mốc hiện hành: 4245–4245 ms. Runtime: stage_ready, 20 câu.

-  Nhân với 100: thêm 2 chữ số 0 vào bên phải số 6.

-  6 × 100 = 600


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**100 × 60 = 6000**; mốc 4245 ms; nguồn P7.

- Nhân với 100: thêm 2 chữ số 0 vào bên phải số 60.

- 60 × 100 = 6000


**180 × 100 = 18000**; mốc 4245 ms; nguồn P7.

- Nhân với 100: thêm 2 chữ số 0 vào bên phải số 180.

- 180 × 100 = 18000


### divide — Tìm số gốc

Ví dụ: **600 ÷ 10 = 60**. Chia 600 cho 10.

Mốc hiện hành: 9735–9735 ms. Runtime: stage_ready, 20 câu.

-  Dùng bảng nhân 10: 10 × 60 = 600

-  600 ÷ 10 = 60


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**18000 ÷ 60 = 300**; mốc 9735 ms; nguồn P7.

- Dùng bảng nhân 60: 60 × 300 = 18000

- 18000 ÷ 60 = 300


### direct — Làm thẳng

Ví dụ: **10% của ? là 6 = 60**. Tìm một phần dễ tính trước, rồi lấy đủ số phần cần tìm.

Mốc hiện hành: 12480–12480 ms. Runtime: stage_ready, 20 câu.

- Đổi về một trăm phần 6 × 100 = 600

- Tìm số gốc 600 ÷ 10 = 60


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**40% của ? là 184 = 460**; mốc 12480 ms; nguồn P7.

- 184 × 100 = 18400

- 18400 ÷ 40 = 460

## G_POWER_RECALL / main — Nhớ lũy thừa cơ bản

Nguồn: S1, S3, S5. Kho đại diện compile: 23; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **3² = 9**. Lũy thừa là nhân lặp lại cùng một số.

-  3² có 2 thừa số 3.

-  3 × 3 = 9


### direct — Làm thẳng

Ví dụ: **3² = 9**. Lũy thừa là nhân lặp lại cùng một số.

Mốc hiện hành: 2340–6240 ms. Runtime: stage_ready, 20 câu.

-  3² có 2 thừa số 3.

-  3 × 3 = 9


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**2¹¹ = 2048**; mốc 5460 ms; nguồn S3.

- 2¹¹ có 11 thừa số 2.

- 2 × 2 × 2 × 2 × 2 × 2 × 2 × 2 × 2 × 2 × 2 = 2048


**5² = 25**; mốc 2340 ms; nguồn S1.

- 5² có 2 thừa số 5.

- 5 × 5 = 25


**4³ = 64**; mốc 6240 ms; nguồn S5.

- 4³ có 3 thừa số 4.

- 4 × 4 × 4 = 64

## G_ROOT_RECALL / main — Nhận căn chính phương · 6–50

Nguồn: S2, S6, S8. Kho đại diện compile: 45; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **√36 = 6**. 6 nhân với chính nó bằng số dưới dấu căn.

-  6 × 6 = 36

-  √36 = 6


### direct — Làm thẳng

Ví dụ: **√36 = 6**. 6 nhân với chính nó bằng số dưới dấu căn.

Mốc hiện hành: 3900–10920 ms. Runtime: stage_ready, 20 câu.

-  6 × 6 = 36

-  √36 = 6


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**√36 = 6**; mốc 3900 ms; nguồn S2.

- 6 × 6 = 36

- √36 = 6


**√361 = 19**; mốc 7800 ms; nguồn S6.

- 19 × 19 = 361

- √361 = 19


**√2116 = 46**; mốc 10920 ms; nguồn S8.

- 46 × 46 = 2116

- √2116 = 46

## G_SQUARE_METHOD / square — Bình phương từ mốc · 13–50

Nguồn: S4, S7. Kho đại diện compile: 38; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **34² = 1156**. Tách số cần bình phương thành một mốc quen thuộc và phần hơn. Tính từng phần rồi cộng lại.

- Tìm phần hơn mốc quen thuộc 34 − 25 = 9

- Tính hai lần tích với mốc 50 × 9 = 450

- Bình phương phần chênh 9² = 81

- Cộng với bình phương mốc 625 + 450 = 1075

- Cộng phần bình phương còn lại 1075 + 81 = 1156


### delta — Tìm phần hơn mốc quen thuộc

Ví dụ: **34 − 25 = 9**. Lấy 34 trừ 25.

Mốc hiện hành: 2515.7999999999997–4069.2 ms. Runtime: stage_ready, 20 câu.

-  Tách 25 = 20 + 5.

-  34 − 20 = 14

-  14 − 5 = 9


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**43 − 25 = 18**; mốc 3518.4 ms; nguồn S7.

- Tách 25 = 20 + 5.

- 43 − 20 = 23

- 23 − 5 = 18


**13 − 10 = 3**; mốc 2515.7999999999997 ms; nguồn S4.

- 13 − 10 = 3


### cross — Tính hai lần tích với mốc

Ví dụ: **50 × 9 = 450**. Nhân 50 với 9.

Mốc hiện hành: 2515.7999999999997–3518.4 ms. Runtime: stage_ready, 20 câu.

-  Tách 50 = 50 + 0.

-  50 × 9 = 450

-  0 × 9 = 0

-  450 + 0 = 450


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**20 × 10 = 200**; mốc 2515.7999999999997 ms; nguồn S4.

- Nhân với 10: thêm 1 chữ số 0 vào bên phải số 20.

- 20 × 10 = 200


**50 × 5 = 250**; mốc 3518.4 ms; nguồn S7.

- Tách 50 = 50 + 0.

- 50 × 5 = 250

- 0 × 5 = 0

- 250 + 0 = 250


### square — Bình phương phần chênh

Ví dụ: **9² = 81**. Nhân số này với chính nó.

Mốc hiện hành: 2177.4–3213 ms. Runtime: stage_ready, 20 câu.

-  9² có 2 thừa số 9.

-  9 × 9 = 81


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**12² = 144**; mốc 2845.7999999999997 ms; nguồn S7.

- 12² có 2 thừa số 12.

- 12 × 12 = 144


**9² = 81**; mốc 2177.4 ms; nguồn S4.

- 9² có 2 thừa số 9.

- 9 × 9 = 81


### partial — Cộng với bình phương mốc

Ví dụ: **625 + 450 = 1075**. Cộng 450 vào 625.

Mốc hiện hành: 2515.7999999999997–4069.2 ms. Runtime: stage_ready, 20 câu.

-  Tách 450 = 400 + 50.

-  625 + 400 = 1025

-  1025 + 50 = 1075


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**120 + 100 = 220**; mốc 2515.7999999999997 ms; nguồn S4.

- Tách 120 = 100 + 20.

- 100 + 100 = 200

- 200 + 20 = 220


**1250 + 625 = 1875**; mốc 3518.4 ms; nguồn S7.

- Tách 1250 = 1000 + 200 + 50.

- 625 + 1000 = 1625

- 1625 + 200 = 1825

- 1825 + 50 = 1875


### direct — Làm thẳng

Ví dụ: **34² = 1156**. Tách số cần bình phương thành một mốc quen thuộc và phần hơn. Tính từng phần rồi cộng lại.

Mốc hiện hành: 6240–10920 ms. Runtime: stage_ready, 20 câu.

- Tìm phần hơn mốc quen thuộc 34 − 25 = 9

- Tính hai lần tích với mốc 50 × 9 = 450

- Bình phương phần chênh 9² = 81

- Cộng với bình phương mốc 625 + 450 = 1075

- Cộng phần bình phương còn lại 1075 + 81 = 1156


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**28² = 784**; mốc 10920 ms; nguồn S7.

- 28 = 25 + 3

- 28² = 25² + 2 × 25 × 3 + 3² = 784


**16² = 256**; mốc 6240 ms; nguồn S4.

- 16 = 10 + 6

- 16² = 10² + 2 × 10 × 6 + 6² = 256

## S9 / root — n² (51–99) và √ 4 chữ số

Nguồn: S9. Kho đại diện compile: 49; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **√2601 = 51**. 51 nhân với chính nó bằng số dưới dấu căn.

-  51 × 51 = 2601

-  √2601 = 51


### direct — Làm thẳng

Ví dụ: **√2601 = 51**. 51 nhân với chính nó bằng số dưới dấu căn.

Mốc hiện hành: 14040–14040 ms. Runtime: stage_ready, 20 câu.

-  51 × 51 = 2601

-  √2601 = 51


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**√6561 = 81**; mốc 14040 ms; nguồn S9.

- 81 × 81 = 6561

- √6561 = 81

## S9 / square — n² (51–99) và √ 4 chữ số

Nguồn: S9. Kho đại diện compile: 49; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **51² = 2601**. Tách số cần bình phương thành một mốc quen thuộc và phần hơn. Tính từng phần rồi cộng lại.

- Tìm phần hơn mốc quen thuộc 51 − 50 = 1

- Bình phương phần chênh 1² = 1

- Cộng với bình phương mốc 2500 + 100 = 2600

- Cộng phần bình phương còn lại 2600 + 1 = 2601


### delta — Tìm phần hơn mốc quen thuộc

Ví dụ: **51 − 50 = 1**. Lấy 51 trừ 50.

Mốc hiện hành: 3429–4008 ms. Runtime: stage_ready, 20 câu.

-  51 − 50 = 1


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**89 − 50 = 39**; mốc 3429 ms; nguồn S9.

- 89 − 50 = 39


### cross — Tính hai lần tích với mốc

Ví dụ: **100 × 2 = 200**. Nhân 100 với 2.

Mốc hiện hành: 4393.8–4393.8 ms. Runtime: stage_ready, 20 câu.

-  Tách 100 = 100 + 0.

-  100 × 2 = 200

-  0 × 2 = 0

-  200 + 0 = 200


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**100 × 40 = 4000**; mốc 4393.8 ms; nguồn S9.

- 100 × 40 = 4000


**100 × 4 = 400**; mốc 4393.8 ms; nguồn S9.

- Tách 100 = 100 + 0.

- 100 × 4 = 400

- 0 × 4 = 0

- 400 + 0 = 400


### square — Bình phương phần chênh

Ví dụ: **1² = 1**. Nhân số này với chính nó.

Mốc hiện hành: 3429–4008 ms. Runtime: stage_ready, 20 câu.

-  1² có 2 thừa số 1.

-  1 × 1 = 1


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**37² = 1369**; mốc 3429 ms; nguồn S9.

- 37² có 2 thừa số 37.

- 37 × 37 = 1369


### partial — Cộng với bình phương mốc

Ví dụ: **2500 + 100 = 2600**. Cộng 100 vào 2500.

Mốc hiện hành: 4393.8–5262 ms. Runtime: stage_ready, 20 câu.

-  2500 + 100 = 2600


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**2500 + 2500 = 5000**; mốc 4393.8 ms; nguồn S9.

- Tách 2500 = 2000 + 500.

- 2500 + 2000 = 4500

- 4500 + 500 = 5000


### combine — Cộng phần bình phương còn lại

Ví dụ: **2600 + 1 = 2601**. Cộng 1 vào 2600.

Mốc hiện hành: 4393.8–5262 ms. Runtime: stage_ready, 20 câu.

-  2600 + 1 = 2601


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**2700 + 4 = 2704**; mốc 4393.8 ms; nguồn S9.

- 2700 + 4 = 2704


**6000 + 1225 = 7225**; mốc 4393.8 ms; nguồn S9.

- Tách 1225 = 1000 + 200 + 20 + 5.

- 6000 + 1000 = 7000

- 7000 + 200 = 7200

- 7200 + 20 = 7220

- 7220 + 5 = 7225


### direct — Làm thẳng

Ví dụ: **51² = 2601**. Tách số cần bình phương thành một mốc quen thuộc và phần hơn. Tính từng phần rồi cộng lại.

Mốc hiện hành: 14040–14040 ms. Runtime: stage_ready, 20 câu.

- Tìm phần hơn mốc quen thuộc 51 − 50 = 1

- Bình phương phần chênh 1² = 1

- Cộng với bình phương mốc 2500 + 100 = 2600

- Cộng phần bình phương còn lại 2600 + 1 = 2601


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**80² = 6400**; mốc 14040 ms; nguồn S9.

- 80 − 50 = 30

- 100 × 30 = 3000

- 30² = 900

- 2500 + 3000 = 5500

- 5500 + 900 = 6400

## X1 / main — Tìm ẩn cộng 1 chữ số

Nguồn: X1. Kho đại diện compile: 112; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **7 + ? = 9 = 2**. Lấy tổng trừ số đã biết để tìm số còn thiếu.

-  9 − 7 = 2


### direct — Làm thẳng

Ví dụ: **7 + ? = 9 = 2**. Lấy tổng trừ số đã biết để tìm số còn thiếu.

Mốc hiện hành: 2340–2340 ms. Runtime: stage_ready, 20 câu.

-  9 − 7 = 2


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**? + 4 = 8 = 4**; mốc 2340 ms; nguồn X1.

- 8 − 4 = 4


**? + 8 = 13 = 5**; mốc 2340 ms; nguồn X1.

- 13 − 8 = 5

## X2 / +(n,×(n,n)) — Thứ tự phép tính

Nguồn: X2. Kho đại diện compile: 391; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **9 + 4 × 3 = 21**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

- Tính phép nhân 4 × 3 = 12

- Cộng hoặc trừ các phần vừa tính 9 + 12 = 21


### rootr — Tính tích thành phần

Ví dụ: **4 × 3 = 12**. Nhân 4 với 3.

Mốc hiện hành: 2772–2772 ms. Runtime: stage_ready, 20 câu.

-  4 × 3 = 12


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**9 × 8 = 72**; mốc 2772 ms; nguồn X2.

- 8 × 9 = 72


### root — Ghép các kết quả trung gian

Ví dụ: **9 + 12 = 21**. Cộng 12 vào 9.

Mốc hiện hành: 3408–3408 ms. Runtime: stage_ready, 20 câu.

-  Tách 12 = 10 + 2.

-  9 + 10 = 19

-  19 + 2 = 21


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**20 + 81 = 101**; mốc 3408 ms; nguồn X2.

- Tách 81 = 80 + 1.

- 20 + 80 = 100

- 100 + 1 = 101


### direct — Làm thẳng

Ví dụ: **9 + 4 × 3 = 21**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

Mốc hiện hành: 4680–4680 ms. Runtime: stage_ready, 20 câu.

- Tính phép nhân 4 × 3 = 12

- Cộng hoặc trừ các phần vừa tính 9 + 12 = 21


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**35 + 5 × 6 = 65**; mốc 4680 ms; nguồn X2.

- 5 × 6 = 30

- 35 + 30 = 65

## X2 / −(n,×(n,n)) — Thứ tự phép tính

Nguồn: X2. Kho đại diện compile: 377; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **37 − 9 × 4 = 1**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

- Tính phép nhân 9 × 4 = 36

- Cộng hoặc trừ các phần vừa tính 37 − 36 = 1


### rootr — Tính tích thành phần

Ví dụ: **9 × 4 = 36**. Nhân 9 với 4.

Mốc hiện hành: 2772–2772 ms. Runtime: stage_ready, 20 câu.

-  9 × 4 = 36


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**5 × 5 = 25**; mốc 2772 ms; nguồn X2.

- 5 × 5 = 25


### root — Ghép các kết quả trung gian

Ví dụ: **37 − 36 = 1**. Lấy 37 trừ 36.

Mốc hiện hành: 3408–3408 ms. Runtime: stage_ready, 20 câu.

-  Tách 36 = 30 + 6.

-  37 − 30 = 7

-  7 − 6 = 1


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**27 − 24 = 3**; mốc 3408 ms; nguồn X2.

- Tách 24 = 20 + 4.

- 27 − 20 = 7

- 7 − 4 = 3


**110 − 81 = 29**; mốc 3408 ms; nguồn X2.

- Tách 81 = 80 + 1.

- 110 − 80 = 30

- 30 − 1 = 29


### direct — Làm thẳng

Ví dụ: **37 − 9 × 4 = 1**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

Mốc hiện hành: 4680–4680 ms. Runtime: stage_ready, 20 câu.

- Tính phép nhân 9 × 4 = 36

- Cộng hoặc trừ các phần vừa tính 37 − 36 = 1


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**77 − 6 × 9 = 23**; mốc 4680 ms; nguồn X2.

- 6 × 9 = 54

- 77 − 54 = 23

## X3 / main — Tìm ẩn cộng 2 chữ số

Nguồn: X3. Kho đại diện compile: 768; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **51 + ? = 62 = 11**. Lấy tổng trừ số đã biết để tìm số còn thiếu.

-  62 − 51 = 11


### direct — Làm thẳng

Ví dụ: **51 + ? = 62 = 11**. Lấy tổng trừ số đã biết để tìm số còn thiếu.

Mốc hiện hành: 4680–4680 ms. Runtime: stage_ready, 20 câu.

-  62 − 51 = 11


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**18 + ? = 78 = 60**; mốc 4680 ms; nguồn X3.

- 78 − 18 = 60


**67 + ? = 104 = 37**; mốc 4680 ms; nguồn X3.

- 104 − 67 = 37

## X4 / main — Tìm ẩn nhân

Nguồn: X4. Kho đại diện compile: 126; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **? × 5 = 60 = 12**. Dùng phép chia để tìm thừa số còn thiếu.

-  60 ÷ 5 = 12


### direct — Làm thẳng

Ví dụ: **? × 5 = 60 = 12**. Dùng phép chia để tìm thừa số còn thiếu.

Mốc hiện hành: 5460–5460 ms. Runtime: stage_ready, 20 câu.

-  60 ÷ 5 = 12


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**? × 8 = 152 = 19**; mốc 5460 ms; nguồn X4.

- 152 ÷ 8 = 19

## X5 / ×(−(n,n),n) — Có ngoặc

Nguồn: X5. Kho đại diện compile: 381; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **(21 − 8) × 3 = 39**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

- Cộng hoặc trừ các phần vừa tính 21 − 8 = 13

- Tính phép nhân 13 × 3 = 39


### rootl — Ghép các kết quả trung gian

Ví dụ: **21 − 8 = 13**. Lấy 21 trừ 8.

Mốc hiện hành: 3870–3870 ms. Runtime: stage_ready, 20 câu.

-  21 − 8 = 13


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**56 − 47 = 9**; mốc 3870 ms; nguồn X5.

- Tách 47 = 40 + 7.

- 56 − 40 = 16

- 16 − 7 = 9


### root — Tính tích thành phần

Ví dụ: **13 × 3 = 39**. Nhân 13 với 3.

Mốc hiện hành: 3870–3870 ms. Runtime: stage_ready, 20 câu.

-  Tách 13 = 10 + 3.

-  10 × 3 = 30

-  3 × 3 = 9

-  30 + 9 = 39


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**11 × 5 = 55**; mốc 3870 ms; nguồn X5.

- Tách 11 = 10 + 1.

- 10 × 5 = 50

- 1 × 5 = 5

- 50 + 5 = 55


### direct — Làm thẳng

Ví dụ: **(21 − 8) × 3 = 39**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

Mốc hiện hành: 6240–6240 ms. Runtime: stage_ready, 20 câu.

- Cộng hoặc trừ các phần vừa tính 21 − 8 = 13

- Tính phép nhân 13 × 3 = 39


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**(29 − 7) × 3 = 66**; mốc 6240 ms; nguồn X5.

- 29 − 7 = 22

- 22 × 3 = 66


**(41 − 17) × 7 = 168**; mốc 6240 ms; nguồn X5.

- 41 − 17 = 24

- 24 × 7 = 168

## X5 / ×(+(n,n),n) — Có ngoặc

Nguồn: X5. Kho đại diện compile: 387; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **(6 + 7) × 5 = 65**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

- Cộng hoặc trừ các phần vừa tính 6 + 7 = 13

- Tính phép nhân 13 × 5 = 65


### rootl — Ghép các kết quả trung gian

Ví dụ: **6 + 7 = 13**. Cộng 7 vào 6.

Mốc hiện hành: 3870–3870 ms. Runtime: stage_ready, 20 câu.

-  Tách 6 = 3 + 3.

-  7 + 3 = 10

-  10 + 3 = 13


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**19 + 21 = 40**; mốc 3870 ms; nguồn X5.

- Tách 21 = 20 + 1.

- 19 + 20 = 39

- 39 + 1 = 40


### root — Tính tích thành phần

Ví dụ: **13 × 5 = 65**. Nhân 13 với 5.

Mốc hiện hành: 3870–3870 ms. Runtime: stage_ready, 20 câu.

-  Tách 13 = 10 + 3.

-  10 × 5 = 50

-  3 × 5 = 15

-  50 + 15 = 65


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**62 × 9 = 558**; mốc 3870 ms; nguồn X5.

- Tách 62 = 60 + 2.

- 60 × 9 = 540

- 2 × 9 = 18

- 540 + 18 = 558


### direct — Làm thẳng

Ví dụ: **(6 + 7) × 5 = 65**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

Mốc hiện hành: 6240–6240 ms. Runtime: stage_ready, 20 câu.

- Cộng hoặc trừ các phần vừa tính 6 + 7 = 13

- Tính phép nhân 13 × 5 = 65


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**(7 + 5) × 8 = 96**; mốc 6240 ms; nguồn X5.

- 7 + 5 = 12

- 12 × 8 = 96


**(32 + 40) × 3 = 216**; mốc 6240 ms; nguồn X5.

- 32 + 40 = 72

- 72 × 3 = 216

## X5a / −(×(+(n,n),n),n) — Có ngoặc rồi cộng/trừ thêm

Nguồn: X5a. Kho đại diện compile: 377; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **(13 + 19) × 3 − 37 = 59**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

- Cộng hoặc trừ các phần vừa tính 13 + 19 = 32

- Tính phép nhân 32 × 3 = 96

- Cộng hoặc trừ các phần vừa tính 96 − 37 = 59


### rootll — Ghép các kết quả trung gian

Ví dụ: **13 + 19 = 32**. Cộng 19 vào 13.

Mốc hiện hành: 3340.2–3340.2 ms. Runtime: stage_ready, 20 câu.

-  Tách 19 = 10 + 9.

-  13 + 10 = 23

-  23 + 9 = 32


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**25 + 18 = 43**; mốc 3340.2 ms; nguồn X5a.

- Tách 18 = 10 + 8.

- 25 + 10 = 35

- 35 + 8 = 43


### rootl — Tính tích thành phần

Ví dụ: **32 × 3 = 96**. Nhân 32 với 3.

Mốc hiện hành: 3340.2–3340.2 ms. Runtime: stage_ready, 20 câu.

-  Tách 32 = 30 + 2.

-  30 × 3 = 90

-  2 × 3 = 6

-  90 + 6 = 96


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**46 × 3 = 138**; mốc 3340.2 ms; nguồn X5a.

- Tách 46 = 40 + 6.

- 40 × 3 = 120

- 6 × 3 = 18

- 120 + 18 = 138


### root — Ghép các kết quả trung gian

Ví dụ: **96 − 37 = 59**. Lấy 96 trừ 37.

Mốc hiện hành: 3340.2–3340.2 ms. Runtime: stage_ready, 20 câu.

-  Tách 37 = 30 + 7.

-  96 − 30 = 66

-  66 − 7 = 59


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**228 − 28 = 200**; mốc 3340.2 ms; nguồn X5a.

- Tách 28 = 20 + 8.

- 228 − 20 = 208

- 208 − 8 = 200


### direct — Làm thẳng

Ví dụ: **(13 + 19) × 3 − 37 = 59**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

Mốc hiện hành: 7020–7020 ms. Runtime: stage_ready, 20 câu.

- Cộng hoặc trừ các phần vừa tính 13 + 19 = 32

- Tính phép nhân 32 × 3 = 96

- Cộng hoặc trừ các phần vừa tính 96 − 37 = 59


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**(15 + 21) × 3 − 44 = 64**; mốc 7020 ms; nguồn X5a.

- 15 + 21 = 36

- 36 × 3 = 108

- 108 − 44 = 64

## X5a / +(×(+(n,n),n),n) — Có ngoặc rồi cộng/trừ thêm

Nguồn: X5a. Kho đại diện compile: 391; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **(13 + 12) × 3 + 27 = 102**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

- Cộng hoặc trừ các phần vừa tính 13 + 12 = 25

- Tính phép nhân 25 × 3 = 75

- Cộng hoặc trừ các phần vừa tính 75 + 27 = 102


### rootll — Ghép các kết quả trung gian

Ví dụ: **13 + 12 = 25**. Cộng 12 vào 13.

Mốc hiện hành: 3340.2–3340.2 ms. Runtime: stage_ready, 20 câu.

-  Tách 12 = 10 + 2.

-  13 + 10 = 23

-  23 + 2 = 25


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**12 + 23 = 35**; mốc 3340.2 ms; nguồn X5a.

- Tách 12 = 10 + 2.

- 23 + 10 = 33

- 33 + 2 = 35


### rootl — Tính tích thành phần

Ví dụ: **25 × 3 = 75**. Nhân 25 với 3.

Mốc hiện hành: 3340.2–3340.2 ms. Runtime: stage_ready, 20 câu.

-  Tách 25 = 20 + 5.

-  20 × 3 = 60

-  5 × 3 = 15

-  60 + 15 = 75


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**4 × 44 = 176**; mốc 3340.2 ms; nguồn X5a.

- Tách 44 = 40 + 4.

- 40 × 4 = 160

- 4 × 4 = 16

- 160 + 16 = 176


### root — Ghép các kết quả trung gian

Ví dụ: **75 + 27 = 102**. Cộng 27 vào 75.

Mốc hiện hành: 3340.2–3340.2 ms. Runtime: stage_ready, 20 câu.

-  Tách 27 = 20 + 7.

-  75 + 20 = 95

-  95 + 7 = 102


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**28 + 138 = 166**; mốc 3340.2 ms; nguồn X5a.

- Tách 28 = 20 + 8.

- 138 + 20 = 158

- 158 + 8 = 166


### direct — Làm thẳng

Ví dụ: **(13 + 12) × 3 + 27 = 102**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

Mốc hiện hành: 7020–7020 ms. Runtime: stage_ready, 20 câu.

- Cộng hoặc trừ các phần vừa tính 13 + 12 = 25

- Tính phép nhân 25 × 3 = 75

- Cộng hoặc trừ các phần vừa tính 75 + 27 = 102


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**(15 + 16) × 8 + 22 = 270**; mốc 7020 ms; nguồn X5a.

- 15 + 16 = 31

- 31 × 8 = 248

- 248 + 22 = 270

## X6 / −(×(n,n),÷(n,n)) — Ba phép tính

Nguồn: X6. Kho đại diện compile: 384; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **3 × 3 − 8 ÷ 2 = 5**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

- Tính phép nhân 3 × 3 = 9

- Tính phép chia 8 ÷ 2 = 4

- Cộng hoặc trừ các phần vừa tính 9 − 4 = 5


### rootl — Tính tích thành phần

Ví dụ: **3 × 3 = 9**. Nhân 3 với 3.

Mốc hiện hành: 3465–3465 ms. Runtime: stage_ready, 20 câu.

-  3 × 3 = 9


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**7 × 9 = 63**; mốc 3465 ms; nguồn X6.

- 9 × 7 = 63


### rootr — Tính thương thành phần

Ví dụ: **8 ÷ 2 = 4**. Chia 8 cho 2.

Mốc hiện hành: 4447.8–4447.8 ms. Runtime: stage_ready, 20 câu.

-  Dùng bảng nhân 2: 2 × 4 = 8

-  8 ÷ 2 = 4


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**9 ÷ 3 = 3**; mốc 4447.8 ms; nguồn X6.

- Dùng bảng nhân 3: 3 × 3 = 9

- 9 ÷ 3 = 3


**28 ÷ 4 = 7**; mốc 4447.8 ms; nguồn X6.

- Chia cho 4 bằng hai lần chia đôi.

- 28 ÷ 2 = 14

- 14 ÷ 2 = 7


### root — Ghép các kết quả trung gian

Ví dụ: **9 − 4 = 5**. Lấy 9 trừ 4.

Mốc hiện hành: 4447.8–4447.8 ms. Runtime: stage_ready, 20 câu.

-  9 − 4 = 5


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**15 − 8 = 7**; mốc 4447.8 ms; nguồn X6.

- 15 − 8 = 7


### direct — Làm thẳng

Ví dụ: **3 × 3 − 8 ÷ 2 = 5**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

Mốc hiện hành: 9360–9360 ms. Runtime: stage_ready, 20 câu.

- Tính phép nhân 3 × 3 = 9

- Tính phép chia 8 ÷ 2 = 4

- Cộng hoặc trừ các phần vừa tính 9 − 4 = 5


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**4 × 3 − 21 ÷ 3 = 5**; mốc 9360 ms; nguồn X6.

- 4 × 3 = 12

- 21 ÷ 3 = 7

- 12 − 7 = 5

## X6 / +(×(n,n),÷(n,n)) — Ba phép tính

Nguồn: X6. Kho đại diện compile: 384; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **3 × 4 + 6 ÷ 2 = 15**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

- Tính phép nhân 3 × 4 = 12

- Tính phép chia 6 ÷ 2 = 3

- Cộng hoặc trừ các phần vừa tính 12 + 3 = 15


### rootl — Tính tích thành phần

Ví dụ: **3 × 4 = 12**. Nhân 3 với 4.

Mốc hiện hành: 3465–3465 ms. Runtime: stage_ready, 20 câu.

-  3 × 4 = 12


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**7 × 6 = 42**; mốc 3465 ms; nguồn X6.

- 6 × 7 = 42


### rootr — Tính thương thành phần

Ví dụ: **6 ÷ 2 = 3**. Chia 6 cho 2.

Mốc hiện hành: 4447.8–4447.8 ms. Runtime: stage_ready, 20 câu.

-  Dùng bảng nhân 2: 2 × 3 = 6

-  6 ÷ 2 = 3


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**14 ÷ 2 = 7**; mốc 4447.8 ms; nguồn X6.

- Dùng bảng nhân 2: 2 × 7 = 14

- 14 ÷ 2 = 7


**28 ÷ 4 = 7**; mốc 4447.8 ms; nguồn X6.

- Chia cho 4 bằng hai lần chia đôi.

- 28 ÷ 2 = 14

- 14 ÷ 2 = 7


### root — Ghép các kết quả trung gian

Ví dụ: **12 + 3 = 15**. Cộng 3 vào 12.

Mốc hiện hành: 4447.8–4447.8 ms. Runtime: stage_ready, 20 câu.

-  12 + 3 = 15


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**5 + 45 = 50**; mốc 4447.8 ms; nguồn X6.

- 45 + 5 = 50


**6 + 9 = 15**; mốc 4447.8 ms; nguồn X6.

- Tách 6 = 1 + 5.

- 9 + 1 = 10

- 10 + 5 = 15


### direct — Làm thẳng

Ví dụ: **3 × 4 + 6 ÷ 2 = 15**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

Mốc hiện hành: 9360–9360 ms. Runtime: stage_ready, 20 câu.

- Tính phép nhân 3 × 4 = 12

- Tính phép chia 6 ÷ 2 = 3

- Cộng hoặc trừ các phần vừa tính 12 + 3 = 15


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**8 × 4 + 20 ÷ 5 = 36**; mốc 9360 ms; nguồn X6.

- 8 × 4 = 32

- 20 ÷ 5 = 4

- 32 + 4 = 36

## X7 / main — Hiệu hai bình phương

Nguồn: X7. Kho đại diện compile: 72; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **29 × 11 = 319**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

- Bình phương mốc giữa 20² = 400

- Bình phương phần chênh 9² = 81

- Lấy hiệu hai bình phương 400 − 81 = 319


### difference — Lấy hiệu hai bình phương

Ví dụ: **400 − 81 = 319**. Lấy 400 trừ 81.

Mốc hiện hành: 5202.599999999999–5202.599999999999 ms. Runtime: stage_ready, 20 câu.

-  Tách 81 = 80 + 1.

-  400 − 80 = 320

-  320 − 1 = 319


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**400 − 49 = 351**; mốc 5202.599999999999 ms; nguồn X7.

- Tách 49 = 40 + 9.

- 400 − 40 = 360

- 360 − 9 = 351


**6400 − 16 = 6384**; mốc 5202.599999999999 ms; nguồn X7.

- Tách 16 = 10 + 6.

- 6400 − 10 = 6390

- 6390 − 6 = 6384


### direct — Làm thẳng

Ví dụ: **29 × 11 = 319**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

Mốc hiện hành: 10140–10140 ms. Runtime: stage_ready, 20 câu.

- Bình phương mốc giữa 20² = 400

- Bình phương phần chênh 9² = 81

- Lấy hiệu hai bình phương 400 − 81 = 319


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**24 × 36 = 864**; mốc 10140 ms; nguồn X7.

- 30² = 900

- 6² = 36

- 900 − 36 = 864

## X8 / −(power(n),root(n)) — Hỗn hợp luỹ thừa/căn

Nguồn: X8. Kho đại diện compile: 77; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **6² − √81 = 27**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

- Tính phần lũy thừa 6² = 36

- Tính phần căn √81 = 9

- Cộng hoặc trừ các phần vừa tính 36 − 9 = 27


### root — Ghép các kết quả trung gian

Ví dụ: **36 − 9 = 27**. Lấy 36 trừ 9.

Mốc hiện hành: 5537.4–5537.4 ms. Runtime: stage_ready, 20 câu.

-  36 − 9 = 27


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**121 − 9 = 112**; mốc 5537.4 ms; nguồn X8.

- 121 − 9 = 112


**144 − 12 = 132**; mốc 5537.4 ms; nguồn X8.

- Tách 12 = 10 + 2.

- 144 − 10 = 134

- 134 − 2 = 132


### direct — Làm thẳng

Ví dụ: **6² − √81 = 27**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

Mốc hiện hành: 10920–10920 ms. Runtime: stage_ready, 20 câu.

- Tính phần lũy thừa 6² = 36

- Tính phần căn √81 = 9

- Cộng hoặc trừ các phần vừa tính 36 − 9 = 27


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**12² − √196 = 130**; mốc 10920 ms; nguồn X8.

- 12² = 144

- √196 = 14

- 144 − 14 = 130

## X8 / −(+(root(n),power(n)),n) — Hỗn hợp luỹ thừa/căn

Nguồn: X8. Kho đại diện compile: 691; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **√25 + 3² − 9 = 5**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

- Tính phần căn √25 = 5

- Tính phần lũy thừa 3² = 9

- Cộng hoặc trừ các phần vừa tính 5 + 9 = 14

- Cộng hoặc trừ các phần vừa tính 14 − 9 = 5


### rootl — Ghép các kết quả trung gian

Ví dụ: **5 + 9 = 14**. Cộng 9 vào 5.

Mốc hiện hành: 4326–4326 ms. Runtime: stage_ready, 20 câu.

-  Tách 5 = 1 + 4.

-  9 + 1 = 10

-  10 + 4 = 14


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**81 + 9 = 90**; mốc 4326 ms; nguồn X8.

- Tách 81 = 80 + 1.

- 9 + 80 = 89

- 89 + 1 = 90


**144 + 15 = 159**; mốc 4326 ms; nguồn X8.

- Tách 144 = 100 + 40 + 4.

- 15 + 100 = 115

- 115 + 40 = 155

- 155 + 4 = 159


### root — Ghép các kết quả trung gian

Ví dụ: **14 − 9 = 5**. Lấy 14 trừ 9.

Mốc hiện hành: 4326–4326 ms. Runtime: stage_ready, 20 câu.

-  14 − 9 = 5


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**155 − 8 = 147**; mốc 4326 ms; nguồn X8.

- 155 − 8 = 147


**110 − 15 = 95**; mốc 4326 ms; nguồn X8.

- Tách 15 = 10 + 5.

- 110 − 10 = 100

- 100 − 5 = 95


### direct — Làm thẳng

Ví dụ: **√25 + 3² − 9 = 5**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

Mốc hiện hành: 10920–10920 ms. Runtime: stage_ready, 20 câu.

- Tính phần căn √25 = 5

- Tính phần lũy thừa 3² = 9

- Cộng hoặc trừ các phần vừa tính 5 + 9 = 14

- Cộng hoặc trừ các phần vừa tính 14 − 9 = 5


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**√121 + 12² − 17 = 138**; mốc 10920 ms; nguồn X8.

- √121 = 11

- 12² = 144

- 11 + 144 = 155

- 155 − 17 = 138

## X9 / ×(+(root(n),n),n) — Nhiều tầng

Nguồn: X9. Kho đại diện compile: 768; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **(√64 + 2) × 6 = 60**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

- Tính phần căn √64 = 8

- Cộng hoặc trừ các phần vừa tính 8 + 2 = 10

- Tính phép nhân 10 × 6 = 60


### rootl — Ghép các kết quả trung gian

Ví dụ: **8 + 2 = 10**. Cộng 2 vào 8.

Mốc hiện hành: 6495–6495 ms. Runtime: stage_ready, 20 câu.

-  Bắt đầu từ 8, thêm 2 đơn vị.

-  8 + 2 = 10


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**5 + 8 = 13**; mốc 6495 ms; nguồn X9.

- Tách 5 = 2 + 3.

- 8 + 2 = 10

- 10 + 3 = 13


**13 + 17 = 30**; mốc 6495 ms; nguồn X9.

- Tách 13 = 10 + 3.

- 17 + 10 = 27

- 27 + 3 = 30


### root — Tính tích thành phần

Ví dụ: **10 × 6 = 60**. Nhân 10 với 6.

Mốc hiện hành: 6495–6495 ms. Runtime: stage_ready, 20 câu.

-  Tách 10 = 10 + 0.

-  10 × 6 = 60

-  0 × 6 = 0

-  60 + 0 = 60


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**7 × 14 = 98**; mốc 6495 ms; nguồn X9.

- Tách 14 = 10 + 4.

- 10 × 7 = 70

- 4 × 7 = 28

- 70 + 28 = 98


### direct — Làm thẳng

Ví dụ: **(√64 + 2) × 6 = 60**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

Mốc hiện hành: 14820–14820 ms. Runtime: stage_ready, 20 câu.

- Tính phần căn √64 = 8

- Cộng hoặc trừ các phần vừa tính 8 + 2 = 10

- Tính phép nhân 10 × 6 = 60


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**(√196 + 13) × 15 = 405**; mốc 14820 ms; nguồn X9.

- √196 = 14

- 14 + 13 = 27

- 27 × 15 = 405

## T1 / −(power(n),×(n,n)) — Chuỗi hai tầng

Nguồn: T1. Kho đại diện compile: 477; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **32² − 29 × 28 = 212**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

- Tính phần lũy thừa 32² = 1024

- Tính phép nhân 29 × 28 = 812

- Cộng hoặc trừ các phần vừa tính 1024 − 812 = 212


### rootl — Tính phần lũy thừa

Ví dụ: **32² = 1024**. Nhân số này với chính nó.

Mốc hiện hành: 5805–5805 ms. Runtime: stage_ready, 20 câu.

-  32² có 2 thừa số 32.

-  32 × 32 = 1024


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**37² = 1369**; mốc 5805 ms; nguồn T1.

- 37² có 2 thừa số 37.

- 37 × 37 = 1369


### rootr — Tính tích thành phần

Ví dụ: **29 × 28 = 812**. Nhân 29 với 28.

Mốc hiện hành: 7957.799999999999–7957.799999999999 ms. Runtime: stage_ready, 20 câu.

-  29 × 28 = 812


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**21 × 17 = 357**; mốc 7957.799999999999 ms; nguồn T1.

- 17 × 21 = 357


### root — Ghép các kết quả trung gian

Ví dụ: **1024 − 812 = 212**. Lấy 1024 trừ 812.

Mốc hiện hành: 7957.799999999999–7957.799999999999 ms. Runtime: stage_ready, 20 câu.

-  Tách 812 = 800 + 10 + 2.

-  1024 − 800 = 224

-  224 − 10 = 214

-  214 − 2 = 212


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**2500 − 621 = 1879**; mốc 7957.799999999999 ms; nguồn T1.

- Tách 621 = 600 + 20 + 1.

- 2500 − 600 = 1900

- 1900 − 20 = 1880

- 1880 − 1 = 1879


### direct — Làm thẳng

Ví dụ: **32² − 29 × 28 = 212**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

Mốc hiện hành: 18720–18720 ms. Runtime: stage_ready, 20 câu.

- Tính phần lũy thừa 32² = 1024

- Tính phép nhân 29 × 28 = 812

- Cộng hoặc trừ các phần vừa tính 1024 − 812 = 212


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**48² − 29 × 28 = 1492**; mốc 18720 ms; nguồn T1.

- 48² = 2304

- 29 × 28 = 812

- 2304 − 812 = 1492

## T1 / +(×(n,n),root(n)) — Chuỗi hai tầng

Nguồn: T1. Kho đại diện compile: 291; runtime có refresh thêm với miền sinh được.

Ví dụ phương pháp: **24 × 25 + √676 = 626**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

- Tính phép nhân 24 × 25 = 600

- Tính phần căn √676 = 26

- Cộng hoặc trừ các phần vừa tính 600 + 26 = 626


### rootr — Tính phần căn

Ví dụ: **√676 = 26**. Tìm số nhân với chính nó để được số dưới dấu căn.

Mốc hiện hành: 6420–6420 ms. Runtime: stage_ready, 20 câu.

-  26 × 26 = 676

-  √676 = 26


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**√784 = 28**; mốc 6420 ms; nguồn T1.

- 28 × 28 = 784

- √784 = 28


**√1600 = 40**; mốc 6420 ms; nguồn T1.

- 40 × 40 = 1600

- √1600 = 40


### root — Ghép các kết quả trung gian

Ví dụ: **600 + 26 = 626**. Cộng 26 vào 600.

Mốc hiện hành: 6420–6420 ms. Runtime: stage_ready, 20 câu.

-  Tách 26 = 20 + 6.

-  600 + 20 = 620

-  620 + 6 = 626


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**28 + 1700 = 1728**; mốc 6420 ms; nguồn T1.

- Tách 28 = 20 + 8.

- 1700 + 20 = 1720

- 1720 + 8 = 1728


### direct — Làm thẳng

Ví dụ: **24 × 25 + √676 = 626**. Tính trong ngoặc trước. Nhân, chia trước khi cộng, trừ.

Mốc hiện hành: 18720–18720 ms. Runtime: stage_ready, 20 câu.

- Tính phép nhân 24 × 25 = 600

- Tính phần căn √676 = 26

- Cộng hoặc trừ các phần vừa tính 600 + 26 = 626


Mẫu câu thực tế và guide (không phải toàn bộ batch):


**36 × 25 + √1369 = 937**; mốc 18720 ms; nguồn T1.

- 36 × 25 = 900

- √1369 = 37

- 900 + 37 = 937
