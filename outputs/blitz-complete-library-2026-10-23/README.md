# Thư viện Cháy Não đủ65 dạng — bản local

Đối chiếu code/nội dung lúc **2026-10-23 16:48:22 giờ Việt Nam**. Không phân tích hoặc nhập dữ liệu người chơi.

**Đã bổ sung36 dạng còn thiếu, tổng65 dạng/119 chặng/270 kiểu.** Mỗi dạng có path học và cấu hình bộ tốc độ Cháy Não.29 dạng cũ giữ nguyên chặng, kiểu và benchmark Nước Rút. Hai bộ căn/lũy thừa hữu hạn có phạm vi hỗn hợp được công bố rõ như dưới đây; không gọi chúng là bộ cùng một d.

## Trạng thái

- Code local trong `game-staging/`, nhánh `codex/practice-staging-20261022`, nền a0d2db2; cùng working tree chứa phần UI và mục tiêu theo mode từ các lượt trước. Chưa commit/push/deploy phần thư viện mới.
- Preview cập nhật trên http://127.0.0.1:59863/; dùng database thử hiện có, không reset tiến độ. Bundle mới ở `/private/tmp/nham-full-library-web-20261023`.
- Thư viện mở rộng biên soạn trong `src/training/extendedLibrary.ts`; adapter/sinh/nhận diện/hướng dẫn tại `server/trainingExtended.ts` và parser số học tại `server/trainingArithmetic.ts`. Bảng29 dạng cũ từ JSON vẫn giữ nguyên; không sửa snapshot nguồn cũ hoặc generator game.
- Các pool ban đầu là tập đại diện có giới hạn để không đóng gói hàng triệu phép tính. Khi hết tập đại diện, sinh thêm đề mới từ chính generator cùng phạm vi. Log được nhận diện bằng điều kiện toàn miền, không phụ thuộc việc đề có sẵn trong tập đại diện.
-65 mốc/bộ Cháy Não không tạo thêm benchmark Nước Rút:36 dạng mới chưa có benchmark Nước Rút;27 benchmark cũ vẫn nguyên. Không lấy d hoặc60% thay benchmark Nước Rút.

## 36 dạng mới

| Mã | Dạng | Các chặng | Số kiểu | Đích Cháy Não |
| --- | --- | --- | ---: | --- |
|C9a|3 chữ số + 2 chữ số, nhớ hai hàng|Nhớ đơn vị làm qua trăm → Nhớ cả đơn vị và hàng chục|4|Từng câu <7.02s|
|C10|3 chữ số + 3 chữ số, có nhớ|Cộng ba chữ số, kết quả dưới nghìn → Cộng qua một nghìn|3|Từng câu <7.8s|
|C11|3 chữ số − 3 chữ số, có mượn|Mượn ở hàng đơn vị → Mượn qua hàng trăm|3|Từng câu <8.58s|
|C12|4 chữ số + 3 chữ số, hoặc chuỗi 3 số|Cộng số bốn chữ số với ba chữ số → Cộng rồi trừ trong chuỗi ba số|4|Từng câu <10.14s|
|C13|4 chữ số + 4 chữ số, có nhớ|Cộng hai số bốn chữ số → Kết quả qua mười nghìn|3|Từng câu <11.7s|
|C14|4 chữ số − 4 chữ số, có mượn|Trừ bốn chữ số, không mượn tiếp ở chục → Trừ có mượn qua nhiều hàng|3|Từng câu <12.48s|
|M7|12–19 × 12–19|Nhân các số 12–19, tổng đơn vị nhỏ → Nhân các số 12–19, tổng đơn vị lớn|4|Từng câu <7.02s|
|M8|Số gần 100|Hai số cùng phía của 100 → Một số dưới và một số trên 100|3|Từng câu <7.8s|
|M9|3 chữ số × 1 chữ số|Nhân ba chữ số, đơn vị chưa cần nhớ → Nhân ba chữ số có nhớ từ đơn vị|4|Từng câu <8.58s|
|M10|2 chữ số × 2 chữ số tổng quát|Nhân hai chữ số bằng hai tích phần|2|Từng câu <10.92s|
|M11|2 chữ số lớn × 2 chữ số lớn|Nhân hai số lớn có hai chữ số|2|Từng câu <12.48s|
|M12|3 chữ số × 2 chữ số|Ba chữ số nhỏ nhân hai chữ số → Ba chữ số lớn nhân hai chữ số|4|Từng câu <17.16s|
|D3|Số dư (2 chữ số ÷ 1 chữ số)|Tìm số dư khi chia cho 3–5 → Tìm số dư khi chia cho 6–9|4|Từng câu <4.68s|
|D4|2–3 chữ số ÷ 1 chữ số, thương 2 chữ số|Chia được thương 13–19 → Chia được thương 21–29|4|Từng câu <5.46s|
|D4a|3 chữ số ÷ 1 chữ số, thương 31–79|Chia được thương 31–49 → Chia được thương 51–79|4|Từng câu <7.02s|
|D5|3 chữ số ÷ 1 chữ số|Chia ba chữ số, thương hai chữ số → Chia ba chữ số, thương ba chữ số|4|Từng câu <7.8s|
|D6|3 chữ số ÷ 2 chữ số|Chia cho số 11–19 → Chia cho số 20–29|4|Từng câu <10.92s|
|D7|4 chữ số ÷ 2 chữ số|Chia bốn chữ số, thương dưới 50 → Chia bốn chữ số, thương từ 50|4|Từng câu <14.04s|
|P4|5%, 15%|Tính 5% → Tính 15%|4|Từng câu <6.24s|
|P5|x% tuỳ ý|Tỷ lệ từ 15% đến 45% → Tỷ lệ từ 50% đến 95%|4|Từng câu <9.36s|
|P6|Tăng/giảm x%|Tăng một tỷ lệ phần trăm → Giảm một tỷ lệ phần trăm|4|Từng câu <9.36s|
|P7|Tìm số gốc|Tìm số gốc từ một phần đơn giản → Tìm số gốc từ 40%, 60%, 75%|7|Từng câu <12.48s|
|S3|2^k, k từ 7 đến 11|Lũy thừa 2⁷ đến 2¹¹|2|5 lũy thừa: dưới 5,46 giây; 3², 4², 5²: dưới 2,34 giây.|
|S4|n², n từ 13 đến 25|Bình phương 13–19 → Bình phương 20–25|2|Từng câu <6.24s|
|S5|n³, n từ 3 đến 10|Lập phương 3–5 → Lập phương 6–10|2|Từng câu <6.24s|
|S6|√ số chính phương ≤ 625|Căn của các bình phương 13–19 → Căn của các bình phương 20–25|2|Từng câu <7.8s|
|S7|n², n từ 26 đến 50|Bình phương 26–39 → Bình phương 40–50|2|Từng câu <10.92s|
|S8|√ số chính phương ≤ 2500|Căn của các bình phương 26–39 → Căn của các bình phương 40–50|2|Từng câu <10.92s|
|S9|n² (51–99) và √ 4 chữ số|Bình phương 51–74 → Bình phương 75–99 → Căn của các bình phương 51–74 → Căn của các bình phương 75–99|4|Từng câu <14.04s|
|X4|Tìm ẩn nhân|Tìm thừa số trong phép nhân, số thiếu 12–19 → Tìm thừa số, số thiếu 20–29|4|Từng câu <5.46s|
|X5a|Có ngoặc rồi cộng/trừ thêm|Ngoặc chưa nhớ, rồi nhân và cộng/trừ → Ngoặc có nhớ, rồi nhân và cộng/trừ|4|Từng câu <7.02s|
|X6|Ba phép tính|Nhân và chia trước, rồi cộng → Nhân và chia trước, rồi trừ|4|Từng câu <9.36s|
|X7|Hiệu hai bình phương|Nhận ra hiệu hai bình phương|2|Từng câu <10.14s|
|X8|Hỗn hợp luỹ thừa/căn|Bình phương trừ căn → Căn cộng bình phương rồi trừ|4|Từng câu <10.92s|
|X9|Nhiều tầng|Căn trong ngoặc rồi nhân một chữ số → Căn trong ngoặc rồi nhân hai chữ số|4|Từng câu <14.82s|
|T1|Chuỗi hai tầng|Nhân 25 rồi cộng căn lớn → Bình phương trừ một tích|4|Từng câu <18.72s|

## Phạm vi bộ ít đề

- **Căn cơ bản:** giữ quyết định tám đề√36…√169. Bảy đề√36…√144 lấy ngân sách b8 của S2, đích<3,90s;√169 lấy đúng ngân sách S6, đích<7,80s. Bộ công bố là căn6–13, scope/version riêng; không gán d=2,5 cho√169 và không cấp hoàn thành toàn S6.
- **Lũy thừa2:** game có đúng năm đề2⁷…2¹¹. Cấu hình biên soạn lần này giữ bộ8 bằng năm đề đích cộng ba câu bình phương nền3²,4²,5². Mỗi đề xuất hiện một lần; không tính cách viết lại cùng lũy thừa thành đề độc lập. Năm câu chính có đích<5,46s, ba câu nền theo S1<2,34s. Tên bộ, thành phần, mốc riêng hiện ở chuẩn bị/kết quả; câu nền không được nhận diện là log S3 hoặc cấp hoàn thành S1. Đây là lựa chọn cấu hình triển khai theo yêu cầu xử lý toàn bộ khoảng thiếu, chưa là bằng chứng Huy đã nghiệm thu riêng cách pha ba câu nền.
- **Lập phương3–10:** tám đề khác nhau, blueprint3 câu nhóm3–5 và5 câu nhóm6–10; không dùng vòng lặp đều4/4 vì nhóm nhỏ chỉ có ba đề.
- Giữ bộ8/ít nhất7 câu vừa đúng độc lập vừa trước mốc của chính câu; mốc strict<, timing không hợp lệ không trở thành toán sai. Không lấy mean che hai câu chậm. Bộ nhiều ngân sách không ghi một con số mốc chung như thành tích của cả bộ.
- Giữ quy tắc loại đề đã xem/làm trong24h. Các miền nhỏ như cộng trong20, bình phương cơ bản, căn, lũy thừa2 hoặc lập phương có thể phải chờ khi học/preview đã lộ đề cần cho bộ. Trong65 guided paths kiểm thử có6 lần chờ mô phỏng24h để đi tiếp, giữ cùng session/đích/tiến độ. Không chứng minh mọi người có thể học và xác nhận ngay trong một lần ngồi.

## Kiểm thử

- `traininglibrarytest.ts`:8 nhóm acceptance, **1,300,000** câu mới từ65 generator khớp dạng/kiểu/đáp án; mọi kiểu mới được gặp. Đây là kiểm tra mẫu có seed và đối chiếu điều kiện miền, không phải vét cạn mọi đề hoặc chứng minh hiệu quả học.
- **10,077** lời giải mới được kiểm tra từng biểu thức bằng parser số học độc lập với generator; giá trị trung gian là số nguyên không âm, kết thúc đúng đáp án.
- Cả65 guided paths đi từ học đúng sang speed và kết thúc;119 điểm vào tự luyện/195 chuyển chặng qua; thử fallback khi sai, giữ phần đã đạt và retry/resume.
-13 nhóm `trainingblitztest.ts` cập nhật đủ65 bộ;27 nhóm regression cũ giữ29 dạng/146 kiểu/94.442 câu canonical gốc, benchmark/8–7/flow cũ.
- HTTP local trọn bộ C8, D3, X4, P7, S2, S3, T1; xác nhận root169 đúng mốc, không đổi được mục tiêu giữa lượt, không ghi ranked và owner tách biệt. Các ms dùng để test là số mô phỏng, không phải thời gian người thật.
- Fixture HTTP/ownership/CSRF/reset/idempotency/account deletion qua; không reset tài khoản fixture đang dùng.
- Docker boundary101 dependencies qua; cả hai Dockerfile có thêm extendedLibrary.ts. App/server TypeScript và Expo web staging export qua. `git diff --check` qua.
- [Kết quả kiểm tra dạng máy đọc](verification.json), [toàn bộ cấu hình65 dạng](coverage.json), [hash source local](source-hashes.json), [xác nhận HTTP preview đang chạy](local-http.json).

## Giới hạn kiểm tra giao diện

CUA getTab trên tab local đang mở vẫn trả “Local browser use is disabled in Work settings”. Không có screenshot implementation mới hoặc nghiệm thu trực quan/máy thật trong lượt này; giữ ghi nhận Huy đã bật tùy chọn, không yêu cầu bật lại. Việc test API/build không thay thế visual QA.
