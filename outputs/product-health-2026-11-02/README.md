# Sức khỏe sản phẩm và việc nên cải thiện · snapshot 02/11/2026 09:40:09 VN

Trạng thái: **phân tích, Draft đề xuất**. Không đổi code/runtime/flags/deploy.

## Nguồn và kiểm tra

- ZIP `nham-nhanh-full-2026-11-02-094009.zip` do Huy gửi (Codex xuất). Snapshot 02/11 09:40:09 VN, lastReceived 09:40:08 VN.
- Dựng SQLite bằng `rebuild_sqlite.py` của bộ xuất: 34 bảng + manifest, đếm dòng và SHA-256 từng part khớp `export_index.json`, `quick_check` ok. Raw SQLite chỉ ở scratchpad, không Git.
- `research_flags` = 0 dòng → **không loại được test**; số liệu có thể lẫn tài khoản/thiết bị QA (đã có QA production 01/11).
- Đơn vị mặc định: **visitor** (browser/bản cài), không phải người. Telemetry chính `research_events` (distribution-v1, 03/10–02/11), không cộng `events` cũ.
- Mã tái tính: `core.py` (funnel/nguồn/retention/DAU), `depth.py` (chiều sâu ngày đầu ↔ quay lại, retention tài khoản). Các truy vấn SQL phụ ghi ở từng mục.

## Kết quả đo

### 1. Retention là điểm yếu lớn nhất

Neo ngày VN của `first_input` đầu tiên; quay lại = có `first_input` đúng ngày VN đó; chỉ tính cohort đã hết ngày quan sát.

| Chỉ số | Kết quả |
| --- | --- |
| D1 | 634/6.957 = **9,1%** |
| D3 | 222/6.602 = 3,4% |
| D7 | 87/3.708 = **2,3%** |
| Quay lại bất kỳ ngày 1–7 | 654/3.708 = 17,6% |
| D1 theo tài khoản (user_id, xuyên thiết bị) | 187/533 = 35% (nhóm tự chọn, không so trực tiếp) |

Tăng trưởng theo đợt: ngày có bài Threads 14/10 (3.457 visitor mới) và 28/10 (2.459) rồi tụt về ~100–300 visitor chơi/ngày sau 3–5 ngày; 01/11 còn 135 visitor có nhập số.

Caveat: Threads mở trong in-app browser, quay lại bằng Safari/Chrome là visitor khác → D1 theo visitor **có thể thấp hơn thực**. Dù vậy mức chênh không đủ lớn để đổi kết luận.

### 2. Activation tốt, nguồn khác nhau

Visitor thấy lần đầu ≥24h trước snapshot (n=10.320): 72,1% bắt đầu ván, 66,8% nhập số, **56,4% hoàn thành ≥1 ván trong 24h**. Mobile 56,9% / desktop 54,9%.

First-touch link (finish trong 24h): trang 60,3% (n=2.257), threadhp 68,0% (231), thread123 56,8% (4.477), thread2710 58,6% (665), không nguồn 52,6% (1.432), friend/group_invite 41,9% (186), facebookbio 13,5% (74).

### 3. Mốc Nước Rút bậc 1 (45s) quá xa với phần lớn người chơi

- `sprint_mastery_state`: 3.611/3.996 owner (90%) vẫn ở bậc 1.
- v3 bậc 1: tỷ lệ pass mỗi lượt 7,8%; thời gian TB 61,5s. Trong 2.555 owner có ≥1 lượt bậc 1 hoàn thành, chỉ **725 (28,4%) từng pass**.
- 1.830 owner chưa pass: 631 người có best 45–55s (**suýt đạt**), 508 người 60–75s, 377 người >75s.
- Liên hệ quan sát: số ván hoàn thành ngày đầu ↔ D1 — 1 ván 4,2%, 2–3 ván 7,1%, 4–9 ván 13,7%, 10+ ván 30,1%. Lên bậc trong ngày đầu: D1 16,5% vs 8,9%. **Tương quan, không nhân quả** (người thích game sẽ chơi nhiều hơn).

### 4. Reset ngay sau lỗi đầu tiên

Kết cục play (`start` → `finish`/`quit`): Cháy Não 49,2% finish, **29,0% restart**; Nước Rút 53,1% finish, 19,1% restart, 15,6% không có terminal (không suy là bỏ). Trong các quit `restart`: b8 có 84% đã sai ≥1 câu và **67% restart ngay sau lỗi, chưa trả lời câu nào tiếp**; s7 tương ứng 57%. Người có restart ngày đầu D1 14,5% vs 9,5% (người hoàn thành nhưng không restart) → hành vi "cố đạt kỷ lục", không hẳn tiêu cực.

### 5. Đăng nhập rớt nhiều

`auth_flow`: login 298 visitor thử → 98 thành công (**33%**), 192 visitor gặp `credentials`. Register 418 thử → 402 thành công. Visitor đăng nhập/đăng ký thành công ngày đầu D1 31,2% vs 7,6% (tự chọn). Có góp ý "không phải đăng nhập lại".

### 6. Lỗi runtime không đo được nguyên nhân

598 visitor (≈5,7%) có `client_error`; browser `other` (in-app WebView) 1.981 event/241 visitor. Payload chỉ có `status=runtime`, **không có message/stack**, nên không biết lỗi gì.

### 7. Phản hồi người chơi (169 khảo sát thủ công, 268 khảo sát tự động, 394 khảo sát quay lại, 74 ghi chú)

- Thang 1–5: vui 3,86; khó 3,0; **nhập liệu 3,35 (thấp nhất)**; muốn chơi lại 3,78.
- Tuổi chủ yếu 18–24; ~11% dưới 18. Động cơ hàng đầu: **less_scrolling** (thay cho lướt mạng), rồi mastery, short_fun.
- Lý do quay lại: break (giải lao) 118, practice 107, record 59, no_goal 33.
- Chủ đề ghi chú (đếm thủ công, xấp xỉ): chữ "Ngu"/"Vãi" xúc phạm ~9; ghép trận ngẫu nhiên 1v1/nhóm ~7; câu lặp/thiếu đa dạng ~7; mẹo/tips tính nhẩm ~6; bàn phím/nhấn nhầm (muốn 123 ở trên) ~6; xem lại câu sai sau ván ~3; quá khó/giảm khó ~5.
- Dữ liệu bàn phím: first_input layout `calculator` 5.569 vs `phone` 588 visitor. Người đổi layout ngày đầu D1 21,6% vs 8,0% (tự chọn).

### 8. Các mode khác

- Luyện tập/thư viện: 3.016 visitor có `library_flow` (**phần lớn là preload `load`, không phải dùng thật** — xem mục journey); dùng ngày đầu D1 9,9% vs 8,6% — gần như không khác.
- Mode đầu tiên ↔ D1: Cháy Não 14,3% (n=1.457), Leo Tháp 14,3% (154), 1v1 9,3%, Nước Rút 7,4% (4.623), nhóm 7,0%. Link Threads đưa thẳng vào Nước Rút nên có thiên lệch chọn mẫu.
- Leo Tháp v2: 2.352 biên nhận / 212 tài khoản, tầng TB 4,6. 1v1: 1.495 trận, 93% kết thúc `finish`; A/B vs7 đã dừng 27/10.

## Đề xuất (Draft, xếp theo ưu tiên)

1. **Mốc gần cho người mới ở Nước Rút** — bậc 1 = 45s khiến 72% người thử chưa từng đạt. Thêm mốc trung gian (ví dụ 60s → 50s → 45s) hoặc mục tiêu "phá kỷ lục cá nhân −Xs", hiển thị khoảng cách còn thiếu. Nhắm trước 631 người 45–55s. Đo: % owner pass mốc đầu, số ván ngày đầu, D1.
2. **Vòng thói quen cho động cơ "giải lao/thay lướt mạng"** — thử thách ngày (một ván cố định/ngày, BXH ngày, chuỗi ngày). Đây là lỗ hổng lớn nhất: D7 2,3%, tăng trưởng chỉ đến từ bài đăng.
3. **Làm nhẹ chữ "Ngu"/"Vãi"** hoặc thêm lựa chọn khịa nhẹ/nặng; mặc định nhẹ cho người mới. Có cả người thích khịa nặng, nên là tùy chọn chứ không bỏ hẳn.
4. **Bàn phím**: hỏi chọn layout 123/789 ở ván đầu hoặc A/B mặc định `phone` trên mobile; chặn tự nộp khi nhấn đúp nhầm.
5. **Sửa đăng nhập**: nút quên mật khẩu rõ hơn, hiện/ẩn mật khẩu, giữ phiên lâu; cân nhắc đăng nhập Google/Apple.
6. **Telemetry lỗi**: gửi message + stack hash + URL script trong `client_error`, tách theo in-app browser.
7. **Nội dung**: chống lặp câu trong ván, màn xem lại câu sai sau ván (cửa vào luyện tập tự nhiên hơn thư viện), mẹo nhẩm theo dạng sai nhiều (×11, %).
8. **Ghép trận ngẫu nhiên** cho 1v1 — cần lượng người online đủ; nên làm sau 1–2 vì DAU hiện ~100–300.
9. **Đo lường**: nạp `research_flags` cho thiết bị/tài khoản QA; theo dõi D1/D7 theo user_id song song với visitor.

## Giới hạn

Không loại được test; visitor ≠ người; mọi so sánh nhóm là quan sát, không nhân quả; ghi chú tự do được đếm chủ đề thủ công, không trích nguyên văn. Không đo được nguyên nhân `client_error`. Chưa phân tích chi tiết A/B 1v1 (đã dừng) và payload `training_library_events`.

## So với benchmark GameAnalytics 2026 (dữ liệu 2025)

Nguồn: gameanalytics.com/reports/2026-mobile-pc-gaming-benchmarks (đọc 02/11). Mobile: 16.000+ game ≥1.000 MAU, 9 vùng; PC: 3.582 game. Không có benchmark theo thể loại. Mã: `bench.py`, neo ngày VN thấy lần đầu (any event), quay lại = có event ngày N.

| Chỉ số (mobile) | Nhẩm Nhanh | GA toàn cầu | GA châu Á P50 | Vị trí |
| --- | --- | --- | --- | --- |
| D1 | 11,3% (907/8.019) | P25 12,45%, P50 ~22% | 17,5% | dưới P25 |
| D7 | 2,6% (113/4.372) | P25 ~1,8%, P50 ~4% | 2,68% | P25–P50, ≈ trung vị châu Á |
| D30 | chưa đo được (dữ liệu từ 03/10) | P50 ~0,7% | 0,53% | — |
| Playtime/ngày | 7,1 phút (TB visitor-ngày) | P50 ~12 | 11,8 | dưới P50 |
| Độ dài phiên | 3,4 phút | P50 3,1–3,5 | 3,1 | ≈ P50 |
| Phiên/ngày | 1,97 | P25 2,7 | 4,2 | dưới P25 |

Desktop so với PC: D1 10,0% (P50 ~7%), D7 2,8% (P75 2,7–3,2%) nhưng phiên 4,3 phút vs P50 ~18 phút — benchmark PC chủ yếu game dài, so sánh yếu. DAU/MAU tháng 10 = 4,3% (P50 PC 4–5%), bị MAU từ đợt bài Threads làm méo.

Giới hạn: GA đo app đã cài qua SDK; ở đây là visitor web từ link (ý định thấp hơn cài app, đổi browser tạo visitor mới) → D1 có thể bị thấp hơn so với cùng hành vi trên app. Playtime từ heartbeat 20s nên phiên ngắn bị đếm thiếu. Benchmark là trung vị giữa các game, số của game là trung bình.

## Nhóm chơi nhiều nhất (Draft)

Mã: `power.py`, `power2.py`. Đơn vị visitor; phân nhóm theo số ngày VN có `first_input`: core ≥5 ngày (111 visitor = 1,6% người chơi, 20% số ván hoàn thành), 3–4 ngày (301), 2 ngày (654), 1 ngày (5.955). 8 visitor có s7 <20s (nghi tự động hóa) không nằm ở nhóm core.

| | Core ≥5 ngày | 1 ngày |
| --- | --- | --- |
| Ván hoàn thành ngày đầu (trung vị) | 8 | 2 |
| ≥2 mode ngày đầu | 65% | 21% |
| Từng chơi ≥3 mode | 87% | 8% |
| Tỷ trọng ván: Cháy Não / Nước Rút | 38% / 35% | 23% / 50% |
| Mode mở đầu ngày quay lại | Cháy Não 45%, Nước Rút 39% | — |
| Có tài khoản | 67% | 6% |
| Luyện tập thật (open/view/select/start/input, bỏ preload `load`) / Leo Tháp | 54% / 85% | 7% / 12% |
| s7 lần đầu → tốt nhất (trung vị) | 44,6s → 37,6s | 56,2s → 51,4s |
| Lên bậc ≥2 | 59% | 3% |
| Chia sẻ / bấm BXH | 13% / 1% hành động kết quả | 2% |

Phân tầng (quay lại trong 7 ngày, cohort chơi đầu ≤25/10, baseline 18%): trong cùng mức kỹ năng s7 lần đầu, chơi ≥2 mode ngày đầu luôn cao hơn 1 mode (ví dụ >70s: 28% vs 13%); kỹ năng tự thân chỉ 20–27%. Cùng 3–5 ván ngày đầu: có Cháy Não 26% vs không 17%. Người bắt đầu bằng Nước Rút, 3–10 ván: thêm Cháy Não 29% vs chỉ Nước Rút 18%.

Ứng viên "aha" ngày đầu: ≥5 ván hoàn thành và ≥2 mode — 15,8% người chơi đạt; quay lại 7 ngày 39% vs 13%. Tương quan, cần A/B (ví dụ CTA thử Cháy Não sau ván Nước Rút thứ 2) trước khi coi là nhân quả.

## Journey chi tiết của nhóm core (Draft)

Mã: `plays.py` (bảng play có thứ tự, PB theo từng rules: Nước Rút ms thấp hơn, Cháy Não score cao hơn, Leo Tháp floor cao hơn; ván đầu mỗi rules không tính PB), `journey.py`, `journey2.py`. Phiên = các play cách nhau ≤30 phút.

1. **Ngày đầu:** core trung vị 11 play; 71% đổi mode trong ngày đầu (sau trung vị 3 play), ONE 27%. ONE: 53% chỉ chơi Nước Rút.
2. **Vòng lặp chính "chưa phá kỷ lục → chơi lại":** sau ván không PB, 78% chơi lại cùng mode trong 5 phút; sau PB chỉ 64%, và đổi mode tăng 8% → 17%. Nước Rút s7: kết quả <40s dừng 13%, >80s dừng 24%.
3. **Phiên:** core 1,75 phiên/ngày chơi, trung bình 9,3 play/phiên (trung vị 4), 5,7 phút; 59% phiên kết thúc bằng ván không PB, 11% bằng PB.
4. **Theo ngày:** play/ngày 11 → 5 ở ngày chơi thứ 5; tỷ lệ PB/ván 22% → ~10% từ ngày thứ 6. Cháy Não ~40–45% số play mọi ngày. Ngày quay lại: 44% vào Cháy Não trước, 60% vào lại mode cuối hôm trước, 43% ngày quay lại có PB mới.
5. **Mốc phụ:** tạo phòng ngày chơi thứ 1 (55%), đăng nhập ngày 2 (67%), lên bậc ngày 3 (59%), luyện tập thật ngày 5 (54%), chia sẻ 13%. Luyện tập không đến sau chuỗi không PB (trung vị 1 ván kể từ PB) và PB sau đó không tăng (25% → 17%, n=81, có hồi quy tự nhiên).
6. **Lúc dừng:** 64 core ngừng từ ≤29/10: PB 27% (3 ngày đầu) → 18% (2 ngày cuối), dừng sau trung vị 4 ngày kể từ PB cuối; 30/64 vẫn bậc 1. 47 core còn chơi: 15 người bậc 4–5 (lapsed 11).

## Đính chính journey sau phản biện của Huy (02/11)

Mã: `deep.py`. Trang trực quan `journey.html` (artifact riêng tư) đã sửa theo các điểm dưới.

- **PB** = kết quả tốt nhất từ trước của chính visitor trong một luật chơi. So cùng thứ tự ván (mọi người chơi, Nước Rút + Cháy Não): ván 6–15 sau PB chơi lại cùng mode 69% / đổi 13% / dừng 18%, không PB 79% / 8% / 13%. Pattern giữ khi kiểm soát vị trí ván.
- **Kết thúc phiên:** bỏ suy luận "dừng vì hết giờ rảnh". 85% ván so sánh được của core vốn không PB (968/6.373 là PB), nên 59% phiên kết thúc bằng ván không PB là mức nền.
- **Cháy Não:** 236 người chơi cả hai mode (≥5 ván mỗi mode) chia ~50/50 mọi ngày, mở phiên ngang nhau (734/727), dừng sau ván Cháy Não 13% vs Nước Rút 10% → không có bằng chứng họ "thích Cháy Não hơn". Khác biệt cấu trúc: tỷ lệ ván PB theo thứ tự ván Nước Rút 42%/12%/6%/2% (ván 2–5/6–15/16–40/41+), Cháy Não 48%/23%/11%/7%.
- **Lý do dừng:** bỏ kết luận "hết tiến bộ thì đi". Core có ngày chơi thứ 5 ≤25/10: đi tiếp 8+ ngày (36) vs dừng ở 5–7 (44) có tỷ lệ PB 5 ngày đầu 25% vs 24%, ngày 4–5 18% vs 18%, bậc trung vị 2 vs 2; khác biệt chính là số ván 77 vs 41. Hành vi không giải thích được lý do dừng; cần khảo sát.
- **Nhiều mode/Cháy Não ↔ quay lại** là tương quan do mức hứng thú; chỉ A/B mới kiểm được tác động.

## Đòn bẩy để lên ~P70 benchmark (Draft, 02/11)

Mã: `tiers.py`, `stuck.py`, `channel.py`. Mục tiêu tham chiếu: P70 mobile toàn cầu ước nội suy giữa P50/P75 GameAnalytics ≈ D1 28%, D7 6% (hiện D1 11,0%, D7 2,6% theo any-visit).

- **Đính chính Cháy Não:** PB Nước Rút trước đây tính gộp mọi bậc; trong cùng bậc (sprint_mastery_attempts v3, owner-level) tỷ lệ PB bậc 1 là 48%/18%/12%/8% (ván 2–5/6–15/16–40/41+), gần Cháy Não 48%/23%/11%/7%. Không còn bằng chứng Cháy Não "giữ tiến bộ lâu hơn".
- **Giả thuyết kẹt bậc → chuyển Cháy Não:** không thấy. Sau ván Nước Rút, tỷ lệ chuyển sang Cháy Não 2–6% ở mọi bậc và mọi số ván đã kẹt; càng kẹt càng chơi tiếp Nước Rút (bậc 1: 61% → 85%) và ít dừng hơn (29% → 9%).
- **Bức tường bậc 1:** 2.555 owner thử bậc 1, 385 (15%) lên bậc; số lượt thử trung vị 2; best trung vị 53,7s vs mốc 45s. Bậc 2/3/4/5 lên bậc 48%/61%/36%/67%.
- **Kênh quay lại:** 3.556 visitor-ngày quay lại: 63% cùng arrival với lần đầu (mở lại tab/URL cũ), 21% không link, 12% click link mới trong ngày, 1% link mời.
- **Trình duyệt trong app:** D1 (any visit) mobile `other` 3,6% (n=2.632, D7 0,9%), mobile Chrome 13,2%, mobile Safari 22,1% (D7 3,4%), desktop Chrome 9,2%. Ván ngày đầu TB: other 1,6, Safari 3,3. Một phần có thể là mất định danh khi mở lại bằng trình duyệt khác; không có user agent đầy đủ để tách app nguồn.
- Kịch bản minh họa (không nhân quả): nếu nhóm mobile `other` đạt D1 như Safari, D1 tổng +4,7 điểm (11,0% → ~15,7%).

### Làm rõ nhóm "trình duyệt trong app" (`inapp.py`)

- Phân loại theo `browserGroup()` ở `game/src/account/track.ts:94`: `other` = user agent không có `Safari/` và không có `Chrome/`/`CriOS/` → chủ yếu WebView trong app trên iPhone. WebView trong app trên Android mang `Chrome/` nên bị gộp vào `chrome`; con số in-app là **chỉ phần iPhone**.
- Chỉ xét visitor mobile đến từ link Threads: D1 (có mở game ngày hôm sau, cùng visitor) `other` 3,4% (n=2.431), Safari 22,8% (n=1.270), Chrome 13,2% (n=1.659). Lỗi runtime gần như nhau (7,7% / 7,3% / 10,2%).
- Đổi trình duyệt tạo visitor mới; chỉ 0,8% visitor in-app có tài khoản nên không đo được bao nhiêu người quay lại bằng Safari (18 tài khoản, 4 được thấy lại ở Safari/Chrome).

## Đính chính đăng nhập (`auth.py`, 02/11)

"Đăng nhập thành công 33%" ở trên là đọc sai. Trong 298 visitor bấm đăng nhập: 150 (50%) là **người chưa có tài khoản gõ nhầm vào form đăng nhập** (màn Tài khoản mặc định mở form đăng nhập, `AccountScreen.tsx` `register=false`), rồi tạo tài khoản mới, 135/150 trong vòng 2 phút. Trong 148 người còn lại: 98 thành công (66%); thất bại bỏ cuộc vì sai thông tin 27, sai định dạng 16 (login chỉ nhận tên `a-z0-9_` 3–24 ký tự hoặc email, mật khẩu ≥8), dùng quên mật khẩu nhưng không đăng nhập lại được 6, rate limit 1. Quên mật khẩu: 23 visitor gửi, 17 được nhận, 10 đặt lại thành công; event `mail` có 10 `unavailable`/24 và `forgot` 10 lỗi server. Đăng ký: 418 thử, 402 thành công (96%); 109 từng gặp lỗi định dạng, 94 sửa được. Trước/sau bản sửa thông báo 29/10 đều 33% nên bản đó không đổi tỷ lệ.


### Prototype sửa đăng nhập (Draft, 02/11)

`../login-prototype-2026-11-02/index.html`, artifact riêng tư: https://claude.ai/artifact/WqVKgYgPJb3yGndWFKhdQV. Bấm thử 4 việc: người mới vào thẳng Tạo tài khoản (máy từng đăng nhập thì vào Đăng nhập), báo lỗi cụ thể trong ô + hiện mật khẩu + hộp lỗi có 2 lối ra, quên mật khẩu có đường dự phòng số điện thoại khi email lỗi, mời tạo tài khoản ở màn kỷ lục mới. Chưa đổi code game; chưa thử máy thật.

## Gameplay, Cháy Não, 1v1/nhóm (`social.py`, Draft 02/11)

Cùng snapshot, D1 neo `first_input` ngày VN, n=6.957. Mọi so sánh D1 theo hành vi là **tương quan**.

- **Lời mời gần như không kéo người mới:** visitor mới đến bằng link mời nhóm 86/6.957 (1,2%), D1 2/86 (2,3%). Chia sẻ: 246 lượt / 40.718 ván xong (0,6%), 171 visitor.
- **Phòng trống:** 1.013 visitor tạo phòng 1v1, 545 (54%) từng xong một trận 1v1; 390 tạo phòng nhóm, 275 xong ván nhóm. 478 phiên nhóm: số người trung vị 1, 163 phiên ≥3 người, 107 phiên ≥3 vòng.
- **1v1 là chơi với người quen:** 1.495 trận, 382 cặp, 262 cặp đấu ≥2 trận, cặp nhiều nhất 37 trận; 634 người chơi.
- **Người quay lại chuyển sang Cháy Não:** ván xong ngày đầu Nước Rút 47% / Cháy Não 27% / Leo Tháp 9%; các ngày quay lại 35% / 35% / 11% (n=13.044).
- **38% người mới chỉ chơi Nước Rút ngày đầu** (2.622/6.957), D1 5,3%; người có chơi mode khác ngày đầu D1 11,4%. Link Threads vào thẳng Nước Rút nên có chọn mẫu.
- Đề xuất (Draft): thách đấu bạn không cần online cùng lúc (cùng bộ câu, link mang kết quả); mời thử Cháy Não/Leo Tháp sau ván Nước Rút; bậc cho Cháy Não với bậc đầu dễ đạt (rule cần Huy chốt); hiệu ứng xếp sau nhập liệu.

## Độ khó thực tế từng dạng câu (`difficulty.py`, `difficulty2.py`, `sprint_expect.py`, Draft 02/11)

Nguồn: `skill_stats` (Nước Rút + Cháy Não; mỗi dòng = một ván × một dạng: số lần thử, đúng, bỏ, thời gian các câu đúng ngay lần đầu). `d` lấy từ `game/src/engine/skills.ts` (checkout ed17e7f; cần đối chiếu main fa013a9), định nghĩa trong code là "giây một người trưởng thành thạo cần", ghi chú "GIẢ THUYẾT ban đầu — chỉnh bằng log".

- Thứ tự độ khó thiết kế khá đúng: tương quan hạng Spearman 0,87 (22 dạng đủ dữ liệu, so trong cùng người chơi với mốc C1/M1/C3/M2 = 1,47s).
- **Khó hơn thiết kế nhiều** (giây thực / d): ×25·×5 M5 1,83; 2 chữ số × 1 chữ số có nhớ M6 1,69; 25/75/20% P2 1,62; ×11 M4 1,37; 3+2 chữ số có nhớ C8 1,36; nhân nhỏ có nhớ M4a 1,29; tìm ẩn cộng X3 1,29; trừ có mượn C4 1,22. M5/P2/M6 còn giảm độ đúng 16–19 điểm so với mốc của chính người chơi.
- **Dễ hơn thiết kế**: √ ≤144 S2 0,47; chia D1/D2 0,71–0,74; nhân không nhớ M3 0,78.
- **Nước Rút bậc 1:** với tỷ trọng câu thực tế, 20 câu theo `d` = 39,6s; theo số liệu (thời gian trung vị từng dạng + sai +2s + bỏ +3s) = 51,5s, theo trung bình = 58,9s. Mốc 45s được đặt trên thang `d` đánh giá thấp độ khó với người chơi thật ~30% → khớp best trung vị 53,7s và tỷ lệ lên bậc 15%.
- Giới hạn: dạng `d` ≥4,5 có <40 người nên chưa đo được; dạng khó chỉ người giỏi gặp (đã chuẩn hóa theo mốc của chính người đó nhưng vẫn còn chọn mẫu); Leo Tháp có ngân sách thời gian riêng, chưa xét.

## Động cơ theo nhóm giữ chân (`motive.py`, 02/11)

Nhóm theo số ngày VN có `first_input` (chỉ 1 ngày / 2 ngày / ≥3 ngày), visitor thấy lần đầu trước 01/11. Khảo sát tự tuyển chọn: khảo sát tự động 268/5.505 lượt hiện (~5%), thủ công 121–156 người có nhóm.
- Động cơ "chơi thay lướt mạng" (`less_scrolling`) đứng đầu ở mọi nhóm và cao nhất ở nhóm ≥3 ngày: tự động 41% / 32% / 53%, thủ công 41% / 28% / 56%.
- "Muốn giỏi lên" (`mastery`) **không** cao hơn ở nhóm ở lại: tự động 23% / 12% / 16%, thủ công 20% / 16% / 16%.
- Chấm điểm 1–5 gần như không khác nhau giữa nhóm: vui 3,81 / 4,00 / 3,88; khó 3,07 / 2,93 / 2,98; muốn chơi lại 3,68 / 3,71 / 3,91.
- Lý do quay lại (394 câu trả lời): giải lao 118, luyện 107, kỷ lục 59, không có mục tiêu 33.
- Đọc: người bỏ đi không chấm game kém hơn hay có động cơ khác rõ rệt. Khảo sát hiện **không giải thích được vì sao người chơi 1 ngày không quay lại**; cần hỏi trực tiếp nhóm này.

## Người chơi cũ quay lại theo bài đăng (`trigger.py`, 02/11)

Đếm theo ngày VN: visitor có `first_input`, tách người mới / người cũ quay lại / người cũ vào bằng một lượt click link mới (arrival khác lần đầu).
- Ngày 15/10 (sau bài 14/10): 252 người cũ quay lại, 65 người qua click link lại, phần lớn chính link thread123.
- Sau bài 27/10: người cũ quay lại 90 (27/10) → 105 → **203 (29/10)** → 179; 27/10 có 29 người cũ vào qua link bài mới thread2710.
- Ngày không có bài: 54–99 người cũ/ngày, chỉ 4–20 người qua link.
- Đọc: bảng tin Threads đang là cái nhắc người chơi cũ quay lại. Hợp với giả thuyết game cần nằm ở chỗ người chơi hay lướt; chưa phải bằng chứng nhân quả (ngày có bài cũng có nhiều người mới kéo theo).

### Đính chính sau phản biện của Huy (`reentry.py`, 02/11)
Huy: người chơi có thể lưu bài/lưu link để vào lại, không phải thấy bài mới. Kiểm lại 2.174 visitor-ngày quay lại:
- 62,0% cùng arrival lần đầu (mở lại tab/trang cũ; nếu URL đã mang arrival thì cũng có thể là link đã lưu/bookmark), 17,9% không có lượt visit mới, 12,6% click lại đúng link cũ (lưu bài, lưu link, lịch sử hoặc thấy lại bài cũ), **chỉ 7,5% qua link khác** (bài mới thread2710: 40, bio: 25, bạn gửi: 15).
- Đỉnh 29/10 chủ yếu là người mới của 28/10 mở lại tab hôm sau, không phải người cũ thấy bài mới.
- Bỏ kết luận "bảng tin Threads là cái nhắc người chơi quay lại". Dữ liệu hiện **không tách được** mở lại tab, link đã lưu và thấy lại bài; cần hỏi trực tiếp khi quay lại (R1).
