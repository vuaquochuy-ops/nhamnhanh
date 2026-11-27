> **Đính chính hiện hành:** Spec V1.1 dùng cả A≥0,05 và T≥0,05. [Xem kết quả tính lại cùng10 ID](speed-threshold-005.md): chỉ ceb11eda đổi, bỏ P2 tốc độ;18 thẻ còn17. Phần báo cáo bên dưới giữ nguyên kết quả lịch sử V1 với T>0 để đối chiếu, không phải selector hiện hành.

# Chạy thử selector Leo Tháp V1 trên 10 tài khoản

Ngày24/10/2026. **Mô phỏng chỉ đọc theo spec tower-target-selection-v1; chưa cập nhật gợi ý hoặc dữ liệu tài khoản, chưa sửa game/deploy.**

Snapshot mới: **24/10/2026 13:09:44 VN**; sự kiện server nhận gần nhất: **24/10/2026 13:09:43 VN**. Không dùng snapshot cũ cho kết quả này.

## Cách lấy mẫu và đơn vị

- Có65 tài khoản xác thực với chuỗi t4 liên tục và outcome dùng được. Không gọi65 tài khoản là65 người. Chỉ lấy owner được xác minh qua user_id của play, kiểm tra receipt owner khi có; không nối theo tên hoặc điểm.
- Sàng lọc48 tài khoản chưa thấy sự kiện practice complete trong export. Tạm loại17 tài khoản có sự kiện đó, do export không có đầy đủ completion coverage của operation để áp cutoff V1 an toàn. Không thấy complete không chứng minh chưa từng luyện; đây là giới hạn coverage, không tự đặt cutoff bằng0 rồi gọi đã xác minh.
- Lấy tối đa5 ván t4 có trả lời dùng được mới nhất theo startedAt; không yêu cầu ván đã hoàn tất. Không dùng completion của ticket để gán cho nhiều client plays. Không mở thêm lịch sử để ép kết quả.
- Chọn chủ đích10 ca có tình huống khác nhau; không phải mẫu ngẫu nhiên/đại diện. Trong48 ca sàng lọc có42 ca hai lỗi,3 ca một lỗi,1 ca lỗi+tốc độ và2 ca chưa có gợi ý từ dữ liệu khả dụng; không tìm được ca hai tốc độ. Không chế tạo ví dụ tài khoản để lấp loại còn thiếu.
- research_flags hiện có0 hàng; đã áp bộ lọc hiện có, nhưng điều đó không chứng minh mọi tài khoản đều là người chơi thật hoặc chưa từng dùng để test.
- ID chỉ hiển thị8 ký tự đầu, không xuất tên/full ID/raw JSON. Bản ghi đối chiếu và mapping ID đầy đủ ở thư mục phân tích riêng ngoài Git.

## Adapter log cho lần chạy nghiên cứu này

**Không có per-question trainingQuestionTiming trong export production.** Để thử được nhóm tốc độ, lần chạy sử dụng bộ lọc nghiên cứu: ván có finish và play-time-v1; mọi packet start/play_ready/first_input/first_submit/heartbeat/finish/quit hoặc packet có câu trả lời đều có wall ms và visible activeMs, chênh lệch0–1ms. Đây là bằng chứng không thấy khoảng nền dài trong đồng hồ ghi nhận, không chứng minh không gián đoạn tuyệt đối. **Không đưa0–1ms thành rule production của spec hoặc cờ interruption mới của tài khoản.**

Nếu cả ván có khoảng nền nhưng không định vị được câu, không dùng timing của ván để tính T. Outcome sai/bỏ còn dùng cho A. Timeout chỉ bị loại khi xác định được một khoảng tăng wall−visible nằm trong chính khoảng thời gian câu đó; không loại mọi timeout chỉ vì ván có gián đoạn. Chỉ3 timeout thuộc trường hợp định vị này trong10 ca. Mất dữ liệu không tự được coi là nhanh.

Đề gốc không được thu trong telemetry. Lần chạy đối chiếu variant fingerprint với kho sinh t4 đóng băng cebb172: khớp profile, source, hash chuẩn hóa và features; không thấy va chạm trong kho14,6 triệu lượt sinh đã duyệt. Đây là tái dựng qua corpus mẫu, không phải chứng minh vét cạn/không va chạm32bit tuyệt đối. Giữ việc khử trùng trong scope; không gộp vai trò/timer khác nhau. Kiểm tra bổ sung bằng seed đã có trong guest export khớp4 chuỗi/230 câu thuộc2 tài khoản; không dùng kết quả này để gán completion guest cho play khác.

Mẫu cuối: **10 tài khoản, 33 ván, 1250 quan sát sau lọc/khử trùng, 133 outcome lỗi còn lại**.31/33 ván có receipt play-bound; hai ván thiếu receipt vẫn có log câu hợp lệ theo rule ván dở/telemetry, không gọi là server đã xác nhận.23/33 ván đạt bộ lọc timing nghiên cứu.

## Kết quả chọn mục tiêu

**L/N bên dưới là của scope được chọn làm bằng chứng chính**, không phải tổng lỗi của cả dạng trên mọi vai trò/timer. Một mục chỉ một thẻ; nhiều scope cùng mục lấy scope xếp cao nhất, không cộng điểm Wilson. A≥0,05 là ngưỡng lỗi; tốc độ của spec này là T>0.

| ID rút gọn | Ván | Mục tiêu1 | Mục tiêu2 |
|---|---:|---|---|
| `ae9dcd3b` | 5 | 2 chữ số − 2 chữ số, có mượn — lỗi3/5, A=0,2725 | 2 chữ số nhỏ × 3 hoặc 4, có nhớ — lỗi4/16, A=0,1176 |
| `ceb11eda` | 1 | 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số — lỗi1/2, A=0,1209 | 25%, 75%, 20% — tăng tốc, T=0,0244 |
| `31ed82a1` | 1 | 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số — lỗi2/3, A=0,2535 | Không đủ ứng viên |
| `fc73df41` | 5 | 2 chữ số − 1 chữ số, có mượn — lỗi3/3, A=0,5258 | Bảng nhân 2–5 — lỗi3/3, A=0,5258 |
| `c4639eec` | 5 | 25%, 75%, 20% — lỗi3/3, A=0,5258 | 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số — lỗi1/3, A=0,0783 |
| `d1c0bcf6` | 1 | 2 chữ số nhỏ × 3 hoặc 4, có nhớ — lỗi3/3, A=0,5258 | 2 chữ số + 2 chữ số, có nhớ — lỗi1/2, A=0,1209 |
| `9d579d39` | 5 | 25%, 75%, 20% — lỗi5/10, A=0,2693 | 3 chữ số + 2 chữ số, có nhớ — lỗi2/4, A=0,1824 |
| `9d142a7b` | 1 | 25%, 75%, 20% — lỗi2/2, A=0,4250 | Không đủ ứng viên |
| `71081370` | 4 | 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số — lỗi3/4, A=0,3562 | Chia hết cho 2–5 — lỗi2/6, A=0,1173 |
| `3c59dd0c` | 5 | 2 chữ số nhỏ × 3 hoặc 4, có nhớ — lỗi4/7, A=0,2895 | 2 chữ số − 2 chữ số, có mượn — lỗi1/1, A=0,2699 |

Tổng cộng18 thẻ:17 ưu tiên lỗi,1 tăng tốc.7 tài khoản có hai thẻ lỗi;1 có lỗi+tốc độ;2 chỉ có một thẻ lỗi.

## Giải thích từng tài khoản

### 1. ID `ae9dcd3b` — Có hơn hai mục lỗi đủ ngưỡng: xem việc loại ứng viên đứng sau

Cửa sổ có5 ván; tổng233 quan sát sau lọc, 26 lỗi. Ván mới nhất bắt đầu24/10/2026 12:37:33 VN. 5/5 ván có timing đủ bộ lọc nghiên cứu; 5/5 có receipt play-bound.

**Mục tiêu1: 2 chữ số − 2 chữ số, có mượn — giảm lỗi/mất tim.** Scope `sub-1`, trùm, thanh8s. Có3/5 lỗi (3 sai + 0 bỏ + 0 hết giờ), ở2 ván; A=0,2725≥0,05. Sau khử trùng còn3 lần thử đầu và2 câu thay thế. Chọn vì đứng thứ1 trong các mục lỗi khác nhau đủ ngưỡng và có bài tương thích.

**Mục tiêu2: 2 chữ số nhỏ × 3 hoặc 4, có nhớ — giảm lỗi/mất tim.** Scope `mul-1`, câu thường, thanh8s. Có4/16 lỗi (2 sai + 0 bỏ + 2 hết giờ), ở3 ván; A=0,1176≥0,05. Sau khử trùng còn12 lần thử đầu và4 câu thay thế. Chọn vì đứng thứ2 trong các mục lỗi khác nhau đủ ngưỡng và có bài tương thích.

**Đủ ngưỡng nhưng chưa được chọn:** 2 chữ số − 1 chữ số, có mượn (câu thường):4/26, A=0,0710. Hai mục lỗi đứng trên đã chiếm hai vị trí.

**Lỗi dưới ngưỡng, theo dõi:** 1 chữ số + 1 chữ số (chuẩn bị trùm):1/5, A=0,0460; 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số (câu thường):2/15, A=0,0452. Không chiếm thẻ lỗi; chỉ xét tăng tốc nếu có bằng chứng độc lập.

**Tốc độ chưa lấy:** Bảng nhân 6–9, 7/14 câu đúng vượt mốc, T=0,0753. Không cạnh tranh chéo vì đã có hai mục lỗi đủ ngưỡng.

<details><summary>Tất cả scope và điểm để đối chiếu</summary>

| Dạng/profile | Vai trò; thanh | L/N | A | Chậm/M | T | Quyết định |
|---|---|---:|---:|---:|---:|---|
| 2 chữ số − 2 chữ số, có mượn / `sub-1` | trùm; 8s | 3/5 | 0,2725 | 1/2 | 0,0093 | Được chọn |
| 2 chữ số − 2 chữ số, có mượn / `sub-1` | câu thường; 8s | 3/8 | 0,1612 | 3/5 | 0,0185 | Cùng item đã xét |
| 2 chữ số nhỏ × 3 hoặc 4, có nhớ / `mul-1` | câu thường; 8s | 4/16 | 0,1176 | 7/12 | 0,0512 | Được chọn |
| 2 chữ số nhỏ × 3 hoặc 4, có nhớ / `mul-1` | trùm; 8s | 2/8 | 0,0865 | 3/6 | 0,0532 | Cùng item đã xét |
| 2 chữ số − 1 chữ số, có mượn / `sub-0` | câu thường; 6.5s | 4/26 | 0,0710 | 8/22 | 0,0501 | Đủ lỗi, đứng sau |
| 1 chữ số + 1 chữ số / `add-0` | chuẩn bị trùm; 6s | 1/5 | 0,0460 | 1/4 | 0,0247 | Chậm, còn xét thứ hạng |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | câu thường; 8s | 2/15 | 0,0452 | 2/13 | 0,0020 | Chậm, còn xét thứ hạng |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | trùm; 8s | 1/6 | 0,0381 | 2/5 | 0,0201 | Chậm, còn xét thứ hạng |
| 1 chữ số + 1 chữ số / `add-0` | trùm; 6s | 1/6 | 0,0381 | 1/5 | 0,0056 | Chậm, còn xét thứ hạng |
| 2 chữ số + 1 chữ số, không nhớ / `group-0` | câu thường; 6.5s | 1/6 | 0,0381 | 1/5 | 0,0040 | Chậm, còn xét thứ hạng |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | trùm; 8s | 1/6 | 0,0381 | 1/5 | 0,0007 | Chậm, còn xét thứ hạng |
| 2 chữ số nhỏ × 3 hoặc 4, có nhớ / `mul-1` | chuẩn bị trùm; 8s | 1/8 | 0,0284 | 3/7 | 0,0368 | Cùng item đã xét |
| Bảng nhân 6–9 / `mul-0` | câu thường; 6s | 1/15 | 0,0150 | 7/14 | 0,0753 | Chậm, còn xét thứ hạng |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | câu thường; 8s | 1/25 | 0,0090 | 8/24 | 0,0252 | Chậm, còn xét thứ hạng |
| 10%, 50% của số tròn / `ratio-0` | câu thường; 7s | 0/4 | 0,0000 | 2/4 | 0,0380 | Chậm, còn xét thứ hạng |
| Nhân 11 / `group-1` | câu thường; 8s | 0/2 | 0,0000 | 1/2 | 0,0239 | Chậm, còn xét thứ hạng |
| Chia hết cho 2–5 / `div-0` | câu thường; 6.5s | 0/16 | 0,0000 | 4/16 | 0,0234 | Chậm, còn xét thứ hạng |
| 1 chữ số + 1 chữ số / `add-0` | câu thường; 6s | 0/5 | 0,0000 | 1/5 | 0,0211 | Chậm, còn xét thứ hạng |
| Bảng nhân 2–5 / `mul-0` | câu thường; 6s | 0/9 | 0,0000 | 1/9 | 0,0091 | Chậm, còn xét thứ hạng |
| 25%, 75%, 20% / `ratio-1` | câu thường; 8s | 0/3 | 0,0000 | 1/3 | 0,0070 | Chậm, còn xét thứ hạng |
| Chia hết bảng 6–9 / `div-0` | câu thường; 6.5s | 0/13 | 0,0000 | 2/13 | 0,0055 | Chậm, còn xét thứ hạng |
| 2 chữ số − 2 chữ số, có mượn / `sub-1` | chuẩn bị trùm; 8s | 0/3 | 0,0000 | 1/3 | 0,0000 | Cùng item đã xét |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | chuẩn bị trùm; 8s | 0/5 | 0,0000 | 0/5 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | chuẩn bị trùm; 8s | 0/5 | 0,0000 | 0/5 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Nhân 11 / `group-1` | câu thường; 8.3s | 0/1 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Tìm thừa số trong bảng nhân / `inverse-0` | câu thường; 7.5s | 0/4 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Tìm thừa số trong bảng nhân / `inverse-0` | câu thường; 7.5s | 0/6 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Tìm ẩn nhân / `inverse-1` | câu thường; 9s | 0/2 | 0,0000 | 0/2 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |

</details>

### 2. ID `ceb11eda` — Một mục lỗi, bổ sung một mục tốc độ

Cửa sổ có1 ván; tổng105 quan sát sau lọc, 2 lỗi. Ván mới nhất bắt đầu23/10/2026 07:03:24 VN. 1/1 ván có timing đủ bộ lọc nghiên cứu; 1/1 có receipt play-bound.

**Mục tiêu1: 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số — giảm lỗi/mất tim.** Scope `div-2`, trùm, thanh9s. Có1/2 lỗi (1 sai + 0 bỏ + 0 hết giờ), ở1 ván; A=0,1209≥0,05. Sau khử trùng còn2 lần thử đầu và0 câu thay thế. Chọn vì đứng thứ1 trong các mục lỗi khác nhau đủ ngưỡng và có bài tương thích.

Đây là tín hiệu sớm/ít mẫu. Không mô tả thành “hay sai” hoặc coi các câu thay thế trong cùng một lần mắc là nhiều ván độc lập.

**Mục tiêu2: 25%, 75%, 20% — tăng tốc.** Scope `ratio-1`, câu thường. A=0,0000<0,05; có3 câu đúng đủ timing, 2 câu vượt benchmark. T=0,0244>0. Chỉ có một mục lỗi nên bổ sung mục này.
Thời gian các câu đúng trong scope: 1.591s, 6.707s, 4.700s; benchmark hiện có: 4.680s. Đây là mốc bài luyện hiện có, không phải60% của thanh Tower.

**T nhỏ hơn0,05 vẫn được chọn theo spec tốc độ T>0.** Nếu sau này dùng ngưỡng T≥0,05 thì ca này chỉ còn một mục lỗi. Đây là độ nhạy được quan sát, không tự đổi rule trong lần chạy.

<details><summary>Tất cả scope và điểm để đối chiếu</summary>

| Dạng/profile | Vai trò; thanh | L/N | A | Chậm/M | T | Quyết định |
|---|---|---:|---:|---:|---:|---|
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-2` | trùm; 9s | 1/2 | 0,1209 | 0/1 | 0,0000 | Được chọn |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | câu thường; 8s | 1/13 | 0,0174 | 0/12 | 0,0000 | Cùng item đã xét |
| 25%, 75%, 20% / `ratio-1` | câu thường; 8s | 0/3 | 0,0000 | 2/3 | 0,0244 | Được chọn |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-2` | chuẩn bị trùm; 9s | 0/2 | 0,0000 | 1/2 | 0,0038 | Cùng item đã xét |
| 1 chữ số + 1 chữ số / `add-0` | trùm; 6s | 0/1 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 1 chữ số + 1 chữ số / `add-0` | câu thường; 6s | 0/1 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 1 chữ số + 1 chữ số / `add-0` | chuẩn bị trùm; 6s | 0/1 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | trùm; 8s | 0/1 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | câu thường; 8s | 0/8 | 0,0000 | 0/8 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | chuẩn bị trùm; 8s | 0/1 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 3 chữ số + 2 chữ số, có nhớ / `add-2` | trùm; 9s | 0/1 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 3 chữ số + 2 chữ số, có nhớ / `add-2` | câu thường; 9s | 0/3 | 0,0000 | 0/3 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 3 chữ số + 2 chữ số, có nhớ / `add-2` | chuẩn bị trùm; 9s | 0/1 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Chia hết cho 2–5 / `div-0` | câu thường; 6.5s | 0/5 | 0,0000 | 0/5 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Chia hết bảng 6–9 / `div-0` | câu thường; 6.5s | 0/3 | 0,0000 | 0/3 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | trùm; 8s | 0/3 | 0,0000 | 0/3 | 0,0000 | Cùng item đã xét |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | chuẩn bị trùm; 8s | 0/3 | 0,0000 | 0/3 | 0,0000 | Cùng item đã xét |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-2` | câu thường; 9s | 0/2 | 0,0000 | 0/2 | 0,0000 | Cùng item đã xét |
| 2 chữ số + 1 chữ số, không nhớ / `group-0` | câu thường; 6.5s | 0/1 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Nhân 11 / `group-1` | câu thường; 8s | 0/3 | 0,0000 | 0/3 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Tìm thừa số trong bảng nhân / `inverse-0` | câu thường; 7.5s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Tìm thừa số trong bảng nhân / `inverse-0` | câu thường; 7.5s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Tìm ẩn nhân / `inverse-1` | câu thường; 9s | 0/2 | 0,0000 | 0/2 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Bảng nhân 2–5 / `mul-0` | câu thường; 6s | 0/5 | 0,0000 | 0/5 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Bảng nhân 6–9 / `mul-0` | câu thường; 6s | 0/4 | 0,0000 | 0/4 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số nhỏ × 3 hoặc 4, có nhớ / `mul-1` | trùm; 8s | 0/3 | 0,0000 | 0/3 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số nhỏ × 3 hoặc 4, có nhớ / `mul-1` | câu thường; 8s | 0/13 | 0,0000 | 0/13 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số nhỏ × 3 hoặc 4, có nhớ / `mul-1` | chuẩn bị trùm; 8s | 0/3 | 0,0000 | 0/3 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 10%, 50% của số tròn / `ratio-0` | câu thường; 7s | 0/1 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số − 1 chữ số, có mượn / `sub-0` | câu thường; 6.5s | 0/5 | 0,0000 | 0/5 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số − 2 chữ số, có mượn / `sub-1` | trùm; 8s | 0/1 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số − 2 chữ số, có mượn / `sub-1` | câu thường; 8s | 0/7 | 0,0000 | 0/7 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số − 2 chữ số, có mượn / `sub-1` | chuẩn bị trùm; 8s | 0/1 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |

</details>

### 3. ID `31ed82a1` — Chỉ một mục lỗi và không đủ timing/mục tốc độ khác

Cửa sổ có1 ván; tổng23 quan sát sau lọc, 2 lỗi. Ván mới nhất bắt đầu21/10/2026 00:18:47 VN. 0/1 ván có timing đủ bộ lọc nghiên cứu; 0/1 có receipt play-bound.

**Mục tiêu1: 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số — giảm lỗi/mất tim.** Scope `div-1`, câu thường, thanh8s. Có2/3 lỗi (1 sai + 0 bỏ + 1 hết giờ), ở1 ván; A=0,2535≥0,05. Sau khử trùng còn1 lần thử đầu và2 câu thay thế. Chọn vì đứng thứ1 trong các mục lỗi khác nhau đủ ngưỡng và có bài tương thích.

Đây là tín hiệu sớm/ít mẫu. Không mô tả thành “hay sai” hoặc coi các câu thay thế trong cùng một lần mắc là nhiều ván độc lập.

**Vì sao không có mục tiêu2:** không có thêm item lỗi đủ ngưỡng và không có item tốc độ đủ timing/benchmark trong dữ liệu khả dụng. Không ép đủ hai, không kết luận không còn chậm.

<details><summary>Tất cả scope và điểm để đối chiếu</summary>

| Dạng/profile | Vai trò; thanh | L/N | A | Chậm/M | T | Quyết định |
|---|---|---:|---:|---:|---:|---|
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | câu thường; 8s | 2/3 | 0,2535 | thiếu timing | chưa xác minh | Được chọn |
| 1 chữ số + 1 chữ số / `add-0` | trùm; 6s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 1 chữ số + 1 chữ số / `add-0` | câu thường; 6s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 1 chữ số + 1 chữ số / `add-0` | chuẩn bị trùm; 6s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | trùm; 8s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | câu thường; 8s | 0/2 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | chuẩn bị trùm; 8s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Chia hết cho 2–5 / `div-0` | câu thường; 6.5s | 0/3 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Chia hết bảng 6–9 / `div-0` | câu thường; 6.5s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Tìm thừa số trong bảng nhân / `inverse-0` | câu thường; 7.5s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Bảng nhân 2–5 / `mul-0` | câu thường; 6s | 0/2 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Bảng nhân 6–9 / `mul-0` | câu thường; 6s | 0/3 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 10%, 50% của số tròn / `ratio-0` | câu thường; 7s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số − 1 chữ số, có mượn / `sub-0` | câu thường; 6.5s | 0/2 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |

</details>

### 4. ID `fc73df41` — Mẫu ít vẫn được gợi ý, phải ghi tín hiệu sớm

Cửa sổ có5 ván; tổng20 quan sát sau lọc, 12 lỗi. Ván mới nhất bắt đầu24/10/2026 11:59:33 VN. 4/5 ván có timing đủ bộ lọc nghiên cứu; 5/5 có receipt play-bound.

**Mục tiêu1: 2 chữ số − 1 chữ số, có mượn — giảm lỗi/mất tim.** Scope `sub-0`, câu thường, thanh6.5s. Có3/3 lỗi (3 sai + 0 bỏ + 0 hết giờ), ở2 ván; A=0,5258≥0,05. Sau khử trùng còn2 lần thử đầu và1 câu thay thế. Chọn vì đứng thứ1 trong các mục lỗi khác nhau đủ ngưỡng và có bài tương thích.

Đây là tín hiệu sớm/ít mẫu. Không mô tả thành “hay sai” hoặc coi các câu thay thế trong cùng một lần mắc là nhiều ván độc lập.

**Mục tiêu2: Bảng nhân 2–5 — giảm lỗi/mất tim.** Scope `mul-0`, câu thường, thanh6s. Có3/3 lỗi (0 sai + 1 bỏ + 2 hết giờ), ở2 ván; A=0,5258≥0,05. Sau khử trùng còn0 lần thử đầu và3 câu thay thế. Chọn vì đứng thứ2 trong các mục lỗi khác nhau đủ ngưỡng và có bài tương thích.

Đây là tín hiệu sớm/ít mẫu. Không mô tả thành “hay sai” hoặc coi các câu thay thế trong cùng một lần mắc là nhiều ván độc lập.

**Đủ ngưỡng nhưng chưa được chọn:** Chia hết bảng 6–9 (câu thường):2/2, A=0,4250; Bảng nhân 6–9 (câu thường):2/4, A=0,1824; 1 chữ số + 1 chữ số (câu thường):2/6, A=0,1173. Hai mục lỗi đứng trên đã chiếm hai vị trí.

<details><summary>Tất cả scope và điểm để đối chiếu</summary>

| Dạng/profile | Vai trò; thanh | L/N | A | Chậm/M | T | Quyết định |
|---|---|---:|---:|---:|---:|---|
| Bảng nhân 2–5 / `mul-0` | câu thường; 6s | 3/3 | 0,5258 | thiếu timing | chưa xác minh | Được chọn |
| 2 chữ số − 1 chữ số, có mượn / `sub-0` | câu thường; 6.5s | 3/3 | 0,5258 | thiếu timing | chưa xác minh | Được chọn |
| Chia hết bảng 6–9 / `div-0` | câu thường; 6.5s | 2/2 | 0,4250 | thiếu timing | chưa xác minh | Đủ lỗi, đứng sau |
| Bảng nhân 6–9 / `mul-0` | câu thường; 6s | 2/4 | 0,1824 | 2/2 | 0,1354 | Đủ lỗi, đứng sau |
| 1 chữ số + 1 chữ số / `add-0` | câu thường; 6s | 2/6 | 0,1173 | 1/3 | 0,0198 | Đủ lỗi, đứng sau |
| Chia hết cho 2–5 / `div-0` | câu thường; 6.5s | 0/2 | 0,0000 | 0/2 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |

</details>

### 5. ID `c4639eec` — Có lỗi dưới ngưỡng0,05 cần theo dõi

Cửa sổ có5 ván; tổng196 quan sát sau lọc, 15 lỗi. Ván mới nhất bắt đầu24/10/2026 09:08:58 VN. 3/5 ván có timing đủ bộ lọc nghiên cứu; 4/5 có receipt play-bound.

**Mục tiêu1: 25%, 75%, 20% — giảm lỗi/mất tim.** Scope `ratio-2`, câu thường, thanh9s. Có3/3 lỗi (3 sai + 0 bỏ + 0 hết giờ), ở1 ván; A=0,5258≥0,05. Sau khử trùng còn1 lần thử đầu và2 câu thay thế. Chọn vì đứng thứ1 trong các mục lỗi khác nhau đủ ngưỡng và có bài tương thích.

Đây là tín hiệu sớm/ít mẫu. Không mô tả thành “hay sai” hoặc coi các câu thay thế trong cùng một lần mắc là nhiều ván độc lập.

**Mục tiêu2: 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số — giảm lỗi/mất tim.** Scope `div-2`, chuẩn bị trùm, thanh9s. Có1/3 lỗi (1 sai + 0 bỏ + 0 hết giờ), ở1 ván; A=0,0783≥0,05. Sau khử trùng còn2 lần thử đầu và1 câu thay thế. Chọn vì đứng thứ2 trong các mục lỗi khác nhau đủ ngưỡng và có bài tương thích.

Đây là tín hiệu sớm/ít mẫu. Không mô tả thành “hay sai” hoặc coi các câu thay thế trong cùng một lần mắc là nhiều ván độc lập.

**Đủ ngưỡng nhưng chưa được chọn:** 2 chữ số − 2 chữ số, có mượn (câu thường):2/13, A=0,0523; 2 chữ số − 1 chữ số, có mượn (câu thường):2/13, A=0,0523. Hai mục lỗi đứng trên đã chiếm hai vị trí.

**Lỗi dưới ngưỡng, theo dõi:** 2 chữ số nhỏ × 3 hoặc 4, có nhớ (trùm):1/7, A=0,0325; Bảng nhân 6–9 (câu thường):1/8, A=0,0284. Không chiếm thẻ lỗi; chỉ xét tăng tốc nếu có bằng chứng độc lập.

**Tốc độ chưa lấy:** 10%, 50% của số tròn, 1/1 câu đúng vượt mốc, T=0,1362. Không cạnh tranh chéo vì đã có hai mục lỗi đủ ngưỡng.

<details><summary>Tất cả scope và điểm để đối chiếu</summary>

| Dạng/profile | Vai trò; thanh | L/N | A | Chậm/M | T | Quyết định |
|---|---|---:|---:|---:|---:|---|
| 25%, 75%, 20% / `ratio-2` | câu thường; 9s | 3/3 | 0,5258 | thiếu timing | chưa xác minh | Được chọn |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-2` | chuẩn bị trùm; 9s | 1/3 | 0,0783 | 1/2 | 0,0256 | Được chọn |
| 2 chữ số − 2 chữ số, có mượn / `sub-1` | câu thường; 8s | 2/13 | 0,0523 | 2/9 | 0,0115 | Đủ lỗi, đứng sau |
| 2 chữ số − 1 chữ số, có mượn / `sub-0` | câu thường; 6.5s | 2/13 | 0,0523 | 1/6 | 0,0062 | Đủ lỗi, đứng sau |
| 25%, 75%, 20% / `ratio-1` | câu thường; 8s | 1/5 | 0,0460 | 2/3 | 0,0218 | Cùng item đã xét |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | câu thường; 8s | 2/18 | 0,0375 | 1/10 | 0,0013 | Cùng item đã xét |
| 2 chữ số nhỏ × 3 hoặc 4, có nhớ / `mul-1` | trùm; 8s | 1/7 | 0,0325 | 2/3 | 0,0206 | Chậm, còn xét thứ hạng |
| Bảng nhân 6–9 / `mul-0` | câu thường; 6s | 1/8 | 0,0284 | 1/3 | 0,0193 | Chậm, còn xét thứ hạng |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | câu thường; 8s | 1/17 | 0,0132 | 2/9 | 0,0059 | Chậm, còn xét thứ hạng |
| 2 chữ số nhỏ × 3 hoặc 4, có nhớ / `mul-1` | câu thường; 8s | 1/19 | 0,0118 | 5/12 | 0,0434 | Chậm, còn xét thứ hạng |
| 10%, 50% của số tròn / `ratio-0` | câu thường; 7s | 0/2 | 0,0000 | 1/1 | 0,1362 | Chậm, còn xét thứ hạng |
| Nhân 11 / `group-1` | câu thường; 8s | 0/4 | 0,0000 | 1/3 | 0,0250 | Chậm, còn xét thứ hạng |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-2` | câu thường; 9s | 0/4 | 0,0000 | 1/4 | 0,0195 | Cùng item đã xét |
| 2 chữ số − 2 chữ số, có mượn / `sub-1` | trùm; 8s | 0/2 | 0,0000 | 1/1 | 0,0192 | Chậm, còn xét thứ hạng |
| 2 chữ số nhỏ × 3 hoặc 4, có nhớ / `mul-1` | chuẩn bị trùm; 8s | 0/6 | 0,0000 | 1/3 | 0,0089 | Chậm, còn xét thứ hạng |
| 1 chữ số + 1 chữ số / `add-0` | trùm; 6s | 0/3 | 0,0000 | 0/2 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 1 chữ số + 1 chữ số / `add-0` | câu thường; 6s | 0/4 | 0,0000 | 0/2 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 1 chữ số + 1 chữ số / `add-0` | chuẩn bị trùm; 6s | 0/2 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | trùm; 8s | 0/2 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | chuẩn bị trùm; 8s | 0/2 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 3 chữ số + 2 chữ số, có nhớ / `add-2` | trùm; 9s | 0/1 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 3 chữ số + 2 chữ số, có nhớ / `add-2` | câu thường; 9s | 0/5 | 0,0000 | 0/5 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 3 chữ số + 2 chữ số, có nhớ / `add-2` | chuẩn bị trùm; 9s | 0/1 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Chia hết cho 2–5 / `div-0` | câu thường; 6.5s | 0/8 | 0,0000 | 0/3 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Chia hết bảng 6–9 / `div-0` | câu thường; 6.5s | 0/9 | 0,0000 | 0/4 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | trùm; 8s | 0/4 | 0,0000 | 0/3 | 0,0000 | Cùng item đã xét |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | chuẩn bị trùm; 8s | 0/4 | 0,0000 | 0/3 | 0,0000 | Cùng item đã xét |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-2` | trùm; 9s | 0/2 | 0,0000 | 0/2 | 0,0000 | Cùng item đã xét |
| 2 chữ số + 1 chữ số, không nhớ / `group-0` | câu thường; 6.5s | 0/2 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Tìm thừa số trong bảng nhân / `inverse-0` | câu thường; 7.5s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Tìm thừa số trong bảng nhân / `inverse-0` | câu thường; 7.5s | 0/3 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Tìm ẩn nhân / `inverse-1` | câu thường; 9s | 0/4 | 0,0000 | 0/3 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Bảng nhân 2–5 / `mul-0` | câu thường; 6s | 0/9 | 0,0000 | 0/5 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số × 1 chữ số, có nhớ / `mul-2` | trùm; 8.5s | 0/1 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số × 1 chữ số, có nhớ / `mul-2` | câu thường; 8.5s | 0/2 | 0,0000 | 0/2 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số × 1 chữ số, có nhớ / `mul-2` | chuẩn bị trùm; 8.5s | 0/1 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số − 2 chữ số, có mượn / `sub-1` | chuẩn bị trùm; 8s | 0/2 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |

</details>

### 6. ID `d1c0bcf6` — Có nhu cầu nhưng thiếu mapping bài tương thích

Cửa sổ có1 ván; tổng36 quan sát sau lọc, 6 lỗi. Ván mới nhất bắt đầu24/10/2026 09:36:41 VN. 1/1 ván có timing đủ bộ lọc nghiên cứu; 1/1 có receipt play-bound.

**Mục tiêu1: 2 chữ số nhỏ × 3 hoặc 4, có nhớ — giảm lỗi/mất tim.** Scope `mul-1`, câu thường, thanh8s. Có3/3 lỗi (2 sai + 0 bỏ + 1 hết giờ), ở1 ván; A=0,5258≥0,05. Sau khử trùng còn1 lần thử đầu và2 câu thay thế. Chọn vì đứng thứ1 trong các mục lỗi khác nhau đủ ngưỡng và có bài tương thích.

Đây là tín hiệu sớm/ít mẫu. Không mô tả thành “hay sai” hoặc coi các câu thay thế trong cùng một lần mắc là nhiều ván độc lập.

**Mục tiêu2: 2 chữ số + 2 chữ số, có nhớ — giảm lỗi/mất tim.** Scope `add-1`, trùm, thanh8s. Có1/2 lỗi (0 sai + 0 bỏ + 1 hết giờ), ở1 ván; A=0,1209≥0,05. Sau khử trùng còn1 lần thử đầu và1 câu thay thế. Chọn vì đứng thứ2 trong các mục lỗi khác nhau đủ ngưỡng và có bài tương thích.

Đây là tín hiệu sớm/ít mẫu. Không mô tả thành “hay sai” hoặc coi các câu thay thế trong cùng một lần mắc là nhiều ván độc lập.

**Tốc độ chưa lấy:** 2 chữ số − 1 chữ số, có mượn, 3/4 câu đúng vượt mốc, T=0,1070. Không cạnh tranh chéo vì đã có hai mục lỗi đủ ngưỡng.

**Nhu cầu chưa có bài ánh xạ đúng:** Tìm thừa số trong bảng nhân, scope `inverse-0`/câu thường, 1/2, A=0,1209. Không gán sang bài chia chỉ vì sourceSkill là D1/D2. Bài X4 hiện có nhận miền đáp án12–29, còn các scope này ở bảng nhỏ; báo unavailableNeeds, không tạo nút luyện sai miền.

<details><summary>Tất cả scope và điểm để đối chiếu</summary>

| Dạng/profile | Vai trò; thanh | L/N | A | Chậm/M | T | Quyết định |
|---|---|---:|---:|---:|---:|---|
| 2 chữ số nhỏ × 3 hoặc 4, có nhớ / `mul-1` | câu thường; 8s | 3/3 | 0,5258 | thiếu timing | chưa xác minh | Được chọn |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | trùm; 8s | 1/2 | 0,1209 | 0/1 | 0,0000 | Được chọn |
| Tìm thừa số trong bảng nhân / `inverse-0` | câu thường; 7.5s | 1/2 | 0,1209 | thiếu timing | chưa xác minh | Thiếu mapping |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | câu thường; 8s | 1/4 | 0,0579 | 2/3 | 0,0612 | Cùng item đã xét |
| 2 chữ số − 1 chữ số, có mượn / `sub-0` | câu thường; 6.5s | 0/4 | 0,0000 | 3/4 | 0,1070 | Chậm, còn xét thứ hạng |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | chuẩn bị trùm; 8s | 0/1 | 0,0000 | 1/1 | 0,1009 | Cùng item đã xét |
| 10%, 50% của số tròn / `ratio-0` | câu thường; 7s | 0/1 | 0,0000 | 1/1 | 0,0793 | Chậm, còn xét thứ hạng |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | chuẩn bị trùm; 8s | 0/1 | 0,0000 | 1/1 | 0,0430 | Chậm, còn xét thứ hạng |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | trùm; 8s | 0/1 | 0,0000 | 1/1 | 0,0147 | Chậm, còn xét thứ hạng |
| Bảng nhân 6–9 / `mul-0` | câu thường; 6s | 0/2 | 0,0000 | 1/2 | 0,0071 | Chậm, còn xét thứ hạng |
| 1 chữ số + 1 chữ số / `add-0` | trùm; 6s | 0/1 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 1 chữ số + 1 chữ số / `add-0` | câu thường; 6s | 0/1 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 1 chữ số + 1 chữ số / `add-0` | chuẩn bị trùm; 6s | 0/1 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Chia hết cho 2–5 / `div-0` | câu thường; 6.5s | 0/5 | 0,0000 | 0/5 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | câu thường; 8s | 0/2 | 0,0000 | 0/2 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số + 1 chữ số, không nhớ / `group-0` | câu thường; 6.5s | 0/1 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Bảng nhân 2–5 / `mul-0` | câu thường; 6s | 0/4 | 0,0000 | 0/4 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |

</details>

### 7. ID `9d579d39` — Bổ sung ca two_errors

Cửa sổ có5 ván; tổng354 quan sát sau lọc, 29 lỗi. Ván mới nhất bắt đầu24/10/2026 09:02:48 VN. 2/5 ván có timing đủ bộ lọc nghiên cứu; 5/5 có receipt play-bound.

**Mục tiêu1: 25%, 75%, 20% — giảm lỗi/mất tim.** Scope `ratio-1`, câu thường, thanh8s. Có5/10 lỗi (3 sai + 0 bỏ + 2 hết giờ), ở3 ván; A=0,2693≥0,05. Sau khử trùng còn7 lần thử đầu và3 câu thay thế. Chọn vì đứng thứ1 trong các mục lỗi khác nhau đủ ngưỡng và có bài tương thích.

**Mục tiêu2: 3 chữ số + 2 chữ số, có nhớ — giảm lỗi/mất tim.** Scope `add-3`, câu thường, thanh10s. Có2/4 lỗi (1 sai + 0 bỏ + 1 hết giờ), ở1 ván; A=0,1824≥0,05. Sau khử trùng còn2 lần thử đầu và2 câu thay thế. Chọn vì đứng thứ2 trong các mục lỗi khác nhau đủ ngưỡng và có bài tương thích.

Đây là tín hiệu sớm/ít mẫu. Không mô tả thành “hay sai” hoặc coi các câu thay thế trong cùng một lần mắc là nhiều ván độc lập.

**Đủ ngưỡng nhưng chưa được chọn:** 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số (chuẩn bị trùm):2/7, A=0,0996; 2 chữ số nhỏ × 3 hoặc 4, có nhớ (câu thường):5/26, A=0,0969; 2 chữ số − 2 chữ số, có mượn (chuẩn bị trùm):1/4, A=0,0579. Hai mục lỗi đứng trên đã chiếm hai vị trí.

**Lỗi dưới ngưỡng, theo dõi:** Chia hết bảng 6–9 (câu thường):2/15, A=0,0452; 2 chữ số × 1 chữ số, có nhớ (chuẩn bị trùm):1/6, A=0,0381. Không chiếm thẻ lỗi; chỉ xét tăng tốc nếu có bằng chứng độc lập.

**Tốc độ chưa lấy:** 10%, 50% của số tròn, 1/1 câu đúng vượt mốc, T=0,0964. Không cạnh tranh chéo vì đã có hai mục lỗi đủ ngưỡng.

<details><summary>Tất cả scope và điểm để đối chiếu</summary>

| Dạng/profile | Vai trò; thanh | L/N | A | Chậm/M | T | Quyết định |
|---|---|---:|---:|---:|---:|---|
| 25%, 75%, 20% / `ratio-1` | câu thường; 8s | 5/10 | 0,2693 | thiếu timing | chưa xác minh | Được chọn |
| 3 chữ số + 2 chữ số, có nhớ / `add-3` | câu thường; 10s | 2/4 | 0,1824 | thiếu timing | chưa xác minh | Được chọn |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-2` | chuẩn bị trùm; 9s | 2/7 | 0,0996 | thiếu timing | chưa xác minh | Đủ lỗi, đứng sau |
| 2 chữ số nhỏ × 3 hoặc 4, có nhớ / `mul-1` | câu thường; 8s | 5/26 | 0,0969 | 0/2 | 0,0000 | Đủ lỗi, đứng sau |
| Có ngoặc / `group-2` | câu thường; 10s | 1/4 | 0,0579 | thiếu timing | chưa xác minh | Đủ lỗi, đứng sau |
| 2 chữ số − 2 chữ số, có mượn / `sub-1` | chuẩn bị trùm; 8s | 1/4 | 0,0579 | thiếu timing | chưa xác minh | Đủ lỗi, đứng sau |
| Chia hết cho 2–5 / `div-0` | câu thường; 6.5s | 2/12 | 0,0568 | 0/1 | 0,0000 | Đủ lỗi, đứng sau |
| Chia hết bảng 6–9 / `div-0` | câu thường; 6.5s | 2/15 | 0,0452 | 0/7 | 0,0000 | Theo dõi lỗi |
| 2 chữ số × 1 chữ số, có nhớ / `mul-2` | chuẩn bị trùm; 8.5s | 1/6 | 0,0381 | thiếu timing | chưa xác minh | Theo dõi lỗi |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | chuẩn bị trùm; 8s | 1/7 | 0,0325 | 0/1 | 0,0000 | Theo dõi lỗi |
| 2 chữ số − 1 chữ số, có mượn / `sub-0` | câu thường; 6.5s | 2/23 | 0,0292 | 1/6 | 0,0119 | Chậm, còn xét thứ hạng |
| 2 chữ số nhỏ × 3 hoặc 4, có nhớ / `mul-1` | chuẩn bị trùm; 8s | 1/8 | 0,0284 | 0/1 | 0,0000 | Theo dõi lỗi |
| 2 chữ số nhỏ × 3 hoặc 4, có nhớ / `mul-1` | trùm; 8s | 1/9 | 0,0252 | 1/1 | 0,0644 | Chậm, còn xét thứ hạng |
| 3 chữ số − 2 chữ số, có mượn / `sub-2` | câu thường; 9s | 1/9 | 0,0252 | thiếu timing | chưa xác minh | Theo dõi lỗi |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-2` | câu thường; 9s | 1/17 | 0,0132 | thiếu timing | chưa xác minh | Theo dõi lỗi |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | câu thường; 8s | 1/19 | 0,0118 | 0/3 | 0,0000 | Theo dõi lỗi |
| 10%, 50% của số tròn / `ratio-0` | câu thường; 7s | 0/4 | 0,0000 | 1/1 | 0,0964 | Chậm, còn xét thứ hạng |
| Bảng nhân 2–5 / `mul-0` | câu thường; 6s | 0/14 | 0,0000 | 1/9 | 0,0071 | Chậm, còn xét thứ hạng |
| 1 chữ số + 1 chữ số / `add-0` | trùm; 6s | 0/5 | 0,0000 | 0/2 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 1 chữ số + 1 chữ số / `add-0` | câu thường; 6s | 0/5 | 0,0000 | 0/2 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 1 chữ số + 1 chữ số / `add-0` | chuẩn bị trùm; 6s | 0/4 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | trùm; 8s | 0/4 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | câu thường; 8s | 0/27 | 0,0000 | 0/5 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | chuẩn bị trùm; 8s | 0/4 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 3 chữ số + 2 chữ số, có nhớ / `add-2` | trùm; 9s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Cùng item đã xét |
| 3 chữ số + 2 chữ số, có nhớ / `add-2` | câu thường; 9s | 0/12 | 0,0000 | thiếu timing | chưa xác minh | Cùng item đã xét |
| 3 chữ số + 2 chữ số, có nhớ / `add-2` | chuẩn bị trùm; 9s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Cùng item đã xét |
| 3 chữ số + 2 chữ số, có nhớ / `add-3` | trùm; 10s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Cùng item đã xét |
| 3 chữ số + 2 chữ số, có nhớ / `add-3` | chuẩn bị trùm; 10s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Cùng item đã xét |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | trùm; 8s | 0/5 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-2` | trùm; 9s | 0/5 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 3 chữ số ÷ 1 chữ số, thương 31–79 / `div-3` | câu thường; 10s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số + 1 chữ số, không nhớ / `group-0` | câu thường; 6.5s | 0/4 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Nhân 11 / `group-1` | câu thường; 8s | 0/4 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Nhân 11 / `group-1` | câu thường; 8.3s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Tìm thừa số trong bảng nhân / `inverse-0` | câu thường; 7.5s | 0/4 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Tìm thừa số trong bảng nhân / `inverse-0` | câu thường; 7.5s | 0/4 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Tìm ẩn nhân / `inverse-1` | câu thường; 9s | 0/4 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Tìm ẩn nhân / `inverse-2` | câu thường; 10s | 0/3 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Bảng nhân 6–9 / `mul-0` | câu thường; 6s | 0/12 | 0,0000 | 0/2 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số × 1 chữ số, có nhớ / `mul-2` | trùm; 8.5s | 0/5 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số × 1 chữ số, có nhớ / `mul-2` | câu thường; 8.5s | 0/15 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 25%, 75%, 20% / `ratio-2` | câu thường; 9s | 0/3 | 0,0000 | thiếu timing | chưa xác minh | Cùng item đã xét |
| 2 chữ số − 2 chữ số, có mượn / `sub-1` | trùm; 8s | 0/3 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số − 2 chữ số, có mượn / `sub-1` | câu thường; 8s | 0/16 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 3 chữ số − 2 chữ số, có mượn / `sub-2` | trùm; 9s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 3 chữ số − 2 chữ số, có mượn / `sub-2` | chuẩn bị trùm; 9s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |

</details>

### 8. ID `9d142a7b` — Bổ sung ca one_error

Cửa sổ có1 ván; tổng44 quan sát sau lọc, 3 lỗi. Ván mới nhất bắt đầu20/10/2026 22:03:46 VN. 0/1 ván có timing đủ bộ lọc nghiên cứu; 1/1 có receipt play-bound.

**Mục tiêu1: 25%, 75%, 20% — giảm lỗi/mất tim.** Scope `ratio-1`, câu thường, thanh8s. Có2/2 lỗi (1 sai + 1 bỏ + 0 hết giờ), ở1 ván; A=0,4250≥0,05. Sau khử trùng còn1 lần thử đầu và1 câu thay thế. Chọn vì đứng thứ1 trong các mục lỗi khác nhau đủ ngưỡng và có bài tương thích.

Đây là tín hiệu sớm/ít mẫu. Không mô tả thành “hay sai” hoặc coi các câu thay thế trong cùng một lần mắc là nhiều ván độc lập.

**Lỗi dưới ngưỡng, theo dõi:** 2 chữ số + 2 chữ số, có nhớ (câu thường):1/5, A=0,0460. Không chiếm thẻ lỗi; chỉ xét tăng tốc nếu có bằng chứng độc lập.

**Vì sao không có mục tiêu2:** không có thêm item lỗi đủ ngưỡng và không có item tốc độ đủ timing/benchmark trong dữ liệu khả dụng. Không ép đủ hai, không kết luận không còn chậm.

<details><summary>Tất cả scope và điểm để đối chiếu</summary>

| Dạng/profile | Vai trò; thanh | L/N | A | Chậm/M | T | Quyết định |
|---|---|---:|---:|---:|---:|---|
| 25%, 75%, 20% / `ratio-1` | câu thường; 8s | 2/2 | 0,4250 | thiếu timing | chưa xác minh | Được chọn |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | câu thường; 8s | 1/5 | 0,0460 | thiếu timing | chưa xác minh | Theo dõi lỗi |
| 1 chữ số + 1 chữ số / `add-0` | trùm; 6s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 1 chữ số + 1 chữ số / `add-0` | câu thường; 6s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 1 chữ số + 1 chữ số / `add-0` | chuẩn bị trùm; 6s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | trùm; 8s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | chuẩn bị trùm; 8s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Chia hết cho 2–5 / `div-0` | câu thường; 6.5s | 0/3 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Chia hết bảng 6–9 / `div-0` | câu thường; 6.5s | 0/4 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | trùm; 8s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | câu thường; 8s | 0/3 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | chuẩn bị trùm; 8s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số + 1 chữ số, không nhớ / `group-0` | câu thường; 6.5s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Tìm thừa số trong bảng nhân / `inverse-0` | câu thường; 7.5s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Bảng nhân 2–5 / `mul-0` | câu thường; 6s | 0/4 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Bảng nhân 6–9 / `mul-0` | câu thường; 6s | 0/4 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số nhỏ × 3 hoặc 4, có nhớ / `mul-1` | trùm; 8s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số nhỏ × 3 hoặc 4, có nhớ / `mul-1` | câu thường; 8s | 0/2 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số nhỏ × 3 hoặc 4, có nhớ / `mul-1` | chuẩn bị trùm; 8s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 10%, 50% của số tròn / `ratio-0` | câu thường; 7s | 0/1 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số − 1 chữ số, có mượn / `sub-0` | câu thường; 6.5s | 0/5 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |

</details>

### 9. ID `71081370` — Bổ sung tài khoản có log mới nhất đủ điều kiện

Cửa sổ có4 ván; tổng84 quan sát sau lọc, 16 lỗi. Ván mới nhất bắt đầu23/10/2026 22:22:25 VN. 4/4 ván có timing đủ bộ lọc nghiên cứu; 4/4 có receipt play-bound.

**Mục tiêu1: 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số — giảm lỗi/mất tim.** Scope `div-1`, câu thường, thanh8s. Có3/4 lỗi (2 sai + 0 bỏ + 1 hết giờ), ở1 ván; A=0,3562≥0,05. Sau khử trùng còn2 lần thử đầu và2 câu thay thế. Chọn vì đứng thứ1 trong các mục lỗi khác nhau đủ ngưỡng và có bài tương thích.

Đây là tín hiệu sớm/ít mẫu. Không mô tả thành “hay sai” hoặc coi các câu thay thế trong cùng một lần mắc là nhiều ván độc lập.

**Mục tiêu2: Chia hết cho 2–5 — giảm lỗi/mất tim.** Scope `div-0`, câu thường, thanh6.5s. Có2/6 lỗi (2 sai + 0 bỏ + 0 hết giờ), ở2 ván; A=0,1173≥0,05. Sau khử trùng còn5 lần thử đầu và1 câu thay thế. Chọn vì đứng thứ2 trong các mục lỗi khác nhau đủ ngưỡng và có bài tương thích.

**Đủ ngưỡng nhưng chưa được chọn:** 2 chữ số + 2 chữ số, có nhớ (câu thường):2/8, A=0,0865; 2 chữ số − 1 chữ số, có mượn (câu thường):2/11, A=0,0621. Hai mục lỗi đứng trên đã chiếm hai vị trí.

**Lỗi dưới ngưỡng, theo dõi:** Bảng nhân 2–5 (câu thường):1/7, A=0,0325; Bảng nhân 6–9 (câu thường):1/8, A=0,0284. Không chiếm thẻ lỗi; chỉ xét tăng tốc nếu có bằng chứng độc lập.

**Tốc độ chưa lấy:** Bảng nhân 2–5, 5/6 câu đúng vượt mốc, T=0,0665. Không cạnh tranh chéo vì đã có hai mục lỗi đủ ngưỡng.

**Nhu cầu chưa có bài ánh xạ đúng:** Tìm thừa số trong bảng nhân, scope `inverse-0`/câu thường, 1/4, A=0,0579; Tìm thừa số trong bảng nhân, scope `inverse-0`/câu thường, 2/3, A=0,2535. Không gán sang bài chia chỉ vì sourceSkill là D1/D2. Bài X4 hiện có nhận miền đáp án12–29, còn các scope này ở bảng nhỏ; báo unavailableNeeds, không tạo nút luyện sai miền.

<details><summary>Tất cả scope và điểm để đối chiếu</summary>

| Dạng/profile | Vai trò; thanh | L/N | A | Chậm/M | T | Quyết định |
|---|---|---:|---:|---:|---:|---|
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | câu thường; 8s | 3/4 | 0,3562 | 1/1 | 0,0313 | Được chọn |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | trùm; 8s | 1/1 | 0,2699 | thiếu timing | chưa xác minh | Cùng item đã xét |
| Tìm thừa số trong bảng nhân / `inverse-0` | câu thường; 7.5s | 2/3 | 0,2535 | thiếu timing | chưa xác minh | Thiếu mapping |
| Chia hết cho 2–5 / `div-0` | câu thường; 6.5s | 2/6 | 0,1173 | 1/4 | 0,0009 | Được chọn |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | câu thường; 8s | 2/8 | 0,0865 | 0/6 | 0,0000 | Đủ lỗi, đứng sau |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | trùm; 8s | 1/3 | 0,0783 | 0/2 | 0,0000 | Đủ lỗi, đứng sau |
| 2 chữ số − 1 chữ số, có mượn / `sub-0` | câu thường; 6.5s | 2/11 | 0,0621 | 6/9 | 0,0642 | Đủ lỗi, đứng sau |
| Tìm thừa số trong bảng nhân / `inverse-0` | câu thường; 7.5s | 1/4 | 0,0579 | thiếu timing | chưa xác minh | Thiếu mapping |
| Bảng nhân 2–5 / `mul-0` | câu thường; 6s | 1/7 | 0,0325 | 5/6 | 0,0665 | Chậm, còn xét thứ hạng |
| Bảng nhân 6–9 / `mul-0` | câu thường; 6s | 1/8 | 0,0284 | 2/7 | 0,0132 | Chậm, còn xét thứ hạng |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | chuẩn bị trùm; 8s | 0/3 | 0,0000 | 2/3 | 0,0395 | Chậm, còn xét thứ hạng |
| 10%, 50% của số tròn / `ratio-0` | câu thường; 7s | 0/3 | 0,0000 | 1/3 | 0,0266 | Chậm, còn xét thứ hạng |
| Chia hết bảng 6–9 / `div-0` | câu thường; 6.5s | 0/9 | 0,0000 | 1/9 | 0,0024 | Chậm, còn xét thứ hạng |
| 1 chữ số + 1 chữ số / `add-0` | trùm; 6s | 0/4 | 0,0000 | 0/4 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 1 chữ số + 1 chữ số / `add-0` | câu thường; 6s | 0/4 | 0,0000 | 0/4 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 1 chữ số + 1 chữ số / `add-0` | chuẩn bị trùm; 6s | 0/4 | 0,0000 | 0/4 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | chuẩn bị trùm; 8s | 0/1 | 0,0000 | 0/1 | 0,0000 | Cùng item đã xét |
| 2 chữ số + 1 chữ số, không nhớ / `group-0` | câu thường; 6.5s | 0/1 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |

</details>

### 10. ID `3c59dd0c` — Bổ sung tài khoản có log mới nhất đủ điều kiện

Cửa sổ có5 ván; tổng155 quan sát sau lọc, 22 lỗi. Ván mới nhất bắt đầu23/10/2026 20:19:09 VN. 3/5 ván có timing đủ bộ lọc nghiên cứu; 5/5 có receipt play-bound.

**Mục tiêu1: 2 chữ số nhỏ × 3 hoặc 4, có nhớ — giảm lỗi/mất tim.** Scope `mul-1`, trùm, thanh8s. Có4/7 lỗi (4 sai + 0 bỏ + 0 hết giờ), ở2 ván; A=0,2895≥0,05. Sau khử trùng còn4 lần thử đầu và3 câu thay thế. Chọn vì đứng thứ1 trong các mục lỗi khác nhau đủ ngưỡng và có bài tương thích.

**Mục tiêu2: 2 chữ số − 2 chữ số, có mượn — giảm lỗi/mất tim.** Scope `sub-1`, trùm, thanh8s. Có1/1 lỗi (1 sai + 0 bỏ + 0 hết giờ), ở1 ván; A=0,2699≥0,05. Sau khử trùng còn1 lần thử đầu và0 câu thay thế. Chọn vì đứng thứ2 trong các mục lỗi khác nhau đủ ngưỡng và có bài tương thích.

Đây là tín hiệu sớm/ít mẫu. Không mô tả thành “hay sai” hoặc coi các câu thay thế trong cùng một lần mắc là nhiều ván độc lập.

**Đủ ngưỡng nhưng chưa được chọn:** 2 chữ số + 2 chữ số, có nhớ (trùm):2/5, A=0,1427; 2 chữ số − 1 chữ số, có mượn (câu thường):5/21, A=0,1210; 1 chữ số + 1 chữ số (câu thường):2/6, A=0,1173. Hai mục lỗi đứng trên đã chiếm hai vị trí.

**Lỗi dưới ngưỡng, theo dõi:** 10%, 50% của số tròn (câu thường):1/5, A=0,0460; 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số (câu thường):1/9, A=0,0252. Không chiếm thẻ lỗi; chỉ xét tăng tốc nếu có bằng chứng độc lập.

**Tốc độ chưa lấy:** 25%, 75%, 20%, 1/1 câu đúng vượt mốc, T=0,0339. Không cạnh tranh chéo vì đã có hai mục lỗi đủ ngưỡng.

**Nhu cầu chưa có bài ánh xạ đúng:** Tìm thừa số trong bảng nhân, scope `inverse-0`/câu thường, 1/1, A=0,2699. Không gán sang bài chia chỉ vì sourceSkill là D1/D2. Bài X4 hiện có nhận miền đáp án12–29, còn các scope này ở bảng nhỏ; báo unavailableNeeds, không tạo nút luyện sai miền.

<details><summary>Tất cả scope và điểm để đối chiếu</summary>

| Dạng/profile | Vai trò; thanh | L/N | A | Chậm/M | T | Quyết định |
|---|---|---:|---:|---:|---:|---|
| 2 chữ số nhỏ × 3 hoặc 4, có nhớ / `mul-1` | trùm; 8s | 4/7 | 0,2895 | 2/2 | 0,0486 | Được chọn |
| Tìm thừa số trong bảng nhân / `inverse-0` | câu thường; 7.5s | 1/1 | 0,2699 | thiếu timing | chưa xác minh | Thiếu mapping |
| 2 chữ số − 2 chữ số, có mượn / `sub-1` | trùm; 8s | 1/1 | 0,2699 | thiếu timing | chưa xác minh | Được chọn |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | trùm; 8s | 2/5 | 0,1427 | 0/2 | 0,0000 | Đủ lỗi, đứng sau |
| 2 chữ số − 1 chữ số, có mượn / `sub-0` | câu thường; 6.5s | 5/21 | 0,1210 | 5/11 | 0,0369 | Đủ lỗi, đứng sau |
| 1 chữ số + 1 chữ số / `add-0` | câu thường; 6s | 2/6 | 0,1173 | 0/3 | 0,0000 | Đủ lỗi, đứng sau |
| Chia hết bảng 6–9 / `div-0` | câu thường; 6.5s | 2/8 | 0,0865 | 1/4 | 0,0044 | Đủ lỗi, đứng sau |
| 2 chữ số nhỏ × 3 hoặc 4, có nhớ / `mul-1` | chuẩn bị trùm; 8s | 1/5 | 0,0460 | 1/2 | 0,0281 | Cùng item đã xét |
| 1 chữ số + 1 chữ số / `add-0` | trùm; 6s | 1/5 | 0,0460 | 1/3 | 0,0264 | Chậm, còn xét thứ hạng |
| 10%, 50% của số tròn / `ratio-0` | câu thường; 7s | 1/5 | 0,0460 | 0/3 | 0,0000 | Theo dõi lỗi |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | câu thường; 8s | 1/9 | 0,0252 | 1/6 | 0,0064 | Chậm, còn xét thứ hạng |
| Bảng nhân 2–5 / `mul-0` | câu thường; 6s | 1/14 | 0,0161 | 0/9 | 0,0000 | Theo dõi lỗi |
| 2 chữ số − 2 chữ số, có mượn / `sub-1` | câu thường; 8s | 0/1 | 0,0000 | 1/1 | 0,0788 | Cùng item đã xét |
| 2 chữ số − 2 chữ số, có mượn / `sub-1` | chuẩn bị trùm; 8s | 0/1 | 0,0000 | 1/1 | 0,0454 | Cùng item đã xét |
| 25%, 75%, 20% / `ratio-1` | câu thường; 8s | 0/2 | 0,0000 | 1/1 | 0,0339 | Chậm, còn xét thứ hạng |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | câu thường; 8s | 0/13 | 0,0000 | 2/9 | 0,0109 | Chậm, còn xét thứ hạng |
| 2 chữ số nhỏ × 3 hoặc 4, có nhớ / `mul-1` | câu thường; 8s | 0/5 | 0,0000 | 1/3 | 0,0076 | Cùng item đã xét |
| 2 chữ số + 2 chữ số, có nhớ / `add-1` | chuẩn bị trùm; 8s | 0/4 | 0,0000 | 1/3 | 0,0060 | Chậm, còn xét thứ hạng |
| 1 chữ số + 1 chữ số / `add-0` | chuẩn bị trùm; 6s | 0/4 | 0,0000 | 0/3 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Chia hết cho 2–5 / `div-0` | câu thường; 6.5s | 0/12 | 0,0000 | 0/9 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | trùm; 8s | 0/3 | 0,0000 | 0/2 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số / `div-1` | chuẩn bị trùm; 8s | 0/3 | 0,0000 | 0/2 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| 2 chữ số + 1 chữ số, không nhớ / `group-0` | câu thường; 6.5s | 0/3 | 0,0000 | 0/2 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Nhân 11 / `group-1` | câu thường; 8s | 0/1 | 0,0000 | 0/1 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Tìm thừa số trong bảng nhân / `inverse-0` | câu thường; 7.5s | 0/6 | 0,0000 | thiếu timing | chưa xác minh | Chưa thấy nhu cầu từ phần đủ dữ liệu |
| Bảng nhân 6–9 / `mul-0` | câu thường; 6s | 0/10 | 0,0000 | 0/7 | 0,0000 | Chưa thấy nhu cầu từ phần đủ dữ liệu |

</details>

## Kiểm chứng và giới hạn

- Đối chiếu độc lập1250 quan sát/247 scope bằng SQLite json_each với outcome, ms, profile, floor, slot, attempt. Tái tính Wilson bằng biểu thức tâm−bán kính và T bằng tích phân chia khoảng độc lập; sai số<1e−12. Tái chọn đủ10 ca đúng thứ tự, không trùng item.
- Nếu bỏ toàn bộ timing suy ra từ clock nghiên cứu và chỉ dùng các trường per-question trực tiếp trong export,9/10 tài khoản giữ nguyên danh sách. Riêng ceb11eda mất mục tốc độ P2, chỉ còn D4. Đây là khác biệt về độ phủ timing, không phải lỗi số học.
- Một số scope trùm ít mẫu có thể vượt scope thường nhiều mẫu;3/3 ở một lần mắc hoặc1/1 trùm có thể đứng đầu theo V1. Cần review cách phân scope/diễn giải, không tự coi là điểm yếu đã ổn định.
- Các item tìm thừa số bảng nhỏ còn thiếu mapping đúng nhiệm vụ/miền trong kho hiện có. Spec không cho mượn bài chia hoặc mở rộng X4 tự động.
- Không kiểm tra hiệu quả sau luyện hoặc dự báo điểm game. Không sửa ngưỡng theo từng tài khoản để ép kết quả. Không tự triển khai adapter timing này thành policy game.
- Đây là kết quả trên snapshot production; không đọc DB staging/private completion state. Tiến độ trên máy hoặc source không xuất có thể chưa nhìn thấy. Việc tạm loại tài khoản có complete là bộ lọc nghiên cứu, không phải rule selector production.

Nguồn chuẩn: docs/product/tower-target-selection-spec.md. Nội dung/benchmark đóng băng từ work/practice-operation-v1 tại cebb172; không dùng các sửa đang chạy song song. Script và dữ liệu đối chiếu giữ riêng; tài liệu này chỉ chứa ID rút gọn và thống kê tối thiểu để review.
