# Thiết kế cấp độ: thang kỹ năng + Chỉ số Nhẩm (NQ)

Trạng thái: **bản đề xuất, chưa code.** Cần chủ dự án duyệt các mục "Cần quyết định" ở cuối.

## 1. Đã chốt
- Con số để khoe: **NQ (Chỉ số Nhẩm)**, hiển thị kèm **top X%**. Ví dụ: "NQ 128 · top 6%".
- **Không dùng chữ "IQ"** và luôn ghi nhỏ "không phải IQ". NQ là chỉ số của trò chơi.
- Ưu tiên chế độ **Blitz**. Hệ **tầng** (`tower.ts`) là khung duy nhất; hệ XP (`journey.ts`) bị loại bỏ.
- **Reset** kỷ lục và bảng xếp hạng khi ra thang mới.
- Làm **mã kỹ năng + log theo kỹ năng** ngay từ đầu, vì dữ liệu chỉ tích luỹ từ lúc có log.

## 2. Vấn đề hiện tại (từ code)
- Sprint/1v1 đổi cả bậc độ khó sau mỗi 4 câu, Blitz sau mỗi 3 câu → cảm giác nhảy cấp.
- Mỗi bậc là một túi trộn nhiều phép tính khác nhau → độ khó thật không đều.
- Tháp: `độ khó = ceil(tầng/2)`, chạm trần ở tầng 9. Blitz chạm trần sau 12 câu đúng rồi phẳng.
- Độ khó chỉ có một trục (độ lớn của số).

## 3. Kiến trúc đề xuất

### 3.1 Thang kỹ năng (skill ladder)
- **100 level**, độ khó tăng liên tục (xem `SKILL_LADDER.md`). Danh mục 59 dạng câu, mỗi dạng chỉ đổi một biến so với dạng trước.
- Mỗi câu hỏi mang **mã kỹ năng** (`add.2d+1d.carry`, `mul.table7`…) và các đặc trưng (số chữ số, nhớ/mượn).
- Vị trí trên thang là số thực `p`. Câu được bốc từ hai bước kề nhau theo tỉ lệ → **không còn nhảy bậc**.
- Hết thang thì tăng trục mới: nhiều bước, trộn phép tính, bình phương; và rút dần thời gian mỗi câu.
- Đáp án luôn là số nguyên không âm (bàn phím không có dấu trừ/phẩy).

### 3.2 Chế độ
- **Blitz (ưu tiên):** thang cố định cho mọi người (để bảng xếp hạng công bằng và server chấm lại được).
  `p` tăng mượt theo chuỗi đúng, đầu ván dễ để vào nhịp, sai thì lùi nhẹ một bước. Không có trần phẳng.
- **Tháp:** mỗi tầng là một đoạn trên thang. Không giới hạn số tầng. Tầng lớn (mỗi 4–5 tầng) có trùm trộn kỹ năng.
  Mang sang các ý hay của hệ XP cũ: đầu tầng nhẹ một nhịp, trùm ở cuối tầng, mở khoá dạng câu mới dần.
- Sprint / 1v1: dùng cùng thang, đổi luật tăng `p` cho mượt. (Làm sau Blitz và tháp.)

### 3.3 NQ
1. **Điểm hiệu suất mỗi câu** `s ∈ [0,1]` từ độ đúng và tốc độ, dùng các mốc có sẵn:
   Thần đồng = 1, Cấp 3 = 0.75, Cấp 2 = 0.5, NGU hoặc sai = 0.
2. **Rating nội bộ `R`** (kiểu Elo, không trần): sau mỗi câu `R += K · (s − E)`, với `E` là xác suất kỳ vọng
   theo khoảng cách giữa `R` và độ khó của bước kỹ năng. Vài ván đầu dùng `K` lớn (hiển thị "đang ước lượng…").
3. **NQ = bảng quy đổi cố định từ `R`**, trung bình 100, độ lệch 15, **có số phiên bản**, không có trần
   (vượt 160 vẫn hiển thị, ví dụ "ngoài thang"). Bảng chỉ được đổi khi tăng phiên bản.
4. **Top X%** lấy từ phân phối `R` của những người chơi đang hoạt động. Dưới ngưỡng số người (đề xuất 200)
   thì ghi "ước tính" hoặc ẩn.
5. NQ **chỉ tính từ ván đã xác thực trên server** (đăng nhập). Khách xem NQ ước tính trên máy, không vào top %.
6. Thiết kế để NQ **tăng theo luyện tập**: màn kết quả nói "tăng N điểm so với tuần trước",
   không nói "bạn là người như thế nào".

### 3.4 Dữ liệu cần log (mới)
- Mỗi câu: mã kỹ năng, đúng/sai, thời gian, bỏ qua. Gộp ở server thành bảng `skill_stats`
  (tỉ lệ sai, trung vị thời gian, tỉ lệ bỏ theo kỹ năng) để chỉnh khoảng cách giữa các bước.
- Mỗi ván: ảnh chụp `R`, NQ và phiên bản bảng quy đổi (bảng `ratings`).

## 4. Ràng buộc
- Luật nằm ở `src/engine` dùng chung; `verifyRun` ở server phải sinh lại đúng cùng đề từ seed.
  Mọi thay đổi `p`, tỉ lệ trộn, bảng quy đổi đều phải ở engine chung.
- 1v1, thách đấu và bóng ma phụ thuộc đề sinh theo seed → cần test tính xác định.
- Đổi luật: dùng kho kỷ lục và bảng xếp hạng theo phiên bản; giữ `runs` cũ trong bảng bản cũ.
- Cần dữ liệu thật để hiệu chỉnh: ban đầu dùng độ khó dự đoán theo đặc trưng, sau đó chỉnh bằng log.

## 5. Lộ trình
1. **Thang kỹ năng + mã kỹ năng + trộn dần + log theo kỹ năng.** Áp dụng trước cho Blitz.
2. **Rating `R` + NQ + màn kết quả + thẻ khoe** (`shareCard.ts`) + bảng `ratings`; top % khi đủ dữ liệu.
3. **Tháp vô hạn** theo thang; bỏ `journey.ts` và dòng "Hành trình trước đây".
4. **Sprint / 1v1** chuyển sang thang chung; lớp thành thạo theo kỹ năng và "Luyện điểm yếu".

Kiểm thử: test tính xác định theo seed; script mô phỏng người chơi giả ở nhiều trình độ để kiểm tra
NQ tăng đều theo trình độ, không bị phẳng ở hai đầu.

## 6. Cần quyết định
1. Người chơi chính là lớp mấy / độ tuổi nào? (quyết định điểm bắt đầu và bảng quy đổi NQ)
2. "Mastery" với bạn là nhanh hơn, ít sai hơn hay rộng hơn?
3. Tháp: sai thì **mất tim** (như hiện tại) hay **rơi về tầng đã đạt**?
4. Có thêm dạng câu mới (nhiều bước, phân số, bình phương sớm) không?
5. Chế độ nào đóng góp vào NQ: chỉ Blitz, hay cả tháp và Sprint?
6. Độ dài ván Blitz: giữ 60 giây hay đổi?


## 7. Đã triển khai — bước 2: NQ + top % + hiệu ứng "VÃI" (2026-10-01)

**Mô hình** (`src/engine/rating.ts`, dùng chung app và server):
- Mỗi câu Blitz chỉ tính **lần thử đầu tiên**. Điểm hiệu suất: Thần đồng 1 · Cấp 3 0.75 · Cấp 2 0.5 ·
  đúng nhưng quá thanh (NGU) **0.25** · sai hoặc bỏ qua 0. (Khác bản nháp ở chỗ "đúng nhưng chậm" được 0.25 thay vì 0,
  để đúng luôn hơn sai.)
- Rating ρ (ln giây) cập nhật kiểu Elo: `ρ += K·(s − E)`, `E = 1/(1+exp((ln d − ρ)/0.4))`, `K = max(0.03, 0.25/(1+n/40))`.
  Người mới bắt đầu ở NQ 100. Luôn lưu ρ và số câu `n`; NQ chỉ là phép quy đổi cố định `nq1`.
- **NQ = 100 + 15·(ρ − 1.1)/0.36**, sàn 40, không có trần (từ 160 trở lên hiện "ngoài thang").
- **"Đang ước lượng"** khi chưa đủ 60 câu (khoảng 2–3 ván); lúc đó chưa có top %.

**Top %**: lấy từ người chơi thật khi có ít nhất 200 người đã ổn định; ít hơn thì chỉ là **ước tính theo thang**
(giả sử NQ phân phối chuẩn, trung bình 100, độ lệch 15) và giao diện ghi rõ "ước tính theo thang". Nửa trên hiện "Top 6%",
nửa dưới nói tích cực "Hơn 16% người chơi". Khách chỉ có NQ ước tính trên máy, không có top %.

**Nguồn dữ liệu**: người đã đăng nhập → NQ do server tính trong cùng giao dịch lưu ván, từ nhật ký được chấm lại
(`d` và cả cờ đúng/sai đều lấy từ engine, không tin số client gửi; ván nộp lại không tính hai lần). Khách → `localRating.ts`, lưu trên máy.
Bảng `ratings`, `rating_history`; `/api/me`, `/api/login`, `/api/runs` trả `rating` (kèm thay đổi so với ván trước và
so với ~1 tuần trước). `/admin` có bảng phân bố NQ để hiệu chỉnh.

**Hiệu chỉnh `nq1` là TẠM**: hằng số lấy từ mô phỏng người chơi giả (ρ ≈ 0.124 + 0.895·ln giới hạn) với giả định "người
có giới hạn ở dạng câu ~3 giây ≈ NQ 100, mỗi 15 NQ ứng với độ khó ×1.5". Người chơi giả do chính tôi dựng nên mô phỏng chỉ
kiểm tra bộ máy (đơn điệu, hội tụ, ổn định), **không chứng minh NQ đúng với người thật**. Khi có đủ người chơi: xem phân bố
trong `/admin`, hiệu chỉnh lại và tăng `NQ_VERSION` (vì lưu ρ nên tính lại được NQ cho mọi người).

Kết quả mô phỏng (24–30 người chơi giả mỗi mức): NQ tăng đều theo năng lực (≈ 64 → 139 khi giới hạn từ 1.2 → 9 giây);
dao động giữa các nhóm cùng năng lực ≈ ±4 NQ sau 6 ván (±6–7 sau 1 ván); người tiến bộ thì NQ theo kịp; đổi tốc độ leo
của game (bước đầu chậm một nửa hoặc hệ số log phần sau tăng gấp đôi) vẫn nằm trong biên kiểm thử 8 NQ; chỉnh `PACE_LADDER` không làm
NQ cũ mất giá trị (đúng với mô phỏng; chưa kiểm chứng với người thật).

**Giao diện**: thẻ NQ ở màn kết quả Blitz (số chạy lên, ▲/▼ so với ván trước, top %, luôn ghi "không phải IQ, tăng dần khi
luyện tập"), dòng NQ trong Tài khoản, con dấu NQ trên thẻ khoe và trong tin nhắn chia sẻ.

**Hiệu ứng "VÃI!" khi phá kỷ lục = ĐÓNG DẤU** (`RecordSlam.tsx`, `useRecordBreak.ts`; bản đầu làm kiểu NGU — chữ rơi rồi bẹp —
chưa đủ "dập" nên đã thay bằng cú đóng dấu). Một con dấu đỏ viền kép (in lệch hai lần, vài chấm giấy lộ ra) bay từ rất to xuống, **chạm** thì bẹp rồi
nảy, mực loang thành vành và văng tung toé, tiếng đập + kèn mừng (`vai.wav`), rung điện thoại. Kèm hiệu ứng **toàn màn hình**
(`RecordStage` bao cả màn hình): màn hình giật mạnh và phình một nhịp, loé trắng, tia sáng toả từ điểm chạm, hai vòng sóng xung
kích quét hết màn hình, khung vàng nháy quanh mép, pháo giấy rơi. Chỉ dùng biến đổi vị trí / độ mờ nên nhẹ cho iPhone/Safari,
và không chặn thao tác. Khi đang chơi con dấu đáp ở phần đầu màn hình (trên thanh tốc độ) nên không che phép tính; ở màn kết
quả nó to hơn, nằm giữa và ở lại ~2.7 giây. Bắn đúng một lần mỗi ván khi điểm vượt kỷ lục cũ (Blitz, Leo tháp) và chỉ khi đã có
kỷ lục cũ; điểm trên đầu màn chơi và dòng "Kỷ lục" chuyển sang bút đỏ. Màn kết quả: con dấu "VÃI!" được ưu tiên hơn "danh hiệu mới"
và đợi con dấu danh hiệu đập xong rồi mới giáng xuống.

**Bảng xếp hạng NQ** (`GET /api/leaderboard?mode=nq`, tab "NQ" trong màn Xếp hạng, là tab mặc định): chỉ người đã đăng nhập và
đã **ổn định** (đủ 60 câu); người mới thấy vị trí của mình ("đã tính 35/60 câu"). Sắp theo NQ giảm dần, hiện NQ và số ván Blitz đã
lưu. Hạng thật (`rank`/`rankTotal`) cũng hiện trong thẻ NQ ở màn kết quả và trong Tài khoản. Hạng là so với người chơi thật
đang có; "Top %" vẫn là ước tính theo thang cho tới khi đủ 200 người.

**NQ ở mọi chế độ chơi một mình (Blitz, Sprint, Leo tháp)** — cập nhật 2026-10-03: cả ba đều cập nhật cùng một NQ và hiện
thẻ NQ ở màn kết quả. Sprint và Leo tháp vẫn dùng các bậc câu hỏi cũ, nên mỗi dạng câu cũ được gắn một độ khó `d` **xấp xỉ**
theo dạng gần nhất trong danh mục kỹ năng (ví dụ cộng 3 chữ số có nhớ ≈ C8 = 4.0; xem `POOLS` trong `questions.ts`). Không đổi gameplay,
không đổi đề theo seed, không reset kỷ lục. Leo tháp không có "gõ lại" (sai/hết giờ là mất tim và sang câu mới) nên
`firstAttempts(log, false)` tính từng dòng một. Mô phỏng người chơi giả cho NQ từ Sprint và Leo tháp khớp NQ từ Blitz của cùng một
người (lệch ≤ 3 điểm; test cho phép ≤ 7), nhưng đó chỉ chứng minh cách gắn `d` nhất quán với thang, không chứng minh `d` đúng với người thật:
Sprint chỉ lên tới `d` ≈ 5.5 nên không phân biệt được người rất giỏi (Blitz mới có đoạn khó hơn). Số liệu thật sẽ cho biết có cần
chỉnh. Khi Sprint / Leo tháp chuyển sang thang kỹ năng thì bỏ các `d` xấp xỉ này.
Bảng xếp hạng NQ giờ đếm "ván tính NQ" ở cả ba chế độ.

**1v1 và Đua nhóm chưa tính vào NQ**: phòng chơi không có tài khoản và server chưa chấm lại từng người, nên màn kết trận chỉ hiện
NQ hiện tại (chỉ đọc) kèm dòng giải thích. Muốn tính phải gắn tài khoản vào phòng và để server ghi nhật ký từng người chơi.

**Đã vá**: nhật ký đã chấm lại trước đây giữ nguyên cờ `correct` do client gửi, nên một ván làm giả có thể tự khai "đúng" cho câu gõ
sai và kéo NQ lên. Giờ cờ đúng/sai, hết giờ, bỏ qua đều lấy từ kết quả chấm lại của engine (có test).

**Đã làm**: chuyển ván khách đã được server chấm vào tài khoản, từ đó cập nhật NQ đúng một lần. Số NQ tự khai trên máy không được chuyển.

### Cập nhật 2026-10-08: hồi phục trong mọi chế độ

Luật hiện tại (2026-10-08, hồi phục ở mọi chế độ): Nước Rút `s6`, Cháy Não `b7`, 1v1 `vs5`, Leo Tới Nóc `t2`/kho `tower-v2`, Đua nhóm `g2`. Chung ngân hàng 65 dạng, bỏ `2¹²` (S3 chỉ 2⁷–2¹¹), không có căn bậc ba/trung bình cộng. `progression.ts` giữ mức đề, số bước đã củng cố, ba câu đúng hồi phục và số sai liên tiếp. Tám câu đầu d mục tiêu=1.2+0.15n; sau đó d=2.25+0.375 ln(1+(n−7)/2.5). Quy đổi L=1+99 log10(d/1.2), trần 100; chưa sai thì câu 8 ở L28.03, câu 20 ở L39.07. Mỗi lỗi/bỏ qua hạ round(2+max(0,L−20)×0.12+2×min(3,sai liên tiếp−1)), tối đa 16, sàn L1. Ba câu đúng tiếp giữ mức, rồi tiếp tục bước tăng theo số bước đã củng cố, không nhảy về đích cũ. Sai chuyển câu ngay, dấu câu/thời gian được cập nhật cả dự đoán lẫn server. Tầng tháp/thành tích đã kiếm không giảm; tim, thưởng trùm và điểm phạt giữ nguyên. Đồng hồ tháp/nhóm co chậm theo log, sàn hệ số 1.

Bộ chọn đề không vượt d mục tiêu, không tụt d khi level không giảm, bước tăng thực ≤30%; bám mức gần mục tiêu phía dưới, giảm lặp trong sáu câu và tránh cùng dạng liên tiếp khi còn lựa chọn. C5b/M4a ở d=2.8 lấp khoảng tới d=3.0. Cùng seed + cùng chuỗi kết quả → cùng đề; khác chuỗi sai → có thể khác đề. NQ `nq1` giữ nguyên; mỗi dòng nhật ký luật mới là một câu, ván khách cũ đã chấm vẫn nhận vào tài khoản bằng cách đọc log theo luật cũ. Kỷ lục cũ giữ riêng; link mới Sprint v15, Blitz v16, tháp v14. 1v1/nhóm kiểm tra phiên bản trước khi chơi. D vẫn là ước lượng cần chỉnh bằng người chơi thật.
