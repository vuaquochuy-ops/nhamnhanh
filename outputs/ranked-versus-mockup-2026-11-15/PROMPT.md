# PROMPT cho Codex: Đấu hạng 1v1 (ghép ngẫu nhiên, điểm hạng, bậc), đợt 1

> Ngày viết: 16/11/2026. Huy đã duyệt toàn bộ thiết kế và mockup trong chat 15–16/11 (18 quyết định).
> Phạm vi: **code, kiểm thử, đưa lên staging (web)**. **Không** deploy production, không build native, không TestFlight, không App Review. Production chỉ khi Huy thử staging và duyệt; gom vào đợt đẩy production một lần/ngày, giờ ít người (deploy backend làm Railway lỗi 502 vài phút và mất phòng/hàng chờ trong RAM).
> Code React Native dùng chung cho app và web, nên màn mới chạy được trên app. Riêng bản native mới (build, App Review) làm sau, khi web ổn.

---

## 0. Bối cảnh

- Hiện tại 1v1 chỉ có phòng mời bạn bằng mã/link `/vs/<mã>`, luật **vs6** (đua 20 câu đúng, combo gửi câu phạt, server chấm, cùng seed). Không có điểm hạng, không ghép người lạ.
- Mục tiêu: thêm **Đấu hạng**. Bấm Tìm trận thì server ghép người gần điểm. Thắng được cộng điểm, thua bị trừ (Glicko‑2). Điểm quyết định **18 bậc** từ Lớp 1 đến Thiên tài và bảng xếp hạng riêng.
- Người chơi cùng lúc rất ít: 3–6 thiết bị ở giờ đông (snapshot 13/11). Ước tính 65–85% trận đầu sẽ gặp **Máy giả lập người thật**, nên chất lượng Máy quyết định trải nghiệm.
- Số liệu và mã tính: `outputs/ranked-versus-data-2026-11-15/` (`results.json`, `analyze.py`, `glicko_examples.py`, `coldstart.py`).

## 1. Đọc trước (đúng thứ tự)

1. `CURRENT.md`, `docs/engineering/source-map.md`, `docs/engineering/releases.md`, `docs/design/README.md`.
2. **Thiết kế đầy đủ, nguồn chính của mọi con số:** `docs/product/ranked-versus-draft.md`. PROMPT này tóm tắt; chỗ nào khác nhau thì theo thiết kế.
3. Quyết định của Huy: `docs/decisions/2026-11-15-ranked-versus-choices.md` (1–18).
4. **Mockup đã duyệt** (bản 15): `outputs/ranked-versus-mockup-2026-11-15/prototype.html`. Mở bằng trình duyệt. Panel bên phải đổi thiết bị (App iPhone / Web điện thoại / Web máy tính), màn, bậc, kết quả trận. Ghi chú từng bản: `outputs/ranked-versus-mockup-2026-11-15/README.md`. Mockup là **tham chiếu hình ảnh và hành vi**, không chép nguyên code (mockup là HTML/SVG thuần; app là React Native).
5. Code hiện hành trên main (đọc trước khi sửa):
   - `server/index.ts`: phòng 1v1, case `create`/`join`/`ready`/`answer`/`skip`/`leave`, `createRun(seed,"versus",…)`, chấm và câu phạt.
   - `src/net/protocol.ts` (`VERSUS_TARGET = 20`), `src/engine/modes.ts` (`VERSUS_RULESET`, `LEGACY_VERSUS_RULESET='vs6'`, thang đề `levelAfterCorrect`/`levelAfterWrong`), `src/engine/run.ts`.
   - `server/ratings.ts` + `src/engine/rating.ts` (NQ, `MIN_POPULATION`, `isProvisional`), `src/engine/rank.ts` (danh hiệu chơi đơn, không đổi).
   - `server/runStorage.ts` (ván khách và nhận vào tài khoản), `server/accounts.ts`, `server/leaderboard.ts`, `src/engine/temple.ts`, `src/screens/LeaderboardScreen.tsx`.
   - `src/net/useVersus.ts`, `src/screens/versus/*` (VersusFlow, RoomView, VersusGameView, VersusInviteParts), `src/engine/versusResult.ts`, `src/components/VersusResultHero.tsx`.
   - `src/native/NativeChrome.tsx` (tab dưới), `src/screens/MenuScreen.tsx` (trang chủ, mục “Đấu cùng bạn bè”).
   - `src/audio/sounds.ts`, `src/audio/haptics.ts`, `src/audio/feedback.ts`.
   - `server/research.ts` (danh sách trường tracking được phép).
   - Tài liệu game: `docs/VERSUS_CONNECTION.md`, `docs/VERSUS_AB.md`, `docs/LEVEL_DESIGN_NQ.md`.

## 2. Thiết lập

- Kiểm `git status`/HEAD. Giữ nguyên thay đổi và file untracked của chat khác, không stash/reset.
- Worktree mới, nhánh `codex/ranked-versus-20261116`, tạo từ **origin/main hiện hành** (ghi rõ SHA; lúc viết là `4c97068`, có thể đã mới hơn). Nhánh local `codex/admin-report-502-20261115` (`4389ed1`) chưa lên main: không gộp.
- Staging: tạo nhánh port riêng từ `origin/codex/practice-staging-20261022`, cherry-pick các commit của tính năng này, giữ nguyên config staging, push fast-forward lên `codex/practice-staging-20261022`. Không merge nguyên staging vào main hay ngược lại. Staging dùng database/backend riêng.
- Không merge nhánh khác để “đồng bộ”.

## 3. Server

### 3.1 Bảng mới (không sửa bảng cũ)

Theo thiết kế §10:

- `ranked_ratings`: chủ (tài khoản **hoặc** khách), mùa (`season`, đợt này = 1), điểm, RD, độ biến động, số trận/thắng/thua/hòa, điểm cao nhất, lần chơi cuối, số trận xếp lớp đã đánh.
- `ranked_matches`: mã trận (nối lịch sử 1v1 hiện có qua `resultId`), hai bên, cờ `bot` và mã Máy, điểm/RD trước–sau mỗi bên, kết quả, lý do kết thúc, `rated` + lý do không tính, thời gian chờ ghép, chênh điểm lúc ghép, **mã rổ dạng câu** + seed, ruleset.
- `ranked_answers`: từng câu của **người thật** trong trận xếp hạng: thời gian nghĩ, đúng/sai/bỏ, độ khó `d`, level, dạng câu, đang nợ bao nhiêu câu phạt, đang dẫn/bị dẫn. **Không lưu số đã gõ.**
- Xóa tài khoản: ẩn danh như lịch sử 1v1 hiện tại.

### 3.2 Glicko‑2

- Module thuần, có test riêng, ví dụ `src/engine/glicko2.ts` (dùng chung server và client để tính sẵn +/−).
- Hằng số: τ 0,5; độ biến động đầu 0,06; RD **sàn 60, trần 350**; cập nhật **sau mỗi trận**. Chỉ tính thắng 1 / hòa 0,5 / thua 0, **không tính cách biệt**. Mỗi trận tính điểm đổi ít nhất ±1.
- Nghỉ chơi: điểm giữ nguyên, RD tăng dần theo thời gian (60 → 66 sau 7 ngày, 83 sau 30, 116 sau 90; thiết kế §3.1).
- **Bắt buộc khớp** bảng ví dụ ở thiết kế §3.1 (sai số ±1), ví dụ 1500/60 gặp 1500/60 → +10/−10; trận đầu của người mới 1500/350 → ±175; người có NQ, RD 250 → ±118. Đối chiếu với `outputs/ranked-versus-data-2026-11-15/glicko_examples.py`.

### 3.3 Điểm khởi đầu (thiết kế §3.2, §3.3)

- Tài khoản có NQ ổn định (≥60 câu, không provisional): `1500 + 10 × (NQ − 100)`, giới hạn 1100–2000, RD 250. **Thấy bậc ngay**, có nhãn “tạm tính”.
- Khách hoặc chưa có NQ ổn định: 1500, RD 350, đánh **3 trận xếp lớp** rồi mới hiện bậc. Nếu server đã có ≥60 câu chơi đơn đã chấm của người này (kể cả lúc chơi khách), tính NQ tạm từ đó rồi khởi đầu như dòng trên. Không dùng NQ do client gửi.
- Hệ số 10 là giả định: để trong một hằng số có tên, ghi chú “hiệu chỉnh sau 2 tuần chạy thật”.
- Nhãn “tạm tính” hiện tới khi RD ≤ 110.

### 3.4 Bậc (thiết kế §4, Huy chốt)

| Nhóm | Bậc và điểm tối thiểu |
| --- | --- |
| Tiểu học | Lớp 1 (dưới 1200), Lớp 2 1200, Lớp 3 1250, Lớp 4 1300, Lớp 5 1350 |
| THCS | Lớp 6 1420, Lớp 7 1470, Lớp 8 1520, Lớp 9 1565 |
| THPT | Lớp 10 1610, Lớp 11 1650, Lớp 12 1690 |
| Đại học | Cử nhân 1740, Thạc sĩ 1790 |
| Học hàm | Tiến sĩ 1850, Phó giáo sư 1910, Giáo sư 1970 |
| Thiên tài | từ 2050 **và** đang ở top 10 bảng; rớt khỏi top 10 thì về Giáo sư |

- Ngưỡng để trong một bảng cấu hình duy nhất (dùng chung server/client).
- **Lên lớp ngay** khi chạm ngưỡng. **Chỉ xuống lớp khi thấp hơn ngưỡng quá 15 điểm** (đệm 15, Huy chốt). Bậc hiển thị phải nhớ bậc hiện tại để áp đệm, không tính lại thuần từ điểm.
- Khi RD > 110 do nghỉ lâu: hiện dấu “?” cạnh điểm.

### 3.5 Đề theo bậc (thiết kế §2.1, Huy chốt 16/11)

- Huy chọn: **hai người cùng đề**; mức đề **chọn trước theo trình độ của trận và giữ suốt trận**; bậc cao khó hơn bằng **nhiều loại phép hơn + cần nhanh hơn**, không lên phép quá dài; hai người lệch trình độ thì **theo người yếu hơn**.
- Lấy **bậc của người có điểm thấp hơn** (trận Máy: bậc người chơi) → chọn **rổ dạng câu** theo bảng ở thiết kế §2.1 (7 rổ: Lớp 1–3, 4–6, 7–8, 9–10, 11–12, Đại học, Học hàm + Thiên tài; mã dạng theo `src/engine/skills.ts`). Mỗi rổ có phần **khởi động** (~30% số câu, gồm 3 câu đầu) và phần **chính vừa sức** (~70%), đúng theo bảng bản 3; chỉ gồm dạng đã có số liệu thật; trần hiện tại d 4,2. Không tự thêm dạng chưa có trong bảng.
- Cả trận chỉ bốc câu trong rổ, **không leo thang theo số câu đúng**. Thứ tự trộn theo seed, **giống hệt cho hai người** (câu thứ k hai bên là một câu). 3 câu đầu từ phần khởi động. Câu phạt bốc từ phần chính của cùng rổ. Không lặp câu trong một trận (như `versusUsesUnique`).
- Luật đua giữ vs6 (20 câu đúng, combo, câu phạt, phản đòn).
- Rổ và tỷ lệ trộn các nhánh để trong **một file cấu hình** dùng chung server/client; bản đầu chia gần đều, cộng/trừ và nhân nhiều hơn một chút.
- Ruleset mới có nhãn riêng (ví dụ `vs6-pool`; đợt 1 trên staging đã dùng `vs6-tier` leo thang, giữ replay được), lưu **mã rổ + seed + phiên bản cấu hình rổ** vào trận để server chấm lại/replay đúng. **1v1 mời bạn giữ nguyên vs6**, không tính điểm.
- Màn tìm thấy đối thủ hiện nhãn “Đề {tên rổ}” (vd. “Đề THCS”).
- Hiệu chỉnh sau 2 tuần: đo từ `ranked_answers` tỷ lệ đúng/thời gian từng dạng ở từng rổ; mục tiêu người đúng bậc đúng 75–85%, trận dài gần 1v1 thật (trung vị ~70 s). Viết sẵn một lệnh báo cáo chỉ đọc cho việc này.

### 3.6 Hàng chờ và ghép trận (thiết kế §6)

- Hàng chờ trong RAM, một replica (giống phòng 1v1 hiện tại).
- Quét mỗi giây, người chờ lâu ưu tiên trước. Khoảng tìm: 0–4 s ±100, rồi **+50 mỗi 5 s**, tối đa ±350. RD > 150 thì cộng thêm ±100.
- Ghép khi **cả hai cùng nằm trong khoảng của nhau**; nhiều người hợp lệ thì chọn người chênh ít nhất, bằng nhau chọn người chờ lâu hơn.
- Loại trừ: không ghép cùng thiết bị/trình duyệt/tài khoản; tránh người vừa đánh trong 10 phút nếu còn người khác; cặp đã đánh 3 trận tính điểm trong 24 giờ chỉ ghép khi không còn ai, và trận đó **không tính điểm**.
- **Thời gian tới khi ghép Máy (Huy chốt 16/11), bốc ngẫu nhiên mỗi lượt:**
  - Lúc vào hàng chờ **không có ai khác đang tìm** → Máy sau **10–15 giây**.
  - Có người đang tìm nhưng chưa hợp điểm → vẫn nới khoảng như trên, Máy sau **15–25 giây** nếu vẫn chưa ghép được.
  - Đang chờ Máy mà có người thật vào và hợp điểm → **ghép người thật trước**, hủy lượt Máy.
  - Không cho vào Máy ngay lập tức (dễ lộ). Các mốc để trong cấu hình.
- Tìm thấy: gửi thẻ hai bên (tên, avatar, bậc, điểm, +/− dự kiến khi thắng và khi thua, tính sẵn bằng Glicko‑2) trong 3 giây, rồi **vào thẳng đếm ngược, không cần bấm Sẵn sàng**.
- Một bên mất kết nối trước đếm ngược: hủy, không tính điểm, người còn lại vào lại hàng chờ, giữ thời gian đã chờ.
- Không có API hay màn nào hiện số người đang tìm.

### 3.7 Công bằng và bỏ trận (thiết kế §3.4, §8)

| Tình huống | Xử lý |
| --- | --- |
| Hủy/rời trước đếm ngược | Không tính điểm. Hủy 3 lần trong 10 phút → khóa tìm trận 5 phút (báo rõ còn bao lâu). |
| Rời hoặc mất mạng sau khi đếm ngược bắt đầu | Tính thua; đối thủ thắng. |
| Server khởi động lại, `question_pool_exhausted` | Hủy, không tính điểm cả hai. |
| Hòa | 0,5–0,5. |

### 3.8 Máy giả lập người thật (thiết kế §7, Huy chốt)

**Tính điểm:** trận với Máy tính điểm như người thật. Máy mang điểm = điểm người chơi ± ngẫu nhiên tối đa 30, RD 150, hiện bậc tương ứng. Điểm Máy không lưu thành tài khoản, Máy không bao giờ lên bảng.

**Dữ liệu (chỉ số tổng hợp, không dữ liệu từng người):**
- Viết script tạo hồ sơ Máy từ snapshot analytics chỉ đọc (mảng `questions` của trận 1v1 thật là nguồn chính; ván Cháy Não/Nước Rút là nguồn phụ khi dải thiếu dữ liệu). Kết quả là file aggregate commit được, ví dụ `server/ranked/botProfile.json`, theo **dải điểm 50** (quy từ NQ bằng công thức §3.3) × **dạng câu** (mã trong `skills.ts`, gộp theo bucket độ khó khi dạng đó ít dữ liệu): tỷ lệ đúng, tỷ lệ bỏ qua, phân vị thời gian nghĩ của câu đúng và câu sai (tối thiểu p2, p10, p25, p50, p75, p90, p98), tỷ lệ khựng lâu. Dải ít dữ liệu ở hai đầu thì gộp dải bên cạnh. Ghi mốc snapshot (giờ VN) trong file.
- Dùng skill/hướng dẫn `nham-nhanh-data` của hub; không in/copy credential; không commit SQLite hay bản ghi người chơi.
- Sau khi có trận xếp hạng thật: server làm mới hồ sơ từ `ranked_answers` (chỉ trận người thật, không dùng trận Máy), tối đa một lần/ngày, có log.

**Cách chơi từng câu** (chạy trên server, cùng đề, cùng seed, server chấm Máy như chấm người):
1. Đúng/sai/bỏ qua bốc theo tỷ lệ thật của dải ở độ khó câu đó.
2. Thời gian nghĩ bốc từ phân bố thật của dải; có khựng lâu hiếm gặp.
3. Phong độ mỗi trận ±20% (một hệ số bốc đầu trận).
4. Sau câu sai, câu đúng kế tiếp chậm hơn ~34%; câu đầu trận chậm hơn một chút.
5. Nhận và gửi câu phạt đúng luật.
6. **Không bao giờ nhanh hơn p2** thời gian câu đúng của dải (sàn tốc độ); tỷ lệ ván không sai câu nào không cao hơn người thật.

**Giống người ngoài trận:**
- **Tên** theo đúng quy tắc §7.4 (6 kiểu theo tỷ lệ 30/25/20/10/10/5, lỗi gõ nhỏ, tránh chơi chữ toán, không ba chữ viết hoa chuẩn chỉnh). Soạn danh sách họ/tên đệm/tên/biệt danh/hậu tố số vào một file riêng, sinh vài nghìn tên. **Loại mọi tên trùng tên tài khoản/khách đang có.** Đánh dấu danh sách là “cần Huy duyệt trước production”.
- Viết thêm lệnh chỉ đọc đo **tỷ lệ kiểu tên** của người chơi thật (có dấu/không dấu, có số, độ dài, viết thường…), chỉ xuất tỷ lệ, không xuất tên nào.
- Avatar cùng kiểu người thật (vòng tròn chữ cái đầu, màu theo bảng hiện có).
- Mỗi Máy là một “người” cố định: tên, avatar, phong cách (hơi nhanh mà ẩu / chậm mà chắc, trong giới hạn dải) giữ nguyên. Một người không gặp lại cùng Máy trong 7 ngày.
- Máy “vào trận” trễ 1–3 giây ngẫu nhiên. Bấm **Thách lại** sau trận Máy: sau 2–5 giây báo đối thủ đã rời, đưa về Tìm trận tiếp.

**Kiểm tra trước khi xong:** chạy mô phỏng Máy đấu với phát lại log người thật theo luật trận xếp hạng ở từng dải. Mục tiêu: Máy mức X thắng người mức X khoảng 50% (45–55%), thắng người cao hơn ít hơn, người thấp hơn nhiều hơn; thời lượng trận gần trận 1v1 thật (trung vị 69 s, 10–90%: 47–96 s). Ghi kết quả vào báo cáo.

**Đánh dấu nội bộ:** mọi trận Máy có cờ `bot` trong DB và tracking; báo cáo admin tách trận người/Máy. Không dùng trận Máy để chỉnh ngưỡng bậc, hệ số NQ hay huấn luyện Máy. Admin có báo cáo tỷ lệ người thắng Máy theo dải; ngoài 45–55% thì chỉnh nhẹ hệ số tốc độ dải đó, tối đa một lần/ngày, có log.

### 3.9 Khách (thiết kế §5, Huy chốt)

- Khách chơi được, điểm gắn với danh tính khách hiện có (cookie `nham_guest`, 30 ngày).
- Tạo tài khoản/đăng nhập: điểm, số trận, lịch sử chuyển vào tài khoản **đúng một lần** (cùng cơ chế nhận ván khách). Tài khoản đã có điểm hạng thì giữ điểm tài khoản, không gộp.

### 3.10 Bảng xếp hạng (Huy chốt)

- Tab mới **Đấu hạng** trong Ngôi đền: top 50 + vị trí của mình.
- Chỉ **tài khoản** đã chơi **từ 5 trận** và có trận trong 14 ngày. Khách thấy vị trí ước tính của mình kèm nút tạo tài khoản. Máy không bao giờ lên bảng.
- Top 10 dùng để xác định Thiên tài.

### 3.11 API

- Vào/hủy hàng chờ, trạng thái ghép (qua WebSocket hiện có hoặc kênh tương đương; giữ tương thích client cũ).
- Hồ sơ đấu hạng của mình: điểm, RD, bậc, “tạm tính”, xếp lớp n/3, hạng, thống kê (trận, thắng, tỉ lệ thắng, chuỗi thắng), điểm tới bậc kế.
- Lịch sử trận của chính mình (phân trang): đối thủ, tỉ số, thời lượng, +/−, điểm sau trận, nhãn xếp lớp.
- Chi tiết một trận của chính mình cho màn kết quả: tổng kết hai bên và từng câu (đề, đáp án đúng, mình nhập gì, thời gian, dạng câu, đúng/sai/chậm/bỏ). **Chỉ trả cho chính người chơi**, không đưa số đã nhập vào tracking.
- Bảng xếp hạng Đấu hạng.

## 4. Client (app + web dùng chung code)

Theo mockup bản 15 và thiết kế §9. Dùng component, màu, font hiện có trong `docs/design/README.md`; chỉ thêm phần mới thật sự cần.

### 4.1 Tên gọi và lối vào (Huy chốt 16/11)

- Chế độ gọi là **Đấu hạng** ở mọi chỗ người chơi thấy.
- Tab dưới **“Cùng bạn” đổi thành “Đối đầu”** (`NativeChrome.tsx` và mọi chỗ có chữ này: tiêu đề màn, nút quay lại, thanh địa chỉ/title). Cập nhật `src/i18n/en.json` (bản EN nháp, ghi chú cần Huy duyệt).
- Tab Đối đầu (app): thẻ **Đấu hạng** đứng trên cùng (huy hiệu, “1760 điểm · Cử nhân · hạng #48” hoặc “Đang xếp lớp · 1/3 trận”, một câu giải thích, nút “Vào đấu hạng”), rồi ô mã phòng, rồi hai thẻ tạo phòng như hiện tại.
- **Trang chủ web điện thoại:** tiêu đề “Đấu cùng bạn bè” đổi thành “Đối đầu”; mục Đấu hạng là **một thẻ gọn cùng kiểu, cùng cỡ với thẻ Đấu 1v1 / Đua nhóm** (tên, dòng điểm · bậc · hạng, con dấu nhỏ bên phải), không có đoạn giải thích và nút to.
- **Web máy tính:** thanh trên giống app, Chơi · Đối đầu · Ngôi đền; các màn đấu hạng sáng mục Đối đầu.

### 4.2 Huy hiệu: Con dấu học bạ (Huy chốt)

- Dấu tròn mép răng cưa trên nền giấy (`#F4EBD6`), chữ chạy vòng “NHẨM NHANH ★ ĐẤU HẠNG ★”, giữa ghi “LỚP 7” / “CN” / “ThS” / “TS” / “PGS” / “GS” / “THIÊN TÀI”, số sao = thứ tự bậc trong nhóm, màu mực theo nhóm (Tiểu học xanh lá, THCS xanh dương, THPT tím, Đại học + Học hàm đỏ son, Thiên tài vàng). Cỡ nhỏ (trong trận, bảng, danh sách) bỏ chữ vòng. **Không đổ bóng.**
- Vẽ bằng SVG (react-native-svg), lấy hình và màu từ mockup (`altBadge` nhánh stamp, `scallopAt`).

### 4.3 Cảnh theo bậc

- Mỗi bậc một cảnh SVG riêng như mockup (`arenaScene`, bảng `SKY`): Lớp 1–9 vòng ngày → đêm; Lớp 10–12 trời tối; Đại học/Học hàm **một toà ở giữa**; Thiên tài là **núi Olympus, không có đền**. Hiệu ứng tiết chế: không pháo hoa, đuốc, đèn lồng, không trang trí mặt sàn.
- Web máy tính: cảnh **trải hết chiều ngang**, vẽ thêm hai bên, phần giữa giữ như điện thoại (mockup: `arenaScene(idx, wide=true)`).
- Hoạt ảnh SVG nhẹ; **tắt khi bật giảm chuyển động**. Không dùng ảnh bitmap. Không áp cảnh ở màn đang chơi và bảng Ngôi đền.
- Khu Đấu hạng đổi bộ màu theo nhóm như mockup (`[data-g]`).

### 4.4 Các màn

1. **Sảnh Đấu hạng:** cảnh + con dấu lớn ở trên, tên bậc + “tạm tính”, điểm + hạng, “Các bậc ›”; thẻ tới bậc kế (con dấu bậc hiện tại — thanh — con dấu bậc kế, “N điểm nữa”); nút Tìm trận; **thẻ Phong độ** (bản 16, thay dãy 4 con số Trận/Thắng/Tỉ lệ/Chuỗi vốn quá nhạt): vòng tỉ lệ thắng tô màu bậc (giữa ghi “47%”, dưới “7/15 thắng”), 10 trận gần nhất dạng ô T (xanh) / B (đỏ), cũ bên trái mới bên phải, kèm câu “Thắng 2 trận liền” / “Vừa thắng” / “Vừa thua”, và bậc + điểm cao nhất từng đạt (con dấu nhỏ). Đang xếp lớp: vòng “1/3 xếp lớp”, 3 ô, câu “Còn 2 trận nữa là biết bạn học lớp mấy”; 5 trận gần nhất (“Xem lịch sử ›”); top; dãy 18 bậc. Web máy tính: cảnh + huy hiệu trên cùng trải hết chiều ngang, nội dung bên dưới (thẻ bậc kế + Tìm trận, thẻ Phong độ trải ngang ba phần: vòng tỉ lệ | 10 trận gần nhất | cao nhất từng đạt, 3 thẻ trận gần đây / top / luật, dãy bậc). Không làm dãy số trơn không nền thẻ; nút Tìm trận dùng màu vàng như mockup.
2. **Màn chờ:** đồng hồ đếm giây, nút Hủy, không hiện số người đang tìm.
3. **Thẻ tìm thấy:** 3 giây, hai bên, bậc, điểm, “Đề bậc …”, +/− dự kiến, rồi vào thẳng đếm ngược.
4. **Trong trận:** giống hệt vs6 hiện tại, thêm con dấu nhỏ cạnh tên.
5. **Kết quả** (Huy duyệt 16/11):
   - Đầu màn là cảnh của bậc + con dấu bậc ở giữa; **con dấu chữ đóng lên huy hiệu**: THẮNG (mực đỏ, ấn xuống nảy nhẹ ≈0,45 s), THUA (mực xám xanh, hiện mờ dần, cảnh tối và nhạt màu), LÊN LỚP, XUỐNG LỚP, ĐÃ XẾP LỚP; câu ngắn ngay dưới.
   - **Lên lớp / xếp lớp xong:** màn riêng phủ toàn màn hình, cảnh của bậc mới; huy hiệu cũ mờ đi, huy hiệu mới ấn xuống (≈1,15 s) kèm vòng mực lan ra; tên bậc + “Chạm mốc N điểm” (Thiên tài: “Chạm 2050 điểm và vào top 10”); nút **Tiếp tục**, bấm mới đóng.
   - **Xuống lớp:** không có màn riêng. Ở đầu màn, huy hiệu cũ mờ và tụt xuống, huy hiệu bậc mới hiện ra, con dấu xám “XUỐNG LỚP”, câu “Xuống Lớp 7. Thêm N điểm là về lại Lớp 8.” (Thiên tài → Giáo sư: “… và vào top 10 là về lại Thiên tài.”).
   - Không có chữ vàng to, tia sáng, pháo giấy.
   - **Thẻ điểm:** điểm chạy + chip +/−, tên bậc, hạng; thanh gọn: con dấu bậc hiện tại — thanh — con dấu bậc kế, phần vừa được sáng hơn (thua thì gạch phần vừa mất), “còn N” mờ trong thanh.
   - **Tổng kết trận:** so hai bên theo hàng (câu đúng, sai, bỏ qua, trung bình mỗi câu, combo cao nhất, câu phạt gửi đi), bên hơn sáng chữ.
   - **Các câu đã làm:** lọc Sai (gồm bỏ qua) / Chậm / Tất cả; “Chậm” = lâu hơn 1,5 lần thời gian thường của chính người chơi ở câu cùng độ khó; mỗi câu có nút **Luyện** mở luyện tập dạng đó.
   - Khách: thẻ nhắc “Tạo tài khoản để giữ điểm và lên bảng”.
   - Nút: Tìm trận tiếp; Thách lại (phòng mời bạn, không tính điểm), Lịch sử, Đấu hạng.
   - Web máy tính: cảnh trải ngang trên cùng, dưới là hai cột (thẻ điểm + tổng kết | các câu đã làm).
6. **Âm thanh + rung** (Huy duyệt 16/11), dùng file có sẵn `assets/sounds/`, theo nút bật/tắt âm thanh/rung hiện có:

   | Kết quả | Âm thanh (thời điểm khớp hoạt ảnh) | Rung |
   | --- | --- | --- |
   | Thắng | `win` (lúc hết trận, như hiện tại) → `stamp` khi con dấu ấn (≈0,45 s) | `medium` |
   | Thua | `lose` → `stamp` âm lượng 0,4, tốc độ 0,9 | `light` |
   | Lên lớp / xếp lớp xong | `win` → `stamp` khi huy hiệu mới ấn (≈1,15 s) → `levelup`; hạ nhạc nền lúc đó | `success` |
   | Xuống lớp | `lose` âm lượng 0,6 → `stamp` âm lượng 0,45, tốc độ 0,8 lúc đổi huy hiệu (≈1,1 s); không có `levelup` | `warning` |

7. **Các bậc:** 18 con dấu từ cao xuống thấp theo nhóm, điểm cần đạt, trạng thái (đã qua / đang ở / chưa tới); con dấu lớn và cảnh đổi theo bậc đang chọn. Web máy tính: cảnh của bậc đang chọn trải ngang trên cùng, lưới con dấu bên dưới.
8. **Lịch sử đấu:** biểu đồ điểm (chỉ vạch bậc hiện tại và bậc kế), từng trận theo ngày (đối thủ, tỉ số, thời lượng, +/−, điểm sau trận, nhãn xếp lớp).
9. **Ngôi đền:** tab bảng Đấu hạng.
10. Font chữ có chân phải **đủ dấu tiếng Việt** (mockup dùng Lora; kiểm chữ “Ư”, “ờ”, “ẫ”). Soát toàn bộ chữ trên các màn mới: không sai dấu, không lỗi font.

## 5. Tracking (`engagement-v1`)

Thêm trường vào danh sách cho phép trong `server/research.ts`, nếu không sẽ bị lọc mất. Không ghi đáp án, không ghi số đã nhập.

| Sự kiện | Khi nào | Trường |
| --- | --- | --- |
| `ranked_queue_join` | Bấm Tìm trận | điểm, RD, đang xếp lớp, khách/tài khoản |
| `ranked_queue_cancel` | Hủy chờ | số giây đã chờ |
| `ranked_match_found` | Tìm thấy | `bot`, số giây chờ, chênh điểm, bậc đề |
| `ranked_match_end` | Hết trận | `bot`, kết quả, lý do, `rated`, điểm trước/sau, bậc trước/sau, lên/xuống lớp, xong xếp lớp |
| `ranked_result_action` | Bấm ở màn kết quả | `search_again` / `rematch` / `history` / `hub` / `practice` |
| `ranked_lock` | Bị khóa 5 phút | số lần hủy |

Báo cáo admin: % lượt tìm gặp người thật, thời gian chờ trung vị, tỷ lệ thắng trước Máy theo dải, số trận/ngày, % người xong 3 trận xếp lớp, số trận liên tiếp mỗi phiên. Tách người/Máy.

## 6. Không làm trong đợt 1

- Mùa giải (reset điểm theo mùa): chỉ để sẵn cột `season`.
- Build native, TestFlight, App Review, AASA.
- Đổi luật vs6 của phòng mời bạn, Đua nhóm, NQ, danh hiệu chơi đơn.
- Gieo điểm từ lịch sử 1v1 cũ.
- Hàng chờ nhiều replica / lưu qua deploy.

## 7. Kiểm thử

### 7.1 Unit/server (bắt buộc)

- Glicko‑2 khớp bảng ví dụ §3.1 (±1), RD sàn/trần, RD tăng khi nghỉ, ít nhất ±1.
- Điểm khởi đầu: NQ ổn định, chưa ổn định, NQ tạm từ ≥60 câu server, giới hạn 1100–2000.
- Bậc: mọi ngưỡng; đệm 15 (1695 lên Lớp 12, thua còn 1685 vẫn Lớp 12, dưới 1675 về Lớp 11); Thiên tài cần top 10, rớt top 10 về Giáo sư.
- Xếp lớp: chưa có NQ → 3 trận ẩn bậc, xong trận 3 hiện bậc; có NQ → hiện ngay; “tạm tính” tới RD ≤ 110.
- Ghép: nới khoảng theo giây, điều kiện hai chiều, chọn chênh ít nhất, loại cùng thiết bị/tài khoản, tránh người vừa đánh, cặp 3 trận/24 giờ → không tính điểm, Máy sau 10–15 s khi hàng chờ trống / 15–25 s khi có người chưa hợp điểm, người thật vào giữa chừng thì ghép người thật trước, mất kết nối trước đếm ngược → hủy + vào lại hàng chờ giữ thời gian.
- Bỏ trận: hủy trước đếm ngược không tính; 3 lần/10 phút khóa 5 phút; rời sau đếm ngược tính thua; restart/hết kho đề không tính; hòa 0,5.
- Đề theo bậc: rổ chọn theo bậc của người điểm thấp hơn (kể cả khi hai người khác nhóm); mọi câu (kể cả câu phạt) nằm trong rổ của bảng thiết kế §2.1 (≤ d 4,2), tỷ lệ khởi động/chính ~30/70; không leo thang theo số câu đúng; câu thứ k của hai bên giống nhau; 3 câu đầu thuộc phần khởi động; không lặp câu; replay từ mã rổ + seed chấm lại đúng; phòng mời bạn vẫn vs6. Mô phỏng Máy ở từng rổ: thời lượng trận gần 1v1 thật (ghi số vào báo cáo).
- Máy: không nhanh hơn sàn p2; tỷ lệ đúng/thời gian theo dải trong sai số; nhận/gửi câu phạt đúng; không lên bảng; không lưu tài khoản; tên không trùng tên thật; không gặp lại cùng Máy trong 7 ngày; cờ `bot` có trong DB và tracking.
- Mô phỏng Máy vs log người thật: thắng 45–55% cùng dải, thời lượng khớp (ghi số vào báo cáo).
- Khách → tài khoản: chuyển đúng một lần; tài khoản đã có điểm giữ điểm tài khoản.
- Bảng: chỉ tài khoản ≥5 trận, chơi trong 14 ngày; khách thấy vị trí ước tính.
- API chi tiết trận chỉ trả cho chính chủ.
- Toàn bộ suite hiện có vẫn qua (`scripts/test-all.py`; nếu cổng mặc định đang bị chat khác dùng thì chạy cổng khác). TypeScript app + server sạch.

### 7.2 Thử trên staging (web)

- Hai trình duyệt khác nhau (hai người thật) ghép được nhau, đánh hết trận, điểm đổi đúng hai bên.
- Một người: chờ → gặp Máy sau 10–15 s, Máy chơi như người, kết quả tính điểm.
- Xem đủ: sảnh, chờ, tìm thấy, trong trận, kết quả thắng/thua/lên lớp/xuống lớp/xong xếp lớp (có âm thanh), Các bậc, Lịch sử, bảng Ngôi đền; ở **iPhone Safari, Android Chrome, web máy tính rộng ≥1440px**; bật giảm chuyển động.
- Khách chơi rồi tạo tài khoản, điểm chuyển sang.
- Chụp ảnh từng màn so với mockup; ghi rõ chỗ khác và lý do.
- Ghi đúng giới hạn: browser nào đã thử, chưa thử máy thật nào.

## 8. Bàn giao

- Báo cáo `outputs/ranked-versus-staging-<ngày>/README.md` trong hub: commit/nhánh, SHA staging, kết quả test, số mô phỏng Máy, ảnh, giới hạn, việc còn lại.
- Danh sách tên Máy để Huy duyệt (file riêng).
- Cập nhật `CURRENT.md`, `docs/engineering/source-map.md`, `docs/engineering/releases.md` của hub.
- Không deploy production. Khi Huy duyệt production: gom một lần/ngày giờ ít người, ghi rõ rollback.
